import * as THREE from 'three';
import type { PropKind } from '../sim/types';
import { getSpriteImage, type PropSpriteName } from './assets';
import { fillViewQuaternion, ISO_ELEVATION, ISO_VIEW_QUATERNION, ISO_YAW_BASE } from './isoCamera';
import type { MaterialLibrary } from './materials';

interface SpriteDef {
  /** Height of the painted card on screen, in metres of the view plane. */
  height: number;
  /** Footprint radius: how far the painted base sits in front of the prop centre. */
  baseR: number;
  flip: boolean;
}

const D = (height: number, baseR: number, flip = true): SpriteDef => ({ height, baseR, flip });

export const SPRITE_DEFS: Record<PropSpriteName, SpriteDef> = {
  oak: D(8.6, 0.5),
  fir: D(9.2, 0.45),
  dead_tree: D(6.6, 0.45),
  birch: D(8.2, 0.35),
  snow_fir: D(8.4, 0.5),
  snow_fir_small: D(5.8, 0.45),
  snowdrift: D(2.3, 1.7),
  dead_tree_snow: D(6.4, 0.45),
  bush: D(1.9, 0.95),
  bush_flower: D(1.7, 0.95),
  rocks: D(1.45, 0.95),
  boulder: D(2.5, 1.45),
  crate_stack: D(2.3, 0.95, false),
  crate: D(1.3, 0.65, false),
  barrel: D(1.45, 0.42, false),
  fuel_drums: D(1.95, 0.95, false),
  tyres: D(1.6, 0.6),
  hedgehog: D(1.8, 0.95, false),
  wire_coil: D(1.05, 0.85),
  sandbags: D(1.5, 1.2, false),
  pallet: D(0.8, 0.8, false),
  haystack: D(2.1, 1.1),
  cart_wheel: D(1.7, 0.4, false),
  tall_grass: D(1.15, 0.35),
  bush_snow: D(1.9, 0.95),
  rocks_snow: D(1.5, 0.95),
  boulder_snow: D(2.5, 1.45),
  ice_block: D(2.1, 0.95),
  crate_stack_snow: D(2.2, 0.95, false),
  barrel_snow: D(1.45, 0.42, false),
  fuel_drums_snow: D(1.95, 0.95, false),
  tyres_snow: D(1.45, 0.9),
  hedgehog_snow: D(1.8, 0.95, false),
  wire_coil_snow: D(1.05, 0.85),
  sandbags_snow: D(1.5, 1.2, false),
  snow_pile_shovel: D(1.7, 1.0),
  sled: D(0.9, 0.8, false),
  firewood_snow: D(1.35, 0.95, false),
  signpost_snow: D(2.3, 0.2, false),
  snow_pile_dirty: D(1.2, 1.0),
};

export const spriteForProp = (kind: PropKind, snowy: boolean, seed: number): PropSpriteName | null => {
  const pick = (a: PropSpriteName, b: PropSpriteName, every: number): PropSpriteName => (seed % every === 0 ? b : a);
  switch (kind) {
    case 'oak':
      return snowy ? 'dead_tree_snow' : pick('oak', 'birch', 4);
    case 'pine':
      return snowy ? 'snow_fir' : 'fir';
    case 'snow_pine':
      return pick('snow_fir', 'snow_fir_small', 3);
    case 'dead_tree':
      return snowy ? 'dead_tree_snow' : 'dead_tree';
    case 'bush':
      return snowy ? 'bush_snow' : pick('bush', 'bush_flower', 3);
    case 'rock':
      return snowy ? 'rocks_snow' : 'rocks';
    case 'boulder':
      return snowy ? 'boulder_snow' : 'boulder';
    case 'crate_stack':
      return snowy ? 'crate_stack_snow' : 'crate_stack';
    case 'barrel':
      return snowy ? 'barrel_snow' : 'barrel';
    case 'fuel_drums':
      return snowy ? 'fuel_drums_snow' : 'fuel_drums';
    case 'tire_stack':
      return snowy ? 'tyres_snow' : 'tyres';
    case 'hedgehog':
      return snowy ? 'hedgehog_snow' : 'hedgehog';
    case 'wire_coil':
      return snowy ? 'wire_coil_snow' : 'wire_coil';
    case 'snowdrift':
      return pick('snowdrift', 'snow_pile_dirty', 4);
    default:
      return null;
  }
};

const UP = new THREE.Vector3(0, 1, 0);
const LOCAL_UP = UP.clone().applyQuaternion(ISO_VIEW_QUATERNION.clone().invert());
const SIN_ELEV = Math.sin(ISO_ELEVATION);

export interface PaintedSpriteFactory {
  create: (name: PropSpriteName, x: number, y: number, z: number, scale: number, seed: number) => THREE.Object3D | null;
  setViewYaw: (yaw: number) => void;
}

const makePropShadowTexture = (): THREE.CanvasTexture => {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size * 0.48);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

export const createPaintedSpriteFactory = (lib: MaterialLibrary, anisotropy: number): PaintedSpriteFactory => {
  const materials = new Map<PropSpriteName, THREE.MeshLambertMaterial>();
  const geometries = new Map<string, THREE.PlaneGeometry>();
  const cards: Array<{ mesh: THREE.Mesh; shadow: THREE.Mesh; radial: number }> = [];
  let appliedYaw = ISO_YAW_BASE;
  const viewQuat = ISO_VIEW_QUATERNION.clone();
  // Radial falloff on MeshBasic, with no alphaTest and no unit-pixel shader, so the outline pass does not ink a box.
  const shadowMat = lib.track(
    new THREE.MeshBasicMaterial({
      map: lib.track(makePropShadowTexture()),
      color: '#1a1c0e',
      transparent: true,
      depthWrite: false,
      opacity: 0.38,
    }),
  );
  const shadowGeo = lib.track(new THREE.PlaneGeometry(0.55, 0.28));

  const materialFor = (name: PropSpriteName): THREE.MeshLambertMaterial | null => {
    const hit = materials.get(name);
    if (hit) return hit;
    const img = getSpriteImage(name);
    if (!img) return null;
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    lib.track(tex);
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 });
    lib.track(mat);
    materials.set(name, mat);
    return mat;
  };

  const geometryFor = (name: PropSpriteName, img: HTMLImageElement, mirrored: boolean): THREE.PlaneGeometry => {
    const key = `${name}|${mirrored ? 1 : 0}`;
    const hit = geometries.get(key);
    if (hit) return hit;
    const def = SPRITE_DEFS[name];
    const h = def.height;
    const w = h * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const drop = def.baseR * SIN_ELEV;
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate(0, h / 2 - drop, def.baseR * Math.cos(ISO_ELEVATION) + 0.06);
    if (mirrored) {
      const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    }
    // Light the card like the ground it stands on rather than like a wall facing the camera
    const normals = geo.getAttribute('normal') as THREE.BufferAttribute;
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, LOCAL_UP.x, LOCAL_UP.y, LOCAL_UP.z);
    lib.track(geo);
    geometries.set(key, geo);
    return geo;
  };

  return {
    create: (name, x, y, z, scale, seed) => {
      const mat = materialFor(name);
      const img = getSpriteImage(name);
      if (!mat || !img) return null;
      const mirrored = SPRITE_DEFS[name].flip && seed % 2 === 1;
      const root = new THREE.Group();
      root.position.set(x, y, z);
      root.userData.paintedSprite = name;
      const mesh = new THREE.Mesh(geometryFor(name, img, mirrored), mat);
      mesh.quaternion.copy(viewQuat);
      mesh.scale.setScalar(scale);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      root.add(mesh);
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      // Painted base sits baseR toward the camera; the ellipse lies on that ground point.
      const radial = SPRITE_DEFS[name].baseR * scale;
      shadow.position.set(Math.cos(appliedYaw) * radial, 0.035, Math.sin(appliedYaw) * radial);
      // Yaw before the ground tilt. XYZ order would stand the quad on edge.
      shadow.rotation.order = 'YXZ';
      shadow.rotation.x = -Math.PI / 2;
      shadow.rotation.y = appliedYaw;
      cards.push({ mesh, shadow, radial });
      // After the opaque ground. A negative order is painted over by the terrain.
      const span = Math.max(0.72, SPRITE_DEFS[name].baseR * 2.15) * scale;
      shadow.scale.set(span / 0.55, span / 0.55, 1);
      shadow.renderOrder = 2;
      shadow.castShadow = false;
      shadow.receiveShadow = false;
      root.add(shadow);
      return root;
    },
    setViewYaw: (yaw) => {
      if (yaw === appliedYaw) return;
      appliedYaw = yaw;
      fillViewQuaternion(yaw, viewQuat);
      const towardX = Math.cos(yaw);
      const towardZ = Math.sin(yaw);
      for (const card of cards) {
        card.mesh.quaternion.copy(viewQuat);
        card.shadow.position.set(towardX * card.radial, 0.035, towardZ * card.radial);
        card.shadow.rotation.y = yaw;
      }
    },
  };
};

const SHADOW_ONLY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/** Keeps a 3D prop only as an invisible shadow caster beneath its painted card. */
export const convertToShadowCaster = (root: THREE.Object3D): void => {
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.material = SHADOW_ONLY;
      o.castShadow = true;
      o.receiveShadow = false;
    } else if (o instanceof THREE.Line || o instanceof THREE.Points) {
      o.visible = false;
    }
  });
};
