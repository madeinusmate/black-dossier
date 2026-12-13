import * as THREE from 'three';
import type { AlertState, EnemyState, WorldState } from '../sim/types';
import { computeVisionConeBands } from '../sim/vision';
import { sampleTerrainHeight } from './terrain';

const CONE_RAYS = 30;
const CONE_VERTS = CONE_RAYS * 3 + CONE_RAYS * 6;

const CONE_COLORS: Record<AlertState, { near: THREE.Color; far: THREE.Color; edge: THREE.Color }> = {
  unaware: { near: new THREE.Color('#2f7a3e'), far: new THREE.Color('#b7d48a'), edge: new THREE.Color('#245c30') },
  suspicious: { near: new THREE.Color('#d8c23a'), far: new THREE.Color('#f4e88a'), edge: new THREE.Color('#8a7a12') },
  investigating: { near: new THREE.Color('#e0a72a'), far: new THREE.Color('#f6d27a'), edge: new THREE.Color('#8a5a10') },
  searching: { near: new THREE.Color('#e5762a'), far: new THREE.Color('#f7b27a'), edge: new THREE.Color('#8a3a10') },
  combat: { near: new THREE.Color('#d8322a'), far: new THREE.Color('#f28a7f'), edge: new THREE.Color('#7a1410') },
};

export interface VisionConeVisual {
  mesh: THREE.Mesh;
  outline: THREE.LineSegments;
  positions: Float32Array;
  colors: Float32Array;
  outlinePositions: Float32Array;
}

export const createVisionCone = (): VisionConeVisual => {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(CONE_VERTS * 3);
  const colors = new Float32Array(CONE_VERTS * 4);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 4).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;

  const outlinePositions = new Float32Array((CONE_RAYS * 2 + 2) * 2 * 3);
  const oGeo = new THREE.BufferGeometry();
  oGeo.setAttribute('position', new THREE.BufferAttribute(outlinePositions, 3).setUsage(THREE.DynamicDrawUsage));
  const oMat = new THREE.LineBasicMaterial({ color: '#1f7a35', transparent: true, opacity: 0.7, depthWrite: false });
  const outline = new THREE.LineSegments(oGeo, oMat);
  outline.renderOrder = 5;
  outline.frustumCulled = false;
  return { mesh, outline, positions, colors, outlinePositions };
};

export const updateVisionCone = (
  cone: VisionConeVisual,
  world: WorldState,
  enemy: EnemyState,
  emphasis: number,
): void => {
  const bands = computeVisionConeBands(world, enemy, CONE_RAYS);
  const baseFloorY = bands.elevatedExterior ? 0.16 : enemy.floor * 4 + 0.16;
  const yAt = (x: number, z: number): number => baseFloorY + sampleTerrainHeight(world.missionDef, x, z, 'actor');
  const palette = CONE_COLORS[enemy.alertState];
  const p = cone.positions;
  const c = cone.colors;
  let v = 0;
  const put = (x: number, z: number, col: THREE.Color, a: number): void => {
    p[v * 3] = x;
    p[v * 3 + 1] = yAt(x, z);
    p[v * 3 + 2] = z;
    c[v * 4] = col.r;
    c[v * 4 + 1] = col.g;
    c[v * 4 + 2] = col.b;
    c[v * 4 + 3] = a * emphasis;
    v += 1;
  };
  const o = bands.origin;
  for (let i = 0; i < CONE_RAYS; i++) {
    const n0 = bands.near[i]!;
    const n1 = bands.near[i + 1]!;
    put(o.x, o.z, palette.near, 0.72);
    put(n0.x, n0.z, palette.near, 0.5);
    put(n1.x, n1.z, palette.near, 0.5);
  }
  for (let i = 0; i < CONE_RAYS; i++) {
    const n0 = bands.near[i]!;
    const n1 = bands.near[i + 1]!;
    const f0 = bands.far[i]!;
    const f1 = bands.far[i + 1]!;
    put(n0.x, n0.z, palette.far, 0.4);
    put(f0.x, f0.z, palette.far, 0.14);
    put(f1.x, f1.z, palette.far, 0.14);
    put(n0.x, n0.z, palette.far, 0.4);
    put(f1.x, f1.z, palette.far, 0.14);
    put(n1.x, n1.z, palette.far, 0.4);
  }
  const geo = cone.mesh.geometry;
  (geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  (geo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
  geo.computeBoundingSphere();

  const op = cone.outlinePositions;
  let k = 0;
  const seg = (ax: number, az: number, bx: number, bz: number): void => {
    op[k++] = ax;
    op[k++] = yAt(ax, az) + 0.02;
    op[k++] = az;
    op[k++] = bx;
    op[k++] = yAt(bx, bz) + 0.02;
    op[k++] = bz;
  };
  seg(o.x, o.z, bands.far[0]!.x, bands.far[0]!.z);
  seg(o.x, o.z, bands.far[CONE_RAYS]!.x, bands.far[CONE_RAYS]!.z);
  for (let i = 0; i < CONE_RAYS; i++) {
    seg(bands.far[i]!.x, bands.far[i]!.z, bands.far[i + 1]!.x, bands.far[i + 1]!.z);
    seg(bands.near[i]!.x, bands.near[i]!.z, bands.near[i + 1]!.x, bands.near[i + 1]!.z);
  }
  (cone.outline.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  const oMat = cone.outline.material as THREE.LineBasicMaterial;
  oMat.color.copy(palette.edge);
  oMat.opacity = Math.min(1, 0.9 * emphasis);
};

export type StatusIconKind =
  | 'none'
  | 'suspicious'
  | 'investigating'
  | 'searching'
  | 'combat'
  | 'radio'
  | 'ko'
  | 'dead'
  | 'tied'
  | 'diverted'
  | 'suppressed';

export interface StatusSprite {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  key: string;
  artW: number;
  artH: number;
}

// ---- Tiny pixel-art toolkit: icons are authored on a grid and get an automatic black rim ----

interface PixelGrid {
  w: number;
  h: number;
  px: Array<string | null>;
}

const makeGrid = (w: number, h: number): PixelGrid => ({ w, h, px: new Array<string | null>(w * h).fill(null) });

const setPx = (g: PixelGrid, x: number, y: number, c: string): void => {
  if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.px[y * g.w + x] = c;
};

const fillPx = (g: PixelGrid, x: number, y: number, w: number, h: number, c: string): void => {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) setPx(g, xx, yy, c);
};

const stampGlyph = (g: PixelGrid, rows: string[], x: number, y: number, c: string): void => {
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') setPx(g, x + rx, y + ry, c);
  });
};

const rimGrid = (g: PixelGrid, c: string): void => {
  const src = g.px.slice();
  const at = (x: number, y: number): string | null => (x < 0 || y < 0 || x >= g.w || y >= g.h ? null : src[y * g.w + x]!);
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      if (src[y * g.w + x]) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) g.px[y * g.w + x] = c;
    }
  }
};

const paintGrid = (g: PixelGrid, ctx: CanvasRenderingContext2D, ox = 0, oy = 0): void => {
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      const c = g.px[y * g.w + x];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  }
};

const pixelTexture = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
};

const PIXEL_FONT = '"Silkscreen", "Courier New", monospace';

export const loadPixelFont = async (): Promise<void> => {
  try {
    await document.fonts?.load(`8px ${PIXEL_FONT}`);
  } catch {
    // Falls back to the monospace face
  }
};

/** Draws hard-edged pixel text (no anti-aliasing) and returns its width in pixels. */
export const drawPixelText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: 'left' | 'center' = 'left',
): number => {
  const scratch = document.createElement('canvas');
  scratch.width = Math.max(8, text.length * 8 + 8);
  scratch.height = 12;
  const sctx = scratch.getContext('2d')!;
  sctx.font = `8px ${PIXEL_FONT}`;
  sctx.textBaseline = 'top';
  sctx.fillStyle = color;
  sctx.fillText(text, 1, 1);
  const width = Math.ceil(sctx.measureText(text).width);
  const img = sctx.getImageData(0, 0, scratch.width, scratch.height);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i]! >= 110 ? 255 : 0;
  sctx.putImageData(img, 0, 0);
  const left = align === 'center' ? Math.round(x - width / 2) : x;
  ctx.drawImage(scratch, left - 1, y - 1);
  return width;
};

const STATUS_W = 17;
const STATUS_H = 18;

export const createStatusSprite = (): StatusSprite => {
  const canvas = document.createElement('canvas');
  canvas.width = STATUS_W;
  canvas.height = STATUS_H;
  const texture = pixelTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true, toneMapped: false }));
  sprite.center.set(0.5, 0);
  sprite.renderOrder = 40;
  sprite.visible = false;
  return { sprite, canvas, texture, key: '', artW: STATUS_W, artH: STATUS_H };
};

const STATUS_GLYPHS: Record<Exclude<StatusIconKind, 'none'>, string[]> = {
  // 9-wide so the mark fills the bubble face. Counters stay open so they don't melt into the bezel.
  suspicious: ['..#####..', '.##...##.', '......##.', '.....##..', '.....##..', '.........', '.....##..'],
  investigating: ['..#####..', '.#######.', '##..#..##', '##..#..##', '##..#..##', '.#######.', '..#####..'],
  searching: ['...###...', '...###...', '...###...', '...###...', '...###...', '.........', '...###...'],
  combat: ['.#######.', '.#######.', '..#####..', '..#####..', '...###...', '.........', '...###...'],
  radio: ['.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#.#.#.', '...#...', '..###..'],
  ko: ['####...', '...#...', '..#....', '.#..###', '####..#', '.....#.', '....###'],
  dead: ['##...##', '.##.##.', '..###..', '...#...', '..###..', '.##.##.', '##...##'],
  tied: ['.##.##.', '#..#..#', '#..#..#', '.##.##.', '...#...', '..#.#..', '.#...#.'],
  diverted: ['........', '........', '........', '##.##.##', '##.##.##', '........', '........'],
  suppressed: ['#######.', '........', '.#######', '........', '#######.', '........', '........'],
};

const ICON_COLORS: Record<Exclude<StatusIconKind, 'none'>, string> = {
  suspicious: '#f2d33a',
  investigating: '#f0a92a',
  searching: '#ef7a2a',
  combat: '#e0352a',
  radio: '#e0352a',
  ko: '#b8c0c8',
  dead: '#7a1f1a',
  tied: '#c8b27a',
  diverted: '#b98ae6',
  suppressed: '#e6c27a',
};

export const drawStatusIcon = (s: StatusSprite, kind: StatusIconKind, progress: number): void => {
  const key = `${kind}|${Math.round(progress * 11)}`;
  if (s.key === key) return;
  s.key = key;
  const ctx = s.canvas.getContext('2d')!;
  ctx.clearRect(0, 0, STATUS_W, STATUS_H);
  if (kind === 'none') {
    s.sprite.visible = false;
    s.texture.needsUpdate = true;
    return;
  }
  s.sprite.visible = true;
  const color = ICON_COLORS[kind];
  const g = makeGrid(STATUS_W, STATUS_H);
  // Speech bubble: coloured bezel, dark face, a tail pointing at the guard's head
  fillPx(g, 2, 1, 13, 11, color);
  [
    [2, 1],
    [14, 1],
    [2, 11],
    [14, 11],
  ].forEach(([x, y]) => (g.px[y! * g.w + x!] = null));
  fillPx(g, 3, 2, 11, 9, '#17120d');
  fillPx(g, 7, 12, 3, 1, color);
  setPx(g, 8, 13, color);
  const glyph = STATUS_GLYPHS[kind];
  const gw = Math.max(...glyph.map((r) => r.length));
  stampGlyph(g, glyph, 4 + Math.floor((9 - gw) / 2), 3, color);
  if (progress > 0 && progress < 1) {
    fillPx(g, 3, 15, 11, 2, '#17120d');
    fillPx(g, 3, 15, Math.max(1, Math.round(11 * progress)), 2, color);
  }
  rimGrid(g, '#050403');
  paintGrid(g, ctx);
  s.texture.needsUpdate = true;
};

export interface TagSprite {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  key: string;
  artW: number;
  artH: number;
}

const TAG_W = 112;
const TAG_H = 16;

export const createTagSprite = (): TagSprite => {
  const canvas = document.createElement('canvas');
  canvas.width = TAG_W;
  canvas.height = TAG_H;
  const texture = pixelTexture(canvas);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true, toneMapped: false }));
  sprite.center.set(0.5, 0);
  sprite.renderOrder = 41;
  sprite.visible = false;
  return { sprite, canvas, texture, key: '', artW: TAG_W, artH: TAG_H };
};

export const drawTag = (t: TagSprite, text: string, color: string, progress: number | null): void => {
  const key = `${text}|${color}|${progress === null ? -1 : Math.round(progress * 30)}`;
  if (t.key === key) return;
  t.key = key;
  const ctx = t.canvas.getContext('2d')!;
  ctx.clearRect(0, 0, TAG_W, TAG_H);
  if (!text) {
    t.sprite.visible = false;
    t.texture.needsUpdate = true;
    return;
  }
  t.sprite.visible = true;
  const label = text.toUpperCase().slice(0, 18);
  ctx.font = `8px ${PIXEL_FONT}`;
  const textW = Math.min(TAG_W - 10, Math.ceil(ctx.measureText(label).width));
  const boxW = textW + 8;
  const x0 = Math.floor((TAG_W - boxW) / 2);
  const g = makeGrid(TAG_W, TAG_H);
  // Paper luggage tag with a punched eyelet, plus a pencil progress strip
  fillPx(g, x0, 1, boxW, 10, '#e9dcb4');
  fillPx(g, x0, 10, boxW, 1, '#b9a679');
  setPx(g, x0 + 2, 5, '#6a5a3a');
  if (progress !== null) {
    fillPx(g, x0 + 1, 12, boxW - 2, 2, '#2a2016');
    fillPx(g, x0 + 1, 12, Math.max(1, Math.round((boxW - 2) * Math.min(1, Math.max(0, progress)))), 2, color);
  }
  rimGrid(g, '#1a120a');
  paintGrid(g, ctx);
  drawPixelText(ctx, label, x0 + 5, 2, '#2a1d10');
  t.texture.needsUpdate = true;
};

export const setConeStipple = (cone: VisionConeVisual, on: boolean): void => {
  const mat = cone.mesh.material as THREE.MeshBasicMaterial;
  const existing = mat.userData.stipple as { value: number } | undefined;
  if (existing) {
    existing.value = on ? 1 : 0;
    return;
  }
  const uniform = { value: on ? 1 : 0 };
  mat.userData.stipple = uniform;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uStipple = uniform;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'void main() {',
        `uniform float uStipple;
void main() {`,
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
if (uStipple > 0.5) {
  float ink = mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 5.0);
  gl_FragColor.a *= ink < 1.0 ? 1.25 : 0.79;
}`,
      );
  };
  mat.needsUpdate = true;
};

export const createSelectionRing = (color: string): THREE.Group => {
  const g = new THREE.Group();
  const inner = 0.77;
  const outer = 0.85;
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.91,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 20, 1, i * (Math.PI / 2) + 0.16, Math.PI / 2 - 0.32), mat);
    arc.rotation.x = -Math.PI / 2;
    arc.renderOrder = 8;
    g.add(arc);
  }
  g.renderOrder = 8;
  return g;
};

export interface PooledMeshes {
  take: () => THREE.Mesh;
  reset: () => void;
  finish: () => void;
}

export const createMeshPool = (parent: THREE.Object3D, make: () => THREE.Mesh): PooledMeshes => {
  const items: THREE.Mesh[] = [];
  let used = 0;
  return {
    take: () => {
      if (used >= items.length) {
        const m = make();
        parent.add(m);
        items.push(m);
      }
      const m = items[used]!;
      m.visible = true;
      used += 1;
      return m;
    },
    reset: () => {
      used = 0;
    },
    finish: () => {
      for (let i = used; i < items.length; i++) items[i]!.visible = false;
    },
  };
};

export const softCircleTexture = (inner: string, outer: string, size = 128): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const splatTexture = (color: string): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = color;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 14 + ((i * 37) % 23);
    ctx.beginPath();
    ctx.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 6 + ((i * 13) % 9), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const footprintTexture = (): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(60, 70, 90, 0.85)';
  ctx.beginPath();
  ctx.ellipse(22, 34, 7, 14, -0.15, 0, Math.PI * 2);
  ctx.ellipse(42, 26, 7, 14, -0.15, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};
