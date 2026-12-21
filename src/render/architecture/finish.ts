import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { MaterialLibrary } from '../materials';
import type { ArchitectureElement } from './types';

type Finish = 'solid' | 'box' | 'soil';
const finishes = new WeakMap<MaterialLibrary, Map<string, THREE.MeshStandardMaterial>>();

function surface(lib: MaterialLibrary, source: THREE.MeshStandardMaterial, kind: Finish) {
  let cache = finishes.get(lib);
  if (!cache) {
    cache = new Map();
    finishes.set(lib, cache);
  }
  const key = source.uuid + kind;
  const cached = cache.get(key);
  if (cached) return cached;
  const mat = lib.track(source.clone());
  cache.set(key, mat);
  // Dark authored tints already describe the intended surface colour.
  // Preserve the texture's grain without multiplying two dark albedos.
  const tint = 1 - Math.max(mat.color.r, mat.color.g, mat.color.b);
  const grain = lib.texture('plaster');
  if (kind === 'soil') {
    mat.transparent = true;
    mat.depthWrite = false;
  }
  mat.customProgramCacheKey = () => 'architecture-' + kind;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grainMap = { value: grain };
    shader.uniforms.tintWeight = { value: tint };
    const varyings = 'varying vec3 vSurface; varying vec4 vMargins;\n';
    shader.vertexShader =
      varyings +
      (kind === 'solid' ? '' : 'attribute vec4 margins;\n') +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 localPoint = vec4(position, 1.);
        #ifdef USE_INSTANCING
          localPoint = instanceMatrix * localPoint;
        #endif
        vSurface = (modelMatrix * localPoint).xyz;
        vMargins = ${kind === 'solid' ? 'vec4(1.)' : 'margins'};
      `,
      );
    shader.fragmentShader =
      varyings +
      'uniform sampler2D grainMap; uniform float tintWeight;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          vec3 texel = texture2D(map, vMapUv).rgb;
          diffuseColor.rgb *= mix(texel, 0.46 + 0.84 * texel, tintWeight);
        #endif
        // Oblique projection keeps the patina continuous across adjoining courses.
        vec2 patinaUV = vSurface.xz + vSurface.y * vec2(.57, -.81);
        float grain = texture2D(grainMap, patinaUV * .39).g;
        float stain = texture2D(grainMap, patinaUV * .103).r;
        float edge = min(min(vMargins.x, vMargins.y), min(vMargins.z, vMargins.w));
        float wear = 1. - smoothstep(.0, .028 + .012 * stain, edge);
        diffuseColor.rgb *= clamp(.82 + .29 * grain + .18 * stain, .82, 1.12);
        ${
          kind === 'soil'
            ? `
          diffuseColor.a *= smoothstep(.015, .42, edge + .52 * (stain - .5));
        `
            : `
          diffuseColor.rgb += wear * (.012 + .08 * diffuseColor.rgb);
        `
        }
      `,
      );
  };
  return mat;
}

// Interpolate physical distances to the four edges independently of the UV
// tile size. Only regular six-face boxes have this vertex layout.
function boxMargins(geo: THREE.BoxGeometry) {
  const { width: w, height: h, depth: d } = geo.parameters;
  const margins = new THREE.BufferAttribute(new Float32Array(24 * 4), 4);
  for (let i = 0; i < 24; i++) {
    const u = i < 8 ? d : w;
    const v = i >= 8 && i < 16 ? d : h;
    margins.setXYZW(i, i & 1 ? u : 0, i & 1 ? 0 : u, i & 2 ? v : 0, i & 2 ? 0 : v);
  }
  geo.setAttribute('margins', margins);
}

export function buildArchitecture(element: ArchitectureElement, lib: MaterialLibrary) {
  const model = element.build(lib);
  const { w, d } = element.footprint;
  // Turn around the footprint centre so the decorated side faces the initial camera.
  if (element.front === '-z') {
    model.rotation.y += Math.PI;
    model.position.set(w, 0, d);
  }
  model.updateMatrixWorld(true);
  const root = new THREE.Group();
  root.add(model);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const remove: THREE.Mesh[] = [];
  model.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || !(mesh.material instanceof THREE.MeshStandardMaterial)) return;
    const source = mesh.material;
    if (source.transparent || source.emissive.getHex() !== 0) return;
    const geo = mesh.geometry;
    const box =
      geo instanceof THREE.BoxGeometry &&
      geo.getAttribute('position').count === 24 &&
      !(mesh instanceof THREE.InstancedMesh) &&
      mesh.children.length === 0 &&
      !geo.attributes.color &&
      geo.index &&
      mesh.matrixWorld.determinant() > 0;
    const soil =
      box &&
      source.map === lib.texture('dirt') &&
      geo.parameters.height <= 0.12 &&
      geo.parameters.width > w * 0.7 &&
      geo.parameters.depth > d * 0.7 &&
      mesh.matrixWorld.elements[13] < 0.12;
    mesh.receiveShadow = true;

    if (!box) {
      mesh.castShadow = true;
      mesh.material = surface(lib, source, 'solid');
      return;
    }
    const mat = surface(lib, source, soil ? 'soil' : 'box');
    const part = geo.clone().applyMatrix4(mesh.matrixWorld);
    boxMargins(part);
    const batch = batches.get(mat) ?? [];
    batch.push(part);
    batches.set(mat, batch);
    remove.push(mesh);
  });
  for (const mesh of remove) mesh.removeFromParent();
  for (const [mat, parts] of batches) {
    const geo = parts.length === 1 ? parts[0]! : mergeGeometries(parts)!;
    const mesh = new THREE.Mesh(lib.track(geo), mat);
    mesh.receiveShadow = true;
    geo.computeBoundingBox();
    mesh.castShadow = !mat.transparent && geo.boundingBox!.max.y > 0.12;
    root.add(mesh);
  }
  return root;
}
