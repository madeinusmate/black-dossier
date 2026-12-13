import * as THREE from 'three';

export type PixelArtMode = 'off' | 'classic' | 'chunky';

export interface PixelGrade {
  saturation: number;
  contrast: number;
  /** Additive sRGB offsets, may be negative. */
  shadowTint: [number, number, number];
  highlightTint: [number, number, number];
}

export interface PixelPipeline {
  resize: (cssWidth: number, cssHeight: number, dpr: number, mode: PixelArtMode) => void;
  render: (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.OrthographicCamera) => void;
  setGrade: (grade: PixelGrade) => void;
  /** CSS pixels per art pixel (1 when pixel art is off). */
  getPixelScale: () => number;
  getVirtualSize: () => { width: number; height: number };
  isActive: () => boolean;
  dispose: () => void;
}

const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const POST_FRAG = /* glsl */ `
#define toneMappingExposure uExposure
${THREE.ShaderChunk.tonemapping_pars_fragment}
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform float uNear;
uniform float uFar;
uniform float uOutline;
uniform float uLevels;
uniform float uSaturation;
uniform float uContrast;
uniform float uSharpen;
uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;
varying vec2 vUv;

uniform float uUnitOutline;

float viewDepth(vec2 uv) {
  return uNear + texture2D(tDepth, uv).x * (uFar - uNear);
}

// Character materials write alpha 0.5; everything else is opaque
float unitAt(vec2 uv) {
  return step(texture2D(tColor, uv).a, 0.75);
}

float bayer2(vec2 a) {
  a = floor(a);
  return fract(dot(a, vec2(0.5, a.y * 0.75)));
}
float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

vec3 toSrgb(vec3 c) {
  return mix(c * 12.92, pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055, step(0.0031308, c));
}

void main() {
  vec2 dx = vec2(uTexel.x, 0.0);
  vec2 dy = vec2(0.0, uTexel.y);
  vec3 c = texture2D(tColor, vUv).rgb;
  vec3 n = texture2D(tColor, vUv + dx).rgb + texture2D(tColor, vUv - dx).rgb
         + texture2D(tColor, vUv + dy).rgb + texture2D(tColor, vUv - dy).rgb;
  c += clamp((c - n * 0.25) * uSharpen, -c * 0.32, vec3(0.1));

  vec3 col = toSrgb(clamp(ACESFilmicToneMapping(c), 0.0, 1.0));
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5;
  col += mix(uShadowTint, uHighlightTint, smoothstep(0.15, 0.85, lum));

  // Optional soft ink on large depth steps (off for painted scenery)
  float d = viewDepth(vUv);
  float dn = min(min(viewDepth(vUv + dx), viewDepth(vUv - dx)), min(viewDepth(vUv + dy), viewDepth(vUv - dy)));
  float edge = smoothstep(0.35, 0.9, d - dn);
  col = mix(col, col * vec3(0.16, 0.13, 0.11), edge * uOutline);

  // Sprite rim: one dark pixel around every soldier, like hand-cleaned unit sprites
  float selfUnit = unitAt(vUv);
  float nearUnit = max(max(unitAt(vUv + dx), unitAt(vUv - dx)), max(unitAt(vUv + dy), unitAt(vUv - dy)));
  col = mix(col, vec3(0.055, 0.042, 0.03), nearUnit * (1.0 - selfUnit) * uUnitOutline);

  float b = bayer4(gl_FragCoord.xy);
  col = floor(clamp(col, 0.0, 1.0) * (uLevels - 1.0) + b) / (uLevels - 1.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

const BLIT_FRAG = /* glsl */ `
uniform sampler2D tPost;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(texture2D(tPost, vUv).rgb, 1.0);
}
`;

const MODE_TARGET_ROWS: Record<Exclude<PixelArtMode, 'off'>, number> = {
  classic: 840,
  chunky: 330,
};

export const createPixelPipeline = (): PixelPipeline => {
  let mode: PixelArtMode = 'classic';
  let vw = 2;
  let vh = 2;
  let pixelScale = 1;

  const depthTexture = new THREE.DepthTexture(2, 2, THREE.UnsignedInt248Type);
  depthTexture.format = THREE.DepthStencilFormat;
  depthTexture.minFilter = THREE.NearestFilter;
  depthTexture.magFilter = THREE.NearestFilter;
  const rtScene = new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.HalfFloatType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
    stencilBuffer: true,
    depthTexture,
  });
  const rtPost = new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.UnsignedByteType,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: false,
  });

  const quadGeo = new THREE.BufferGeometry();
  quadGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const postMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: POST_FRAG,
    uniforms: {
      tColor: { value: rtScene.texture },
      tDepth: { value: depthTexture },
      uTexel: { value: new THREE.Vector2(0.5, 0.5) },
      uNear: { value: 1 },
      uFar: { value: 260 },
      uOutline: { value: 0 },
      uUnitOutline: { value: 0.9 },
      uLevels: { value: 26 },
      uSaturation: { value: 1.12 },
      uContrast: { value: 1.06 },
      uSharpen: { value: 0.22 },
      uShadowTint: { value: new THREE.Vector3(-0.012, -0.004, 0.018) },
      uHighlightTint: { value: new THREE.Vector3(0.02, 0.012, -0.012) },
      uExposure: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const blitMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: BLIT_FRAG,
    uniforms: { tPost: { value: rtPost.texture } },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const postScene = new THREE.Scene();
  const postQuad = new THREE.Mesh(quadGeo, postMat);
  postQuad.frustumCulled = false;
  postScene.add(postQuad);
  const blitScene = new THREE.Scene();
  const blitQuad = new THREE.Mesh(quadGeo, blitMat);
  blitQuad.frustumCulled = false;
  blitScene.add(blitQuad);

  const resize = (cssWidth: number, cssHeight: number, _dpr: number, nextMode: PixelArtMode): void => {
    mode = nextMode;
    if (mode === 'off') {
      pixelScale = 1;
      return;
    }
    pixelScale = Math.max(mode === 'classic' ? 1 : 2, Math.round(cssHeight / MODE_TARGET_ROWS[mode]));
    vw = Math.max(2, Math.round(cssWidth / pixelScale));
    vh = Math.max(2, Math.round(cssHeight / pixelScale));
    rtScene.setSize(vw, vh);
    rtPost.setSize(vw, vh);
    (postMat.uniforms.uTexel!.value as THREE.Vector2).set(1 / vw, 1 / vh);
    postMat.uniforms.uLevels!.value = mode === 'chunky' ? 28 : 64;
  };

  const render = (renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.OrthographicCamera): void => {
    if (mode === 'off') {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    postMat.uniforms.uNear!.value = camera.near;
    postMat.uniforms.uFar!.value = camera.far;
    postMat.uniforms.uExposure!.value = renderer.toneMappingExposure;
    renderer.setRenderTarget(rtScene);
    renderer.render(scene, camera);
    if (pixelScale === 1 && renderer.getPixelRatio() === 1) {
      renderer.setRenderTarget(null);
      renderer.render(postScene, quadCam);
      return;
    }
    renderer.setRenderTarget(rtPost);
    renderer.render(postScene, quadCam);
    renderer.setRenderTarget(null);
    renderer.render(blitScene, quadCam);
  };

  const setGrade = (grade: PixelGrade): void => {
    postMat.uniforms.uSaturation!.value = grade.saturation;
    postMat.uniforms.uContrast!.value = grade.contrast;
    (postMat.uniforms.uShadowTint!.value as THREE.Vector3).set(...grade.shadowTint);
    (postMat.uniforms.uHighlightTint!.value as THREE.Vector3).set(...grade.highlightTint);
  };

  return {
    resize,
    render,
    setGrade,
    getPixelScale: () => pixelScale,
    getVirtualSize: () => ({ width: vw, height: vh }),
    isActive: () => mode !== 'off',
    dispose: () => {
      rtScene.dispose();
      rtPost.dispose();
      depthTexture.dispose();
      quadGeo.dispose();
      postMat.dispose();
      blitMat.dispose();
    },
  };
};
