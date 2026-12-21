import * as THREE from 'three';
import type { WeatherType } from '../sim/types';
import type { TerrainControlMaps } from './groundPainter';
import type { MaterialLibrary } from './materials';

/**
 * World-space GPU PBR terrain shader (extends MeshStandardMaterial via onBeforeCompile):
 * - 3-tap simplex-triangle stochastic anti-tiling (zero square repetition at any zoom!)
 * - Height-blended transitions between base biome, weathered granite/concrete, cobblestone,
 *   dirt/gravel, timber planking, asphalt/glacial ice, and slope-driven striated cliff rock
 * - Mikkelsen screen-space derivative bump normals for crisp sun-raked micro-relief
 * - Causal per-surface roughness (glossy wet shorelines, satin snow sastrugi, specular glacial ice)
 * - Full compatibility with Three.js shadows, dynamic pooled point lights, hemisphere bounce, and fog.
 */
export const createTerrainMaterial = (
  lib: MaterialLibrary,
  maps: TerrainControlMaps,
  weather: WeatherType,
  anisotropy: number,
): THREE.MeshStandardMaterial => {
  const makeMapTex = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    lib.track(tex);
    return tex;
  };

  const tSplat1 = makeMapTex(maps.splat1);
  const tSplat2 = makeMapTex(maps.splat2);
  const tAo = makeMapTex(maps.aoMap);
  const details = lib.track(new THREE.CanvasTexture(maps.details));
  details.colorSpace = THREE.SRGBColorSpace;
  details.anisotropy = Math.min(4, anisotropy);

  const snowy = weather === 'arctic_snow';
  const harbour = weather === 'harbour_mist' || weather === 'lagoon_night';

  const tBase = lib.texture(snowy ? 'snow' : 'grass');
  const tStone = lib.texture('concrete');
  const tCobble = lib.texture('cobble');
  const tDirt = lib.texture('dirt');
  const tPlanks = lib.texture('planks');
  const tRock = lib.texture('rock');
  [tBase, tStone, tCobble, tDirt, tPlanks, tRock].forEach((t) => {
    t.anisotropy = Math.min(8, anisotropy);
  });

  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.9,
    metalness: 0.02,
  });

  if (weather === 'lagoon_night') mat.defines = { VENETIAN_PAVING: 1 };
  const biomeMode = snowy ? 2.0 : harbour ? 1.0 : 0.0;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tSplat1 = { value: tSplat1 };
    shader.uniforms.tSplat2 = { value: tSplat2 };
    shader.uniforms.tAo = { value: tAo };
    shader.uniforms.tDetails = { value: details };
    shader.uniforms.uPlayable = { value: new THREE.Vector2(maps.playableWidth, maps.playableDepth) };
    shader.uniforms.tBase = { value: tBase };
    shader.uniforms.tStone = { value: tStone };
    shader.uniforms.tCobble = { value: tCobble };
    shader.uniforms.tDirt = { value: tDirt };
    shader.uniforms.tPlanks = { value: tPlanks };
    shader.uniforms.tRock = { value: tRock };
    shader.uniforms.uOrigin = { value: new THREE.Vector2(maps.originX, maps.originZ) };
    shader.uniforms.uSize = { value: new THREE.Vector2(maps.worldWidth, maps.worldDepth) };
    shader.uniforms.uBiome = { value: biomeMode };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vBdWorldPos;
varying vec3 vBdWorldNorm;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 bdWp = modelMatrix * vec4(transformed, 1.0);
vBdWorldPos = bdWp.xyz;
vBdWorldNorm = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D tSplat1;
uniform sampler2D tSplat2;
uniform sampler2D tAo;
uniform sampler2D tDetails;
uniform vec2 uPlayable;
uniform sampler2D tBase;
uniform sampler2D tStone;
uniform sampler2D tCobble;
uniform sampler2D tDirt;
uniform sampler2D tPlanks;
uniform sampler2D tRock;
uniform vec2 uOrigin;
uniform vec2 uSize;
uniform float uBiome;
varying vec3 vBdWorldPos;
varying vec3 vBdWorldNorm;

vec2 bdHash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

float bdHash1(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float bdNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(bdHash1(i), bdHash1(i + vec2(1.0, 0.0)), u.x),
    mix(bdHash1(i + vec2(0.0, 1.0)), bdHash1(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float bdFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * bdNoise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// Voronoi edge distance for glacial ice fractures & weathered stone cracks
float bdVoronoiEdge(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = bdHash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
      }
    }
  }
  md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = bdHash2(n + g);
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.0001) {
        md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
      }
    }
  }
  return md;
}

// 3-tap simplex-triangle stochastic tiling. The skew lattice is domain-warped first:
// a straight floor(st) grid is a diamond checker once weights sharpen.
vec3 bdSampleHex(sampler2D tex, vec2 uv, float rotateAmt) {
  vec2 q = mat2(0.80, 0.60, -0.60, 0.80) * uv;
  vec2 bend = vec2(bdNoise(q * 0.62 + vec2(3.7, 8.2)), bdNoise(q * 0.62 + vec2(12.9, 1.4))) - 0.5;
  vec2 q2 = mat2(0.54, -0.84, 0.84, 0.54) * uv;
  bend += (vec2(bdNoise(q2 * 1.21 + vec2(5.1, 2.6)), bdNoise(q2 * 1.21 + vec2(1.7, 9.4))) - 0.5) * 0.62;
  vec2 st = mat2(1.0, 0.0, -0.57735027, 1.15470054) * uv + bend * 1.25;
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec2 v1, v2, v3;
  vec3 w;
  if (f.x > f.y) {
    v1 = i;
    v2 = i + vec2(1.0, 0.0);
    v3 = i + vec2(1.0, 1.0);
    w = vec3(1.0 - f.x, f.x - f.y, f.y);
  } else {
    v1 = i;
    v2 = i + vec2(0.0, 1.0);
    v3 = i + vec2(1.0, 1.0);
    w = vec3(1.0 - f.y, f.y - f.x, f.x);
  }
  vec2 ddx = dFdx(uv);
  vec2 ddy = dFdy(uv);
  vec2 o1 = bdHash2(v1);
  vec2 o2 = bdHash2(v2);
  vec2 o3 = bdHash2(v3);

  float a1 = o1.x * 6.2831853 * rotateAmt;
  float a2 = o2.x * 6.2831853 * rotateAmt;
  float a3 = o3.x * 6.2831853 * rotateAmt;
  mat2 r1 = mat2(cos(a1), -sin(a1), sin(a1), cos(a1));
  mat2 r2 = mat2(cos(a2), -sin(a2), sin(a2), cos(a2));
  mat2 r3 = mat2(cos(a3), -sin(a3), sin(a3), cos(a3));

  vec3 c1 = textureGrad(tex, r1 * uv + o1, r1 * ddx, r1 * ddy).rgb;
  vec3 c2 = textureGrad(tex, r2 * uv + o2, r2 * ddx, r2 * ddy).rgb;
  vec3 c3 = textureGrad(tex, r3 * uv + o3, r3 * ddx, r3 * ddy).rgb;

  // Mild sharpen only. A high exponent inks the triangle borders into a lattice.
  vec3 sw = pow(max(w, vec3(0.0001)), vec3(1.65));
  sw /= (sw.x + sw.y + sw.z);
  return c1 * sw.x + c2 * sw.y + c3 * sw.z;
}

float bdLuma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float bdRelief = 0.0;
float bdRoughOut = 0.88;
float bdBumpScale = 0.22;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  vec2 wp = vBdWorldPos.xz;
  vec2 mapUv = clamp((wp - uOrigin) / uSize, vec2(0.001), vec2(0.999));
  // Three.js CanvasTexture flips Y by default (flipY = true), so invert V to match top-down canvas coords
  mapUv.y = 1.0 - mapUv.y;

  vec2 grit = vec2(bdNoise(wp * 1.2), bdNoise(wp * 1.2 + 53.3)) - 0.5;
  vec3 sp1 = texture2D(tSplat1, mapUv + grit * 0.68 / uSize).rgb;
  vec3 sp2 = texture2D(tSplat2, mapUv).rgb;
  vec3 aoData = texture2D(tAo, mapUv).rgb;

  float wStone = sp1.r;
  float wCobble = sp1.g;
  float wDirt = sp1.b;
  float wPlanks = sp2.r;
  float wSpecial = sp2.g;
  float wMarking = sp2.b;
  float wSum = wStone + wCobble + wDirt + wPlanks + wSpecial;
  float wBase = max(0.0, 1.0 - wSum);

  // Shared domain-warped macro/meso world fields (zero independent noise soup!)
  vec2 warp = vec2(bdFbm(wp * 0.055), bdFbm(wp * 0.055 + vec2(43.2, 19.7))) - 0.5;
  float macroA = bdFbm(wp * 0.032 + warp * 1.4);
  float macroB = bdFbm(wp * 0.11 + warp * 0.8);
  float micro = bdFbm(wp * 0.72 + warp * 0.35);

  vec3 col = vec3(0.0);
  float totalH = 0.0;
  float roughAcc = 0.0;
  float bumpAcc = 0.0;
  float normW = 0.0;

  // Height-blended layer accumulator so stones poke through dirt & snow tucks cleanly into crevices
  float maxBlend = 0.0;
  vec3 cBase = vec3(0.0); float hBase = 0.5; float rBase = 0.92; float bBase = 0.18;
  vec3 cStone = vec3(0.0); float hStone = 0.5; float rStone = 0.84; float bStone = 0.22;
  vec3 cCobble = vec3(0.0); float hCobble = 0.5; float rCobble = 0.78; float bCobble = 0.36;
  vec3 cDirt = vec3(0.0); float hDirt = 0.4; float rDirt = 0.95; float bDirt = 0.22;
  vec3 cPlanks = vec3(0.0); float hPlanks = 0.6; float rPlanks = 0.82; float bPlanks = 0.28;
  vec3 cSpec = vec3(0.0); float hSpec = 0.5; float rSpec = 0.65; float bSpec = 0.22;

  if (wBase > 0.01) {
    if (uBiome > 1.5) {
      // ARCTIC SNOW: wind-carved anisotropic sastrugi snow ripples, blue-tinted hollows, crisp sunlit crests
      vec2 windUv = mat2(0.86, 0.5, -0.5, 0.86) * wp;
      float sastrugi = bdFbm(vec2(windUv.x * 0.14, windUv.y * 0.42) + warp * 0.6);
      float fineDrift = bdNoise(vec2(windUv.x * 0.6, windUv.y * 1.6));
      // Two incommensurate taps. One hex lattice on a near-white field reads as diamonds in the iso view.
      vec3 snowA = bdSampleHex(tBase, wp * 0.061, 0.35);
      vec3 snowB = bdSampleHex(tBase, wp * 0.157 + vec2(11.3, 4.8), 0.28);
      vec3 snowSample = mix(snowA, snowB, 0.5);
      vec3 snowShadow = vec3(0.62, 0.72, 0.84);
      vec3 snowSun = vec3(0.95, 0.97, 1.0);
      cBase = mix(snowShadow, snowSun, smoothstep(0.24, 0.82, sastrugi * 0.75 + macroA * 0.25));
      float ripple = bdNoise(vec2(wp.x * 0.6, wp.y * 4.7 + wp.x * 1.5) + warp * 3.0);
      cBase *= 0.9 + 0.08 * bdLuma(snowSample) + 0.12 * ripple;
      cBase = mix(cBase, vec3(0.36, 0.49, 0.66), (1.0 - smoothstep(0.2, 0.58, macroB)) * 0.4);
      hBase = 0.35 + sastrugi * 0.5 + fineDrift * 0.15 + ripple * 0.06;
      rBase = 0.62 - fineDrift * 0.12;
      // Strong enough that the 1.2 m mesh facets do not read through the snow.
      bBase = 0.4;
    } else {
      // LUSH EUROPEAN / SUBTROPICAL HILLSIDE GRASS & MOSS
      // Two incommensurate taps so a single tile lattice cannot survive on the meadow.
      vec3 grassA = bdSampleHex(tBase, wp * 0.15, 0.55);
      vec3 grassB = bdSampleHex(tBase, wp * 0.243 + vec2(4.7, 9.1), 0.55);
      vec3 grassSample = mix(grassA, grassB, 0.42);
      vec3 lush = uBiome > 0.5 ? vec3(0.11, 0.26, 0.105) : vec3(0.14, 0.23, 0.105);
      vec3 dryOchre = uBiome > 0.5 ? vec3(0.38, 0.39, 0.18) : vec3(0.32, 0.27, 0.125);
      vec3 mossDark = vec3(0.064, 0.125, 0.075);
      vec3 tint = mix(mossDark, mix(lush, dryOchre, smoothstep(0.35, 0.78, macroA)), smoothstep(0.2, 0.75, macroB));
      cBase = mix(grassSample * 1.12, tint * (0.65 + 0.75 * bdLuma(grassSample)), 0.52);
      float straw = smoothstep(0.48, 0.68, micro + (macroB - 0.52) * 0.46);
      cBase = mix(cBase, dryOchre, straw * 0.4) * (0.67 + 0.59 * micro);
      cBase *= 0.82 + 0.32 * bdNoise(wp * 6.4 + warp);
      // Relief follows continuous meadow noise. Hex luma would relight the tile borders.
      hBase = 0.28 + micro * 0.42 + bdLuma(grassSample) * 0.14;
      rBase = 0.94;
      bBase = 0.24;
    }
  }

  if (wStone > 0.01) {
    // WEATHERED GRANITE QUAY / POURED CONCRETE (zero square tiles, zero cartoon Voronoi cells!)
    vec3 st = bdSampleHex(tStone, wp * 0.14, 1.0);
    // Subtle organic hairline cracks via ridged domain-warped FBM
    float ridge1 = 1.0 - abs(bdFbm(wp * 0.34 + warp * 1.1) * 2.0 - 1.0);
    float hairline = pow(clamp(ridge1, 0.0, 1.0), 10.0);
    // Fine weathered mineral mottling + subtle masonry course grain
    vec3 warmGranite = uBiome > 1.5 ? vec3(0.45, 0.49, 0.54) : (uBiome > 0.5 ? vec3(0.43, 0.39, 0.33) : vec3(0.4, 0.38, 0.35));
    vec3 coolSlab = uBiome > 0.5 ? vec3(0.39, 0.4, 0.38) : vec3(0.34, 0.36, 0.39);
    vec3 mineral = mix(coolSlab, warmGranite, smoothstep(0.24, 0.78, macroA * 0.6 + macroB * 0.4));
    cStone = mix(st, mineral * (0.72 + 0.56 * bdLuma(st)), 0.62);
    vec2 paving = (wp + grit * 0.046) / vec2(3.6, 2.7);
    paving.x += 0.5 * mod(floor(paving.y), 2.0);
    vec2 jointDist = (0.5 - abs(fract(paving) - 0.5)) * vec2(3.6, 2.7);
    float joint = 1.0 - smoothstep(0.012, 0.065 + length(fwidth(wp)) * 0.3, min(jointDist.x, jointDist.y));
    joint *= (1.0 - smoothstep(0.14, 0.55, length(fwidth(wp)))) * (0.35 + 0.65 * micro);
    joint *= smoothstep(0.4, 0.82, wStone);
    cStone *= (0.76 + 0.34 * micro) * (0.87 + 0.2 * bdHash1(floor(paving))) * (1.0 - joint * 0.46);
    // Delicate weathered hairline cracks & humid moss pockets
    cStone = mix(cStone, cStone * 0.58, hairline * 0.48);
    if (uBiome < 1.5) {
      float mossPatch = smoothstep(0.64, 0.86, macroB) * smoothstep(0.45, 0.78, micro);
      cStone = mix(cStone, vec3(0.21, 0.29, 0.14), mossPatch * 0.35);
    }
    hStone = 0.52 + bdLuma(st) * 0.26 + micro * 0.14 - hairline * 0.18 - joint * 0.13;
    rStone = 0.84;
    bStone = 0.26;
  }

  if (wCobble > 0.01) {
    // EUROPEAN / COLONIAL COBBLESTONE PLAZA
    vec3 cb = bdSampleHex(tCobble, wp * 0.34, 0.35);
    float cbL = bdLuma(cb);
    vec3 warmTone = uBiome > 0.5 ? vec3(0.62, 0.56, 0.45) : vec3(0.48, 0.47, 0.45);
    cCobble = cb * mix(vec3(0.84, 0.86, 0.9), warmTone * 1.45, smoothstep(0.3, 0.72, macroA));
    cCobble *= (0.88 + 0.24 * macroB);
    hCobble = 0.42 + cbL * 0.55;
    #ifdef VENETIAN_PAVING
      // Offset trachyte masegni, with pale Istrian stone bands across the campo.
      vec2 slab = wp * vec2(0.92, 1.72);
      slab.x += 0.5 * mod(floor(slab.y), 2.0);
      vec2 edge = abs(fract(slab) - 0.5);
      float seam = smoothstep(0.44, 0.50, max(edge.x,edge.y));
      float vein = 0.74 + bdHash1(floor(slab)) * 0.36;
      vec2 campo = abs(wp - vec2(309.0,243.0));
      float inlay = 1.0 - smoothstep(0.12,0.22,min(abs(campo.x-38.0),abs(campo.y-16.0)));
      inlay *= step(campo.x,38.3) * step(campo.y,16.3);
      cCobble = mix(vec3(0.31,0.285,0.255),vec3(0.63,0.56,0.45),inlay)
        * vein * (0.72 + cbL * 0.7 + 0.16 * macroB) * (1.0 - seam * 0.32);
      // Tirali's pale longitudinal bands and repeated geometric panels follow
      // the narrowing space between the old and new Procuratie.
      float northSide = 447.0 + max(wp.y-49.0,0.0)*0.16;
      bool piazza = wp.x>=northSide && wp.x<484.0 && wp.y>=36.0 && wp.y<=99.0;
      bool piazzetta = wp.x>=484.0 && wp.x<=564.0 && wp.y>=36.0 && wp.y<=61.0;
      if (piazza || piazzetta) {
        vec2 pattern = piazza ? vec2((wp.x-northSide)/(484.0-northSide)*36.0,wp.y-36.0)
                              : vec2((wp.y-36.0)*1.44,wp.x-484.0);
        float offset = abs(pattern.x-18.0);
        vec2 bay = abs(vec2(offset-6.0, mod(pattern.y,9.0)-4.5));
        float frame = min(abs(bay.x-2.1),abs(bay.x-3.0));
        float crossbar = abs(bay.y-3.45);
        float diamond = abs(bay.x + bay.y*0.82 - 1.64);
        float band = min(min(frame,abs(offset-15.5)),min(diamond,bay.x<3.0 ? crossbar:10.0));
        float line = 1.0-smoothstep(0.13,0.2+fwidth(pattern.x)*0.45,band);
        cCobble = mix(vec3(.16,.164,.17),vec3(.82,.755,.63),line)
            * (0.8+0.6*cbL)*vein*(1.0-seam*0.24);
      }
      hCobble = 0.52 + cbL * 0.18 - 0.1 * seam;
    #endif
    rCobble = 0.76;
    bCobble = 0.38;
  }

  if (wDirt > 0.01) {
    if (uBiome > 1.5) {
      // ARCTIC PACKED SNOW & FROST-GRAVEL TRAIL (icy blue-slate compacted snow, never muddy brown!)
      vec3 dt = bdSampleHex(tDirt, wp * 0.18, 1.0);
      cDirt = mix(vec3(0.46, 0.53, 0.62), vec3(0.72, 0.78, 0.86), macroB * 0.65 + bdLuma(dt) * 0.35);
      cDirt *= (0.74 + 0.42 * micro);
      hDirt = 0.34 + bdLuma(dt) * 0.3 + micro * 0.16;
      rDirt = 0.76;
      bDirt = 0.22;
    } else {
      // PACKED EARTH / GRAVEL / MUDDY PATHS
      vec3 dt = bdSampleHex(tDirt, wp * 0.16, 1.0);
      vec3 umber = vec3(0.32, 0.23, 0.15);
      vec3 ochre = vec3(0.48, 0.38, 0.25);
      cDirt = mix(dt, mix(umber, ochre, macroB) * (0.7 + 0.6 * bdLuma(dt)), 0.48);
      cDirt *= (0.72 + 0.49 * micro) * (0.76 + 0.42 * bdNoise(wp * 5.1));
      hDirt = 0.25 + bdLuma(dt) * 0.4 + micro * 0.18;
      rDirt = 0.94;
      bDirt = 0.24;
    }
  }

  if (wPlanks > 0.01) {
    // HAND-PAINTED HARBOUR PIER TIMBER DECKING: crisp cross-pier weathered planks, butt joints & wood grain!
    float plankFreq = 2.6;
    float plankRow = floor(wp.y * plankFreq);
    float rowFrac = fract(wp.y * plankFreq);
    float rowRand = bdHash1(vec2(plankRow, 11.7));
    float buttCoord = wp.x * 0.24 + rowRand * 7.0;
    float boardId = floor(buttCoord);
    float buttFrac = fract(buttCoord);
    float boardTone = 0.78 + 0.36 * bdHash1(vec2(plankRow, boardId * 3.1));
    // Longitudinal wood grain streaks along each board
    float grain = bdFbm(vec2(wp.x * 1.2 + rowRand * 19.0, wp.y * 8.5));
    float seamZ = 1.0 - smoothstep(0.03, 0.11, min(rowFrac, 1.0 - rowFrac));
    float seamButt = 1.0 - smoothstep(0.008, 0.025, min(buttFrac, 1.0 - buttFrac));
    float seam = max(seamZ, seamButt * 0.85);
    vec3 cedar = vec3(0.46, 0.34, 0.22);
    vec3 driftwood = vec3(0.38, 0.33, 0.26);
    cPlanks = mix(driftwood, cedar, smoothstep(0.25, 0.78, macroA * 0.55 + grain * 0.45)) * boardTone;
    cPlanks *= (0.86 + 0.28 * grain);
    cPlanks = mix(cPlanks, vec3(0.11, 0.08, 0.05), seam * 0.72);
    hPlanks = 0.66 + grain * 0.18 - seam * 0.36;
    rPlanks = 0.84;
    bPlanks = 0.34;
  }

  if (wSpecial > 0.01) {
    if (uBiome > 1.5) {
      // GLACIAL FJORD ICE: jagged domain-warped sea-ice floes + snow-drifted pressure seams!
      vec2 iceWarp = vec2(bdFbm(wp * 0.09), bdFbm(wp * 0.09 + vec2(21.4, 9.2))) - 0.5;
      float f1 = bdVoronoiEdge(wp * 0.085 + iceWarp * 1.45);
      float crack1 = 1.0 - smoothstep(0.006, 0.042, f1);
      float ridgeFrost = 1.0 - smoothstep(0.03, 0.13, f1);
      vec3 deepIce = vec3(0.22, 0.4, 0.57);
      vec3 paleIce = vec3(0.64, 0.8, 0.91);
      vec3 frostWhite = vec3(0.92, 0.96, 1.0);
      cSpec = mix(deepIce, paleIce, smoothstep(0.2, 0.82, macroA * 0.55 + macroB * 0.45));
      float snowPatch = smoothstep(0.46, 0.78, bdFbm(wp * 0.13 + iceWarp * 1.1));
      cSpec = mix(cSpec, frostWhite, snowPatch * 0.62);
      cSpec = mix(cSpec, frostWhite * 0.96, ridgeFrost * 0.28);
      cSpec = mix(cSpec, vec3(0.12, 0.24, 0.38), crack1 * 0.62);
      hSpec = 0.48 - crack1 * 0.24 + snowPatch * 0.22;
      rSpec = mix(0.16, 0.64, snowPatch);
      bSpec = 0.3;
    } else {
      // WEATHERED POSTWAR ASPHALT BOULEVARD (smooth dark aggregate tarmac + subtle cracks, zero Voronoi cells!)
      vec3 asp = bdSampleHex(tStone, wp * 0.26, 1.0);
      float ridgeA = 1.0 - abs(bdFbm(wp * 0.48 + warp * 0.9) * 2.0 - 1.0);
      float tarCrack = pow(clamp(ridgeA, 0.0, 1.0), 12.0);
      vec3 darkTar = vec3(0.11, 0.12, 0.14);
      vec3 wornTar = vec3(0.21, 0.22, 0.23);
      cSpec = mix(darkTar, wornTar, bdLuma(asp) * 0.55 + macroB * 0.45);
      cSpec *= (0.9 + 0.2 * micro);
      cSpec = mix(cSpec, vec3(0.06, 0.06, 0.07), tarCrack * 0.55);
      hSpec = 0.5 + micro * 0.12 - tarCrack * 0.14;
      rSpec = 0.76;
      bSpec = 0.18;
    }
  }

  // Height-weighted blend (crisp natural material transitions instead of blurry linear smudges!)
  float depth = 0.42;
  float bB = wBase > 0.01 ? wBase + hBase * 0.5 : -1.0;
  float bS = wStone > 0.01 ? wStone + hStone * 0.5 : -1.0;
  float bC = wCobble > 0.01 ? wCobble + hCobble * 0.5 : -1.0;
  float bD = wDirt > 0.01 ? wDirt + hDirt * 0.5 : -1.0;
  float bP = wPlanks > 0.01 ? wPlanks + hPlanks * 0.5 : -1.0;
  float bX = wSpecial > 0.01 ? wSpecial + hSpec * 0.5 : -1.0;
  maxBlend = max(max(max(bB, bS), max(bC, bD)), max(bP, bX)) - depth;

  float kB = max(0.0, bB - maxBlend) * step(0.01, wBase);
  float kS = max(0.0, bS - maxBlend) * step(0.01, wStone);
  float kC = max(0.0, bC - maxBlend) * step(0.01, wCobble);
  float kD = max(0.0, bD - maxBlend) * step(0.01, wDirt);
  float kP = max(0.0, bP - maxBlend) * step(0.01, wPlanks);
  float kX = max(0.0, bX - maxBlend) * step(0.01, wSpecial);
  normW = max(kB + kS + kC + kD + kP + kX, 1e-4);

  col = (cBase * kB + cStone * kS + cCobble * kC + cDirt * kD + cPlanks * kP + cSpec * kX) / normW;
  totalH = (hBase * kB + hStone * kS + hCobble * kC + hDirt * kD + hPlanks * kP + hSpec * kX) / normW;
  roughAcc = (rBase * kB + rStone * kS + rCobble * kC + rDirt * kD + rPlanks * kP + rSpec * kX) / normW;
  bumpAcc = (bBase * kB + bStone * kS + bCobble * kC + bDirt * kD + bPlanks * kP + bSpec * kX) / normW;

  // SLOPE-DRIVEN CLIFF & EMBANKMENT ROCK EXPOSURE (makes hills, ridges, seawalls & ditches pop in 3D!)
  float slope = 1.0 - clamp(vBdWorldNorm.y, 0.0, 1.0);
  float cliffMask = smoothstep(0.08, 0.28, slope) * (1.0 - smoothstep(0.2, 0.6, wPlanks));
  if (cliffMask > 0.01) {
    vec2 rockUv = wp * 0.2 + vec2(0.0, vBdWorldPos.y * 0.45);
    vec3 rk = bdSampleHex(tRock, rockUv, 0.4);
    float strata = 0.72 + 0.28 * sin(vBdWorldPos.y * 5.2 + macroB * 4.5);
    vec3 rockTint = uBiome > 1.5 ? vec3(0.32, 0.37, 0.44) : (uBiome > 0.5 ? vec3(0.45, 0.42, 0.37) : vec3(0.38, 0.36, 0.33));
    vec3 cliffCol = mix(rk, rockTint * (0.65 + 0.7 * bdLuma(rk)), 0.45) * strata;
    // Snow clinging to upward ledges on Arctic cliffs
    if (uBiome > 1.5) {
      float ledgeSnow = smoothstep(0.55, 0.85, strata) * (1.0 - smoothstep(0.22, 0.45, slope));
      cliffCol = mix(cliffCol, vec3(0.86, 0.91, 0.97), ledgeSnow * 0.65);
    }
    col = mix(col, cliffCol, cliffMask);
    totalH = mix(totalH, bdLuma(rk) * 0.7 + strata * 0.3, cliffMask);
    roughAcc = mix(roughAcc, 0.88, cliffMask);
    bumpAcc = mix(bumpAcc, 0.42, cliffMask);
  }

  // Painted road / runway / quay markings (weathered paint in splat2.B)
  if (wMarking > 0.02) {
    float wearPaint = smoothstep(0.25, 0.65, micro);
    vec3 paintCol = uBiome > 1.5 ? vec3(0.82, 0.74, 0.42) : vec3(0.84, 0.8, 0.68);
    col = mix(col, paintCol, wMarking * (0.55 + 0.35 * wearPaint));
  }

  // Baked oil stains, wheel tracks, scorch marks (aoMap.B)
  float wearDark = aoData.b;
  if (wearDark > 0.02) {
    col *= (1.0 - wearDark * 0.46);
    roughAcc = mix(roughAcc, 0.45, wearDark * 0.5);
  }

  // Causal Shoreline & Puddle Wetness (aoMap.G + height near water level y=0)
  float wet = max(aoData.g, (1.0 - smoothstep(-0.05, 0.18, vBdWorldPos.y)) * (1.0 - smoothstep(0.2, 0.6, wPlanks)));
  if (wet > 0.01) {
    col *= mix(1.0, 0.54, wet);
    roughAcc = mix(roughAcc, 0.16, wet);
  }

  // Baked soft contact Ambient Occlusion (aoMap.R) + subtle macro elevation bounce
  vec2 localUv = wp / uPlayable;
  vec4 fleck = texture2D(tDetails, vec2(localUv.x, 1.0 - localUv.y));
  vec2 inset = min(wp, uPlayable - wp);
  float mask = fleck.a * smoothstep(0.0, 1.8, min(inset.x, inset.y));
  col = mix(col, fleck.rgb, mask);
  totalH += mask * (bdLuma(fleck.rgb) - 0.18) * 0.25;
  float bakedAo = mix(0.24, 1.0, aoData.r);
  float elevLift = clamp(0.92 + vBdWorldPos.y * 0.03, 0.82, 1.12);
  col *= bakedAo * elevLift;

  diffuseColor.rgb = col;
  bdRelief = totalH;
  bdRoughOut = roughAcc;
  bdBumpScale = bumpAcc;
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = clamp(bdRoughOut, 0.12, 0.98);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec3 dPosX = dFdx(vViewPosition);
  vec3 dPosY = dFdy(vViewPosition);
  vec3 r1 = cross(dPosY, normal);
  vec3 r2 = cross(normal, dPosX);
  float det = dot(dPosX, r1);
  if (abs(det) > 1e-6) {
    float hX = dFdx(bdRelief);
    float hY = dFdy(bdRelief);
    vec3 surfGrad = sign(det) * (hX * r1 + hY * r2);
    normal = normalize(abs(det) * normal - surfGrad * bdBumpScale);
  }
}`,
      );
  };

  mat.customProgramCacheKey = () => `bd-terrain-pbr-${weather}`;
  lib.track(mat);
  return mat;
};
