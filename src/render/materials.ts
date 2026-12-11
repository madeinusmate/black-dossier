import * as THREE from 'three';
import { getTextureImage, type TextureKey } from './assets';

const FALLBACK_COLORS: Record<TextureKey, string> = {
  grass: '#4f6a2e',
  dirt: '#6b5235',
  cobble: '#5d6062',
  snow: '#dde6f0',
  concrete: '#6e6e68',
  planks: '#6b5d4c',
  roof_tiles: '#8a4a32',
  roof_slate: '#3d4752',
  brick: '#7a3e2e',
  plaster: '#a39d8c',
  corrugated: '#77736b',
  foliage: '#3f6b2a',
  rock: '#7a756c',
};

export interface MaterialLibrary {
  texture: (key: TextureKey) => THREE.Texture;
  standard: (
    key: TextureKey,
    opts?: { tint?: string; roughness?: number; metalness?: number; vertexColors?: boolean; grayscale?: boolean },
  ) => THREE.MeshStandardMaterial;
  color: (hex: string, opts?: { roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number }) => THREE.MeshStandardMaterial;
  track: <T extends THREE.Material | THREE.Texture | THREE.BufferGeometry>(item: T) => T;
  dispose: () => void;
  anisotropy: number;
}

const makeFallbackCanvas = (hex: string): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 260; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.06)`;
    ctx.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
  }
  return c;
};

export const createMaterialLibrary = (anisotropy: number): MaterialLibrary => {
  const tracked: Array<THREE.Material | THREE.Texture | THREE.BufferGeometry> = [];
  const textures = new Map<TextureKey, THREE.Texture>();
  const materials = new Map<string, THREE.MeshStandardMaterial>();

  const track = <T extends THREE.Material | THREE.Texture | THREE.BufferGeometry>(item: T): T => {
    tracked.push(item);
    return item;
  };

  const texture = (key: TextureKey): THREE.Texture => {
    const existing = textures.get(key);
    if (existing) return existing;
    const img = getTextureImage(key);
    const tex = img ? new THREE.Texture(img) : new THREE.CanvasTexture(makeFallbackCanvas(FALLBACK_COLORS[key]));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    textures.set(key, tex);
    track(tex);
    return tex;
  };

  const grayscaleTextures = new Map<TextureKey, THREE.Texture>();
  // Luminance-only detail map, so vertex colours (foliage greens, snow caps) stay in control of hue.
  const grayscaleTexture = (key: TextureKey): THREE.Texture => {
    const existing = grayscaleTextures.get(key);
    if (existing) return existing;
    const img = getTextureImage(key);
    const c = document.createElement('canvas');
    c.width = img?.naturalWidth || 64;
    c.height = img?.naturalHeight || 64;
    const ctx = c.getContext('2d')!;
    if (img) {
      ctx.filter = 'grayscale(1) brightness(1.75) contrast(0.85)';
      ctx.drawImage(img, 0, 0, c.width, c.height);
    } else {
      ctx.fillStyle = '#d8d8d8';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    grayscaleTextures.set(key, tex);
    track(tex);
    return tex;
  };

  const standard: MaterialLibrary['standard'] = (key, opts = {}) => {
    const id = `${key}|${opts.tint ?? ''}|${opts.roughness ?? ''}|${opts.metalness ?? ''}|${opts.vertexColors ? 1 : 0}|${opts.grayscale ? 1 : 0}`;
    const existing = materials.get(id);
    if (existing) return existing;
    const mat = new THREE.MeshStandardMaterial({
      map: opts.grayscale ? grayscaleTexture(key) : texture(key),
      color: opts.tint ?? '#ffffff',
      roughness: opts.roughness ?? 0.92,
      metalness: opts.metalness ?? 0.02,
      vertexColors: Boolean(opts.vertexColors),
    });
    materials.set(id, mat);
    track(mat);
    return mat;
  };

  const color: MaterialLibrary['color'] = (hex, opts = {}) => {
    const id = `c|${hex}|${opts.roughness ?? ''}|${opts.metalness ?? ''}|${opts.emissive ?? ''}|${opts.emissiveIntensity ?? ''}`;
    const existing = materials.get(id);
    if (existing) return existing;
    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: opts.roughness ?? 0.85,
      metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive ?? '#000000',
      emissiveIntensity: opts.emissiveIntensity ?? 1,
    });
    materials.set(id, mat);
    track(mat);
    return mat;
  };

  return {
    texture,
    standard,
    color,
    track,
    anisotropy,
    dispose: () => {
      for (const item of tracked) item.dispose();
      tracked.length = 0;
      textures.clear();
      grayscaleTextures.clear();
      materials.clear();
    },
  };
};

// Box whose UVs are expressed in world meters / tile, so a shared repeating texture
// keeps a constant texel density regardless of the box dimensions.
export const worldUvBox = (w: number, h: number, d: number, tile: number): THREE.BoxGeometry => {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  // Face order: +x, -x, +y, -y, +z, -z (4 verts each)
  const faceDims: Array<[number, number]> = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    const [fu, fv] = faceDims[f]!;
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * (fu / tile), uv.getY(i) * (fv / tile));
    }
  }
  uv.needsUpdate = true;
  return geo;
};

export const worldUvPlane = (w: number, d: number, tile: number): THREE.PlaneGeometry => {
  const geo = new THREE.PlaneGeometry(w, d);
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * (w / tile), uv.getY(i) * (d / tile));
  }
  uv.needsUpdate = true;
  return geo;
};

// Deterministic 2D value noise used for vertex displacement and painting.
export const hashNoise = (x: number, y: number, seed = 0): number => {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

export const smoothNoise = (x: number, y: number, seed = 0): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hashNoise(xi, yi, seed);
  const b = hashNoise(xi + 1, yi, seed);
  const c = hashNoise(xi, yi + 1, seed);
  const d = hashNoise(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

export const fbm = (x: number, y: number, seed = 0, octaves = 4): number => {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += smoothNoise(x * freq, y * freq, seed + i * 13) * amp;
    freq *= 2;
    amp *= 0.5;
  }
  return value;
};
