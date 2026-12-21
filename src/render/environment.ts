import { bridge as bornholmerBridge } from './districts/bornholmer';
import { archiveWagon } from './districts/chop';
import { cane, transporter } from './districts/cuba';
import { damFace } from './districts/bratsk';
import { terraces } from './districts/algiers';
import { districts } from './districts';
import { districtKit, hut } from './districts/kit';
import { buildMonument, parishTower, squareDetails, taperVecchie } from './venice/landmarks';
import type { Monument } from '../missions/districts/veniceSquares';
import { closedBlock, furnishRoom } from './venice/interiors';
import { buildTide } from './venice/tide';
import { buildCanals } from './venice/canals';
import { buildHouses, planHouses } from './venice/houses';
import { venetianSurfaces } from './venice/surfaces';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getSearchlightFootprint, isLightGroupPowered } from '../sim/collision';
import { getDoorSegment } from '../sim/math';
import {
  FLOOR_HEIGHT,
  type BuildingDef,
  type DoorEntity,
  type FloorId,
  type FloorLink,
  type FloorZone,
  type InteractableEntity,
  type LightSourceDef,
  type MissionDefinition,
  type PropDef,
  type VehicleEntity,
  type WallSegment,
  type WorldState,
} from '../sim/types';
import type { PropSpriteName, TextureKey } from './assets';
import { type MaterialLibrary, worldUvBox } from './materials';
import { markUnitPixels } from './characters';
import { convertToShadowCaster, createPaintedSpriteFactory, spriteForProp } from './paintedSprites';
import { createRng } from '../sim/rng';
import { buildPropVisual, buildWireBetween, type PropVisual } from './props';
import { architectureById } from './architecture/catalog';
import { fillViewQuaternion, ISO_VIEW_QUATERNION } from './isoCamera';
import { getTerrainField, sampleShoreDistance, sampleTerrainHeight, shoreDressing, WORLD_MARGIN } from './terrain';

export type BuildingViewState = 'exterior' | 'upper' | 'ground';

export interface BuildingVisual {
  def: BuildingDef;
  hasWalls: boolean;
  hasUpperInterior: boolean;
  hasRoofDeck: boolean;
  floorGroups: Map<FloorId, THREE.Group>;
  windowGroups: Map<FloorId, THREE.Group>;
  roof: THREE.Group | null;
  upperSlab: THREE.Group | null;
  roofDeck: THREE.Group | null;
  windowMat: THREE.MeshStandardMaterial;
  lightGroupId: string | undefined;
  state: BuildingViewState;
}

interface DoorVisual {
  door: DoorEntity;
  leaves: Array<{ pivot: THREE.Group; sign: number }>;
  woodMat: THREE.Material;
  steelMat: THREE.Material;
  lockLamp: THREE.Object3D;
  lockBadge: THREE.Object3D;
  badgeSpin: number;
  openAmount: number;
}

interface InteractableVisual {
  object: THREE.Group;
  update: (inter: InteractableEntity, time: number) => void;
}

interface VehicleVisual {
  object: THREE.Group;
  update: (veh: VehicleEntity, time: number) => void;
}

interface SearchlightVisual {
  light: LightSourceDef;
  spot: THREE.SpotLight;
  beam: THREE.Mesh;
  beamMat: THREE.ShaderMaterial;
  pool: THREE.Mesh;
  housing: THREE.Object3D | null;
}

export interface EnvironmentVisual {
  root: THREE.Group;
  buildings: BuildingVisual[];
  looseWalls: Map<string, THREE.Object3D>;
  props: PropVisual[];
  lamps: Array<{ bulb: THREE.MeshStandardMaterial; lightId: string | null }>;
  interactables: Map<string, InteractableVisual>;
  vehicles: Map<string, VehicleVisual>;
  update: (world: WorldState, time: number, dt: number) => void;
  setViewYaw: (yaw: number) => void;
}

const OVERHANG = 0.45;

const wallTextureFor = (material: BuildingDef['wallMaterial'] | WallSegment['material']): TextureKey => {
  switch (material) {
    case 'brick':
      return 'brick';
    case 'plaster':
      return 'plaster';
    case 'planks':
    case 'wood':
      return 'planks';
    case 'metal':
      return 'corrugated';
    default:
      return 'concrete';
  }
};

const defaultWallMaterial = (b: BuildingDef): NonNullable<BuildingDef['wallMaterial']> => {
  if (b.wallMaterial) return b.wallMaterial;
  switch (b.style) {
    case 'harbour_warehouse':
    case 'mietskaserne':
    case 'rail_shed':
      return 'brick';
    case 'guardhouse':
    case 'colonial_shophouse':
    case 'civic_block':
    case 'casbah':
      return 'plaster';
    case 'plattenbau':
    case 'pump_hall':
    case 'dam_hall':
      return 'concrete';
    case 'calle':
    case 'ringstrasse':
    case 'ring_hall':
    case 'stalinist':
      return 'plaster';
    case 'pit_shed':
    case 'sugar_mill':
      return 'brick';
    case 'watchtower':
      return 'planks';
    default:
      return 'concrete';
  }
};

const roofTextureFor = (b: BuildingDef): TextureKey => {
  switch (b.roofMaterial) {
    case 'slate':
      return 'roof_slate';
    case 'tiles':
      return 'roof_tiles';
    case 'corrugated':
      return 'corrugated';
    default:
      return 'concrete';
  }
};

const isExteriorWall = (w: WallSegment, b: BuildingDef): boolean => {
  const tol = 0.4;
  const onX0 = Math.abs(w.x1 - b.x) < tol && Math.abs(w.x2 - b.x) < tol;
  const onX1 = Math.abs(w.x1 - (b.x + b.w)) < tol && Math.abs(w.x2 - (b.x + b.w)) < tol;
  const onZ0 = Math.abs(w.z1 - b.z) < tol && Math.abs(w.z2 - b.z) < tol;
  const onZ1 = Math.abs(w.z1 - (b.z + b.d)) < tol && Math.abs(w.z2 - (b.z + b.d)) < tol;
  return onX0 || onX1 || onZ0 || onZ1;
};

const placeGeo = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rotY: number): THREE.BufferGeometry => {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
    new THREE.Vector3(1, 1, 1),
  );
  return geo.applyMatrix4(m);
};

const wallBoxGeo = (w: WallSegment, height: number, yBase: number, tile: number, endInset = 0): THREE.BufferGeometry => {
  const len = Math.max(0.25, Math.hypot(w.x2 - w.x1, w.z2 - w.z1) - endInset * 2);
  const ang = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
  const geo = worldUvBox(len, height, Math.max(0.18, w.thickness), tile);
  return placeGeo(geo, (w.x1 + w.x2) / 2, yBase + height / 2, (w.z1 + w.z2) / 2, -ang);
};

const mergeInto = (
  parent: THREE.Object3D,
  geos: THREE.BufferGeometry[],
  mat: THREE.Material,
  lib: MaterialLibrary,
  opts: { cast?: boolean; receive?: boolean } = {},
): THREE.Mesh | null => {
  if (geos.length === 0) return null;
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return null;
  lib.track(merged);
  const mesh = new THREE.Mesh(merged, mat);
  mesh.castShadow = opts.cast ?? true;
  mesh.receiveShadow = opts.receive ?? true;
  parent.add(mesh);
  return mesh;
};

// Builds a roof face as a quad/triangle with planar UVs aligned to its eave axis.
const roofFace = (pts: THREE.Vector3[], eaveAxis: 'x' | 'z', tile: number): THREE.BufferGeometry => {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3): void => {
    for (const p of [a, b, c]) {
      positions.push(p.x, p.y, p.z);
      if (eaveAxis === 'x') uvs.push(p.x / tile, (p.z + p.y * 0.6) / tile);
      else uvs.push(p.z / tile, (p.x + p.y * 0.6) / tile);
    }
  };
  if (pts.length === 4) {
    tri(pts[0]!, pts[1]!, pts[2]!);
    tri(pts[0]!, pts[2]!, pts[3]!);
  } else {
    tri(pts[0]!, pts[1]!, pts[2]!);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
};

const buildPitchedRoof = (
  lib: MaterialLibrary,
  b: BuildingDef,
  top: number,
  style: 'gable' | 'hip',
  snowy: boolean,
): THREE.Group => {
  const g = new THREE.Group();
  const x0 = b.x - OVERHANG;
  const x1 = b.x + b.w + OVERHANG;
  const z0 = b.z - OVERHANG;
  const z1 = b.z + b.d + OVERHANG;
  const alongX = b.w >= b.d;
  const span = alongX ? z1 - z0 : x1 - x0;
  const h = Math.min(3.4, span * 0.32);
  const y0 = top - 0.05;
  const yr = y0 + h;
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const faces: THREE.BufferGeometry[] = [];
  const gables: THREE.BufferGeometry[] = [];
  const tile = 2.6;

  if (alongX) {
    const zc = (z0 + z1) / 2;
    const inset = style === 'hip' ? (z1 - z0) / 2 : 0;
    const rx0 = Math.min(x0 + inset, (x0 + x1) / 2);
    const rx1 = Math.max(x1 - inset, (x0 + x1) / 2);
    faces.push(roofFace([V(x0, y0, z0), V(x1, y0, z0), V(rx1, yr, zc), V(rx0, yr, zc)], 'x', tile));
    faces.push(roofFace([V(x1, y0, z1), V(x0, y0, z1), V(rx0, yr, zc), V(rx1, yr, zc)], 'x', tile));
    if (style === 'hip') {
      faces.push(roofFace([V(x0, y0, z1), V(x0, y0, z0), V(rx0, yr, zc)], 'z', tile));
      faces.push(roofFace([V(x1, y0, z0), V(x1, y0, z1), V(rx1, yr, zc)], 'z', tile));
    } else {
      gables.push(roofFace([V(b.x, y0, b.z), V(b.x, y0, b.z + b.d), V(b.x, yr - h * (OVERHANG / (span / 2)), zc)], 'z', 2.5));
      gables.push(roofFace([V(b.x + b.w, y0, b.z + b.d), V(b.x + b.w, y0, b.z), V(b.x + b.w, yr - h * (OVERHANG / (span / 2)), zc)], 'z', 2.5));
    }
  } else {
    const xc = (x0 + x1) / 2;
    const inset = style === 'hip' ? (x1 - x0) / 2 : 0;
    const rz0 = Math.min(z0 + inset, (z0 + z1) / 2);
    const rz1 = Math.max(z1 - inset, (z0 + z1) / 2);
    faces.push(roofFace([V(x0, y0, z1), V(x0, y0, z0), V(xc, yr, rz0), V(xc, yr, rz1)], 'z', tile));
    faces.push(roofFace([V(x1, y0, z0), V(x1, y0, z1), V(xc, yr, rz1), V(xc, yr, rz0)], 'z', tile));
    if (style === 'hip') {
      faces.push(roofFace([V(x0, y0, z0), V(x1, y0, z0), V(xc, yr, rz0)], 'x', tile));
      faces.push(roofFace([V(x1, y0, z1), V(x0, y0, z1), V(xc, yr, rz1)], 'x', tile));
    } else {
      gables.push(roofFace([V(b.x + b.w, y0, b.z), V(b.x, y0, b.z), V(xc, yr - h * (OVERHANG / (span / 2)), b.z)], 'x', 2.5));
      gables.push(roofFace([V(b.x, y0, b.z + b.d), V(b.x + b.w, y0, b.z + b.d), V(xc, yr - h * (OVERHANG / (span / 2)), b.z + b.d)], 'x', 2.5));
    }
  }

  const baseRoof = snowy
    ? lib.standard('snow', { roughness: 1 })
    : lib.standard(roofTextureFor(b), { roughness: 0.85, metalness: b.roofMaterial === 'corrugated' ? 0.35 : 0.02 });
  const roofMat = snowy ? baseRoof : weatherRoofMaterial(baseRoof, y0, yr, Math.abs(Math.round(b.x * 7 + b.z * 3)));
  if (roofMat !== baseRoof) lib.track(roofMat);
  const merged = mergeGeometries(faces, false);
  faces.forEach((f) => f.dispose());
  if (merged) {
    lib.track(merged);
    const mesh = new THREE.Mesh(merged, roofMat);
    (mesh.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  if (gables.length > 0) {
    const gm = lib.standard(wallTextureFor(defaultWallMaterial(b)), { roughness: 0.9 });
    const mergedG = mergeGeometries(gables, false);
    gables.forEach((f) => f.dispose());
    if (mergedG) {
      lib.track(mergedG);
      const mesh = new THREE.Mesh(mergedG, gm);
      (mesh.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      mesh.castShadow = true;
      g.add(mesh);
    }
  }

  // Chimneys and ridge cap
  const brick = lib.standard('brick', { roughness: 0.9 });
  const chimneyCount = b.w * b.d > 200 ? 2 : 1;
  for (let i = 0; i < chimneyCount; i++) {
    const cx = b.x + b.w * (0.3 + i * 0.4);
    const cz = b.z + b.d * (0.35 + i * 0.25);
    const geo = worldUvBox(0.7, h + 1.0, 0.7, 2);
    lib.track(geo);
    const m = new THREE.Mesh(geo, brick);
    m.position.set(cx, y0 + (h + 1.0) / 2, cz);
    m.castShadow = true;
    g.add(m);
  }
  const ridgeLen = alongX ? x1 - x0 : z1 - z0;
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(alongX ? ridgeLen - (style === 'hip' ? (z1 - z0) : 0) : 0.22, 0.16, alongX ? 0.22 : ridgeLen - (style === 'hip' ? (x1 - x0) : 0)),
    lib.color('#2b2724', { roughness: 0.8 }),
  );
  lib.track(ridge.geometry);
  ridge.position.set((x0 + x1) / 2, yr + 0.04, (z0 + z1) / 2);
  if (ridge.geometry.parameters.width > 0.05 && ridge.geometry.parameters.depth > 0.05) g.add(ridge);

  // Fascia boards give the eaves a crisp painted edge
  const fascia: THREE.BufferGeometry[] = [
    placeGeo(new THREE.BoxGeometry(x1 - x0 + 0.1, 0.18, 0.08), (x0 + x1) / 2, y0 - 0.06, z0, 0),
    placeGeo(new THREE.BoxGeometry(x1 - x0 + 0.1, 0.18, 0.08), (x0 + x1) / 2, y0 - 0.06, z1, 0),
    placeGeo(new THREE.BoxGeometry(0.08, 0.18, z1 - z0 + 0.1), x0, y0 - 0.06, (z0 + z1) / 2, 0),
    placeGeo(new THREE.BoxGeometry(0.08, 0.18, z1 - z0 + 0.1), x1, y0 - 0.06, (z0 + z1) / 2, 0),
  ];
  mergeInto(g, fascia, lib.color(snowy ? '#e6ecf2' : '#3a2a1e', { roughness: 0.85 }), lib, { cast: false });
  return g;
};

/** Hand-weathered roofing: patchy tone, darker eaves, a lighter worn ridge, and visible tile courses. */
const weatherRoofMaterial = (mat: THREE.MeshStandardMaterial, eaveY: number, ridgeY: number, seed: number): THREE.MeshStandardMaterial => {
  const m = mat.clone();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uEaveY = { value: eaveY };
    shader.uniforms.uRidgeY = { value: ridgeY };
    shader.uniforms.uSeed = { value: seed % 97 };
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vBdWorld;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvBdWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `varying vec3 vBdWorld;
uniform float uEaveY;
uniform float uRidgeY;
uniform float uSeed;
float bdHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float bdNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(bdHash(i), bdHash(i + vec2(1.0, 0.0)), f.x), mix(bdHash(i + vec2(0.0, 1.0)), bdHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  float t = clamp((vBdWorld.y - uEaveY) / max(0.1, uRidgeY - uEaveY), 0.0, 1.0);
  vec2 p = vBdWorld.xz * 0.45 + uSeed;
  float patches = bdNoise(p) * 0.6 + bdNoise(p * 2.7) * 0.4;
  float course = 1.0 - 0.14 * step(0.78, fract(vBdWorld.y * 3.1));
  float eaves = mix(0.72, 1.0, smoothstep(0.0, 0.18, t));
  float ridgeWear = 1.0 + 0.12 * smoothstep(0.86, 1.0, t);
  diffuseColor.rgb *= (0.86 + patches * 0.28) * course * eaves * ridgeWear;
}`,
      );
  };
  m.customProgramCacheKey = () => 'bd-weathered-roof';
  return m;
};

const buildFlatRoof = (
  lib: MaterialLibrary,
  rect: { x: number; z: number; w: number; d: number },
  top: number,
  snowy: boolean,
  withDetails: boolean,
  tint?: string,
): THREE.Group => {
  const g = new THREE.Group();
  const slabMat = lib.standard('concrete', { tint: snowy ? '#cfd6de' : tint ?? '#9a9a94', roughness: 0.95 });
  const slab = worldUvBox(rect.w + 0.3, 0.3, rect.d + 0.3, 3.5);
  lib.track(slab);
  const slabMesh = new THREE.Mesh(slab, slabMat);
  slabMesh.position.set(rect.x + rect.w / 2, top - 0.15, rect.z + rect.d / 2);
  slabMesh.receiveShadow = true;
  slabMesh.castShadow = true;
  g.add(slabMesh);

  const parapets: THREE.BufferGeometry[] = [];
  const ph = 0.55;
  const t = 0.25;
  parapets.push(placeGeo(worldUvBox(rect.w + 0.3, ph, t, 2.5), rect.x + rect.w / 2, top + ph / 2, rect.z - 0.02, 0));
  parapets.push(placeGeo(worldUvBox(rect.w + 0.3, ph, t, 2.5), rect.x + rect.w / 2, top + ph / 2, rect.z + rect.d + 0.02, 0));
  parapets.push(placeGeo(worldUvBox(t, ph, rect.d + 0.3, 2.5), rect.x - 0.02, top + ph / 2, rect.z + rect.d / 2, 0));
  parapets.push(placeGeo(worldUvBox(t, ph, rect.d + 0.3, 2.5), rect.x + rect.w + 0.02, top + ph / 2, rect.z + rect.d / 2, 0));
  mergeInto(g, parapets, lib.standard('concrete', { tint: snowy ? '#e6ebf0' : tint ?? '#8c8b84' }), lib);

  if (snowy) {
    const snow = worldUvBox(rect.w - 0.2, 0.12, rect.d - 0.2, 6);
    lib.track(snow);
    const sm = new THREE.Mesh(snow, lib.standard('snow', { roughness: 1 }));
    sm.position.set(rect.x + rect.w / 2, top + 0.06, rect.z + rect.d / 2);
    sm.receiveShadow = true;
    g.add(sm);
  }

  if (withDetails) {
    const metal = lib.color('#5c6063', { roughness: 0.5, metalness: 0.5 });
    const vents: THREE.BufferGeometry[] = [];
    const n = Math.max(2, Math.floor((rect.w * rect.d) / 90));
    for (let i = 0; i < n; i++) {
      const vx = rect.x + rect.w * (0.2 + ((i * 0.37) % 0.6));
      const vz = rect.z + rect.d * (0.25 + ((i * 0.53) % 0.5));
      vents.push(placeGeo(new THREE.BoxGeometry(1.0, 0.7, 0.8), vx, top + 0.35, vz, i * 0.4));
      vents.push(placeGeo(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 8), vx + 1.0, top + 0.6, vz + 0.2, 0));
    }
    mergeInto(g, vents, metal, lib);
  }
  return g;
};

// Cornice, string course, clock, and tram-shed canopy. These sit on the wall
// group, so a cut building still loses them with the floor.
const addStoreyDress = (lib: MaterialLibrary, b: BuildingDef, group: THREE.Group, postH: number): void => {
  if (b.style === 'plattenbau') {
    const seamMat = lib.color('#d7d4cd', { roughness: 0.9 });
    for (const frac of [0.36, 0.68]) {
      const seam = new THREE.Mesh(worldUvBox(b.w + 0.1, 0.1, b.d + 0.1, 3), seamMat);
      lib.track(seam.geometry);
      seam.position.set(b.x + b.w / 2, postH * frac, b.z + b.d / 2);
      group.add(seam);
    }
    return;
  }
  if (b.style === 'pump_hall') {
    const pipeMat = lib.color('#6d5c48', { roughness: 0.4, metalness: 0.55 });
    const alongX = b.w >= b.d;
    const length = (alongX ? b.w : b.d) * 0.72;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, length, 10), pipeMat);
    lib.track(pipe.geometry);
    if (alongX) pipe.rotation.z = Math.PI / 2;
    else pipe.rotation.x = Math.PI / 2;
    pipe.position.set(alongX ? b.x + b.w / 2 : b.x - 0.4, 2.15, alongX ? b.z - 0.4 : b.z + b.d / 2);
    group.add(pipe);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.6, 12), lib.color('#8a7b68', { roughness: 0.65, metalness: 0.25 }));
    lib.track(stack.geometry);
    stack.position.set(b.x + b.w * 0.72, postH + 1.1, b.z + b.d * 0.28);
    stack.castShadow = true;
    group.add(stack);
    return;
  }
  if (b.style === 'dam_hall') {
    const steel = lib.color('#3e4a52', { roughness: 0.35, metalness: 0.65 });
    const alongX = b.w >= b.d;
    const span = alongX ? b.w : b.d;
    const y = postH + 1.7;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(alongX ? span + 1.4 : 0.32, 0.26, alongX ? 0.32 : span + 1.4), steel);
    lib.track(beam.geometry);
    beam.position.set(alongX ? b.x + b.w / 2 : b.x + b.w + 1.5, y, alongX ? b.z + b.d + 1.5 : b.z + b.d / 2);
    beam.castShadow = true;
    group.add(beam);
    const postGeo = new THREE.CylinderGeometry(0.14, 0.16, y, 8);
    lib.track(postGeo);
    for (const t of [0.18, 0.82]) {
      const post = new THREE.Mesh(postGeo, steel);
      post.position.set(alongX ? b.x + span * t : b.x + b.w + 1.5, y / 2, alongX ? b.z + b.d + 1.5 : b.z + span * t);
      post.castShadow = true;
      group.add(post);
    }
    return;
  }
  if (b.style === 'calle' && Math.max(b.w, b.d) >= 10) {
    const width = Math.min(4.2, Math.max(b.w, b.d) * 0.35);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 1.05), lib.color('#c4a574', { roughness: 0.82 }));
    lib.track(deck.geometry);
    deck.position.set(b.x + b.w / 2, 2.35, b.z + b.d + 0.5);
    group.add(deck);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.07, 0.07), lib.color('#3a3030', { roughness: 0.45, metalness: 0.35 }));
    lib.track(rail.geometry);
    rail.position.set(b.x + b.w / 2, 3.05, b.z + b.d + 0.98);
    group.add(rail);
    return;
  }
  if (b.style === 'stalinist') {
    const plaster = lib.color('#efe8dc', { roughness: 0.84 });
    const ribs = Math.max(3, Math.floor(b.w / 4.5));
    const ribGeo = new THREE.BoxGeometry(0.28, postH, 0.16);
    lib.track(ribGeo);
    for (let i = 0; i <= ribs; i++) {
      const rib = new THREE.Mesh(ribGeo, plaster);
      rib.position.set(b.x + (b.w * i) / ribs, postH / 2, b.z + b.d + 0.1);
      group.add(rib);
    }
    const cornice = new THREE.Mesh(worldUvBox(b.w + 0.6, 0.38, b.d + 0.6, 2.4), lib.color('#f4efe4', { roughness: 0.78 }));
    lib.track(cornice.geometry);
    cornice.position.set(b.x + b.w / 2, postH - 0.1, b.z + b.d / 2);
    group.add(cornice);
    return;
  }
  if (b.style === 'ringstrasse') {
    const width = Math.max(3.2, b.w * 0.72);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 1.15), lib.color('#e7d7bc', { roughness: 0.8 }));
    lib.track(deck.geometry);
    deck.position.set(b.x + b.w / 2, 2.7, b.z + b.d + 0.55);
    group.add(deck);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.08, 0.08), lib.color('#4a4038', { roughness: 0.4, metalness: 0.4 }));
    lib.track(rail.geometry);
    rail.position.set(b.x + b.w / 2, 3.45, b.z + b.d + 1.08);
    group.add(rail);
    return;
  }
  if (b.style === 'pit_shed') {
    const steel = lib.color('#4a4038', { roughness: 0.45, metalness: 0.4 });
    const y = Math.min(postH + 0.4, 6.2);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.22, 0.28), steel);
    lib.track(beam.geometry);
    beam.position.set(b.x + b.w / 2, y, b.z - 1.2);
    group.add(beam);
    const postGeo = new THREE.CylinderGeometry(0.12, 0.14, y, 8);
    lib.track(postGeo);
    for (const t of [0.2, 0.8]) {
      const post = new THREE.Mesh(postGeo, steel);
      post.position.set(b.x + b.w * t, y / 2, b.z - 1.2);
      group.add(post);
    }
    return;
  }
  if (b.style !== 'mietskaserne' && b.style !== 'civic_block' && b.style !== 'rail_shed') return;
  const stone = b.style === 'civic_block' ? '#d9d0c0' : '#c4b5a4';
  const cornice = new THREE.Mesh(worldUvBox(b.w + 0.5, 0.32, b.d + 0.5, 2.4), lib.color(stone, { roughness: 0.82 }));
  lib.track(cornice.geometry);
  cornice.position.set(b.x + b.w / 2, postH - 0.12, b.z + b.d / 2);
  cornice.castShadow = true;
  group.add(cornice);
  if (b.style === 'mietskaserne') {
    const band = new THREE.Mesh(worldUvBox(b.w + 0.16, 0.14, b.d + 0.16, 2.4), lib.color('#efe6d6', { roughness: 0.88 }));
    lib.track(band.geometry);
    band.position.set(b.x + b.w / 2, Math.min(3.15, postH * 0.55), b.z + b.d / 2);
    group.add(band);
    const plinth = new THREE.Mesh(worldUvBox(b.w + 0.24, 0.4, b.d + 0.24, 2.2), lib.color('#6e675e', { roughness: 0.95 }));
    lib.track(plinth.geometry);
    plinth.position.set(b.x + b.w / 2, 0.2, b.z + b.d / 2);
    group.add(plinth);
  }
  if (b.style === 'civic_block' && b.w >= 14 && b.d >= 12) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.16, 28), lib.color('#f4efe4', { roughness: 0.55 }));
    lib.track(dial.geometry);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(b.x + b.w / 2, Math.max(3.2, postH - 1.7), b.z + b.d + 0.28);
    group.add(dial);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), lib.color('#2c3138', { roughness: 0.6, metalness: 0.2 }));
    lib.track(rim.geometry);
    rim.position.copy(dial.position);
    group.add(rim);
    const handMat = lib.color('#1c1a17', { roughness: 0.5 });
    const hour = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.05), handMat);
    hour.position.set(dial.position.x, dial.position.y + 0.18, dial.position.z + 0.12);
    group.add(hour);
    const minute = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.05), handMat);
    minute.position.set(dial.position.x + 0.26, dial.position.y, dial.position.z + 0.12);
    group.add(minute);
  }
  if (b.style !== 'rail_shed') return;
  const alongX = b.w >= b.d;
  const length = alongX ? b.w : b.d;
  const reach = 2.15;
  const canopy = new THREE.Mesh(
    worldUvBox(alongX ? length + 0.3 : reach, 0.1, alongX ? reach : length + 0.3, 1.5),
    lib.standard('corrugated', { tint: '#6a624f', roughness: 0.84 }),
  );
  lib.track(canopy.geometry);
  const canopyY = Math.min(4.3, postH - 0.7);
  canopy.position.set(
    alongX ? b.x + b.w / 2 : b.x + b.w + reach / 2,
    canopyY,
    alongX ? b.z + b.d + reach / 2 : b.z + b.d / 2,
  );
  canopy.castShadow = true;
  group.add(canopy);
  const postGeo = new THREE.CylinderGeometry(0.11, 0.14, canopyY, 8);
  lib.track(postGeo);
  const postMat = lib.color('#3a3028', { roughness: 0.75 });
  const bays = Math.max(2, Math.floor(length / 5));
  for (let i = 0; i <= bays; i++) {
    const t = i / bays;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(
      alongX ? b.x + t * b.w : b.x + b.w + reach - 0.2,
      canopyY / 2,
      alongX ? b.z + b.d + reach - 0.2 : b.z + t * b.d,
    );
    post.castShadow = true;
    group.add(post);
  }
};

const addRidgeFurniture = (lib: MaterialLibrary, b: BuildingDef, roof: THREE.Object3D, top: number): void => {
  if (b.style === 'ring_hall') {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 1.7, 14), lib.color('#f6f0e4', { roughness: 0.72 }));
    lib.track(drum.geometry);
    drum.position.set(b.x + b.w / 2, top + 0.85, b.z + b.d / 2);
    drum.castShadow = true;
    roof.add(drum);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.15, 14), lib.standard('roof_tiles', { tint: b.roofColor, roughness: 0.8 }));
    lib.track(cap.geometry);
    cap.position.set(b.x + b.w / 2, top + 2.2, b.z + b.d / 2);
    cap.castShadow = true;
    roof.add(cap);
    return;
  }
  if (b.style === 'sugar_mill') {
    const brick = lib.standard('brick', { tint: '#6a4034', roughness: 0.9 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 5.2, 1.3), brick);
    lib.track(stack.geometry);
    stack.position.set(b.x + b.w * 0.78, top + 2.2, b.z + b.d * 0.3);
    stack.castShadow = true;
    roof.add(stack);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 1.6), lib.color('#3a342c', { roughness: 0.7 }));
    lib.track(lip.geometry);
    lip.position.set(stack.position.x, top + 4.9, stack.position.z);
    roof.add(lip);
    return;
  }
  if (b.style !== 'mietskaserne' && b.style !== 'rail_shed') return;
  const alongX = b.w >= b.d;
  const span = alongX ? b.d : b.w;
  const ridgeY = top + Math.min(3.4, span * 0.32) * 0.55;
  if (b.style === 'rail_shed') {
    const len = (alongX ? b.w : b.d) * 0.45;
    const vent = new THREE.Mesh(worldUvBox(alongX ? len : 1.1, 0.7, alongX ? 1.1 : len, 1.4), lib.standard('corrugated', { tint: '#4e4a42', roughness: 0.8 }));
    lib.track(vent.geometry);
    vent.position.set(b.x + b.w / 2, ridgeY + 0.35, b.z + b.d / 2);
    vent.castShadow = true;
    roof.add(vent);
    return;
  }
  const brick = lib.standard('brick', { tint: '#6a4034', roughness: 0.92 });
  const capMat = lib.color('#2e3238', { roughness: 0.7 });
  const count = b.w * b.d > 280 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / (count + 1);
    const cx = alongX ? b.x + b.w * t : b.x + b.w / 2;
    const cz = alongX ? b.z + b.d / 2 : b.z + b.d * t;
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), brick);
    lib.track(stack.geometry);
    stack.position.set(cx, ridgeY + 0.7, cz);
    stack.castShadow = true;
    roof.add(stack);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.35, 8), capMat);
    lib.track(pot.geometry);
    pot.position.set(cx, ridgeY + 1.7, cz);
    roof.add(pot);
  }
};

const buildWindows = (
  lib: MaterialLibrary,
  b: BuildingDef,
  walls: WallSegment[],
  doors: DoorEntity[],
  floor: FloorId,
  glassMat: THREE.MeshStandardMaterial,
): THREE.Group => {
  const g = new THREE.Group();
  const wallKind = defaultWallMaterial(b);
  const tenement = b.style === 'mietskaserne';
  const shed = b.style === 'rail_shed';
  const civic = b.style === 'civic_block';
  const casbah = b.style === 'casbah';
  const panel = b.style === 'plattenbau';
  const pump = b.style === 'pump_hall';
  const dam = b.style === 'dam_hall';
  const calle = b.style === 'calle';
  const ring = b.style === 'ringstrasse' || b.style === 'ring_hall';
  const soviet = b.style === 'stalinist';
  const pit = b.style === 'pit_shed';
  const mill = b.style === 'sugar_mill';
  const domestic = (wallKind === 'plaster' || wallKind === 'brick')
    && b.style !== 'harbour_warehouse' && b.style !== 'arctic_bunker'
    && !tenement && !shed && !civic && !casbah && !panel && !pump && !dam && !ring && !soviet && !pit && !mill;
  const frameMat = lib.color(
    soviet ? '#efe6d4' : ring ? '#c4b49a' : calle ? '#6a4a32' : casbah ? '#4a3728' : panel ? '#5c6166' : tenement || shed || pit ? '#2c241c' : civic ? '#efe6d4' : domestic ? '#d9d1bd' : '#3a2e24',
    { roughness: 0.8 },
  );
  const seed = Math.abs(Math.round(b.x * 13 + b.z * 7));
  const shutterMat = lib.color(seed % 3 === 0 ? '#5a3c24' : seed % 3 === 1 ? '#3f5636' : '#4a5a62', { roughness: 0.85 });
  const glass: THREE.BufferGeometry[] = [];
  const frames: THREE.BufferGeometry[] = [];
  const shutters: THREE.BufferGeometry[] = [];
  const cx = b.x + b.w / 2;
  const cz = b.z + b.d / 2;
  const yBase = floor * FLOOR_HEIGHT;
  const big = b.style === 'harbour_warehouse';
  const slit = b.style === 'arctic_bunker';
  const winW = soviet ? 0.82 : ring ? 0.95 : mill ? 1.15 : pit ? 1.35 : pump ? 1.7 : dam ? 0.55 : casbah ? 0.62 : panel ? 1.2 : calle ? 0.82 : tenement ? 0.74 : civic ? 1.05 : shed ? 1.65 : big ? 1.5 : slit ? 1.3 : 1.0;
  const winH = soviet ? 2.05 : ring ? 1.4 : mill ? 1.85 : pit ? 1.55 : pump ? 0.48 : dam ? 2.15 : casbah ? 0.7 : panel ? 1.15 : calle ? 1.6 : tenement ? 1.7 : civic ? 1.85 : shed ? 2.05 : big ? 1.0 : slit ? 0.45 : 1.25;
  const sill = soviet ? 1.05 : ring ? 1.2 : mill ? 1.3 : pit ? 1.5 : pump ? 2.55 : dam ? 0.9 : casbah ? 2.35 : panel ? 1.25 : calle ? 1.05 : tenement ? 1.45 : civic ? 1.5 : shed ? 1.7 : big ? 2.2 : slit ? 2.0 : 1.15;
  const spacing = soviet ? 2.7 : ring ? 1.85 : mill ? 3.2 : pit ? 3.4 : pump ? 3.3 : dam ? 3.6 : casbah ? 2.6 : panel ? 2.45 : calle ? 2.35 : tenement ? 2.25 : civic ? 2.7 : shed ? 4.0 : big ? 3.6 : 3.1;

  for (const w of walls) {
    if (w.height < 2.6 || !isExteriorWall(w, b)) continue;
    const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
    if (len < 2.2) continue;
    const dx = (w.x2 - w.x1) / len;
    const dz = (w.z2 - w.z1) / len;
    let nx = -dz;
    let nz = dx;
    const mx = (w.x1 + w.x2) / 2;
    const mz = (w.z1 + w.z2) / 2;
    if (nx * (mx - cx) + nz * (mz - cz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    const rot = Math.atan2(nx, nz);
    const count = Math.max(1, Math.floor((len - 1.4) / spacing));
    const startOffset = (len - (count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      const t = startOffset + i * spacing;
      const px = w.x1 + dx * t;
      const pz = w.z1 + dz * t;
      if (doors.some((d) => d.floor === floor && Math.hypot(d.x - px, d.z - pz) < 1.9)) continue;
      const off = w.thickness / 2 + 0.03;
      const gx = px + nx * off;
      const gz = pz + nz * off;
      const y = yBase + sill + winH / 2;
      glass.push(placeGeo(new THREE.PlaneGeometry(winW, winH), gx, y, gz, rot));
      const fo = off + 0.02;
      const fx = px + nx * fo;
      const fz = pz + nz * fo;
      frames.push(placeGeo(new THREE.BoxGeometry(winW + 0.16, 0.09, 0.08), fx, y + winH / 2, fz, rot));
      frames.push(placeGeo(new THREE.BoxGeometry(winW + 0.26, 0.1, 0.16), fx, y - winH / 2 - 0.02, fz, rot));
      frames.push(placeGeo(new THREE.BoxGeometry(0.08, winH, 0.08), fx + dx * (winW / 2), y, fz + dz * (winW / 2), rot));
      frames.push(placeGeo(new THREE.BoxGeometry(0.08, winH, 0.08), fx - dx * (winW / 2), y, fz - dz * (winW / 2), rot));
      if (!slit) frames.push(placeGeo(new THREE.BoxGeometry(0.05, winH, 0.05), fx, y, fz, rot));
      if (!slit) frames.push(placeGeo(new THREE.BoxGeometry(winW, 0.05, 0.05), fx, y + winH * 0.12, fz, rot));
      if (domestic) {
        // Open louvred shutters either side of the casement
        const sw = winW * 0.48;
        const so = off + 0.05;
        for (const side of [-1, 1]) {
          const along = side * (winW / 2 + 0.08 + sw / 2);
          shutters.push(placeGeo(new THREE.BoxGeometry(sw, winH + 0.08, 0.06), px + nx * so + dx * along, y, pz + nz * so + dz * along, rot));
        }
        frames.push(placeGeo(new THREE.BoxGeometry(winW + 0.34, 0.14, 0.22), fx, y - winH / 2 - 0.06, fz, rot));
      }
    }
  }
  mergeInto(g, glass, glassMat, lib, { cast: false, receive: false });
  mergeInto(g, frames, frameMat, lib, { cast: false });
  if (shutters.length > 0) mergeInto(g, shutters, shutterMat, lib, { cast: false });
  return g;
};

/** Weathering for exterior walls: muted texture, ground grime, shade under the eaves, faint rain streaks. */
const weatherWallMaterial = (mat: THREE.MeshStandardMaterial, textureContrast: number): THREE.MeshStandardMaterial => {
  const m = mat.clone();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTexContrast = { value: textureContrast };
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vBdWorld;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvBdWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        'varying vec3 vBdWorld;\nuniform float uTexContrast;\nfloat bdHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nvoid main() {',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  vec3 base = diffuse * 0.6;
  diffuseColor.rgb = base + (diffuseColor.rgb - base) * uTexContrast;
  float h = vBdWorld.y - floor(vBdWorld.y / 4.0 + 0.001) * 4.0;
  float grime = mix(0.62, 1.0, smoothstep(0.05, 1.5, h));
  float eaves = 1.0 - 0.22 * smoothstep(3.0, 3.9, h);
  float column = floor((vBdWorld.x - vBdWorld.z) * 2.2);
  float streak = 1.0 - 0.12 * step(0.72, bdHash(vec2(column, 7.0))) * smoothstep(3.9, 0.8, h);
  diffuseColor.rgb *= grime * eaves * streak;
}`,
      );
  };
  m.customProgramCacheKey = () => 'bd-weathered-wall';
  return m;
};

const WALL_TEXTURE_CONTRAST: Record<string, number> = { plaster: 0.62, brick: 1.0, concrete: 0.8, planks: 0.95 };

const chainLinkTexture = (lib: MaterialLibrary): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(170, 176, 180, 0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.lineTo(32, 0);
  ctx.lineTo(64, 32);
  ctx.lineTo(32, 64);
  ctx.closePath();
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = lib.anisotropy;
  lib.track(tex);
  return tex;
};

const buildFence = (lib: MaterialLibrary, w: WallSegment, linkTex: THREE.Texture): THREE.Group => {
  const g = new THREE.Group();
  const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
  const ang = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
  const yBase = w.floor * FLOOR_HEIGHT;
  const post = lib.color('#5e6266', { roughness: 0.45, metalness: 0.7 });
  const posts: THREE.BufferGeometry[] = [];
  const n = Math.max(1, Math.ceil(len / 2.6));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = w.x1 + (w.x2 - w.x1) * t;
    const pz = w.z1 + (w.z2 - w.z1) * t;
    posts.push(placeGeo(new THREE.CylinderGeometry(0.045, 0.05, w.height, 6), px, yBase + w.height / 2, pz, 0));
    posts.push(placeGeo(new THREE.BoxGeometry(0.06, 0.45, 0.06), px, yBase + w.height + 0.15, pz, -ang));
  }
  mergeInto(g, posts, post, lib);

  const meshTex = linkTex.clone();
  meshTex.needsUpdate = true;
  meshTex.repeat.set(len / 0.22, (w.height - 0.2) / 0.22);
  lib.track(meshTex);
  const meshMat = new THREE.MeshStandardMaterial({
    map: meshTex,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.5,
    metalness: 0.6,
    color: '#9aa0a4',
  });
  lib.track(meshMat);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(len, w.height - 0.2), meshMat);
  lib.track(plane.geometry);
  plane.position.set((w.x1 + w.x2) / 2, yBase + (w.height - 0.2) / 2 + 0.1, (w.z1 + w.z2) / 2);
  plane.rotation.y = -ang;
  plane.castShadow = true;
  g.add(plane);

  const wireMat = new THREE.LineBasicMaterial({ color: '#2a2a2a' });
  lib.track(wireMat);
  for (let s = 0; s < 3; s++) {
    const y = yBase + w.height + 0.05 + s * 0.13;
    const pts = [new THREE.Vector3(w.x1, y, w.z1), new THREE.Vector3(w.x2, y, w.z2)];
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
    lib.track(line.geometry);
    g.add(line);
  }
  return g;
};

const buildSandbags = (lib: MaterialLibrary, w: WallSegment): THREE.Group => {
  const g = new THREE.Group();
  const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
  const ang = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
  const dx = (w.x2 - w.x1) / len;
  const dz = (w.z2 - w.z1) / len;
  const yBase = w.floor * FLOOR_HEIGHT;
  const bagMat = lib.standard('dirt', { tint: '#c9b48a', roughness: 1 });
  const bags: THREE.BufferGeometry[] = [];
  const rows = 3;
  const bagLen = 0.62;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * bagLen * 0.5;
    const count = Math.floor((len - offset) / bagLen);
    for (let i = 0; i < count; i++) {
      const t = offset + bagLen * (i + 0.5);
      const geo = new THREE.SphereGeometry(0.5, 8, 6);
      geo.scale(bagLen * 1.05, 0.34, 0.5);
      bags.push(placeGeo(geo, w.x1 + dx * t, yBase + 0.17 + r * 0.33, w.z1 + dz * t, -ang + (i % 3 === 0 ? 0.05 : -0.03)));
    }
  }
  mergeInto(g, bags, bagMat, lib);
  return g;
};

const buildCrateWall = (lib: MaterialLibrary, w: WallSegment): THREE.Group => {
  const g = new THREE.Group();
  const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
  const ang = Math.atan2(w.z2 - w.z1, w.x2 - w.x1);
  const dx = (w.x2 - w.x1) / len;
  const dz = (w.z2 - w.z1) / len;
  const yBase = w.floor * FLOOR_HEIGHT;
  const geos: THREE.BufferGeometry[] = [];
  const size = Math.min(1.2, Math.max(0.8, w.height));
  const count = Math.max(1, Math.floor(len / size));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) * (len / count);
    const s = size * (0.88 + ((i * 37) % 10) / 80);
    geos.push(placeGeo(worldUvBox(s, s, s, 1.2), w.x1 + dx * t, yBase + s / 2, w.z1 + dz * t, -ang + ((i * 13) % 5) * 0.04));
    if (w.height > 1.6 && i % 2 === 0) {
      geos.push(placeGeo(worldUvBox(s * 0.9, s * 0.9, s * 0.9, 1.2), w.x1 + dx * t, yBase + s + s * 0.45, w.z1 + dz * t, -ang + 0.1));
    }
  }
  mergeInto(g, geos, lib.standard('planks', { tint: '#c49a66', roughness: 0.9 }), lib);
  return g;
};

const buildPerimeterWall = (lib: MaterialLibrary, w: WallSegment): THREE.Group => {
  const g = new THREE.Group();
  const yBase = w.floor * FLOOR_HEIGHT;
  const tex = wallTextureFor(w.material);
  const endR = Math.max(0.22, w.thickness * 0.65);
  const footSink = w.floor === 0 ? 0.85 : 0;
  const body = wallBoxGeo(w, w.height + footSink, yBase - footSink, 2.8, endR);
  mergeInto(g, [body], lib.standard(tex, { tint: '#b8b6ae', roughness: 0.95 }), lib);
  const cap = wallBoxGeo({ ...w, thickness: w.thickness + 0.14 }, 0.14, yBase + w.height, 2.8, endR);
  const post = new THREE.CylinderGeometry(endR, endR * 1.08, w.height + footSink + 0.12, 12);
  lib.track(post);
  const postMat = lib.standard(tex, { tint: '#a9a79f', roughness: 0.9 });
  for (const [px, pz] of [
    [w.x1, w.z1],
    [w.x2, w.z2],
  ] as Array<[number, number]>) {
    const mesh = new THREE.Mesh(post, postMat);
    mesh.position.set(px, yBase - footSink * 0.5 + (w.height + 0.12) / 2, pz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  mergeInto(g, [cap], lib.color('#55554f', { roughness: 0.9 }), lib);
  if (w.height >= 3) {
    const len = Math.hypot(w.x2 - w.x1, w.z2 - w.z1);
    const wireMat = new THREE.LineBasicMaterial({ color: '#2e2e2c' });
    lib.track(wireMat);
    const pts: THREE.Vector3[] = [];
    const turns = Math.floor(len * 2.2);
    for (let i = 0; i <= turns * 8; i++) {
      const t = i / (turns * 8);
      const a = t * turns * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          w.x1 + (w.x2 - w.x1) * t + Math.cos(a) * 0.18 * ((w.z2 - w.z1) / len),
          yBase + w.height + 0.32 + Math.sin(a) * 0.18,
          w.z1 + (w.z2 - w.z1) * t - Math.cos(a) * 0.18 * ((w.x2 - w.x1) / len),
        ),
      );
    }
    const coil = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
    lib.track(coil.geometry);
    g.add(coil);
  }
  return g;
};

const padlockBadgeMaterial = (lib: MaterialLibrary): THREE.MeshBasicMaterial => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = '#140e0c';
  ctx.fillRect(8, 6, 48, 52);
  ctx.strokeStyle = '#f2d48a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(32, 28, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff2a22';
  ctx.fillRect(14, 26, 36, 28);
  ctx.strokeStyle = '#1a100c';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 26, 36, 28);
  ctx.fillStyle = '#f2d48a';
  ctx.beginPath();
  ctx.arc(32, 38, 4, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  lib.track(tex);
  return lib.track(
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
};

const buildDoorVisual = (
  lib: MaterialLibrary,
  door: DoorEntity,
  wallHeight: number,
  outside: { x: number; z: number } | null,
): { object: THREE.Group; visual: DoorVisual } => {
  const g = new THREE.Group();
  const seg = getDoorSegment(door.x, door.z, door.orientation, door.width);
  const yBase = door.floor * FLOOR_HEIGHT;
  const alongX = seg.x2 - seg.x1;
  const alongZ = seg.z2 - seg.z1;
  const along = Math.hypot(alongX, alongZ) || 1;
  let outX = -alongZ / along;
  let outZ = alongX / along;
  if (outside) {
    const dot = (door.x - outside.x) * outX + (door.z - outside.z) * outZ;
    if (dot < 0) {
      outX = -outX;
      outZ = -outZ;
    }
  }
  // The camera sits in the +X +Z quadrant. A lock on the far side of a closed leaf never reads.
  if (outX + outZ < 0) {
    outX = -outX;
    outZ = -outZ;
  }
  const woodMat = lib.standard('planks', { tint: '#c4a36a', roughness: 0.78 });
  const steelMat = lib.color('#4b5257', { roughness: 0.45, metalness: 0.65 });
  const leafH = 2.45;
  const leafW = door.width / 2 - 0.04;
  const ang = Math.atan2(seg.z2 - seg.z1, seg.x2 - seg.x1);
  const leaves: DoorVisual['leaves'] = [];
  const boom = door.id === 'door_barrier';
  if (boom) {
    const pivot = new THREE.Group();
    pivot.position.set(seg.x1, yBase + 1.12, seg.z1);
    pivot.rotation.y = -ang;
    for (let i = 0; i < 12; i++) {
      const stripe = new THREE.Mesh(lib.track(new THREE.BoxGeometry(door.width / 12, 0.24, 0.23)), lib.color(i % 2 ? '#fff4d9' : '#da3026'));
      stripe.position.x = (i + 0.5) * door.width / 12;
      stripe.castShadow = true;
      pivot.add(stripe);
    }
    const motor = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.71, 1.47, 0.72)), steelMat);
    motor.position.set(seg.x1, yBase + 0.735, seg.z1);
    g.add(pivot, motor);
    leaves.push({ pivot, sign: 1 });
  } else {
    for (const [hx, hz, sign] of [
      [seg.x1, seg.z1, 1],
      [seg.x2, seg.z2, -1],
    ] as Array<[number, number, number]>) {
      const pivot = new THREE.Group();
      pivot.position.set(hx, yBase, hz);
      pivot.rotation.y = -ang + (sign < 0 ? Math.PI : 0);
      const ry = pivot.rotation.y;
      const faceZ = (-Math.sin(ry) * outX + Math.cos(ry) * outZ) >= 0 ? 0.2 : -0.2;
      const leaf = new THREE.Mesh(worldUvBox(leafW, leafH, 0.1, 1.2), woodMat);
      lib.track(leaf.geometry);
      leaf.position.set(leafW / 2 + 0.02, leafH / 2, faceZ);
      leaf.castShadow = true;
      pivot.add(leaf);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.16), lib.color('#e6c15a', { roughness: 0.28, metalness: 0.75 }));
      lib.track(handle.geometry);
      handle.position.set(leafW - 0.16, 1.05, faceZ);
      pivot.add(handle);
      g.add(pivot);
      leaves.push({ pivot, sign });
    }
  }
  // Lintel fills the wall above the opening
  if (!boom && wallHeight > leafH + 0.1) {
    const lintelH = wallHeight - leafH;
    const lintel = new THREE.Mesh(
      worldUvBox(door.width + 0.3, lintelH, 0.3, 2.5),
      lib.standard('concrete', { tint: '#a29e94' }),
    );
    lib.track(lintel.geometry);
    lintel.position.set(door.x, yBase + leafH + lintelH / 2, door.z);
    lintel.rotation.y = -ang;
    lintel.castShadow = true;
    g.add(lintel);
  }
  const lockLamp = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.62, 0.08),
    lib.color('#1a1410', { roughness: 0.4, metalness: 0.62 }),
  );
  lib.track(plate.geometry);
  const glowMat = new THREE.MeshStandardMaterial({ color: '#ff6a4a', emissive: '#ff2410', emissiveIntensity: 2.4 });
  lib.track(glowMat);
  const brass = lib.color('#e6c15a', { roughness: 0.28, metalness: 0.75 });
  // Hardware stays on the leaf. The camera-facing badge above it is what reads at tactical range.
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.06), glowMat);
  lib.track(bar.geometry);
  const padlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.1), glowMat);
  lib.track(padlock.geometry);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 10, Math.PI), brass);
  lib.track(shackle.geometry);
  shackle.rotation.x = Math.PI / 2;
  const localOut = Math.sin(ang) * outX + Math.cos(ang) * outZ >= 0 ? 0.95 : -0.95;
  const proud = Math.sign(localOut) * 0.08;
  plate.position.set(0, 0, localOut);
  bar.position.set(0, 0.08, localOut + proud);
  padlock.position.set(0, -0.34, localOut + proud);
  shackle.position.set(0, -0.08, localOut + proud);
  lockLamp.add(plate, bar, padlock, shackle);
  // Camera-facing mark, so a locked door still reads when the leaf is edge-on.
  const badge = new THREE.Mesh(lib.track(new THREE.PlaneGeometry(0.92, 0.92)), padlockBadgeMaterial(lib));
  badge.quaternion.copy(ISO_VIEW_QUATERNION);
  badge.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang));
  badge.position.set(0, 1.2, localOut + proud);
  badge.renderOrder = 12;
  lockLamp.add(badge);
  lockLamp.position.set(door.x + Math.SQRT1_2 * 0.28, yBase + 1.55, door.z + Math.SQRT1_2 * 0.28);
  lockLamp.rotation.y = -ang;
  lockLamp.visible = door.state === 'locked';
  g.add(lockLamp);
  return {
    object: g,
    visual: { door, leaves, woodMat, steelMat, lockLamp, lockBadge: badge, badgeSpin: ang, openAmount: door.state === 'open' ? 1 : 0 },
  };
};

const buildFloorLinkVisual = (lib: MaterialLibrary, link: FloorLink): THREE.Group => {
  const g = new THREE.Group();
  const wood = lib.standard('planks', { tint: '#9c7a52' });
  const metal = lib.color('#3c4146', { roughness: 0.5, metalness: 0.6 });
  const bottom = new THREE.Vector3(link.fromPos.x, link.fromFloor * FLOOR_HEIGHT, link.fromPos.z);
  const top = new THREE.Vector3(link.toPos.x, link.toFloor * FLOOR_HEIGHT, link.toPos.z);
  if (link.fromFloor > link.toFloor) {
    bottom.set(link.toPos.x, link.toFloor * FLOOR_HEIGHT, link.toPos.z);
    top.set(link.fromPos.x, link.fromFloor * FLOOR_HEIGHT, link.fromPos.z);
  }
  if (link.type === 'stairs') {
    const rise = Math.max(1.6, top.y - bottom.y);
    const count = 9;
    const going = 0.58;
    const width = 1.85;
    const thick = 0.16;
    const treads: THREE.BufferGeometry[] = [];
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) * going;
      const y = bottom.y + ((i + 1) / count) * rise;
      treads.push(placeGeo(worldUvBox(going + 0.1, thick, width, 1.5), bottom.x - along, y - thick * 0.5, bottom.z, 0));
    }
    const run = count * going;
    const slope = Math.hypot(run, rise);
    const tilt = Math.atan2(rise, run);
    for (const side of [-1, 1]) {
      const board = worldUvBox(slope, 0.24, 0.09, 1.2);
      // The flight climbs toward -X, so the stringer rises that way.
      board.rotateZ(-tilt);
      treads.push(placeGeo(board, bottom.x - run / 2, bottom.y + rise / 2, bottom.z + side * (width / 2 + 0.04), 0));
    }
    mergeInto(g, treads, wood, lib);
    return g;
  }
  if (link.type === 'ladder' || link.type === 'climb_wall') {
    const dir = new THREE.Vector3().subVectors(top, bottom);
    const length = dir.length();
    const mid = new THREE.Vector3().addVectors(bottom, top).multiplyScalar(0.5);
    const holder = new THREE.Group();
    holder.position.copy(mid);
    holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    if (link.type === 'ladder') {
      for (const side of [-0.25, 0.25]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, length, 0.06), metal);
        lib.track(rail.geometry);
        rail.position.x = side;
        holder.add(rail);
      }
      const rungs = Math.floor(length / 0.32);
      for (let i = 0; i < rungs; i++) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.04), metal);
        lib.track(r.geometry);
        r.position.y = -length / 2 + (i + 0.5) * (length / rungs);
        holder.add(r);
      }
    } else {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, length + 0.6, 8), lib.color('#4a4e4f', { roughness: 0.5, metalness: 0.6 }));
      lib.track(pipe.geometry);
      holder.add(pipe);
      for (let i = 0; i < 4; i++) {
        const br = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.2), metal);
        lib.track(br.geometry);
        br.position.y = -length / 2 + (i + 0.5) * (length / 4);
        holder.add(br);
      }
    }
    holder.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = true;
    });
    g.add(holder);
    return g;
  }
  // Water ramp: slatted steps from pier into the water
  const dir = new THREE.Vector3().subVectors(top, bottom);
  const len = Math.hypot(dir.x, dir.z);
  const ang = Math.atan2(dir.z, dir.x);
  for (let i = 0; i < 4; i++) {
    const t = i / 4;
    const slat = new THREE.Mesh(worldUvBox(0.35, 0.08, 1.2, 1.2), wood);
    lib.track(slat.geometry);
    slat.position.set(bottom.x + Math.cos(ang) * len * t, -0.1 - t * 0.25, bottom.z + Math.sin(ang) * len * t);
    slat.rotation.y = -ang;
    g.add(slat);
  }
  return g;
};

const buildWatchtower = (
  lib: MaterialLibrary,
  b: BuildingDef,
  snowy: boolean,
): { group: THREE.Group; housing: THREE.Object3D } => {
  const g = new THREE.Group();
  const timber = lib.standard('planks', { tint: '#7d6248', roughness: 0.95 });
  const dark = lib.color('#3a2e22', { roughness: 0.9 });
  const inset = 0.35;
  const corners: Array<[number, number]> = [
    [b.x + inset, b.z + inset],
    [b.x + b.w - inset, b.z + inset],
    [b.x + inset, b.z + b.d - inset],
    [b.x + b.w - inset, b.z + b.d - inset],
  ];
  const legs: THREE.BufferGeometry[] = [];
  for (const [x, z] of corners) {
    legs.push(placeGeo(worldUvBox(0.22, FLOOR_HEIGHT + 3.0, 0.22, 1.5), x, (FLOOR_HEIGHT + 3.0) / 2, z, 0));
  }
  const braceLen = Math.hypot(b.w - inset * 2, FLOOR_HEIGHT * 0.9);
  for (const [x0, z0, x1, z1] of [
    [corners[0]![0], corners[0]![1], corners[1]![0], corners[1]![1]],
    [corners[2]![0], corners[2]![1], corners[3]![0], corners[3]![1]],
  ] as Array<[number, number, number, number]>) {
    const bg = new THREE.BoxGeometry(braceLen, 0.12, 0.12);
    bg.rotateZ(Math.atan2(FLOOR_HEIGHT * 0.9, b.w - inset * 2));
    legs.push(placeGeo(bg, (x0 + x1) / 2, FLOOR_HEIGHT / 2, (z0 + z1) / 2, 0));
    const bg2 = new THREE.BoxGeometry(braceLen, 0.12, 0.12);
    bg2.rotateZ(-Math.atan2(FLOOR_HEIGHT * 0.9, b.w - inset * 2));
    legs.push(placeGeo(bg2, (x0 + x1) / 2, FLOOR_HEIGHT / 2, (z0 + z1) / 2, 0));
  }
  mergeInto(g, legs, timber, lib);

  const deck = worldUvBox(b.w + 0.4, 0.22, b.d + 0.4, 1.5);
  mergeInto(g, [placeGeo(deck, b.x + b.w / 2, FLOOR_HEIGHT - 0.11, b.z + b.d / 2, 0)], timber, lib);

  const rails: THREE.BufferGeometry[] = [];
  const ry = FLOOR_HEIGHT + 1.0;
  rails.push(placeGeo(new THREE.BoxGeometry(b.w + 0.4, 0.1, 0.1), b.x + b.w / 2, ry, b.z - 0.15, 0));
  rails.push(placeGeo(new THREE.BoxGeometry(b.w + 0.4, 0.1, 0.1), b.x + b.w / 2, ry, b.z + b.d + 0.15, 0));
  rails.push(placeGeo(new THREE.BoxGeometry(0.1, 0.1, b.d + 0.4), b.x - 0.15, ry, b.z + b.d / 2, 0));
  rails.push(placeGeo(new THREE.BoxGeometry(0.1, 0.1, b.d + 0.4), b.x + b.w + 0.15, ry, b.z + b.d / 2, 0));
  rails.push(placeGeo(worldUvBox(b.w + 0.4, 0.55, 0.06, 1.2), b.x + b.w / 2, FLOOR_HEIGHT + 0.3, b.z - 0.15, 0));
  rails.push(placeGeo(worldUvBox(0.06, 0.55, b.d + 0.4, 1.2), b.x - 0.15, FLOOR_HEIGHT + 0.3, b.z + b.d / 2, 0));
  rails.push(placeGeo(worldUvBox(0.06, 0.55, b.d + 0.4, 1.2), b.x + b.w + 0.15, FLOOR_HEIGHT + 0.3, b.z + b.d / 2, 0));
  mergeInto(g, rails, dark, lib);

  const roofGeo = new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.82, 1.4, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  lib.track(roofGeo);
  const roof = new THREE.Mesh(roofGeo, snowy ? lib.standard('snow', { roughness: 1 }) : lib.standard('roof_tiles', { tint: '#8a6a58' }));
  roof.position.set(b.x + b.w / 2, FLOOR_HEIGHT + 3.0 + 0.7, b.z + b.d / 2);
  roof.castShadow = true;
  g.add(roof);

  const housing = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.5, 12), lib.color('#2b2f31', { roughness: 0.4, metalness: 0.7 }));
  lib.track(body.geometry);
  body.rotation.z = Math.PI / 2;
  housing.add(body);
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 14),
    new THREE.MeshBasicMaterial({ color: '#f4f8ff' }),
  );
  lib.track(lens.geometry);
  lib.track(lens.material as THREE.Material);
  lens.position.x = 0.26;
  lens.rotation.y = Math.PI / 2;
  housing.add(lens);
  g.add(housing);
  return { group: g, housing };
};

const SHORE_MAX = 8;

/**
 * Bakes ONE unified world-wide water depth, shoreline-distance, and pier-cover map
 * straight from the TerrainField, eliminating all per-rectangle seams & corner pinches.
 * R = distance from nearest land/pier (0..SHORE_MAX normalized), G = seabed depth (0..2.6m), B = pier cover.
 */
const bakeUnifiedWaterMap = (lib: MaterialLibrary, mission: MissionDefinition): THREE.DataTexture => {
  const field = getTerrainField(mission);
  const W = field.cols;
  const H = field.rows;
  const data = new Uint8Array(W * H * 4);
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const i = r * W + c;
      const sd = field.shoreDist[i]!;
      // Depth comes from terrain height, so a dry ditch below y=0 must not
      // enter the water map. Only authored water (and piers over it) belong here.
      const wet = field.waterMask[i] === 1;
      const shoreMeters = wet ? Math.max(0, -sd) : 0;
      const depthMeters = wet ? Math.max(0, -field.height[i]!) : 0;
      const o = i * 4;
      data[o] = Math.round(Math.min(1, shoreMeters / SHORE_MAX) * 255);
      data[o + 1] = Math.round(Math.min(1, depthMeters / 2.6) * 255);
      data[o + 2] = field.pierMask[i] ? 255 : 0;
      data[o + 3] = 0;
    }
  }
  // Encode the actual frontages in the spare channel for the canal reflection.
  if (mission.weather === 'lagoon_night') {
    for (const b of mission.buildings) for (const lot of planHouses(b)) {
      for (let z = Math.ceil(lot.z); z <= lot.z + lot.d; z++) {
        for (let x = Math.ceil(lot.x); x <= lot.x + lot.w; x++) {
          const i = Math.round((z - field.originZ) / field.step) * W + Math.round((x - field.originX) / field.step);
          data[i * 4 + 3] = Math.round(lot.height) * 10 + lot.col;
        }
      }
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  lib.track(tex);
  return tex;
};

/**
 * Optical analytic harbour/canal/fjord water shader ($threejs-water-optics):
 * - 4-band directional Gerstner wave normals filtered by screen pixel footprint (zero TV-static noise!)
 * - Side-aware Schlick Fresnel blending analytic sky + sun specular glints with Beer-Lambert depth absorption
 * - Organic contour shore ripples & soft pier under-shadows using the unified global shore map
 * - Real depth-tested shoreline intersection with the sculpted terrain mesh!
 */
const createOpticalWaterMaterial = (
  lib: MaterialLibrary,
  deep: string,
  shallow: string,
  sky: string,
  sunDir: THREE.Vector3,
  waterMap: THREE.DataTexture,
  originX: number,
  originZ: number,
  worldW: number,
  worldD: number,
  lagoon: boolean,
  canal: boolean,
): THREE.ShaderMaterial => {

  const mat = new THREE.ShaderMaterial({
    defines: lagoon ? { VENICE: 1 } : canal ? { CANAL: 1 } : {},
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deep) },
      uShallow: { value: new THREE.Color(shallow) },
      uSky: { value: new THREE.Color(sky) },
      uSunColor: { value: new THREE.Color('#ffdfa8') },
      uSunDir: { value: sunDir.clone().normalize() },
      uFoam: { value: new THREE.Color('#dde8e4') },
      uWaterMap: { value: waterMap },
      uOrigin: { value: new THREE.Vector2(originX, originZ) },
      uSize: { value: new THREE.Vector2(worldW, worldD) },
      uFogColor: { value: new THREE.Color('#3a4a4c') },
      uFogNear: { value: 90 },
      uFogFar: { value: 240 },
    },
    vertexShader: `
      varying vec2 vWorld;
      varying float vViewDepth;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xz;
        vec4 mv = viewMatrix * wp;
        vViewDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSky;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform vec3 uFoam;
      uniform sampler2D uWaterMap;
      uniform vec2 uOrigin;
      uniform vec2 uSize;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec2 vWorld;
      varying float vViewDepth;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      // 4-band analytic directional wave normal + shared crest metric, footprint-filtered
      void evalWaves(vec2 p, float t, float footprint, out vec3 N, out float crest) {
        vec2 grad = vec2(0.0);
        crest = 0.0;

        // Band 1: broad harbour swell. Inland canals keep a shorter, lower wave.
        vec2 d1 = normalize(vec2(0.82, 0.57));
        float k1 = 0.55;
        float ph1 = k1 * dot(d1, p) - 1.15 * t;
        float a1 = 0.28 * (1.0 - smoothstep(0.15, 1.4, footprint * k1));
        #ifdef CANAL
          k1 = 1.35;
          a1 = 0.07 * (1.0 - smoothstep(0.15, 1.4, footprint * k1));
          ph1 = k1 * dot(d1, p) - 0.85 * t;
        #endif
        grad += d1 * (k1 * a1 * cos(ph1));
        crest += max(0.0, sin(ph1)) * 0.35;

        // Band 2: cross-chop from Victoria Harbour ferries
        vec2 d2 = normalize(vec2(-0.45, 0.89));
        float k2 = 1.05;
        float ph2 = k2 * dot(d2, p) - 1.65 * t;
        float a2 = 0.09 * (1.0 - smoothstep(0.12, 1.1, footprint * k2));
        #ifdef CANAL
          a2 = 0.035 * (1.0 - smoothstep(0.12, 1.1, footprint * k2));
        #endif
        grad += d2 * (k2 * a2 * cos(ph2));
        crest += max(0.0, sin(ph2)) * 0.3;

        // Band 3: wind ripples
        vec2 d3 = normalize(vec2(0.95, -0.31));
        float k3 = 2.1;
        float ph3 = k3 * dot(d3, p) - 2.4 * t;
        float a3 = 0.032 * (1.0 - smoothstep(0.08, 0.8, footprint * k3));
        grad += d3 * (k3 * a3 * cos(ph3));
        crest += max(0.0, sin(ph3)) * 0.2;

        // Band 4: fine capillary shimmer
        vec2 d4 = normalize(vec2(-0.78, -0.62));
        float k4 = 3.8;
        float ph4 = k4 * dot(d4, p) - 3.1 * t;
        float a4 = 0.016 * (1.0 - smoothstep(0.05, 0.55, footprint * k4));
        grad += d4 * (k4 * a4 * cos(ph4));
        crest += max(0.0, sin(ph4)) * 0.15;

        N = normalize(vec3(-grad.x, 1.0, -grad.y));
      }

      void main() {
        vec2 uv = clamp((vWorld - uOrigin) / uSize, vec2(0.001), vec2(0.999));
        vec3 wm = texture2D(uWaterMap, uv).rgb;
        float shoreDist = wm.r * ${SHORE_MAX.toFixed(1)};
        float depth = wm.g * 2.6;
        float pierCover = wm.b;

        // Leave timber piers clean above the water
        if (pierCover > 0.55) discard;
        // Dry ground can sit below the water plane in ditches and pits.
        if (depth < 0.02 && shoreDist < 0.04) discard;

        float footprint = length(fwidth(vWorld));
        vec3 N;
        float crest;
        evalWaves(vWorld, uTime, footprint, N, crest);

        // Fixed isometric orthographic view direction
        vec3 V = vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z);
        float NoV = clamp(dot(N, V), 0.0, 1.0);
        // Side-aware Schlick Fresnel (water IOR 1.333 -> F0 = 0.02)
        float fresnel = 0.02 + 0.98 * pow(1.0 - NoV, 4.2);

        // Beer-Lambert depth absorption from sandy-jade shallows into deep harbour indigo
        vec3 absorb = exp(-vec3(0.95, 0.42, 0.34) * (depth * 1.45 + 0.15));
        vec3 bodyCol = mix(uDeep, uShallow, clamp(absorb.g * 0.85, 0.0, 1.0));
        // Subtle submerged caustic mottling in the clear shallows
        float caust = noise(vWorld * 1.15 + vec2(uTime * 0.3, -uTime * 0.22));
        bodyCol += uShallow * smoothstep(0.45, 0.88, caust) * exp(-depth * 1.6) * 0.22;

        // Analytic sky + warm horizon reflection + sun specular highlight
        vec3 R = reflect(-V, N);
        vec3 skyRefl = mix(uSky * 0.65, uSky * 1.18, clamp(R.y * 1.4, 0.0, 1.0));
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 36.0);
        vec3 col = mix(bodyCol, skyRefl, clamp(fresnel * 0.68 + 0.035, 0.0, 0.78));
        col += uSunColor * spec * 0.48;

        vec2 wind = vec2(vWorld.x - vWorld.y, vWorld.x + vWorld.y) * 0.7071;
        float swell = noise(wind * vec2(0.18, 0.35) + vec2(0.0, uTime * 0.07));
        float detail = 1.0 - smoothstep(0.09, 0.4, footprint);
        float fine = 1.0 - smoothstep(0.035, 0.16, footprint);
        wind.y += 0.55 * swell + 0.28 * N.x + 0.16 * N.z;
        float ripple = noise(wind * vec2(0.86, 3.6) + vec2(0.1, -0.48) * uTime);
        float fleck = noise(wind * vec2(2.4, 8.3) + vec2(-0.14, 0.56) * uTime);
        float chop = (ripple - 0.5) * detail + (fleck - 0.5) * fine * 0.6;
        #ifdef CANAL
          chop *= 0.42;
        #endif
        float slope = clamp((1.0 - NoV) + 0.45 * chop, 0.0, 1.0);
        col = mix(col, uDeep, 0.15 + 0.24 * swell);
        col *= 0.85 + 0.19 * swell + 0.34 * chop;
        float glint = smoothstep(0.54, 0.9, slope) * (0.08 + 0.33 * crest);
        float streak = smoothstep(0.35, 0.56, chop) * (0.08 + 0.24 * crest);
        col = mix(col, uSky, glint + streak);

        #ifdef VENICE
          // Trace the reflected orthographic sightline against the height plan.
          // Break the warm plaster and shadow bands into moving fragments.
          vec2 reflected = -V.xz + N.xz * 0.7 + vec2(chop, ripple - 0.5) * 0.18;
          for (int k = 1; k <= 9; ++k) {
            float reach = 2.9 * float(k);
            vec2 hit = vWorld + reflected * reach;
            float code = round(texture2D(uWaterMap,(hit-uOrigin)/uSize).a * 255.);
            if (floor(code / 10.) < reach * V.y) continue;
            float bay = fract((hit.x + hit.y + chop) / 2.85);
            vec3 plaster = mix(vec3(.47,.16,.083),vec3(.86,.65,.38),mod(code,10.) / 8.);
            vec3 reflectedColor = mix(plaster,vec3(.023,.052,.064),step(.48,bay));
            col = mix(col, reflectedColor, (0.23 + 0.13 * chop) * (1.0 - smoothstep(14.,28.,reach)));
            break;
          }
          col *= 0.66 + 0.34 * smoothstep(0.0,3.2,shoreDist);
        #endif
        // A thin lace of foam on the stones, not a crust around the whole shore
        float surf = noise(vWorld * 1.15 + uTime * 0.12) * 0.72 + swell * 0.28;
        float wet = shoreDist + 0.36 * (surf - 0.5) + 0.33 * chop;
        float waveLap = sin(wet * 4.2 + uTime * 1.1 + swell * 2.2);
        float rippleLine = smoothstep(0.84, 0.99, waveLap) * (1.0 - smoothstep(0.2, 2.4, wet));
        float shoreEdge = 1.0 - smoothstep(0.15, 0.66, wet);
        float foam = clamp((shoreEdge + rippleLine * 0.65) * (surf + chop) * (0.36 + crest), 0.0, 0.62);
        col = mix(col, uFoam, foam * 0.78);

        // Rich dark shadow directly beneath pier overhang
        col *= 1.0 - smoothstep(0.05, 0.55, pierCover) * 0.52;

        float fogF = smoothstep(uFogNear, uFogFar, vViewDepth);
        col = mix(col, uFogColor, fogF * 0.65);

        // Soft shoreline alpha feather so water meets curved stone/sand cleanly with zero jaggy step
        float alpha = mix(0.76, 0.96, smoothstep(0.0, 1.4, depth + shoreDist * 0.5));
        #ifdef CANAL
          alpha = mix(0.9, 0.98, smoothstep(0.0, 1.2, depth + shoreDist * 0.45));
        #endif
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  lib.track(mat);
  return mat;
};

const createBeamMaterial = (lib: MaterialLibrary, color: string): THREE.ShaderMaterial => {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: 0.72 } },
    vertexShader: `
      varying float vAlong;
      varying float vFacing;
      void main() {
        // Local -Y runs from the lamp (y = 0) to the ground pool (y = -1).
        vAlong = clamp(-position.y, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vFacing = abs(n.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying float vAlong;
      varying float vFacing;
      void main() {
        // A hollow cone: bright down the middle, a soft rim, and the snow still visible through it.
        float core = pow(vFacing, 1.4);
        float rim = pow(1.0 - vFacing, 1.8);
        float along = smoothstep(0.0, 0.12, vAlong);
        float alpha = (0.035 + core * 0.1 + rim * 0.14) * along * uIntensity;
        vec3 col = uColor * (0.8 + core);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.28));
      }
    `,
  });
  lib.track(mat);
  return mat;
};

const radialTexture = (lib: MaterialLibrary, inner: string, outer: string): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.55, inner.replace(/[\d.]+\)$/, '0.35)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  lib.track(tex);
  return tex;
};

const buildInteractableVisual = (
  lib: MaterialLibrary,
  inter: InteractableEntity,
  snowy: boolean,
  sprites: ReturnType<typeof createPaintedSpriteFactory>,
): InteractableVisual => {
  const g = new THREE.Group();
  g.position.set(inter.pos.x, inter.floor * FLOOR_HEIGHT, inter.pos.z);
  const metal = lib.color('#4d555b', { roughness: 0.5, metalness: 0.55 });
  const darkMetal = lib.color('#2b3034', { roughness: 0.5, metalness: 0.6 });
  const olive = lib.color('#55593b', { roughness: 0.8 });
  const wood = lib.standard('planks', { tint: '#a07c52' });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
    lib.track(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const statusMat = new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.6 });
  lib.track(statusMat);
  const statusLamp = (x: number, y: number, z: number): THREE.Mesh => add(new THREE.SphereGeometry(0.07, 8, 6), statusMat, x, y, z);
  const c4Mat = lib.color('#6b5a32', { roughness: 0.8 });
  const c4 = add(new THREE.BoxGeometry(0.32, 0.18, 0.22), c4Mat, 0, 0.9, inter.radius * 0.7);
  c4.visible = false;
  const blinkMat = new THREE.MeshStandardMaterial({ color: '#ff2a18', emissive: '#ff2a18', emissiveIntensity: 2.5 });
  lib.track(blinkMat);
  const blink = add(new THREE.SphereGeometry(0.05, 6, 4), blinkMat, 0, 1.02, inter.radius * 0.7);
  blink.visible = false;
  const body = new THREE.Group();
  g.add(body);
  const addB = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
    const m = add(geo, mat, x, y, z, ry);
    g.remove(m);
    body.add(m);
    return m;
  };

  switch (inter.type) {
    case 'generator': {
      addB(new THREE.BoxGeometry(1.9, 1.1, 1.0), olive, 0, 0.6, 0);
      addB(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 12), metal, 0.1, 0.55, 0).rotation.z = Math.PI / 2;
      addB(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), darkMetal, -0.7, 1.4, 0.3);
      addB(new THREE.BoxGeometry(2.0, 0.08, 1.1), lib.color('#c9a227', { roughness: 0.6 }), 0, 1.17, 0);
      statusLamp(0.8, 1.25, 0.45);
      break;
    }
    case 'electric_panel':
    case 'light_switch':
    case 'alarm_panel': {
      addB(new THREE.BoxGeometry(0.3, 1.5, 0.9), darkMetal, 0, 0.75, 0);
      addB(new THREE.BoxGeometry(0.06, 0.5, 0.12), lib.color('#b3261e', { roughness: 0.5 }), 0.18, 1.05, 0.2);
      addB(new THREE.BoxGeometry(0.04, 0.8, 0.6), lib.color('#c9a227', { roughness: 0.5 }), 0.16, 0.7, -0.05);
      statusLamp(0.18, 1.45, -0.3);
      break;
    }
    case 'radio_console': {
      addB(new THREE.BoxGeometry(1.4, 0.78, 0.7), wood, 0, 0.39, 0);
      addB(new THREE.BoxGeometry(1.1, 0.55, 0.45), lib.color('#3d4436', { roughness: 0.7 }), 0, 1.05, -0.05);
      for (let i = 0; i < 4; i++) addB(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), lib.color('#e3dcc6', { roughness: 0.4 }), -0.35 + i * 0.23, 1.08, 0.2).rotation.x = Math.PI / 2;
      addB(new THREE.CylinderGeometry(0.012, 0.012, 1.6, 4), darkMetal, 0.45, 2.0, -0.15);
      statusLamp(-0.45, 1.36, 0.18);
      break;
    }
    case 'supply_crate': {
      const boards = lib.standard('planks', { tint: '#abb374', grayscale: true });
      const brass = lib.color('#dab464', { roughness: 0.52, metalness: 0.18 });
      addB(worldUvBox(1.42, 0.73, 0.98, 1.5), boards, 0, 0.365, 0);
      addB(worldUvBox(1.51, 0.15, 1.06, 1.5), boards, 0, 0.81, 0);
      for (const side of [-1, 1]) {
        addB(new THREE.BoxGeometry(0.115, 0.91, 1.08), olive, 0.5 * side, 0.46, 0);
        addB(new THREE.BoxGeometry(0.15, 0.19, 0.065), brass, 0.5 * side, 0.68, 0.55);
        addB(new THREE.BoxGeometry(0.08, 0.11, 0.48), brass, 0.73 * side, 0.47, 0);
      }
      const star = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 0.22 : 0.09;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const starMesh = addB(new THREE.ShapeGeometry(star), lib.color('#fff3bd', { roughness: 0.7 }), 0, 0.895, 0);
      starMesh.rotation.x = -Math.PI / 2;
      break;
    }
    case 'cargo_crate': {
      addB(worldUvBox(1.8, 1.3, 1.3, 1.2), wood, 0, 0.65, 0);
      addB(new THREE.BoxGeometry(1.84, 0.08, 1.34), darkMetal, 0, 0.35, 0);
      addB(new THREE.BoxGeometry(1.84, 0.08, 1.34), darkMetal, 0, 1.0, 0);
      addB(new THREE.BoxGeometry(0.5, 0.5, 0.02), lib.color('#c9a227', { roughness: 0.6 }), 0.4, 0.8, 0.66);
      break;
    }
    case 'intel_doc':
    case 'evidence_files': {
      if (inter.type === 'evidence_files') {
        addB(new THREE.BoxGeometry(0.6, 1.3, 0.6), lib.color('#5a5e55', { roughness: 0.6, metalness: 0.4 }), 0, 0.65, 0);
        for (let i = 0; i < 3; i++) addB(new THREE.BoxGeometry(0.02, 0.3, 0.45), lib.color('#1d1f1e', { roughness: 0.5 }), 0.31, 0.3 + i * 0.4, 0);
      } else {
        addB(worldUvBox(1.4, 0.78, 0.8, 1.2), wood, 0, 0.39, 0);
        addB(new THREE.BoxGeometry(0.42, 0.04, 0.3), lib.color('#d9c48a', { roughness: 0.9 }), 0.1, 0.8, 0.05, 0.2);
        addB(new THREE.BoxGeometry(0.42, 0.02, 0.3), lib.color('#efe8d2', { roughness: 0.9 }), -0.3, 0.8, -0.1, -0.3);
        addB(new THREE.CylinderGeometry(0.04, 0.12, 0.4, 8), lib.color('#2f5b3a', { roughness: 0.4 }), 0.5, 0.98, -0.25);
      }
      break;
    }
    case 'captive': {
      addB(worldUvBox(0.5, 0.45, 0.5, 1.2), wood, 0, 0.22, 0);
      addB(new THREE.BoxGeometry(0.06, 0.6, 0.5), wood, -0.25, 0.75, 0);
      break;
    }
    case 'radar_dish': {
      if (inter.floor >= 1) {
        addB(new THREE.CylinderGeometry(0.25, 0.4, 1.6, 10), metal, 0, 0.8, 0);
        const dish = addB(new THREE.SphereGeometry(1.7, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), lib.color('#d8dcdf', { roughness: 0.5, metalness: 0.3 }), 0, 1.9, 0);
        dish.rotation.z = Math.PI * 0.62;
        (dish.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
        addB(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 4), darkMetal, 0.7, 2.3, 0).rotation.z = -0.8;
      } else {
        addB(new THREE.BoxGeometry(0.8, 0.32, 0.5), lib.color('#4a4034', { roughness: 0.9 }), 0, 0.16, 0);
        addB(new THREE.BoxGeometry(0.22, 0.14, 0.22), lib.color('#8a2a22', { roughness: 0.6 }), 0.16, 0.38, 0);
        addB(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 5), darkMetal, 0.3, 0.2, 0.1).rotation.z = 0.8;
      }
      statusLamp(1.0, 1.4, 0.9);
      break;
    }
    case 'comms_tower': {
      addB(new THREE.BoxGeometry(1.6, 1.4, 1.2), darkMetal, 0, 0.7, 0);
      for (let i = 0; i < 5; i++) addB(new THREE.BoxGeometry(0.04, 0.9, 0.9), lib.color('#1a1d1f', { roughness: 0.4 }), 0.81, 0.7, 0);
      addB(new THREE.CylinderGeometry(0.05, 0.1, 3.6, 6), metal, 0, 3.2, 0);
      const dish = addB(new THREE.SphereGeometry(0.7, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), lib.color('#cfd3d6', { roughness: 0.5 }), 0.2, 4.2, 0);
      dish.rotation.z = Math.PI * 0.5;
      (dish.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
      statusLamp(0.82, 1.25, 0.4);
      break;
    }
    case 'fuel_tank': {
      if (inter.id === 'wagon_shell') {
        archiveWagon(lib, body);
        break;
      }
      if (inter.id.startsWith('missile_cuba_')) {
        transporter(lib, body);
        break;
      }
      const tank = addB(new THREE.CylinderGeometry(1.0, 1.0, 2.8, 16), lib.color('#7f8a78', { roughness: 0.55, metalness: 0.4 }), 0, 1.15, 0);
      tank.rotation.z = Math.PI / 2;
      addB(new THREE.BoxGeometry(0.3, 0.3, 2.0), darkMetal, -1.0, 0.2, 0);
      addB(new THREE.BoxGeometry(0.3, 0.3, 2.0), darkMetal, 1.0, 0.2, 0);
      addB(new THREE.BoxGeometry(2.9, 0.12, 0.12), lib.color('#b3261e', { roughness: 0.5 }), 0, 1.15, 1.0);
      break;
    }
    case 'hiding_spot': {
      const name = inter.name.toLowerCase();
      const art: PropSpriteName = name.includes('drift') ? 'snow_pile_shovel'
        : name.includes('hollow') || name.includes('hedge') ? 'bush'
        : name.includes('drum') ? 'fuel_drums' : name.includes('culvert') ? 'rocks'
        : snowy ? 'crate_stack_snow' : 'crate_stack';
      const card = !name.includes('locker') && sprites.create(art, 0, 0, 0, 1, 0);
      if (card) {
        body.add(card);
        break;
      }
      if (name.includes('hedge') || name.includes('shrub')) {
        // Vegetation hiding spots are dressed by bush props; keep a low leaf mound
        addB(new THREE.SphereGeometry(1.0, 10, 8), lib.standard('grass', { tint: snowy ? '#c9d2c4' : '#7fa34e', grayscale: true }), 0, 0.45, 0).scale.set(1.3, 0.6, 1.1);
      } else if (name.includes('locker') || name.includes('chest')) {
        addB(new THREE.BoxGeometry(1.2, 1.6, 0.7), lib.color('#5b6458', { roughness: 0.6, metalness: 0.4 }), 0, 0.8, 0);
        addB(new THREE.BoxGeometry(0.02, 1.4, 0.6), darkMetal, 0.6, 0.8, 0);
      } else if (name.includes('crate') || name.includes('container') || name.includes('shed')) {
        addB(worldUvBox(1.6, 1.2, 1.2, 1.2), wood, 0, 0.6, 0);
      } else {
        addB(new THREE.BoxGeometry(1.7, 1.15, 1.1), lib.color('#2f4a36', { roughness: 0.7, metalness: 0.3 }), 0, 0.58, 0);
        addB(new THREE.BoxGeometry(1.8, 0.08, 1.2), lib.color('#26332a', { roughness: 0.7 }), 0, 1.18, 0);
      }
      break;
    }
    case 'wire_fence':
    default:
      break;
  }

  const smokeMat = new THREE.MeshBasicMaterial({ color: '#2b2b2b', transparent: true, opacity: 0.4, depthWrite: false });
  lib.track(smokeMat);
  const smokeGeo = new THREE.SphereGeometry(0.6, 8, 6);
  lib.track(smokeGeo);
  const smoke: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(smokeGeo, smokeMat);
    s.visible = false;
    g.add(s);
    smoke.push(s);
  }

  const update = (it: InteractableEntity, time: number): void => {
    const destroyed = it.state === 'destroyed';
    body.visible = it.state !== 'rescued' && it.type !== 'wire_fence';
    body.scale.set(1, destroyed ? 0.35 : it.state === 'looted' && it.type !== 'supply_crate' ? 0.92 : 1, 1);
    body.rotation.z = destroyed ? 0.25 : 0;
    statusMat.color.set(it.state === 'active' ? '#22c55e' : destroyed ? '#111111' : '#7a7a7a');
    statusMat.emissive.set(it.state === 'active' ? '#22c55e' : '#000000');
    const planted = it.state === 'planted';
    c4.visible = planted;
    blink.visible = planted && Math.sin(time * (8 + (5 - it.explosiveTimer) * 4)) > 0;
    for (let i = 0; i < smoke.length; i++) {
      const s = smoke[i]!;
      s.visible = destroyed;
      if (destroyed) {
        const t = (time * 0.35 + i * 0.25) % 1;
        s.position.set(Math.sin(i * 2.1 + time * 0.3) * 0.4, 0.8 + t * 4.5, Math.cos(i * 1.7) * 0.3);
        s.scale.setScalar(0.6 + t * 1.8);
        (s.material as THREE.MeshBasicMaterial).opacity = 0.42 * (1 - t);
      }
    }
  };
  update(inter, 0);
  return { object: g, update };
};

/** Vehicle paint: mud grime low on the body, patchy wear, and the unit outline tag like soldiers. */
const vehicleMaterial = (lib: MaterialLibrary, hex: string, roughness: number, metalness: number, grime = true): THREE.MeshStandardMaterial => {
  const m = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness });
  m.onBeforeCompile = (shader) => {
    markUnitPixels(shader);
    if (!grime) return;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vBdWorld;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvBdWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'uniform float uUnitMask;',
        'uniform float uUnitMask;\nvarying vec3 vBdWorld;\nfloat bdHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  float h = vBdWorld.y - floor(vBdWorld.y / 4.0 + 0.001) * 4.0;
  float mud = mix(0.55, 1.0, smoothstep(0.15, 1.1, h));
  float wear = 0.9 + 0.12 * bdHash(floor(vBdWorld.xz * 3.0 + vBdWorld.y * 2.0));
  diffuseColor.rgb *= mud * wear;
}`,
      );
  };
  m.customProgramCacheKey = () => (grime ? 'bd-vehicle-grime' : 'bd-vehicle');
  lib.track(m);
  return m;
};

const buildVehicleVisual = (lib: MaterialLibrary, veh: VehicleEntity, snowy: boolean): VehicleVisual => {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const paint =
    veh.type === 'patrol_boat'
      ? vehicleMaterial(lib, '#3c4650', 0.6, 0.3, false)
      : veh.type === 'snowcat'
        ? vehicleMaterial(lib, '#9c3a26', 0.62, 0.22)
        : vehicleMaterial(lib, '#4b5338', 0.72, 0.18);
  const dark = vehicleMaterial(lib, '#1b1d1e', 0.8, 0.1, false);
  const canvas = vehicleMaterial(lib, '#6f6a4a', 0.95, 0);
  const glass = vehicleMaterial(lib, '#2a3a44', 0.15, 0.5, false);
  const steel = vehicleMaterial(lib, '#5a5c58', 0.5, 0.6, false);
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
    lib.track(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    body.add(m);
    return m;
  };
  const L = veh.length;
  const W = veh.width;
  if (veh.type === 'inflatable_boat') {
    const rubber = vehicleMaterial(lib, '#4e5c38', 0.9, 0.02, false);
    const skin = vehicleMaterial(lib, '#c2b48a', 0.95, 0, false);
    const ring = new THREE.TorusGeometry(0.52, 0.11, 6, 16);
    ring.rotateX(Math.PI / 2);
    const tube = add(ring, rubber, 0, 0.3, 0);
    tube.scale.set(L * 0.46, 1, W * 0.78);
    add(new THREE.BoxGeometry(L * 0.52, 0.05, W * 0.42), skin, 0, 0.26, 0);
    add(new THREE.BoxGeometry(L * 0.62, 0.035, 0.05), skin, 0.05, 0.34, W * 0.08);
  } else if (veh.type === 'patrol_boat') {
    const hull = new THREE.BoxGeometry(L, 0.9, W, 6, 1, 2);
    const pos = hull.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const k = x > 0 ? 1 - Math.pow(x / (L / 2), 2) * 0.75 : 1;
      pos.setZ(i, pos.getZ(i) * k);
    }
    hull.computeVertexNormals();
    add(hull, paint, 0, 0.25, 0);
    add(new THREE.BoxGeometry(L * 0.32, 1.0, W * 0.7), lib.color('#d6d3c8', { roughness: 0.6 }), -L * 0.1, 1.15, 0);
    add(new THREE.BoxGeometry(L * 0.34, 0.08, W * 0.75), dark, -L * 0.1, 1.68, 0);
    add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4), dark, -L * 0.15, 2.4, 0);
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 10), dark, L * 0.06, 1.8, 0).rotation.z = Math.PI / 2;
  } else if (veh.type === 'snowcat') {
    // Tracks with road wheels and grouser pads
    for (const side of [1, -1]) {
      const tz = side * (W / 2 - 0.27);
      add(new THREE.BoxGeometry(L * 0.9, 0.5, 0.52), dark, 0, 0.36, tz);
      for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.1, 0.08, 0.56), steel, -L * 0.43 + (i * L * 0.86) / 8, 0.62, tz);
      const rw = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10);
      rw.rotateX(Math.PI / 2);
      for (let i = 0; i < 4; i++) add(rw.clone(), steel, -L * 0.3 + (i * L * 0.6) / 3, 0.34, tz + side * 0.27);
      rw.dispose();
    }
    add(new THREE.BoxGeometry(L * 0.85, 0.7, W * 0.78), paint, 0, 0.95, 0);
    add(new THREE.BoxGeometry(L * 0.5, 0.92, W * 0.76), paint, -L * 0.1, 1.76, 0);
    add(new THREE.BoxGeometry(0.04, 0.55, W * 0.66), glass, L * 0.152, 1.84, 0);
    for (const side of [1, -1]) {
      add(new THREE.BoxGeometry(L * 0.36, 0.42, 0.04), glass, -L * 0.1, 1.86, side * (W * 0.38 + 0.01));
      add(new THREE.BoxGeometry(0.16, 0.14, 0.12), vehicleMaterial(lib, '#f5e7b8', 0.4, 0, false), L * 0.43, 1.16, side * W * 0.28);
    }
    add(new THREE.BoxGeometry(L * 0.46, 0.06, W * 0.66), steel, -L * 0.1, 2.28, 0);
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), dark, -L * 0.36, 2.0, W * 0.3);
    if (snowy) add(new THREE.BoxGeometry(L * 0.5, 0.1, W * 0.78), lib.standard('snow'), -L * 0.1, 2.27, 0);
  } else {
    // Truck: bonnet with grille, cab, canvas tilt on hoops, fenders, bumpers, spare wheel
    add(new THREE.BoxGeometry(L * 0.22, 0.75, W * 0.8), paint, L * 0.37, 1.0, 0);
    add(new THREE.BoxGeometry(0.06, 0.62, W * 0.6), dark, L * 0.482, 1.0, 0);
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.07, 0.56, 0.04), steel, L * 0.488, 1.0, -W * 0.24 + (i * W * 0.48) / 4);
    add(new THREE.BoxGeometry(0.14, 0.16, W * 1.02), steel, L * 0.5, 0.62, 0);
    add(new THREE.BoxGeometry(L * 0.2, 1.05, W * 0.92), paint, L * 0.16, 1.4, 0);
    add(new THREE.BoxGeometry(L * 0.21, 0.06, W * 0.96), paint, L * 0.16, 1.95, 0);
    add(new THREE.BoxGeometry(0.04, 0.45, W * 0.75), glass, L * 0.265, 1.62, 0);
    for (const side of [1, -1]) {
      add(new THREE.BoxGeometry(L * 0.12, 0.38, 0.04), glass, L * 0.17, 1.62, side * (W * 0.46 + 0.01));
      add(new THREE.BoxGeometry(0.05, 0.22, 0.14), dark, L * 0.27, 1.78, side * (W * 0.5 + 0.08));
    }
    add(new THREE.BoxGeometry(L * 0.58, 0.25, W), dark, -L * 0.2, 0.75, 0);
    const cover = new THREE.CylinderGeometry(W * 0.52, W * 0.52, L * 0.56, 12, 1, false, 0, Math.PI);
    cover.rotateZ(Math.PI / 2);
    cover.rotateX(-Math.PI / 2);
    add(cover, canvas, -L * 0.2, 1.4, 0).scale.set(1, 1.1, 1);
    add(new THREE.BoxGeometry(L * 0.58, 0.6, W), canvas, -L * 0.2, 1.15, 0);
    for (let i = 0; i < 4; i++) {
      const hoop = new THREE.TorusGeometry(W * 0.53, 0.035, 4, 12, Math.PI);
      hoop.rotateY(Math.PI / 2);
      add(hoop, dark, -L * 0.46 + (i * L * 0.52) / 3, 1.4, 0).scale.set(1, 1.1, 1);
    }
    add(new THREE.BoxGeometry(0.1, 0.2, W * 0.98), steel, -L * 0.5, 0.66, 0);
    const wheel = new THREE.CylinderGeometry(0.45, 0.45, 0.32, 14);
    wheel.rotateX(Math.PI / 2);
    const hub = new THREE.CylinderGeometry(0.2, 0.2, 0.34, 8);
    hub.rotateX(Math.PI / 2);
    for (const [wx, wz] of [
      [L * 0.33, W * 0.5],
      [L * 0.33, -W * 0.5],
      [-L * 0.15, W * 0.5],
      [-L * 0.15, -W * 0.5],
      [-L * 0.36, W * 0.5],
      [-L * 0.36, -W * 0.5],
    ] as Array<[number, number]>) {
      add(wheel.clone(), dark, wx, 0.45, wz);
      add(hub.clone(), steel, wx, 0.45, wz);
    }
    for (const side of [1, -1]) {
      const fender = new THREE.CylinderGeometry(0.56, 0.56, 0.42, 12, 1, true, -Math.PI / 2, Math.PI);
      fender.rotateX(Math.PI / 2);
      add(fender, paint, L * 0.33, 0.5, side * W * 0.5);
    }
    add(wheel.clone(), dark, L * 0.04, 1.08, W * 0.5 + 0.14);
    wheel.dispose();
    hub.dispose();
    const lamp = new THREE.MeshStandardMaterial({ color: '#f5e7b8', emissive: '#f5d88a', emissiveIntensity: 0.6 });
    lib.track(lamp);
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), lamp, L * 0.48, 1.15, W * 0.3).rotation.z = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), lamp, L * 0.48, 1.15, -W * 0.3).rotation.z = Math.PI / 2;
  }

  const smokeMat = new THREE.MeshBasicMaterial({ color: '#222222', transparent: true, opacity: 0.4, depthWrite: false });
  lib.track(smokeMat);
  const smokeGeo = new THREE.SphereGeometry(0.7, 8, 6);
  lib.track(smokeGeo);
  const smoke: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(smokeGeo, smokeMat);
    s.visible = false;
    g.add(s);
    smoke.push(s);
  }

  const update = (v: VehicleEntity, time: number): void => {
    g.position.set(v.pos.x, v.floor * FLOOR_HEIGHT, v.pos.z);
    g.rotation.y = -v.facing;
    if (v.type === 'patrol_boat') {
      body.position.y = Math.sin(time * 1.3) * 0.08 - 0.1;
      body.rotation.x = Math.sin(time * 0.9) * 0.03;
    } else if (v.type === 'inflatable_boat') {
      body.position.y = Math.sin(time * 1.7 + v.pos.x) * 0.05;
      body.rotation.z = Math.sin(time * 1.2) * 0.05;
    }
    const wrecked = v.state === 'destroyed';
    const damaged = v.state === 'sabotaged' || wrecked;
    body.scale.y = wrecked ? 0.8 : 1;
    body.rotation.z = wrecked ? 0.06 : 0;
    for (let i = 0; i < smoke.length; i++) {
      const s = smoke[i]!;
      s.visible = damaged;
      if (damaged) {
        const t = (time * 0.3 + i * 0.25) % 1;
        s.position.set(L * 0.35 + Math.sin(i + time * 0.4) * 0.3, 1.4 + t * 4, Math.cos(i * 1.3) * 0.3);
        s.scale.setScalar(0.5 + t * 1.6);
        (s.material as THREE.MeshBasicMaterial).opacity = (wrecked ? 0.5 : 0.25) * (1 - t);
      }
    }
  };
  update(veh, 0);
  return { object: g, update };
};

export const buildEnvironment = (lib: MaterialLibrary, world: WorldState): EnvironmentVisual => {
  const root = new THREE.Group();
  const m = world.missionDef;
  const snowy = m.weather === 'arctic_snow';
  let waterMaterial: THREE.ShaderMaterial | null = null;
  const buildings: BuildingVisual[] = [];
  const looseWalls = new Map<string, THREE.Object3D>();
  const doorVisuals: DoorVisual[] = [];
  const searchlights: SearchlightVisual[] = [];
  const linkTex = chainLinkTexture(lib);
  const towerHousings = new Map<string, THREE.Object3D>();
  const buildingById = new Map<string, BuildingVisual>();

  const zonesByBuilding = new Map<string, FloorZone[]>();
  for (const z of world.floorZones) {
    if (!z.buildingId) continue;
    const list = zonesByBuilding.get(z.buildingId) ?? [];
    list.push(z);
    zonesByBuilding.set(z.buildingId, list);
  }

  const design = districts[m.id];
  const exterior = design && districtKit(lib, (site) => {
    if (site.b.style === 'quonset') hut(site, snowy);
    else design(site);
  });
  const venice = m.weather === 'lagoon_night' ? venetianSurfaces(lib) : null;
  for (const b of m.buildings) {
    const walls = world.walls.filter((w) => w.buildingId === b.id);
    const zones = zonesByBuilding.get(b.id) ?? [];
    const lightZone = zones.find((z) => z.lightGroupId);
    const windowMat = new THREE.MeshStandardMaterial({
      color: '#1a2228',
      roughness: 0.25,
      metalness: 0.4,
      emissive: '#ffb45e',
      emissiveIntensity: 0.0,
    });
    lib.track(windowMat);
    const bv: BuildingVisual = {
      def: b,
      hasWalls: walls.length > 0,
      hasUpperInterior: zones.some((z) => z.floor === 1 && z.surface === 'interior'),
      hasRoofDeck: zones.some((z) => z.floor === 1 && z.surface === 'roof') && b.style !== 'watchtower',
      floorGroups: new Map(),
      windowGroups: new Map(),
      roof: null,
      upperSlab: null,
      roofDeck: null,
      windowMat,
      lightGroupId: lightZone?.lightGroupId,
      state: 'exterior',
    };

    const custom = bv.hasWalls && !bv.hasRoofDeck && (b.roof !== 'none' || b.style === 'quonset') ? exterior : null;
    if (b.style === 'watchtower') {
      const tower = buildWatchtower(lib, b, snowy);
      root.add(tower.group);
      towerHousings.set(b.id, tower.housing);
      tower.housing.position.set(b.x + b.w / 2, FLOOR_HEIGHT + 1.35, b.z + b.d / 2);
      buildings.push(bv);
      buildingById.set(b.id, bv);
      continue;
    }

    if (b.style === 'quonset' && !custom) {
      const group = new THREE.Group();
      const radius = b.d / 2;
      const length = Math.max(2, b.w - 0.3);
      const cx = b.x + b.w / 2;
      const cz = b.z + b.d / 2;
      // Reinforced concrete curb plinth sunk into the snow
      const curb = worldUvBox(b.w + 0.35, 0.75, b.d + 0.35, 2.5);
      lib.track(curb);
      const curbMesh = new THREE.Mesh(curb, lib.standard('concrete', { tint: '#6d7780', roughness: 0.92 }));
      curbMesh.position.set(cx, 0.1, cz);
      curbMesh.receiveShadow = true;
      curbMesh.castShadow = true;
      group.add(curbMesh);

      const arch = new THREE.CylinderGeometry(radius, radius, length, 28, 1, true, -Math.PI / 2, Math.PI);
      arch.rotateZ(Math.PI / 2);
      arch.translate(cx, 0.35, cz);
      const skin = lib.standard('corrugated', { tint: b.wallColor, roughness: 0.72, metalness: 0.28 });
      lib.track(arch);
      lib.track(skin);
      const shellMesh = new THREE.Mesh(arch, skin);
      shellMesh.castShadow = true;
      shellMesh.receiveShadow = true;
      group.add(shellMesh);

      // Exterior structural steel rib arches every 3.5m
      const ribMat = lib.color('#343e46', { roughness: 0.55, metalness: 0.55 });
      const ribGeo = new THREE.TorusGeometry(radius + 0.05, 0.07, 6, 20, Math.PI);
      ribGeo.rotateY(Math.PI / 2);
      lib.track(ribGeo);
      const ribCount = Math.max(3, Math.floor(length / 3.4));
      for (let i = 0; i <= ribCount; i++) {
        const rx = cx - length / 2 + (i / ribCount) * length;
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.position.set(rx, 0.35, cz);
        rib.castShadow = true;
        group.add(rib);
      }

      const capGeo = new THREE.CircleGeometry(radius, 18, -Math.PI / 2, Math.PI);
      capGeo.rotateY(Math.PI / 2);
      lib.track(capGeo);
      const capMat = lib.color(b.wallColor, { roughness: 0.86 });
      for (const dir of [-1, 1]) {
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.set(cx + (dir * length) / 2, 0.35, cz);
        if (dir < 0) cap.rotation.y += Math.PI;
        cap.castShadow = true;
        group.add(cap);
      }

      // Snow-drifted roof ridge & stovepipe chimney
      if (snowy) {
        const ridge = new THREE.CylinderGeometry(radius * 0.99, radius * 0.99, length * 0.92, 16, 1, true, -Math.PI * 0.26, Math.PI * 0.52);
        ridge.rotateZ(Math.PI / 2);
        ridge.translate(cx, 0.44, cz);
        lib.track(ridge);
        const capSnow = new THREE.Mesh(ridge, lib.standard('snow', { roughness: 0.96 }));
        capSnow.receiveShadow = true;
        group.add(capSnow);
      }
      const pipe = new THREE.CylinderGeometry(0.14, 0.16, 2.2, 8);
      lib.track(pipe);
      const pipeMesh = new THREE.Mesh(pipe, ribMat);
      pipeMesh.position.set(cx - length * 0.28, radius + 1.05, cz - radius * 0.25);
      pipeMesh.castShadow = true;
      group.add(pipeMesh);
      const capRing = new THREE.ConeGeometry(0.32, 0.25, 8);
      lib.track(capRing);
      const capTop = new THREE.Mesh(capRing, ribMat);
      capTop.position.set(cx - length * 0.28, radius + 2.2, cz - radius * 0.25);
      group.add(capTop);

      // Warm frosted porthole windows along both flanks
      const glass = new THREE.MeshStandardMaterial({
        color: '#2c2218',
        emissive: '#ffaa44',
        emissiveIntensity: 0.95,
        roughness: 0.25,
        metalness: 0.1,
      });
      lib.track(glass);
      const port = new THREE.BoxGeometry(0.7, 0.48, 0.14);
      lib.track(port);
      const windows = Math.max(2, Math.floor(length / 3.8));
      for (let i = 0; i < windows; i++) {
        const x = b.x + (b.w - length) / 2 + ((i + 0.5) * length) / windows;
        for (const side of [-1, 1]) {
          const hole = new THREE.Mesh(port, glass);
          hole.position.set(x, 0.35 + radius * 0.42, cz + side * (radius - 0.02));
          group.add(hole);
        }
      }
      root.add(group);
      bv.floorGroups.set(0, group);
      buildings.push(bv);
      buildingById.set(b.id, bv);
      continue;
    }

    if (venice && (b.id.startsWith('fondamenta_') || b.id.startsWith('venice_'))) {
      bv.roof = b.id.startsWith('venice_')
        ? buildMonument(lib, venice, b.id.slice(7) as Monument)
        : buildHouses(lib, venice, b, []);
      const base = closedBlock(lib, venice.stone, b);
      if (b.id === 'venice_vecchie') taperVecchie(base);
      root.add(base, bv.roof);
      bv.floorGroups.set(0, base);
      buildings.push(bv);
      buildingById.set(b.id, bv);
      continue;
    }
    const wallMatKey = wallTextureFor(defaultWallMaterial(b));
    const tint = new THREE.Color('#ffffff').lerp(new THREE.Color(b.wallColor), 0.22).getStyle();
    const exteriorMat = weatherWallMaterial(lib.standard(wallMatKey, { tint, roughness: 0.92 }), WALL_TEXTURE_CONTRAST[wallMatKey] ?? 0.8);
    lib.track(exteriorMat);
    const interiorMat = lib.standard('plaster', { tint: '#d6d0c0', roughness: 0.95 });

    for (const floor of [0, 1] as FloorId[]) {
      const fw = walls.filter((w) => w.floor === floor);
      if (fw.length === 0) continue;
      const group = new THREE.Group();
      group.position.y = floor * FLOOR_HEIGHT;
      const ext: THREE.BufferGeometry[] = [];
      const int: THREE.BufferGeometry[] = [];
      const crates: WallSegment[] = [];
      for (const w of fw) {
        if (w.material === 'wood' && w.height < 3) {
          crates.push(w);
          continue;
        }
        const inset = isExteriorWall(w, b) && w.material !== 'fence' ? Math.min(0.62, w.height * 0.16) : 0;
        const geo = wallBoxGeo(w, w.height, 0, wallMatKey === 'brick' ? 2.4 : 3.0, inset);
        (isExteriorWall(w, b) ? ext : int).push(geo);
      }
      mergeInto(group, ext, exteriorMat, lib);
      mergeInto(group, int, interiorMat, lib);
      // Waist-high copy shown when the player is inside, so the room opens instead of squashing.
      const SILL_H = 1.05;
      const tile = wallMatKey === 'brick' ? 2.4 : 3.0;
      const sillExt: THREE.BufferGeometry[] = [];
      const sillInt: THREE.BufferGeometry[] = [];
      for (const w of fw) {
        if ((w.material === 'wood' && w.height < 3) || w.height <= SILL_H + 0.2) continue;
        const inset = isExteriorWall(w, b) && w.material !== 'fence' ? Math.min(0.62, w.height * 0.16) : 0;
        const geo = wallBoxGeo(w, SILL_H, 0, tile, inset);
        (isExteriorWall(w, b) ? sillExt : sillInt).push(geo);
      }
      const sill = new THREE.Group();
      sill.visible = false;
      sill.userData.sill = true;
      mergeInto(sill, sillExt, exteriorMat, lib);
      mergeInto(sill, sillInt, interiorMat, lib);
      if (sill.children.length > 0) group.add(sill);
      if (!venice && !custom && floor === 0 && ext.length > 0) {
        const isCasemate = b.style === 'coastal_casemate';
        const r = isCasemate ? Math.min(2.1, b.w * 0.18, b.d * 0.18) : Math.min(0.68, b.w * 0.12, b.d * 0.12);
        const postH = fw.reduce((acc, w) => Math.max(acc, w.height), 3);
        const postGeo = new THREE.CylinderGeometry(r, r * (isCasemate ? 1.08 : 1.04), postH + 0.5, isCasemate ? 16 : 12);
        lib.track(postGeo);
        for (const [cx, cz] of [
          [b.x + r * 0.35, b.z + r * 0.35],
          [b.x + b.w - r * 0.35, b.z + r * 0.35],
          [b.x + r * 0.35, b.z + b.d - r * 0.35],
          [b.x + b.w - r * 0.35, b.z + b.d - r * 0.35],
        ] as Array<[number, number]>) {
          const post = new THREE.Mesh(postGeo, exteriorMat);
          post.position.set(cx, postH / 2 - 0.25, cz);
          post.castShadow = true;
          post.receiveShadow = true;
          group.add(post);
        }
        // Colonial shophouse (1950s Hong Kong Tong Lau): striped front awnings, colonnade pillars & vertical signs!
        if (b.style === 'colonial_shophouse') {
          const awning = lib.color('#9c3224', { roughness: 0.85 });
          const cream = lib.color('#e6d9b8', { roughness: 0.88 });
          const signMat = lib.color('#1d3d32', { roughness: 0.7 });
          const gold = lib.color('#e2ba58', { emissive: '#a87d22', emissiveIntensity: 0.35, roughness: 0.5 });
          const awnGeo = new THREE.BoxGeometry(b.w - 0.6, 0.12, 1.85);
          lib.track(awnGeo);
          const awn = new THREE.Mesh(awnGeo, awning);
          awn.position.set(b.x + b.w / 2, 2.75, b.z + b.d + 0.82);
          awn.rotation.x = 0.24;
          awn.castShadow = true;
          group.add(awn);
          const pillarGeo = new THREE.BoxGeometry(0.32, 2.7, 0.32);
          lib.track(pillarGeo);
          const bays = Math.max(2, Math.floor(b.w / 3.8));
          for (let i = 0; i <= bays; i++) {
            const px = b.x + 0.5 + ((b.w - 1.0) * i) / bays;
            const pil = new THREE.Mesh(pillarGeo, cream);
            pil.position.set(px, 1.35, b.z + b.d + 1.5);
            pil.castShadow = true;
            group.add(pil);
          }
          // Vertical Hong Kong timber signboard projecting from facade
          const sb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.75), signMat);
          sb.position.set(b.x + b.w * 0.28, 3.6, b.z + b.d + 1.0);
          sb.castShadow = true;
          group.add(sb);
          const sbTrim = new THREE.Mesh(new THREE.BoxGeometry(0.19, 1.7, 0.45), gold);
          sbTrim.position.set(b.x + b.w * 0.28, 3.6, b.z + b.d + 1.0);
          group.add(sbTrim);
        }
        // Coastal casemate: thick dark firing embrasure slits & upper concrete blast brow
        if (isCasemate) {
          const brow = new THREE.Mesh(worldUvBox(b.w + 0.7, 0.45, b.d + 0.7, 3), lib.standard('concrete', { tint: '#4b5658', roughness: 0.9 }));
          brow.position.set(b.x + b.w / 2, postH - 0.15, b.z + b.d / 2);
          brow.castShadow = true;
          brow.receiveShadow = true;
          group.add(brow);
          const slitMat = lib.color('#0d1214', { roughness: 0.95 });
          for (let sx = b.x + 4.5; sx < b.x + b.w - 3.5; sx += 5.5) {
            const slit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.3), slitMat);
            slit.position.set(sx, 2.1, b.z + b.d + 0.14);
            group.add(slit);
          }
        }
      }
      const trims = fw
        .filter((w) => isExteriorWall(w, b))
        .map((w) => wallBoxGeo({ ...w, thickness: w.thickness + 0.1 }, 0.35, 0, 2));
      mergeInto(group, trims, lib.color('#3a3632', { roughness: 0.9 }), lib);
      for (const cw of crates) {
        const cg = buildCrateWall(lib, { ...cw, floor: 0 });
        group.add(cg);
      }
      const windows = custom || (venice && !bv.hasRoofDeck) ? new THREE.Group() : buildWindows(lib, b, fw.map((w) => ({ ...w, floor: 0 as FloorId })), world.doors.map((d) => ({ ...d, floor: d.floor === floor ? 0 : 1 })) as DoorEntity[], 0, windowMat);
      group.add(windows);
      if (!venice && !custom && ext.length > 0 && floor === b.floors - 1) {
        addStoreyDress(lib, b, group, fw.reduce((acc, w) => Math.max(acc, w.height), 3));
      }
      if (venice && (b.id === 'bldg_study' || b.id === 'bldg_cafe')) furnishRoom(lib, venice.stone, b, floor, group);
      bv.windowGroups.set(floor, windows);
      root.add(group);
      bv.floorGroups.set(floor, group);
    }

    const top = walls.reduce((acc, w) => Math.max(acc, w.floor * FLOOR_HEIGHT + w.height), 0);
    const roofStyle = b.roof ?? (b.style === 'arctic_bunker' ? 'flat_snow' : b.style === 'concrete_bloc' ? 'flat' : 'gable');

    for (const z of zones) {
      if (z.floor !== 1) continue;
      if (z.surface === 'interior') {
        const slabGroup = new THREE.Group();
        const geo = worldUvBox(z.w, 0.22, z.d, 2.8);
        mergeInto(slabGroup, [placeGeo(geo, z.x + z.w / 2, FLOOR_HEIGHT - 0.11, z.z + z.d / 2, 0)], lib.standard('planks', { tint: '#b48a5c' }), lib);
        root.add(slabGroup);
        bv.upperSlab = slabGroup;
      } else if (z.surface === 'roof') {
        const attic = m.id === 'm_lime_roof' && b.id === 'bldg_attic';
        const deck = attic ? new THREE.Group() : buildFlatRoof(lib, z, FLOOR_HEIGHT, snowy, false);
        if (attic) {
          const slab = placeGeo(worldUvBox(z.w, 0.25, z.d, 3), z.x + z.w / 2, FLOOR_HEIGHT - 0.06, z.z + z.d / 2, 0);
          mergeInto(deck, [slab], lib.color('#e0c598'), lib);
        }
        root.add(deck);
        bv.roofDeck = deck;
      }
    }

    if (bv.hasWalls && !bv.hasRoofDeck && (custom || roofStyle !== 'none')) {
      if (venice) {
        bv.roof = buildHouses(lib, venice, b, walls);
      } else if (custom) {
        bv.roof = custom(b, walls, top, windowMat);
      } else if (roofStyle === 'gable' || roofStyle === 'hip') {
        bv.roof = buildPitchedRoof(lib, b, top, roofStyle, snowy);
        // Bonded warehouse gets a classic raised clerestory skylight monitor along the roof ridge
        if (b.style === 'harbour_warehouse' && bv.roof) {
          const monW = b.w * 0.68;
          const monD = Math.min(3.4, b.d * 0.18);
          const ridgeY = top + Math.min(b.w, b.d) * 0.16;
          const monMat = lib.standard('corrugated', { tint: '#4b4840', roughness: 0.85 });
          const monGlass = lib.color('#ffd898', { emissive: '#ff9d3b', emissiveIntensity: 0.45, roughness: 0.3 });
          const monBody = new THREE.Mesh(worldUvBox(monW, 1.05, monD, 2.5), monMat);
          monBody.position.set(b.x + b.w / 2, ridgeY + 0.55, b.z + b.d / 2);
          monBody.castShadow = true;
          bv.roof.add(monBody);
          const monStrip = new THREE.Mesh(new THREE.BoxGeometry(monW - 0.5, 0.42, monD + 0.08), monGlass);
          monStrip.position.set(b.x + b.w / 2, ridgeY + 0.55, b.z + b.d / 2);
          bv.roof.add(monStrip);
          const monCap = new THREE.Mesh(worldUvBox(monW + 0.5, 0.18, monD + 0.65, 2.5), monMat);
          monCap.position.set(b.x + b.w / 2, ridgeY + 1.15, b.z + b.d / 2);
          bv.roof.add(monCap);
        }
      } else {
        const flatTint = b.style === 'casbah' ? '#f4efe4' : b.style === 'plattenbau' ? '#8d9298' : b.style === 'pump_hall' ? '#c4b49a' : b.style === 'dam_hall' ? '#7d868a' : undefined;
        bv.roof = buildFlatRoof(lib, b, top, roofStyle === 'flat_snow' || snowy, b.style !== 'casbah', flatTint);
      }
      if (!venice && !custom && bv.roof) addRidgeFurniture(lib, b, bv.roof, top);
      root.add(bv.roof);
    }

    buildings.push(bv);
    buildingById.set(b.id, bv);
  }

  // Floor-1 decks outside buildings: natural cliff sniper shelves get solid sculpted rock buttresses + sandbags;
  // wall-tops & balconies get stone corbels so nothing ever floats like a black rectangle!
  for (const z of world.floorZones) {
    if (z.floor !== 1 || z.buildingId) continue;
    const deck = new THREE.Group();
    const cx = z.x + z.w / 2;
    const cz = z.z + z.d / 2;
    const terrainH = sampleTerrainHeight(m, cx, cz, 'actor');
    if (m.id === 'm_lime_roof' && (z.id === 'z_roof_north' || z.id === 'z_roof_house')) {
      terraces(lib, deck, z, FLOOR_HEIGHT, z.id === 'z_roof_north');
      deck.position.y += terrainH;
      root.add(deck);
      continue;
    }
    const isCliffShelf = (z.label ?? '').toLowerCase().includes('shelf') || (z.label ?? '').toLowerCase().includes('ridge');
    if (isCliffShelf) {
      // Sculpted snow-streaked faceted granite crag buttress supporting the sniper ledge solidly into the ridge
      const rockMat = lib.standard('rock', { tint: snowy ? '#7b8c9c' : '#858078', roughness: 0.9 });
      const capMat = lib.standard(snowy ? 'snow' : 'rock', { tint: snowy ? '#e6eff8' : '#9c968a', roughness: 0.92 });
      const plinthH = FLOOR_HEIGHT + 1.4;
      const plinth = new THREE.CylinderGeometry(Math.max(z.w, z.d) * 0.54, Math.max(z.w, z.d) * 0.76, plinthH, 14, 4);
      const pPos = plinth.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pPos.count; i++) {
        const vx = pPos.getX(i);
        const vy = pPos.getY(i);
        const vz = pPos.getZ(i);
        const crag = 0.86 + 0.28 * Math.sin(Math.atan2(vz, vx) * 5 + vy * 1.4);
        pPos.setXYZ(i, vx * crag, vy, vz * crag);
      }
      plinth.computeVertexNormals();
      lib.track(plinth);
      const pm = new THREE.Mesh(plinth, rockMat);
      pm.position.set(cx, FLOOR_HEIGHT - plinthH / 2 - 0.08, cz);
      pm.scale.set(z.w / Math.max(z.w, z.d), 1, z.d / Math.max(z.w, z.d));
      pm.castShadow = true;
      pm.receiveShadow = true;
      deck.add(pm);
      const topCap = new THREE.CylinderGeometry(Math.max(z.w, z.d) * 0.53, Math.max(z.w, z.d) * 0.58, 0.34, 14);
      lib.track(topCap);
      const tm = new THREE.Mesh(topCap, capMat);
      tm.position.set(cx, FLOOR_HEIGHT - 0.14, cz);
      tm.scale.set(z.w / Math.max(z.w, z.d), 1, z.d / Math.max(z.w, z.d));
      tm.receiveShadow = true;
      deck.add(tm);
      // Two-course overlapping sandbag parapet on the east overlooking edge
      const bagMat = lib.color(snowy ? '#adb9c4' : '#8a7c62', { roughness: 0.95 });
      for (let row = 0; row < 2; row++) {
        for (let s = 0; s < 7; s++) {
          const tz = z.z + 1.0 + ((z.d - 2.0) * (s + row * 0.35)) / 7;
          const bag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 1.05), bagMat);
          bag.position.set(z.x + z.w - 0.55, FLOOR_HEIGHT + 0.18 + row * 0.3, tz);
          bag.rotation.y = (s % 2 === 0 ? 1 : -1) * 0.08;
          bag.castShadow = true;
          bag.receiveShadow = true;
          deck.add(bag);
        }
      }
      deck.position.y += terrainH;
      root.add(deck);
      continue;
    }

    const slabMat = lib.standard('concrete', { tint: '#a4a096', roughness: 0.9 });
    mergeInto(deck, [placeGeo(worldUvBox(z.w, 0.28, z.d, 2.5), cx, FLOOR_HEIGHT - 0.14, cz, 0)], slabMat, lib);
    // Stone corbel brackets beneath balcony
    const corbels: THREE.BufferGeometry[] = [];
    const corbelCount = Math.max(2, Math.floor(z.w / 3));
    for (let i = 0; i <= corbelCount; i++) {
      const bx = z.x + 0.5 + ((z.w - 1) * i) / corbelCount;
      corbels.push(placeGeo(new THREE.BoxGeometry(0.32, 0.65, z.d * 0.72), bx, FLOOR_HEIGHT - 0.52, cz, 0));
    }
    mergeInto(deck, corbels, slabMat, lib);
    const rails: THREE.BufferGeometry[] = [];
    rails.push(placeGeo(new THREE.BoxGeometry(z.w, 0.08, 0.08), cx, FLOOR_HEIGHT + 1.0, z.z + z.d, 0));
    rails.push(placeGeo(new THREE.BoxGeometry(0.08, 0.08, z.d), z.x, FLOOR_HEIGHT + 1.0, cz, 0));
    rails.push(placeGeo(new THREE.BoxGeometry(0.08, 0.08, z.d), z.x + z.w, FLOOR_HEIGHT + 1.0, cz, 0));
    for (let x = z.x; x <= z.x + z.w + 0.01; x += 0.5) rails.push(placeGeo(new THREE.BoxGeometry(0.03, 1.0, 0.03), x, FLOOR_HEIGHT + 0.5, z.z + z.d, 0));
    mergeInto(deck, rails, lib.color('#2a2c2d', { roughness: 0.5, metalness: 0.6 }), lib);
    deck.position.y += terrainH;
    root.add(deck);
  }

  // Free-standing walls: fences, perimeter walls, sandbags, crates
  for (const w of world.walls) {
    if (w.buildingId) continue;
    let obj: THREE.Group;
    if (m.id === 'm_cane_reel' && w.id.startsWith('cane_')) obj = cane(lib, w);
    else if (w.material === 'fence') obj = buildFence(lib, w, linkTex);
    else if (w.material === 'sandbag') obj = buildSandbags(lib, w);
    else if (w.material === 'wood' && w.lowCover) obj = buildCrateWall(lib, w);
    else obj = buildPerimeterWall(lib, w);
    root.add(obj);
    if (m.id === 'm_coffer_pit' && w.id === 'w_dam_face') damFace(lib, obj, w);
    looseWalls.set(w.id, obj);
  }

  // Doors
  for (const door of world.doors) {
    if (door.id === 'door_barrier') {
      const bridge = bornholmerBridge(lib, door.x, door.z);
      bridge.position.y = sampleTerrainHeight(m, door.x - 34, door.z, 'actor');
      root.add(bridge);
    }
    const hostWall = world.walls.find((w) => w.buildingId === door.buildingId && w.floor === door.floor);
    const hostBuilding = m.buildings.find((b) => b.id === door.buildingId);
    const outside = hostBuilding ? { x: hostBuilding.x + hostBuilding.w / 2, z: hostBuilding.z + hostBuilding.d / 2 } : null;
    const { object, visual } = buildDoorVisual(lib, door, hostWall?.height ?? 3.6, outside);
    const host = door.buildingId ? buildingById.get(door.buildingId)?.floorGroups.get(door.floor) : undefined;
    if (host) {
      object.position.y -= door.floor * FLOOR_HEIGHT;
      host.add(object);
    } else {
      root.add(object);
    }
    doorVisuals.push(visual);
  }

  // Floor links
  for (const link of m.floorLinks) {
    const obj = buildFloorLinkVisual(lib, link);
    const containing = buildings.find(
      (b) =>
        b.hasWalls &&
        link.fromPos.x > b.def.x &&
        link.fromPos.x < b.def.x + b.def.w &&
        link.fromPos.z > b.def.z &&
        link.fromPos.z < b.def.z + b.def.d,
    );
    const host = containing?.floorGroups.get(0);
    if (host && link.type === 'stairs') {
      // Opening the floor hides tall walls. The flight has to stay, or the way up vanishes with the roof.
      obj.traverse((child) => {
        child.userData.floorLink = true;
      });
      host.add(obj);
    } else root.add(obj);
  }

  // Unified continuous optical water plane covering the entire extended world (ZERO seams or pinches!)
  const terrainField = getTerrainField(m);
  if (terrainField.hasWater) {
    const harbour = m.weather === 'harbour_mist';
    const lagoon = m.weather === 'lagoon_night';
    const desert = m.weather === 'desert_night';
    const canal = !harbour && !lagoon && !desert && !snowy;
    const worldW = m.mapWidth + WORLD_MARGIN * 2;
    const worldD = m.mapDepth + WORLD_MARGIN * 2;
    const waterMap = bakeUnifiedWaterMap(lib, m);
    const sunVec = harbour
      ? new THREE.Vector3(-0.8, 0.9, 0.35)
      : lagoon
        ? new THREE.Vector3(-0.56, 0.92, 0.62)
        : desert
          ? new THREE.Vector3(-0.7, 0.35, 0.25)
          : snowy
            ? new THREE.Vector3(-0.55, 0.42, 0.22)
            : new THREE.Vector3(-0.85, 0.62, 0.3);
    const waterMat = createOpticalWaterMaterial(
      lib,
      lagoon ? '#0b3840' : desert ? '#1a120c' : harbour ? '#061c26' : snowy ? '#0a1826' : canal ? '#0d2428' : '#0e191e',
      lagoon ? '#338e88' : desert ? '#5a3e22' : harbour ? '#1b6d66' : snowy ? '#22465e' : canal ? '#245850' : '#24423b',
      lagoon ? '#aedadd' : desert ? '#e4c49a' : harbour ? '#c6dedc' : snowy ? '#a6c2de' : canal ? '#8aa3b0' : '#748aa6',
      sunVec,
      waterMap,
      -WORLD_MARGIN,
      -WORLD_MARGIN,
      worldW,
      worldD,
      lagoon,
      canal,
    );
    waterMaterial = waterMat;
    const wGeo = new THREE.PlaneGeometry(worldW, worldD, 1, 1);
    lib.track(wGeo);
    const waterPlane = new THREE.Mesh(wGeo, waterMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(m.mapWidth / 2, 0.0, m.mapDepth / 2);
    waterPlane.renderOrder = 2;
    waterPlane.userData.water = true;
    root.add(waterPlane);

    // Timber pier substructure: heavy wooden pilings into water, edge stringers, bollards & rubber fenders!
    const timberGeos: THREE.BufferGeometry[] = [];
    const ironGeos: THREE.BufferGeometry[] = [];
    for (const pier of world.floorZones) {
      if (pier.surface !== 'wood' || pier.floor !== 0) continue;
      const poly: Array<[number, number]> = pier.polygon && pier.polygon.length >= 3
        ? pier.polygon
        : [
            [pier.x, pier.z],
            [pier.x + pier.w, pier.z],
            [pier.x + pier.w, pier.z + pier.d],
            [pier.x, pier.z + pier.d],
          ];
      const deckY = 0.68;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i]!;
        const b = poly[(i + 1) % poly.length]!;
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.5) continue;
        const ang = Math.atan2(dz, dx);
        const nx = dz / len;
        const nz = -dx / len;
        // Check if water sits just outside this edge
        const mx = (a[0] + b[0]) * 0.5 + nx * 0.6;
        const mz = (a[1] + b[1]) * 0.5 + nz * 0.6;
        const sampleH = sampleTerrainHeight(m, mx, mz, 'ground');
        if (sampleH > 0.25) continue;

        // Heavy timber curb stringer along the water-facing edge
        timberGeos.push(placeGeo(new THREE.BoxGeometry(len + 0.25, 0.28, 0.28), (a[0] + b[0]) * 0.5, deckY + 0.08, (a[1] + b[1]) * 0.5, -ang));
        // Pilings driven into the seabed every ~4.5m + iron mooring cleats
        const piles = Math.max(2, Math.ceil(len / 4.5));
        for (let k = 0; k <= piles; k++) {
          const t = k / piles;
          const px = a[0] + dx * t;
          const pz = a[1] + dz * t;
          timberGeos.push(placeGeo(new THREE.CylinderGeometry(0.18, 0.22, 2.35, 8), px, deckY - 0.55, pz, 0));
          if (k > 0 && k < piles && k % 2 === 1) {
            ironGeos.push(placeGeo(new THREE.CylinderGeometry(0.14, 0.17, 0.44, 8), px - nx * 0.45, deckY + 0.28, pz - nz * 0.45, 0));
          }
        }
      }
    }
    if (timberGeos.length > 0) mergeInto(root, timberGeos, lib.standard('planks', { tint: '#4a3624', roughness: 0.94 }), lib);
    if (ironGeos.length > 0) mergeInto(root, ironGeos, lib.color('#222628', { roughness: 0.5, metalness: 0.65 }), lib);
  }

  // Props (painted sprite cards lifted directly to sculpted terrain height!)
  const props: PropVisual[] = [];
  const lamps: EnvironmentVisual['lamps'] = [];
  const propVisualsById = new Map<string, PropVisual>();
  const sprites = createPaintedSpriteFactory(lib, Math.min(8, lib.anisotropy));
  const dress = (name: PropSpriteName, east: number, south: number, scale: number) => {
    const card = sprites.create(name, east, sampleTerrainHeight(m, east, south, 'actor'), south, scale, Math.round(east * 17));
    if (card) root.add(card);
  };
  const undergrowth = createRng(817 + m.index);
  for (const p of m.props) {
    const v = buildPropVisual(lib, p, snowy);
    root.add(v.object);
    props.push(v);
    const seed = Math.abs(Math.round(p.x * 31 + p.z * 17));
    const spriteName = spriteForProp(p.kind, snowy, seed);
    const terrainLift = sampleTerrainHeight(m, p.x, p.z, 'actor');
    const card = spriteName ? sprites.create(spriteName, p.x, p.floor * 4 + terrainLift, p.z, p.scale, seed) : null;
    if (card) {
      convertToShadowCaster(v.object);
      root.add(card);
    }
    propVisualsById.set(p.id, v);
    if (p.floor === 0 && ['pine', 'oak', 'snow_pine', 'dead_tree', 'banyan_tree'].includes(p.kind)) {
      for (let index = 0; index < 4; index++) {
        const angle = undergrowth.range(0, Math.PI * 2);
        const spread = undergrowth.range(0.75, 2.35) * p.scale;
        const name = snowy ? (index ? 'snow_pile_dirty' : 'rocks_snow') : (index ? 'tall_grass' : 'rocks');
        dress(name, p.x + Math.cos(angle) * spread, p.z + Math.sin(angle) * spread, undergrowth.range(0.37, 0.71));
      }
    }
    if (v.lampBulb) {
      const near = world.lights.find((l) => !l.isSearchlight && Math.hypot(l.pos.x - p.x, l.pos.z - p.z) < 1.5);
      lamps.push({ bulb: v.lampBulb, lightId: near?.id ?? null });
    }
  }

  const updateTide = venice ? buildTide(lib, root, world, venice.stone) : null;
  if (venice) root.add(buildCanals(lib, venice.stone), squareDetails(lib, venice));
  for (const piece of m.architecture ?? []) {
    // The playable span is built to the actual canal width, with a matching deck profile.
    if (venice && piece.elementId === 'p52-ponte') continue;
    const element = architectureById.get(piece.elementId);
    if (!element) continue;
    const model = venice && piece.elementId === 'p50-campanile' ? parishTower(lib, venice.stone) : element.build(lib);
    if (venice) {
      // The standalone studies include a water sample. Use the continuous
      // lagoon surface instead, including under the boats and pilings.
      model.traverse(child => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial &&
            child.material.transparent && ['6e8c86','1c6b62'].includes(child.material.color.getHexString())) child.visible = false;
      });
    }
    model.position.set(-element.footprint.w / 2, 0, -element.footprint.d / 2);
    const pivot = new THREE.Group();
    pivot.add(model);
    pivot.rotation.y = piece.rotation;
    pivot.position.set(
      piece.x,
      piece.floor * FLOOR_HEIGHT + sampleTerrainHeight(m, piece.x, piece.z, 'actor'),
      piece.z,
    );
    root.add(pivot);
  }

  const dressLocal = (name: PropSpriteName, x: number, z: number, scale: number) =>
    dress(name, x + (m.compoundOrigin?.x ?? 0), z + (m.compoundOrigin?.z ?? 0), scale);
  if (snowy) {
    dressLocal('sled', 21.4, 105.5, 1.05);
    dressLocal('firewood_snow', 22.1, 102.5, 0.9);
    dressLocal('signpost_snow', 33.7, 99.3, 1.18);
    dressLocal('rocks_snow', 34.6, 99.4, 0.7);
    dressLocal('bush_snow', 26.4, 111.5, 0.67);
    dressLocal('snow_pile_shovel', 42.8, 108.2, 0.85);
    dressLocal('firewood_snow', 10.4, 35.6, 1.1);
    dressLocal('ice_block', 155.6, 29.9, 0.69);
  } else if (m.weather === 'harbour_mist') {
    dressLocal('pallet', 13.6, 106.9, 0.95);
    dressLocal('tyres', 11.4, 106.9, 0.94);
    dressLocal('crate', 27.4, 102.3, 1.05);
    dressLocal('barrel', 26.3, 100.8, 0.92);
    dressLocal('pallet', 24, 106.7, 1.25);
    dressLocal('tyres', 30.4, 106.5, 0.92);
    dressLocal('crate', 161.4, 20.7, 0.85);
  } else if (m.id === 'm1_berlin_1952') {
    dressLocal('cart_wheel', 7.4, 110.6, 0.88);
    dressLocal('tall_grass', 8.2, 111.1, 0.85);
    dressLocal('rocks', 18.7, 91.6, 0.79);
    dressLocal('tall_grass', 17.1, 90.1, 0.93);
    dressLocal('tall_grass', 18.2, 91.3, 0.7);
    dressLocal('pallet', 32.1, 94.2, 1.3);
    dressLocal('tyres', 52.6, 35.4, 0.98);
    dressLocal('pallet', 158.8, 42.7, 0.84);
  }

  // Seamless Scenic Surround Dressing in the WORLD_MARGIN border so scrolling anywhere feels boundless!
  const scenicRng = createRng(m.index * 8191 + 29);
  const addScenicProp = (kind: PropDef['kind'], sx: number, sz: number, scale = 1, rotation = 0): void => {
    const fake: PropDef = {
      id: `scenic_${kind}_${Math.round(sx)}_${Math.round(sz)}`,
      kind,
      x: sx,
      z: sz,
      floor: 0,
      rotation,
      scale,
      collisionRadius: 0,
      vision: 'none',
      visionRadius: 0,
    };
    const sv = buildPropVisual(lib, fake, snowy);
    const sh = sampleTerrainHeight(m, sx, sz, 'actor');
    sv.object.position.y += sh;
    root.add(sv.object);
    props.push(sv);
    const seed = Math.abs(Math.round(sx * 31 + sz * 17));
    const spName = spriteForProp(kind, snowy, seed);
    if (spName) {
      const card = sprites.create(spName, sx, sh, sz, scale, seed);
      if (card) {
        convertToShadowCaster(sv.object);
        root.add(card);
      }
    }
  };

  if (m.weather === 'harbour_mist') {
    // Distant Victoria Harbour junks, sampans & blinking channel buoys beyond south/west/east edges
    const harbourVessels: Array<[PropDef['kind'], number, number, number, number]> = [
      ['junk_boat', -26, 78, 1.15, 0.3],
      ['junk_boat', -18, 128, 1.25, -0.5],
      ['junk_boat', m.mapWidth * 0.28, m.mapDepth + 18, 1.1, 0.15],
      ['junk_boat', m.mapWidth * 0.66, m.mapDepth + 14, 1.2, -0.35],
      ['junk_boat', m.mapWidth + 14, m.mapDepth * 0.6, 1.15, 0.8],
      ['junk_boat', m.mapWidth + 22, m.mapDepth + 2, 1.05, 1.4],
      ['sampan', -14, 58, 1.0, 0.6],
      ['sampan', m.mapWidth * 0.46, m.mapDepth + 8, 1.0, -0.8],
      ['sampan', m.mapWidth + 8, m.mapDepth * 0.8, 0.95, 1.1],
      ['harbour_buoy', -16, 98, 1.0, 0],
      ['harbour_buoy', m.mapWidth * 0.38, m.mapDepth + 6, 1.0, 0],
      ['harbour_buoy', m.mapWidth + 6, m.mapDepth * 0.47, 1.0, 0],
      ['harbour_buoy', m.mapWidth * 0.88, m.mapDepth + 12, 1.0, 0],
    ];
    for (const [k, sx, sz, sc, rot] of harbourVessels) addScenicProp(k, sx, sz, sc, rot);
    // Lush tropical Kowloon foothills rising north & north-west beyond the quay
    for (let i = 0; i < 34; i++) {
      const northBand = i < 24;
      const sx = northBand ? -32 + scenicRng.next() * (m.mapWidth + 68) : -40 + scenicRng.next() * 34;
      const sz = northBand ? -42 + scenicRng.next() * 36 : -10 + scenicRng.next() * 48;
      const kind: PropDef['kind'] = i % 3 === 0 ? 'palm_tree' : i % 2 === 0 ? 'banyan_tree' : 'bush';
      addScenicProp(kind, sx, sz, 0.95 + scenicRng.next() * 0.45, scenicRng.next() * Math.PI * 2);
    }
  } else if (m.weather === 'lagoon_night') {
    for (let i = 0; i < 16; i++) {
      const sx = -30 + scenicRng.next() * (m.mapWidth + 60);
      const sz = m.mapDepth + 4 + scenicRng.next() * 28;
      const shore = sampleShoreDistance(m, sx, sz);
      if (Math.abs(shore) < 3) continue;
      const kind: PropDef['kind'] = shore < 0 ? 'sampan' : i % 2 === 0 ? 'oak' : 'bush';
      addScenicProp(kind, sx, sz, 0.9 + scenicRng.next() * 0.4, scenicRng.next() * Math.PI * 2);
    }
  } else if (m.weather === 'desert_night') {
    for (let i = 0; i < 22; i++) {
      const side = i % 4;
      const sx = side < 2 ? -36 + scenicRng.next() * 28 : m.mapWidth + 6 + scenicRng.next() * 30;
      const sz = -16 + scenicRng.next() * (m.mapDepth + 32);
      const kind: PropDef['kind'] = i % 4 === 0 ? 'dead_tree' : i % 3 === 0 ? 'boulder' : 'rock';
      addScenicProp(kind, sx, sz, 0.85 + scenicRng.next() * 0.5, scenicRng.next() * Math.PI * 2);
    }
  } else if (m.weather === 'overcast_day') {
    for (let i = 0; i < 18; i++) {
      const sx = -18 + scenicRng.next() * (m.mapWidth + 36);
      const sz = -24 + scenicRng.next() * 18;
      const kind: PropDef['kind'] = i % 3 === 0 ? 'flag' : i % 2 === 0 ? 'lamp_post' : 'oak';
      addScenicProp(kind, sx, sz, 0.9 + scenicRng.next() * 0.25, scenicRng.next() * Math.PI * 2);
    }
  } else if (m.weather === 'arctic_snow') {
    // Towering blue-white glacial icebergs & pressure ridges across the endless eastern Barents fjord
    for (let i = 0; i < 18; i++) {
      const sx = m.mapWidth + 8 + scenicRng.next() * 44;
      const sz = -28 + scenicRng.next() * (m.mapDepth + 56);
      addScenicProp(i % 2 === 0 ? 'iceberg' : 'ice_ridge', sx, sz, 1.0 + scenicRng.next() * 0.65, scenicRng.next() * Math.PI * 2);
    }
    // Dense snow-laden Arctic pines & boulders climbing the western/northern/southern glacial cliffs
    for (let i = 0; i < 42; i++) {
      const side = i % 3;
      const sx = side === 0 ? -44 + scenicRng.next() * 38 : -10 + scenicRng.next() * (m.mapWidth - 20);
      const sz = side === 0 ? -20 + scenicRng.next() * (m.mapDepth + 40) : side === 1 ? -40 + scenicRng.next() * 34 : m.mapDepth + 6 + scenicRng.next() * 36;
      const kind: PropDef['kind'] = i % 4 === 0 ? 'boulder' : i % 5 === 0 ? 'snowdrift' : 'snow_pine';
      addScenicProp(kind, sx, sz, 0.95 + scenicRng.next() * 0.5, scenicRng.next() * Math.PI * 2);
    }
  } else {
    // East Berlin: dense suburban woodland & postwar ruins continuing seamlessly past all 4 edges
    for (let i = 0; i < 44; i++) {
      const side = i % 4;
      let sx = 0;
      let sz = 0;
      if (side === 0) {
        sx = -42 + scenicRng.next() * 36;
        sz = -20 + scenicRng.next() * (m.mapDepth + 44);
      } else if (side === 1) {
        sx = m.mapWidth + 6 + scenicRng.next() * 38;
        sz = -20 + scenicRng.next() * (m.mapDepth + 44);
      } else if (side === 2) {
        sx = -20 + scenicRng.next() * (m.mapWidth + 40);
        sz = -40 + scenicRng.next() * 32;
      } else {
        sx = -20 + scenicRng.next() * (m.mapWidth + 40);
        sz = m.mapDepth + 6 + scenicRng.next() * 36;
      }
      const kind: PropDef['kind'] = side === 2 && i % 3 === 0 ? 'ruined_wall' : i % 3 === 0 ? 'oak' : i % 2 === 0 ? 'pine' : 'bush';
      addScenicProp(kind, sx, sz, 0.95 + scenicRng.next() * 0.4, scenicRng.next() * Math.PI * 2);
    }
  }
  // Outer ring, only reached when the camera pulls back to frame the whole mission.
  // A separate seed keeps the inner surround above exactly where it was.
  const outerRng = createRng(m.index * 4099 + 113);
  const outerCount = m.weather === 'arctic_snow' ? 36 : m.weather === 'harbour_mist' ? 32 : 40;
  for (let i = 0; i < outerCount; i++) {
    const side = i % 4;
    const alongSpan = side % 2 === 0 ? m.mapWidth : m.mapDepth;
    const along = outerRng.range(-WORLD_MARGIN * 0.15, alongSpan + WORLD_MARGIN * 0.15);
    const out = outerRng.range(50, WORLD_MARGIN - 12);
    const sx = side === 1 ? m.mapWidth + out : side === 3 ? -out : along;
    const sz = side === 0 ? -out : side === 2 ? m.mapDepth + out : along;
    const shore = sampleShoreDistance(m, sx, sz);
    let kind: PropDef['kind'] = 'bush';
    if (m.weather === 'harbour_mist') {
      kind = shore < -4 ? (i % 3 === 0 ? 'junk_boat' : i % 3 === 1 ? 'sampan' : 'harbour_buoy') : i % 3 === 0 ? 'palm_tree' : i % 2 === 0 ? 'banyan_tree' : 'bush';
    } else if (m.weather === 'arctic_snow') {
      kind = shore < -3 ? (i % 2 === 0 ? 'iceberg' : 'ice_ridge') : i % 4 === 0 ? 'boulder' : i % 5 === 0 ? 'snowdrift' : 'snow_pine';
    } else if (shore < 0) {
      if (m.weather !== 'lagoon_night' || shore > -3) continue;
      kind = 'sampan';
    } else {
      kind = i % 5 === 0 ? 'ruined_wall' : i % 3 === 0 ? 'oak' : i % 2 === 0 ? 'pine' : 'bush';
    }
    addScenicProp(kind, sx, sz, outerRng.range(0.95, 1.45), outerRng.next() * Math.PI * 2);
  }
  const wireMat = new THREE.LineBasicMaterial({ color: '#141414' });
  lib.track(wireMat);
  for (const p of m.props) {
    if (!p.linkTo) continue;
    const a = propVisualsById.get(p.id);
    const b = propVisualsById.get(p.linkTo);
    if (!a?.wireAnchors || !b?.wireAnchors) continue;
    a.object.updateMatrixWorld(true);
    b.object.updateMatrixWorld(true);
    const wa = a.wireAnchors.map((v) => v.clone().applyMatrix4(a.object.matrixWorld));
    const wb = b.wireAnchors.map((v) => v.clone().applyMatrix4(b.object.matrixWorld));
    for (const line of buildWireBetween(wa, wb, wireMat)) {
      lib.track(line.geometry);
      root.add(line);
    }
  }

  // Interactables & vehicles
  const interactables = new Map<string, InteractableVisual>();
  for (const it of world.interactables) {
    const v = buildInteractableVisual(lib, it, snowy, sprites);
    root.add(v.object);
    interactables.set(it.id, v);
  }
  const vehicles = new Map<string, VehicleVisual>();
  for (const veh of world.vehicles) {
    const v = buildVehicleVisual(lib, veh, snowy);
    root.add(v.object);
    vehicles.set(veh.id, v);
  }

  // Searchlights
  const poolTex = radialTexture(lib, 'rgba(230,240,255,0.9)', 'rgba(230,240,255,0)');
  for (const light of world.lights) {
    if (!light.isSearchlight) continue;
    const spot = new THREE.SpotLight(light.color, 0, 60, 0.22, 0.6, 1.2);
    spot.position.set(light.pos.x, light.pos.y, light.pos.z);
    root.add(spot);
    root.add(spot.target);
    // Narrow at the lamp, wide on the ground. The old wide-at-the-lamp cone read as a solid white wedge.
    const coneGeo = new THREE.CylinderGeometry(0.06, 1, 1, 28, 1, true);
    coneGeo.translate(0, -0.5, 0);
    lib.track(coneGeo);
    const beamMat = createBeamMaterial(lib, light.color);
    const beam = new THREE.Mesh(coneGeo, beamMat);
    beam.renderOrder = 8;
    root.add(beam);
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      // Snow is already near white, so the same pool would clip to a flat blown-out patch
      opacity: snowy ? 0.22 : 0.55,
    });
    lib.track(poolMat);
    const poolGeo = new THREE.PlaneGeometry(1, 1);
    lib.track(poolGeo);
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.renderOrder = 6;
    root.add(pool);
    const housingEntry = [...towerHousings.entries()].find(([id]) => {
      const b = m.buildings.find((x) => x.id === id)!;
      return Math.hypot(b.x + b.w / 2 - light.pos.x, b.z + b.d / 2 - light.pos.z) < 4;
    });
    searchlights.push({ light, spot, beam, beamMat, pool, housing: housingEntry?.[1] ?? null });
  }

  const tmpDir = new THREE.Vector3();
  const up = new THREE.Vector3(0, -1, 0);

  const update = (w: WorldState, time: number, dt: number): void => {
    // Fence breaches remove wall meshes
    const live = new Set(w.walls.map((x) => x.id));
    looseWalls.forEach((obj, id) => {
      obj.visible = live.has(id);
    });

    // Window glow follows building power and view state
    for (const b of buildings) {
      const powered = isLightGroupPowered(w, b.lightGroupId);
      const target = b.lightGroupId ? (powered ? 1.15 : 0.0) : 0.35;
      b.windowMat.emissiveIntensity += (target - b.windowMat.emissiveIntensity) * Math.min(1, dt * 4);
    }

    for (const lamp of lamps) {
      const l = lamp.lightId ? w.lights.find((x) => x.id === lamp.lightId) : null;
      lamp.bulb.emissiveIntensity = !l || l.active ? 2.2 : 0.05;
    }

    for (const dv of doorVisuals) {
      const d = w.doors.find((x) => x.id === dv.door.id) ?? dv.door;
      const target = d.state === 'open' ? 1 : 0;
      dv.openAmount += (target - dv.openAmount) * Math.min(1, dt * 6);
      for (const leaf of dv.leaves) {
        if (d.id === 'door_barrier') {
          leaf.pivot.rotation.z = dv.openAmount * 1.48;
          continue;
        }
        const base = leaf.pivot.userData.baseRot ?? (leaf.pivot.userData.baseRot = leaf.pivot.rotation.y);
        leaf.pivot.rotation.y = base + leaf.sign * dv.openAmount * 1.45 * (leaf.sign > 0 ? 1 : 1);
        const leafMesh = leaf.pivot.children[0] as THREE.Mesh;
        leafMesh.material = d.state === 'locked' ? dv.steelMat : dv.woodMat;
      }
      dv.lockLamp.visible = d.state === 'locked';
    }

    for (const p of props) p.animate?.(time);
    w.interactables.forEach((it) => interactables.get(it.id)?.update(it, time));
    const liveVehicles = new Set(w.vehicles.map((v) => v.id));
    w.vehicles.forEach((v) => {
      let vis = vehicles.get(v.id);
      if (!vis) {
        vis = buildVehicleVisual(lib, v, snowy);
        root.add(vis.object);
        vehicles.set(v.id, vis);
      }
      vis.update(v, time);
    });
    for (const [id, vis] of [...vehicles.entries()]) {
      if (liveVehicles.has(id)) continue;
      root.remove(vis.object);
      vehicles.delete(id);
    }

    for (const s of searchlights) {
      const l = w.lights.find((x) => x.id === s.light.id) ?? s.light;
      const fp = getSearchlightFootprint(l, w.simTimeSec);
      const on = l.active;
      const startLift = sampleTerrainHeight(m, l.pos.x, l.pos.z, 'actor');
      const endY = sampleTerrainHeight(m, fp.x, fp.z, 'actor') + 0.08;
      s.spot.intensity = on ? (snowy ? 48 : 120) : 0;
      s.spot.position.set(l.pos.x, l.pos.y + startLift, l.pos.z);
      s.spot.target.position.set(fp.x, endY, fp.z);
      s.spot.target.updateMatrixWorld();
      s.beam.visible = on;
      s.pool.visible = on;
      if (on) {
        const start = new THREE.Vector3(l.pos.x, l.pos.y + startLift, l.pos.z);
        const end = new THREE.Vector3(fp.x, endY, fp.z);
        tmpDir.subVectors(end, start);
        const len = tmpDir.length();
        s.beam.position.copy(start);
        s.beam.quaternion.setFromUnitVectors(up, tmpDir.normalize());
        s.beam.scale.set(fp.radius, len, fp.radius);
        s.pool.position.set(fp.x, endY + 0.02, fp.z);
        s.pool.scale.set(fp.radius * 2.4, fp.radius * 2.4, 1);
      }
      if (s.housing) {
        s.housing.rotation.y = -fp.facing;
        s.housing.rotation.z = -0.32;
      }
    }

    updateTide?.(w, time);
    if (waterMaterial) waterMaterial.uniforms.uTime!.value = time;
  };

  const liftBy = (obj: THREE.Object3D | null | undefined, x: number, z: number): void => {
    if (!obj) return;
    obj.position.y += sampleTerrainHeight(m, x, z, 'actor');
  };
  for (const b of buildings) {
    const cx = b.def.x + b.def.w / 2;
    const cz = b.def.z + b.def.d / 2;
    const h = sampleTerrainHeight(m, cx, cz, 'actor');
    b.floorGroups.forEach((g) => {
      g.position.y += h;
    });
    if (b.roof) b.roof.position.y += h;
    if (b.upperSlab) b.upperSlab.position.y += h;
    if (b.roofDeck) b.roofDeck.position.y += h;
  }
  for (const w of m.walls) {
    if (w.buildingId) continue;
    liftBy(looseWalls.get(w.id), (w.x1 + w.x2) / 2, (w.z1 + w.z2) / 2);
  }
  for (const p of m.props) liftBy(propVisualsById.get(p.id)?.object, p.x, p.z);
  for (const it of world.interactables) liftBy(interactables.get(it.id)?.object, it.pos.x, it.pos.z);
  for (const veh of world.vehicles) liftBy(vehicles.get(veh.id)?.object, veh.pos.x, veh.pos.z);
  const pebbles: THREE.BufferGeometry[] = [];
  const pebbleMat = lib.standard('rock', { tint: snowy ? '#c1d4e4' : '#aeb2a7', grayscale: true });
  const shoreRng = createRng(2487);
  for (const s of venice ? [] : shoreDressing(m)) {
    for (let index = 0; index < 5; index++) {
      const east = s.x + shoreRng.range(-1.1, 1.1);
      const south = s.z + shoreRng.range(-1.1, 1.1);
      const geo = new THREE.DodecahedronGeometry((0.34 + s.scale * 0.44) * shoreRng.range(0.36, 1.1), 0);
      geo.scale(1.28, shoreRng.range(0.42, 0.76), 0.88);
      geo.rotateY(shoreRng.range(0, Math.PI));
      geo.translate(east, Math.max(-0.08, sampleTerrainHeight(m, east, south)), south);
      pebbles.push(geo);
    }
  }
  mergeInto(root, pebbles, pebbleMat, lib);

  let appliedYaw = Number.NaN;
  const viewQuat = new THREE.Quaternion();
  const badgeSpinQuat = new THREE.Quaternion();
  const yawAxis = new THREE.Vector3(0, 1, 0);
  const setViewYaw = (yaw: number): void => {
    if (yaw === appliedYaw) return;
    appliedYaw = yaw;
    fillViewQuaternion(yaw, viewQuat);
    sprites.setViewYaw(yaw);
    for (const door of doorVisuals) {
      badgeSpinQuat.setFromAxisAngle(yawAxis, door.badgeSpin);
      door.lockBadge.quaternion.copy(viewQuat).premultiply(badgeSpinQuat);
    }
  };

  return { root, buildings, looseWalls, props, lamps, interactables, vehicles, update, setViewYaw };
};

const cutFloorOpen = (g: THREE.Group | undefined, open: boolean): void => {
  if (!g) return;
  g.scale.y = 1;
  let hasSill = false;
  g.traverse((o) => {
    if (o.userData.sill) hasSill = true;
  });
  if (!hasSill) {
    g.scale.y = open ? 0.34 : 1;
    return;
  }
  g.traverse((o) => {
    if (o === g) return;
    if (o.userData.interiorDetail || o.parent?.userData.interiorDetail) return;
    if (o.userData.floorLink || o.parent?.userData.floorLink) return;
    if (o.userData.sill || o.parent?.userData.sill) {
      o.visible = open;
      return;
    }
    if (!(o instanceof THREE.Mesh)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const box = o.geometry.boundingBox;
    if (!box) return;
    const top = o.position.y + box.max.y;
    if (top > 1.45) o.visible = !open;
  });
};

export const applyBuildingViewState = (bv: BuildingVisual, state: BuildingViewState): void => {
  bv.state = state;
  const lower = (g: THREE.Group | undefined, lowered: boolean): void => {
    cutFloorOpen(g, lowered);
  };
  const f0 = bv.floorGroups.get(0);
  const f1 = bv.floorGroups.get(1);
  if (bv.roof) bv.roof.visible = state === 'exterior';
  switch (state) {
    case 'exterior':
      if (f0) f0.visible = true;
      if (f1) f1.visible = true;
      lower(f0, false);
      lower(f1, false);
      if (bv.upperSlab) bv.upperSlab.visible = true;
      if (bv.roofDeck) bv.roofDeck.visible = true;
      break;
    case 'upper':
      if (f0) f0.visible = true;
      if (f1) f1.visible = true;
      lower(f0, false);
      lower(f1, true);
      if (bv.upperSlab) bv.upperSlab.visible = true;
      if (bv.roofDeck) bv.roofDeck.visible = true;
      break;
    case 'ground':
      if (f0) f0.visible = true;
      if (f1) f1.visible = false;
      lower(f0, true);
      if (bv.upperSlab) bv.upperSlab.visible = false;
      if (bv.roofDeck) bv.roofDeck.visible = false;
      break;
  }
  bv.windowGroups.forEach((wg, floor) => {
    wg.visible = state === 'exterior' || (state === 'upper' && floor === 0);
  });
};
