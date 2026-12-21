import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../sim/rng';
import type { PropDef, PropKind } from '../sim/types';
import { fbm, type MaterialLibrary, worldUvBox } from './materials';

export interface PropVisual {
  object: THREE.Object3D;
  animate?: (time: number) => void;
  lampBulb?: THREE.MeshStandardMaterial;
  wireAnchors?: THREE.Vector3[];
}

interface PropBuildContext {
  lib: MaterialLibrary;
  snowy: boolean;
}

const templateCache = new Map<string, THREE.BufferGeometry>();

const blobGeometry = (radius: number, seed: number, squash = 1, roughness = 0.28): THREE.BufferGeometry => {
  const key = `blob_${radius}_${seed}_${squash}_${roughness}`;
  const cached = templateCache.get(key);
  if (cached) return cached;
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(radius, 3);
  geo.deleteAttribute('normal');
  geo.deleteAttribute('uv');
  geo = mergeVertices(geo);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const n = fbm(x * 1.7 + seed, z * 1.7 + y * 1.3, seed, 3);
    const d = 1 + (n - 0.5) * 2 * roughness;
    pos.setXYZ(i, (x / len) * radius * d, (y / len) * radius * d * squash, (z / len) * radius * d);
    uvs[i * 2] = x * 0.55 + z * 0.2;
    uvs[i * 2 + 1] = y * 0.55 + z * 0.4;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  templateCache.set(key, geo);
  return geo;
};

// Bakes height/normal-based shading into vertex colours (sunlit tops, dark undersides, optional snow caps).
const paintVertexColors = (
  geo: THREE.BufferGeometry,
  base: THREE.Color,
  opts: { snow?: boolean; minY: number; maxY: number; seed: number; snowThreshold?: number },
): THREE.BufferGeometry => {
  const g = geo.clone();
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const nor = g.getAttribute('normal') as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const white = new THREE.Color('#f1f5fa');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y - opts.minY) / Math.max(0.01, opts.maxY - opts.minY), 0, 1);
    const ny = nor.getY(i);
    const noise = fbm(pos.getX(i) * 2.1 + opts.seed, pos.getZ(i) * 2.1, opts.seed, 2);
    const shade = 0.5 + t * 0.55 + (noise - 0.5) * 0.25 + Math.max(0, ny) * 0.12;
    tmp.copy(base).multiplyScalar(shade);
    if (opts.snow) {
      const snowMask = THREE.MathUtils.smoothstep(ny + (noise - 0.5) * 0.3, opts.snowThreshold ?? 0.45, 0.7);
      tmp.lerp(white, snowMask);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
};

const placeMesh = (
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  opts: { cast?: boolean; receive?: boolean; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number } = {},
): THREE.Mesh => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(opts.rx ?? 0, opts.ry ?? 0, opts.rz ?? 0);
  m.scale.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.receive ?? false;
  parent.add(m);
  return m;
};

const cylGeo = (rt: number, rb: number, h: number, seg = 8): THREE.BufferGeometry => {
  const key = `cyl_${rt}_${rb}_${h}_${seg}`;
  let g = templateCache.get(key);
  if (!g) {
    g = new THREE.CylinderGeometry(rt, rb, h, seg);
    templateCache.set(key, g);
  }
  return g;
};

const boxGeo = (w: number, h: number, d: number): THREE.BufferGeometry => {
  const key = `box_${w}_${h}_${d}`;
  let g = templateCache.get(key);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    templateCache.set(key, g);
  }
  return g;
};

const buildOak = (ctx: PropBuildContext, p: PropDef): PropVisual => {
  const g = new THREE.Group();
  const rng = createRng(Math.round(p.x * 100 + p.z * 7));
  const bark = ctx.lib.standard('rock', { tint: '#5a4632', roughness: 1 });
  const trunkH = 2.3;
  placeMesh(g, cylGeo(0.16, 0.28, trunkH, 9), bark, 0, trunkH / 2, 0, { receive: true });
  for (let i = 0; i < 3; i++) {
    const a = rng.next() * Math.PI * 2;
    placeMesh(g, cylGeo(0.05, 0.1, 1.3, 6), bark, Math.cos(a) * 0.3, trunkH + 0.1, Math.sin(a) * 0.3, {
      rz: Math.cos(a) * 0.7,
      rx: -Math.sin(a) * 0.7,
    });
  }
  const leafMat = ctx.lib.standard('grass', { roughness: 1, vertexColors: true, grayscale: true });
  const baseGreen = new THREE.Color(ctx.snowy ? '#7d9474' : '#9cbf55');
  const blobs = 6;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2 + rng.next() * 0.5;
    const r = i === 0 ? 0 : 0.85 + rng.next() * 0.35;
    const size = i === 0 ? 1.45 : 0.95 + rng.next() * 0.35;
    const y = trunkH + 0.9 + (i === 0 ? 0.7 : rng.next() * 0.6);
    const geo = paintVertexColors(blobGeometry(size, i * 3 + 1, 0.82), baseGreen, {
      minY: -size,
      maxY: size,
      seed: i,
      snow: ctx.snowy,
      snowThreshold: 0.55,
    });
    ctx.lib.track(geo);
    placeMesh(g, geo, leafMat, Math.cos(a) * r, y, Math.sin(a) * r);
  }
  return { object: g };
};

const buildPine = (ctx: PropBuildContext, snowy: boolean): PropVisual => {
  const g = new THREE.Group();
  const bark = ctx.lib.standard('rock', { tint: '#4a3a2a', roughness: 1 });
  placeMesh(g, cylGeo(0.1, 0.2, 1.6, 7), bark, 0, 0.8, 0);
  const leafMat = ctx.lib.standard('grass', { roughness: 1, vertexColors: true, grayscale: true });
  const tiers = 4;
  const base = new THREE.Color('#5a8a4c');
  for (let i = 0; i < tiers; i++) {
    const r = 1.55 - i * 0.32;
    const h = 1.7 - i * 0.15;
    const key = `pine_tier_${i}_${snowy ? 1 : 0}`;
    let geo = templateCache.get(key);
    if (!geo) {
      let cone: THREE.BufferGeometry = new THREE.ConeGeometry(r, h, 11, 2);
      cone.deleteAttribute('normal');
      cone = mergeVertices(cone);
      const pos = cone.getAttribute('position') as THREE.BufferAttribute;
      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        const z = pos.getZ(v);
        const y = pos.getY(v);
        const jitter = 1 + (fbm(x * 3 + i, z * 3, i, 2) - 0.5) * 0.35;
        pos.setXYZ(v, x * jitter, y + (y < 0 ? (fbm(x, z, 9) - 0.5) * 0.3 : 0), z * jitter);
      }
      cone.computeVertexNormals();
      geo = paintVertexColors(cone, base, { minY: -h / 2, maxY: h / 2, seed: i, snow: snowy, snowThreshold: 0.48 });
      templateCache.set(key, geo);
    }
    placeMesh(g, geo, leafMat, 0, 1.55 + i * 0.95, 0);
  }
  return { object: g };
};

const buildBush = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const leafMat = ctx.lib.standard('grass', { roughness: 1, vertexColors: true, grayscale: true });
  const base = new THREE.Color(ctx.snowy ? '#8a9c80' : '#8fb84e');
  const spots: Array<[number, number, number, number]> = [
    [0, 0.5, 0, 0.75],
    [0.55, 0.38, 0.2, 0.55],
    [-0.45, 0.35, -0.25, 0.6],
    [0.1, 0.32, -0.55, 0.5],
  ];
  spots.forEach(([x, y, z, r], i) => {
    const geo = paintVertexColors(blobGeometry(r, 20 + i, 0.8, 0.32), base, {
      minY: -r,
      maxY: r,
      seed: 20 + i,
      snow: ctx.snowy,
    });
    ctx.lib.track(geo);
    placeMesh(g, geo, leafMat, x, y, z);
  });
  return { object: g };
};

const buildRock = (ctx: PropBuildContext, size: number, seed: number): PropVisual => {
  const g = new THREE.Group();
  const mat = ctx.lib.standard('rock', { roughness: 0.95, vertexColors: true });
  const base = new THREE.Color('#b9b2a6');
  const pieces = size > 1.2 ? 3 : 2;
  for (let i = 0; i < pieces; i++) {
    const r = size * (i === 0 ? 0.85 : 0.5);
    const geo = paintVertexColors(blobGeometry(r, seed + i * 11, 0.62, 0.36), base, {
      minY: -r,
      maxY: r,
      seed: seed + i,
      snow: ctx.snowy,
      snowThreshold: 0.5,
    });
    ctx.lib.track(geo);
    const a = i * 2.1;
    placeMesh(g, geo, mat, i === 0 ? 0 : Math.cos(a) * size * 0.7, r * 0.45, i === 0 ? 0 : Math.sin(a) * size * 0.7, {
      receive: true,
      ry: a,
    });
  }
  return { object: g };
};

const buildCrateStack = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: '#c49a66', roughness: 0.9 });
  const dark = ctx.lib.standard('planks', { tint: '#7d6040', roughness: 0.9 });
  const rng = createRng(seed);
  const crate = (x: number, y: number, z: number, s: number, mat: THREE.Material): void => {
    const geo = worldUvBox(s, s, s, 1.2);
    ctx.lib.track(geo);
    placeMesh(g, geo, mat, x, y + s / 2, z, { receive: true, ry: (rng.next() - 0.5) * 0.3 });
  };
  crate(-0.45, 0, -0.3, 0.95, wood);
  crate(0.55, 0, 0.1, 0.9, dark);
  crate(-0.3, 0, 0.6, 0.8, wood);
  crate(0.0, 0.92, 0.0, 0.85, dark);
  return { object: g };
};

const BARREL_COLORS = ['#59603a', '#7a2e22', '#3d4b58', '#6b5a2a'];

const addBarrel = (ctx: PropBuildContext, parent: THREE.Object3D, x: number, z: number, colorIdx: number, lying = false): void => {
  const mat = ctx.lib.color(BARREL_COLORS[colorIdx % BARREL_COLORS.length]!, { roughness: 0.6, metalness: 0.35 });
  const rim = ctx.lib.color('#2a2a28', { roughness: 0.5, metalness: 0.5 });
  const b = new THREE.Group();
  placeMesh(b, cylGeo(0.3, 0.3, 0.88, 12), mat, 0, 0.44, 0, { receive: true });
  placeMesh(b, cylGeo(0.31, 0.31, 0.04, 12), rim, 0, 0.3, 0);
  placeMesh(b, cylGeo(0.31, 0.31, 0.04, 12), rim, 0, 0.6, 0);
  b.position.set(x, lying ? 0.0 : 0, z);
  if (lying) {
    b.rotation.z = Math.PI / 2;
    b.position.y = 0.3;
    b.position.x = x - 0.44;
  }
  parent.add(b);
};

const buildTelegraphPole = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.color('#3d2f22', { roughness: 0.95 });
  const porcelain = ctx.lib.color('#d8d4c8', { roughness: 0.3 });
  const h = 7.0;
  placeMesh(g, cylGeo(0.085, 0.12, h, 8), wood, 0, h / 2, 0);
  placeMesh(g, boxGeo(0.12, 0.12, 1.5), wood, 0, h - 0.45, 0);
  const anchors: THREE.Vector3[] = [];
  for (const z of [-0.6, 0, 0.6]) {
    placeMesh(g, cylGeo(0.04, 0.04, 0.12, 6), porcelain, 0, h - 0.3, z, { cast: false });
    anchors.push(new THREE.Vector3(0, h - 0.25, z));
  }
  return { object: g, wireAnchors: anchors };
};

const buildLampPost = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const iron = ctx.lib.color('#1f2321', { roughness: 0.55, metalness: 0.6 });
  placeMesh(g, cylGeo(0.06, 0.09, 4.2, 8), iron, 0, 2.1, 0);
  placeMesh(g, boxGeo(0.7, 0.06, 0.06), iron, 0.3, 4.15, 0);
  placeMesh(g, cylGeo(0.06, 0.28, 0.22, 10), iron, 0.62, 4.02, 0);
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf7d', emissiveIntensity: 2.2 });
  ctx.lib.track(bulb);
  placeMesh(g, new THREE.SphereGeometry(0.09, 10, 8), bulb, 0.62, 3.9, 0, { cast: false });
  return { object: g, lampBulb: bulb };
};

const buildHedgehog = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const metal = ctx.lib.color('#4a3a2c', { roughness: 0.7, metalness: 0.5 });
  const beam = boxGeo(0.12, 1.7, 0.12);
  placeMesh(g, beam, metal, 0, 0.6, 0, { rz: 0.95, ry: 0 });
  placeMesh(g, beam, metal, 0, 0.6, 0, { rz: -0.95, ry: 0 });
  placeMesh(g, beam, metal, 0, 0.6, 0, { rx: 0.95, ry: 0 });
  return { object: g };
};

const buildWireCoil = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const key = 'wire_helix';
  let geo = templateCache.get(key);
  if (!geo) {
    const pts: THREE.Vector3[] = [];
    const turns = 11;
    for (let i = 0; i <= turns * 16; i++) {
      const t = i / 16;
      const a = t * Math.PI * 2;
      pts.push(new THREE.Vector3(-1.3 + (t / turns) * 2.6, 0.42 + Math.sin(a) * 0.38, Math.cos(a) * 0.38));
    }
    geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 20, 0.018, 4, false);
    templateCache.set(key, geo);
  }
  placeMesh(g, geo, ctx.lib.color('#3a3836', { roughness: 0.5, metalness: 0.7 }), 0, 0, 0);
  const stake = ctx.lib.color('#3d2f22', { roughness: 0.9 });
  placeMesh(g, cylGeo(0.03, 0.03, 1.0, 5), stake, -1.2, 0.5, 0);
  placeMesh(g, cylGeo(0.03, 0.03, 1.0, 5), stake, 1.2, 0.5, 0);
  return { object: g };
};

const buildRailTrack = (ctx: PropBuildContext, length: number): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#767e84', { roughness: 0.35, metalness: 0.78 });
  const groove = ctx.lib.color('#2a2c2e', { roughness: 0.85 });
  const rail = boxGeo(length, 0.06, 0.07);
  const slot = boxGeo(length, 0.03, 0.18);
  // Sleek flush streetcar / dockside gantry rails embedded cleanly in the paving
  placeMesh(g, slot, groove, 0, 0.02, 0.72, { cast: false, receive: true });
  placeMesh(g, slot, groove, 0, 0.02, -0.72, { cast: false, receive: true });
  placeMesh(g, rail, steel, 0, 0.055, 0.72, { cast: false });
  placeMesh(g, rail, steel, 0, 0.055, -0.72, { cast: false });
  // Subtle recessed cross tie bars every 2.2m
  const tie = boxGeo(0.14, 0.035, 1.56);
  const n = Math.max(2, Math.floor(length / 2.2));
  for (let i = 0; i < n; i++) {
    placeMesh(g, tie, groove, -length / 2 + 0.8 + i * 2.2, 0.025, 0, { cast: false, receive: true });
  }
  return { object: g };
};

const buildFlag = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  placeMesh(g, cylGeo(0.04, 0.05, 5.2, 6), ctx.lib.color('#c9c4b4', { roughness: 0.4, metalness: 0.5 }), 0, 2.6, 0);
  const clothGeo = new THREE.PlaneGeometry(1.3, 0.85, 12, 4);
  ctx.lib.track(clothGeo);
  const cloth = new THREE.MeshStandardMaterial({ color: '#7d1f1a', roughness: 0.9, side: THREE.DoubleSide });
  ctx.lib.track(cloth);
  const flag = placeMesh(g, clothGeo, cloth, 0.67, 4.7, 0);
  const base = (clothGeo.getAttribute('position') as THREE.BufferAttribute).array.slice() as Float32Array;
  return {
    object: g,
    animate: (time) => {
      const pos = clothGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3]!;
        const k = (x + 0.65) / 1.3;
        pos.setZ(i, Math.sin(time * 4 + x * 5) * 0.12 * k);
      }
      pos.needsUpdate = true;
      flag.rotation.y = Math.sin(time * 0.7) * 0.15;
    },
  };
};

const buildSnowdrift = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const mat = ctx.lib.standard('snow', { roughness: 1, tint: '#f4f8ff' });
  placeMesh(g, blobGeometry(1.3, seed, 0.38, 0.22), mat, 0, 0.1, 0, { receive: true, sx: 1.3 });
  placeMesh(g, blobGeometry(0.8, seed + 3, 0.4, 0.2), mat, 0.9, 0.05, 0.4, { receive: true });
  return { object: g };
};

const buildFieldDesk = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: '#8a5a32', roughness: 0.86 });
  const dark = ctx.lib.color('#3a2416', { roughness: 0.8 });
  const paper = ctx.lib.color('#e6dcc4', { roughness: 0.95 });
  placeMesh(g, boxGeo(1.35, 0.08, 0.72), wood, 0, 0.74, 0);
  placeMesh(g, boxGeo(1.2, 0.26, 0.6), wood, 0, 0.52, 0.02);
  for (const [x, z] of [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]] as Array<[number, number]>) {
    placeMesh(g, boxGeo(0.08, 0.7, 0.08), dark, x, 0.35, z);
  }
  placeMesh(g, boxGeo(0.46, 0.02, 0.32), paper, -0.28, 0.79, 0.04, { ry: 0.1 });
  placeMesh(g, boxGeo(0.28, 0.015, 0.22), paper, 0.18, 0.8, -0.06, { ry: -0.25 });
  placeMesh(g, cylGeo(0.035, 0.045, 0.2, 8), ctx.lib.color('#c4a36a', { roughness: 0.4, metalness: 0.6 }), 0.46, 0.86, -0.16);
  placeMesh(
    g,
    cylGeo(0.09, 0.07, 0.05, 8),
    ctx.lib.color('#ffd7a1', { emissive: '#ffaa55', emissiveIntensity: 1.4, roughness: 0.4 }),
    0.46,
    0.98,
    -0.16,
    { cast: false },
  );
  return { object: g };
};

const buildBunk = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const iron = ctx.lib.color('#4a4038', { roughness: 0.55, metalness: 0.45 });
  const wool = ctx.lib.color('#5c6a52', { roughness: 0.95 });
  const pillow = ctx.lib.color('#d9d0c0', { roughness: 0.9 });
  const blanket = ctx.lib.color('#3e4a3c', { roughness: 1 });
  for (const [x, z] of [[-0.9, -0.32], [0.9, -0.32], [-0.9, 0.32], [0.9, 0.32]] as Array<[number, number]>) {
    placeMesh(g, boxGeo(0.06, 0.42, 0.06), iron, x, 0.26, z);
  }
  placeMesh(g, boxGeo(1.9, 0.08, 0.76), wool, 0, 0.46, 0);
  placeMesh(g, boxGeo(0.42, 0.1, 0.28), pillow, -0.66, 0.54, 0);
  placeMesh(g, boxGeo(0.85, 0.05, 0.7), blanket, 0.4, 0.52, 0);
  return { object: g };
};

const buildBollard = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const iron = ctx.lib.color('#1c1e1f', { roughness: 0.5, metalness: 0.6 });
  placeMesh(g, cylGeo(0.14, 0.17, 0.55, 10), iron, 0, 0.27, 0);
  placeMesh(g, cylGeo(0.2, 0.2, 0.08, 10), iron, 0, 0.58, 0);
  return { object: g };
};

const buildJunk = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const hullMat = ctx.lib.standard('planks', { tint: seed % 2 === 0 ? '#5c3b22' : '#4a311e', roughness: 0.9 });
  const trimMat = ctx.lib.color('#8c281b', { roughness: 0.8 });
  const key = 'junk_hull_v2';
  let hull = templateCache.get(key);
  if (!hull) {
    const geo = new THREE.BoxGeometry(8.4, 1.5, 3.0, 10, 2, 2);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = x / 4.2;
      const taper = 1 - Math.pow(Math.abs(u), 2.1) * 0.68;
      pos.setZ(i, pos.getZ(i) * taper * (y < 0 ? 0.72 : 1));
      // Classic high Hong Kong junk stern + upturned bow
      const sheer = Math.pow(Math.abs(u), 2.2) * (u < 0 ? 1.05 : 0.65);
      pos.setY(i, y + sheer);
    }
    geo.computeVertexNormals();
    hull = geo;
    templateCache.set(key, hull);
  }
  placeMesh(g, hull, hullMat, 0, 0.38, 0, { receive: true });
  // Painted gunwale rail & stern deckhouse cabin
  placeMesh(g, boxGeo(7.6, 0.14, 2.75), trimMat, -0.1, 1.18, 0);
  placeMesh(g, boxGeo(2.2, 1.15, 2.1), ctx.lib.standard('planks', { tint: '#7a5838', roughness: 0.9 }), -2.35, 1.72, 0);
  placeMesh(g, boxGeo(2.45, 0.14, 2.35), ctx.lib.color('#3e2c1e', { roughness: 0.85 }), -2.35, 2.32, 0);
  // Warm stern oil lantern
  const glow = ctx.lib.color('#ffaa44', { emissive: '#ff8822', emissiveIntensity: 2.2, roughness: 0.3 });
  placeMesh(g, new THREE.SphereGeometry(0.14, 8, 6), glow, -3.55, 2.1, 0, { cast: false });
  // Twin ribbed bamboo-battened junk sails
  const mast = ctx.lib.color('#382618', { roughness: 0.9 });
  const sailHex = seed % 3 === 0 ? '#9c4328' : seed % 3 === 1 ? '#b06d35' : '#8a3222';
  const sailMat = new THREE.MeshStandardMaterial({ color: sailHex, roughness: 0.92, side: THREE.DoubleSide });
  ctx.lib.track(sailMat);
  const battenMat = ctx.lib.color('#2c1d12', { roughness: 0.9 });
  for (const [mx, h, w] of [
    [0.9, 6.8, 3.6],
    [-1.1, 4.9, 2.5],
  ] as Array<[number, number, number]>) {
    placeMesh(g, cylGeo(0.06, 0.1, h, 7), mast, mx, h / 2 + 0.65, 0, { rz: -0.06 });
    const sGeo = new THREE.PlaneGeometry(w, h * 0.72, 4, 7);
    const sp = sGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const sx = sp.getX(i);
      const sy = sp.getY(i);
      // Billowing curve + tapered junk sail head
      const ny = (sy / (h * 0.36) + 1) * 0.5;
      sp.setX(i, sx * (1 - ny * 0.22));
      sp.setZ(i, Math.sin(((sx / w) + 0.5) * Math.PI) * 0.34);
    }
    sGeo.computeVertexNormals();
    ctx.lib.track(sGeo);
    const sY = h * 0.56 + 0.75;
    placeMesh(g, sGeo, sailMat, mx - w * 0.16, sY, 0.08, { ry: Math.PI / 2 - 0.32, cast: true });
    for (let b = 0; b < 5; b++) {
      const by = sY - h * 0.32 + (b / 4) * h * 0.64;
      placeMesh(g, boxGeo(0.05, 0.05, w * (1 - (b / 4) * 0.2)), battenMat, mx - w * 0.16, by, 0.08, { ry: -0.32 });
    }
  }
  const phase = seed * 0.7;
  return {
    object: g,
    animate: (time) => {
      g.position.y = Math.sin(time * 1.15 + phase) * 0.07 - 0.1;
      g.rotation.z = Math.sin(time * 0.85 + phase) * 0.024;
      g.rotation.x = Math.cos(time * 0.7 + phase) * 0.015;
    },
  };
};

const buildCrane = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#4a5458', { roughness: 0.62, metalness: 0.45 });
  const ochre = ctx.lib.color('#b5882c', { roughness: 0.65, metalness: 0.35 });
  const dark = ctx.lib.color('#232628', { roughness: 0.55, metalness: 0.6 });
  const glass = ctx.lib.color('#ffe3a0', { emissive: '#ffae42', emissiveIntensity: 0.85, roughness: 0.2 });
  // Heavy portal gantry base legs straddling cargo rails
  for (const [lx, lz] of [
    [-1.4, -1.3],
    [1.4, -1.3],
    [-1.4, 1.3],
    [1.4, 1.3],
  ] as Array<[number, number]>) {
    placeMesh(g, boxGeo(0.55, 0.5, 0.7), dark, lx, 0.25, lz);
    placeMesh(g, boxGeo(0.24, 3.6, 0.24), steel, lx * 0.78, 2.0, lz * 0.78, {
      rz: lx > 0 ? 0.18 : -0.18,
      rx: lz > 0 ? -0.16 : 0.16,
    });
  }
  // Portal deck platform & slewing ring
  placeMesh(g, boxGeo(2.8, 0.4, 2.6), steel, 0, 3.85, 0, { receive: true });
  placeMesh(g, cylGeo(1.05, 1.15, 0.45, 14), dark, 0, 4.25, 0);
  // Operator cab & machinery house
  placeMesh(g, boxGeo(2.4, 1.7, 1.85), ochre, -0.35, 5.3, 0);
  placeMesh(g, boxGeo(0.8, 0.85, 1.45), glass, 0.86, 5.4, 0, { cast: false });
  placeMesh(g, boxGeo(1.1, 1.15, 1.75), dark, -1.9, 5.1, 0);
  // Angled lattice jib boom reaching far out over harbour cargo
  const boomLen = 10.6;
  const boomAng = 0.42;
  const bx = 0.5 + Math.cos(boomAng) * boomLen * 0.5;
  const by = 5.4 + Math.sin(boomAng) * boomLen * 0.5;
  for (const dz of [-0.36, 0.36]) {
    placeMesh(g, boxGeo(boomLen, 0.13, 0.13), ochre, bx, by, dz, { rz: boomAng });
    placeMesh(g, boxGeo(boomLen, 0.1, 0.1), ochre, bx - 0.15, by + 0.55, dz * 0.6, { rz: boomAng });
  }
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const tx = 0.5 + Math.cos(boomAng) * boomLen * t;
    const ty = 5.65 + Math.sin(boomAng) * boomLen * t;
    placeMesh(g, boxGeo(0.08, 0.65, 0.72), steel, tx, ty, 0, { rz: boomAng + 0.55 });
  }
  // Backstay tension cables & suspended cargo crate on hook
  const tipX = 0.5 + Math.cos(boomAng) * boomLen;
  const tipY = 5.65 + Math.sin(boomAng) * boomLen;
  placeMesh(g, cylGeo(0.28, 0.28, 0.22, 10), dark, tipX, tipY, 0, { rx: Math.PI / 2 });
  placeMesh(g, cylGeo(0.025, 0.025, 6.2, 5), dark, tipX, tipY - 3.1, 0, { cast: false });
  placeMesh(g, worldUvBox(1.25, 1.05, 1.15, 1.2), ctx.lib.standard('planks', { tint: '#b58d58', roughness: 0.9 }), tipX, tipY - 6.6, 0);
  return { object: g };
};

const buildAntennaMast = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#8a9096', { roughness: 0.4, metalness: 0.7 });
  const h = 9.5;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    placeMesh(g, cylGeo(0.03, 0.055, h, 5), steel, Math.cos(a) * 0.34, h / 2, Math.sin(a) * 0.34, {
      rz: -Math.cos(a) * 0.03,
      rx: Math.sin(a) * 0.03,
    });
  }
  for (let y = 1; y < h; y += 1.45) {
    placeMesh(g, new THREE.TorusGeometry(0.34 * (1 - y / h / 3), 0.022, 4, 12), steel, 0, y, 0, { rx: Math.PI / 2 });
  }
  placeMesh(g, new THREE.SphereGeometry(0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), steel, 0.45, h - 1.2, 0, { rz: Math.PI / 2 });
  const red = new THREE.MeshStandardMaterial({ color: '#ff4b3a', emissive: '#ff2a18', emissiveIntensity: 2.2 });
  ctx.lib.track(red);
  const beacon = placeMesh(g, new THREE.SphereGeometry(0.1, 8, 6), red, 0, h + 0.12, 0, { cast: false });
  return {
    object: g,
    animate: (time) => {
      red.emissiveIntensity = Math.sin(time * 3) > 0.2 ? 2.5 : 0.18;
      beacon.visible = true;
    },
  };
};

const buildTireStack = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const rubber = ctx.lib.color('#151515', { roughness: 0.95 });
  const torus = new THREE.TorusGeometry(0.33, 0.13, 8, 16);
  ctx.lib.track(torus);
  for (let i = 0; i < 3; i++) placeMesh(g, torus, rubber, (i % 2) * 0.05, 0.13 + i * 0.25, 0, { rx: Math.PI / 2 });
  return { object: g };
};

const buildLanternString = (ctx: PropBuildContext, length: number): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.color('#3d2f22', { roughness: 0.9 });
  placeMesh(g, cylGeo(0.06, 0.075, 3.6, 6), wood, -length / 2, 1.8, 0);
  placeMesh(g, cylGeo(0.06, 0.075, 3.6, 6), wood, length / 2, 1.8, 0);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector3(-length / 2 + t * length, 3.5 - Math.sin(t * Math.PI) * 0.65, 0));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: '#1a1410' }),
  );
  g.add(line);
  const lantern = new THREE.MeshStandardMaterial({ color: '#e64d2e', emissive: '#ff5c22', emissiveIntensity: 1.9, roughness: 0.5 });
  ctx.lib.track(lantern);
  const lGeo = new THREE.SphereGeometry(0.2, 10, 8);
  ctx.lib.track(lGeo);
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    placeMesh(g, lGeo, lantern, -length / 2 + t * length, 3.22 - Math.sin(t * Math.PI) * 0.65, 0, { sy: 1.25, cast: false });
  }
  return { object: g };
};

/** Authentic Edwardian Kowloon-Canton Railway Clock Tower: granite base, red-brick shaft, glowing clock faces, copper cupola. */
const buildClockTower = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const granite = ctx.lib.standard('concrete', { tint: '#ded5c3', roughness: 0.82 });
  const brick = ctx.lib.standard('brick', { tint: '#9a4332', roughness: 0.88 });
  const dark = ctx.lib.color('#26201c', { roughness: 0.7 });
  const copper = ctx.lib.color('#3c7860', { roughness: 0.48, metalness: 0.42 });
  // Stepped octagonal/square granite plinth + arched colonnade base
  placeMesh(g, boxGeo(3.6, 0.45, 3.6), granite, 0, 0.22, 0, { receive: true });
  placeMesh(g, boxGeo(3.0, 2.3, 3.0), granite, 0, 1.55, 0, { receive: true });
  placeMesh(g, boxGeo(3.25, 0.24, 3.25), granite, 0, 2.75, 0);
  // Red-brick shaft with white granite corner pilasters
  placeMesh(g, boxGeo(2.3, 5.4, 2.3), brick, 0, 5.55, 0, { receive: true });
  for (const [cx, cz] of [
    [-1.12, -1.12],
    [1.12, -1.12],
    [-1.12, 1.12],
    [1.12, 1.12],
  ] as Array<[number, number]>) {
    placeMesh(g, boxGeo(0.32, 5.45, 0.32), granite, cx, 5.55, cz);
  }
  // Upper white granite clock chamber & cornice balcony
  placeMesh(g, boxGeo(2.75, 0.26, 2.75), granite, 0, 8.35, 0);
  placeMesh(g, boxGeo(2.45, 2.1, 2.45), granite, 0, 9.5, 0);
  placeMesh(g, boxGeo(2.9, 0.28, 2.9), granite, 0, 10.65, 0);
  // Glowing illuminated cream clock dials on all 4 sides
  const dialGlow = ctx.lib.color('#fff5da', { emissive: '#ffcf7a', emissiveIntensity: 0.75, roughness: 0.3 });
  const rim = ctx.lib.color('#2a221c', { roughness: 0.5 });
  const offset = 1.25;
  for (const [x, z, ry] of [
    [0, offset, 0],
    [0, -offset, Math.PI],
    [offset, 0, Math.PI / 2],
    [-offset, 0, -Math.PI / 2],
  ] as Array<[number, number, number]>) {
    placeMesh(g, new THREE.CircleGeometry(0.62, 20), dialGlow, x, 9.5, z, { ry, cast: false });
    placeMesh(g, new THREE.RingGeometry(0.56, 0.66, 20), rim, x * 1.005, 9.5, z * 1.005, { ry, cast: false });
  }
  // Recessed vents below the dials. Rotate each complete face, including
  // the hands so the east and west dials also read in profile.
  for (let side = 0; side < 4; side++) {
    const face = new THREE.Group();
    face.rotation.y = side * Math.PI / 2;
    g.add(face);
    placeMesh(face, boxGeo(0.86, 2.65, 0.06), granite, 0, 6.17, 1.15);
    placeMesh(face, boxGeo(0.62, 2.39, 0.06), dark, 0, 6.17, 1.19);
    for (let i = 0; i < 8; i++) placeMesh(face, boxGeo(0.64, 0.08, 0.1), copper, 0, 5.15 + i * 0.29, 1.24);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      placeMesh(face, boxGeo(0.052, 0.07, 0.03), rim, Math.sin(a) * 0.49, 9.5 + Math.cos(a) * 0.49, 1.271);
    }
    placeMesh(face, boxGeo(0.05, 0.4, 0.03), rim, 0, 9.67, 1.28);
    placeMesh(face, boxGeo(0.31, 0.05, 0.03), rim, 0.14, 9.5, 1.28);
  }
  // Open cupola pillars + patinated green-copper dome + lightning spire
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    placeMesh(g, cylGeo(0.09, 0.1, 1.35, 7), granite, Math.cos(a) * 0.9, 11.45, Math.sin(a) * 0.9);
  }
  placeMesh(g, new THREE.SphereGeometry(1.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), copper, 0, 12.1, 0);
  placeMesh(g, cylGeo(0.03, 0.07, 1.8, 6), dark, 0, 13.8, 0);
  return { object: g };
};

const buildSampan = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: seed % 2 === 0 ? '#6b442c' : '#4e3424', roughness: 0.92 });
  const hull = new THREE.BoxGeometry(3.8, 0.58, 1.3, 8, 1, 2);
  const pos = hull.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const taper = 1 - Math.pow(Math.abs(x) / 1.9, 2) * 0.58;
    pos.setZ(i, pos.getZ(i) * taper);
    pos.setY(i, pos.getY(i) + Math.pow(Math.abs(x) / 1.9, 2) * 0.28);
  }
  hull.computeVertexNormals();
  ctx.lib.track(hull);
  placeMesh(g, hull, wood, 0, 0.26, 0, { receive: true });
  // Curved woven bamboo-mat canopy arch
  const arch = new THREE.CylinderGeometry(0.62, 0.62, 1.5, 12, 1, true, -Math.PI / 2, Math.PI);
  arch.rotateZ(Math.PI / 2);
  ctx.lib.track(arch);
  const matCanopy = new THREE.MeshStandardMaterial({ color: '#b59c6b', roughness: 0.92, side: THREE.DoubleSide });
  ctx.lib.track(matCanopy);
  placeMesh(g, arch, matCanopy, -0.15, 0.52, 0);
  // Warm bow lantern
  placeMesh(
    g,
    new THREE.SphereGeometry(0.09, 6, 6),
    ctx.lib.color('#ffaa44', { emissive: '#ff7b22', emissiveIntensity: 2.0 }),
    1.55,
    0.82,
    0,
    { cast: false },
  );
  return {
    object: g,
    animate: (time) => {
      g.position.y = Math.sin(time * 1.35 + seed) * 0.05;
      g.rotation.z = Math.cos(time * 1.0 + seed) * 0.03;
    },
  };
};

const iceChunk = (radius: number, seed: number, squash: number, color: THREE.Color): THREE.BufferGeometry => {
  const geo = paintVertexColors(blobGeometry(radius, seed, squash, 0.46), color, {
    minY: -radius * squash,
    maxY: radius * squash,
    seed,
    snow: true,
    snowThreshold: 0.18,
  });
  return geo;
};

const buildIceRidge = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const rng = createRng(40 + seed);
  const mat = ctx.lib.standard('snow', { roughness: 0.42, metalness: 0.04, vertexColors: true, grayscale: true });
  const pale = new THREE.Color('#e4f2fb');
  const deep = new THREE.Color('#6e9fc0');
  for (let i = 0; i < 5; i++) {
    const rise = 0.85 + rng.range(0, 0.7);
    const geo = iceChunk(0.72, seed + i * 9, 0.7, i % 2 === 0 ? pale : deep);
    ctx.lib.track(geo);
    placeMesh(g, geo, mat, (i - 2) * 0.92, rise * 0.28, rng.range(-0.22, 0.22), {
      receive: true,
      sx: 1.25,
      sy: rise,
      sz: 0.62,
      ry: rng.range(-0.6, 0.6),
      rz: rng.range(-0.28, 0.28),
    });
  }
  return { object: g };
};

const buildIceberg = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const mat = ctx.lib.standard('snow', { roughness: 0.4, metalness: 0.05, vertexColors: true, grayscale: true });
  const pale = new THREE.Color('#eef6fc');
  const flank = new THREE.Color('#7eafcc');
  const spire = iceChunk(1.55, seed, 1.55, pale);
  const shoulder = iceChunk(1.35, seed + 4, 0.72, flank);
  const calf = iceChunk(1.05, seed + 11, 0.66, pale);
  ctx.lib.track(spire);
  ctx.lib.track(shoulder);
  ctx.lib.track(calf);
  placeMesh(g, spire, mat, 0, 2.15, 0, { receive: true, ry: seed * 0.15, sx: 1.15, sz: 0.82 });
  placeMesh(g, shoulder, mat, 1.65, 0.85, 0.5, { receive: true, ry: 0.7, sx: 1.2, sz: 0.9 });
  placeMesh(g, calf, mat, -1.45, 0.62, -0.35, { receive: true, ry: -0.5, sx: 1.05, sz: 0.85 });
  return { object: g };
};

/** Detailed ice-locked Soviet Arctic research/supply trawler with wheelhouse, red-band funnel, derrick & gangplank. */
const buildTrawler = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const hullMat = ctx.lib.color('#2a3642', { roughness: 0.7, metalness: 0.3 });
  const waterline = ctx.lib.color('#783328', { roughness: 0.82 });
  const deckHouse = ctx.lib.color('#c9cdd0', { roughness: 0.75 });
  const dark = ctx.lib.color('#222629', { roughness: 0.55, metalness: 0.5 });
  const snow = ctx.lib.standard('snow', { roughness: 0.95 });
  const warmGlass = ctx.lib.color('#ffde9e', { emissive: '#ffaa3b', emissiveIntensity: 1.4, roughness: 0.2 });

  const hull = new THREE.BoxGeometry(13.5, 2.5, 4.0, 10, 2, 2);
  const pos = hull.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const bow = Math.max(0, x / 6.75);
    const stern = Math.max(0, -x / 6.75);
    pos.setZ(i, pos.getZ(i) * (1 - bow * bow * 0.76 - stern * stern * 0.25) * (y < 0 ? 0.78 : 1));
    pos.setY(i, y + bow * bow * 0.95);
  }
  hull.computeVertexNormals();
  ctx.lib.track(hull);
  placeMesh(g, hull, hullMat, 0, 1.15, 0, { receive: true });
  placeMesh(g, boxGeo(11.6, 0.45, 3.6), waterline, -0.3, 0.22, 0);
  // Multi-tier wheelhouse & warm glowing bridge windows
  placeMesh(g, boxGeo(4.2, 2.0, 3.1), deckHouse, -2.6, 3.0, 0, { receive: true });
  placeMesh(g, boxGeo(2.3, 1.35, 2.4), deckHouse, -2.2, 4.5, 0);
  placeMesh(g, boxGeo(0.15, 0.48, 1.9), warmGlass, -1.02, 4.6, 0, { cast: false });
  for (const dz of [-1.22, 1.22]) {
    placeMesh(g, boxGeo(1.4, 0.42, 0.12), warmGlass, -2.2, 4.6, dz, { cast: false });
  }
  // Soviet-style smokestack funnel with red band
  placeMesh(g, cylGeo(0.36, 0.44, 2.2, 12), dark, -3.5, 5.2, 0, { rz: 0.12 });
  placeMesh(g, cylGeo(0.4, 0.42, 0.45, 12), ctx.lib.color('#a8261c', { roughness: 0.6 }), -3.48, 5.55, 0, { rz: 0.12 });
  // Forward mast & cargo derrick boom + radar crossbar
  placeMesh(g, cylGeo(0.08, 0.13, 6.2, 7), dark, 1.4, 5.2, 0);
  placeMesh(g, boxGeo(0.08, 0.08, 2.0), dark, 1.4, 7.6, 0);
  placeMesh(g, cylGeo(0.06, 0.08, 4.8, 6), dark, 2.9, 4.1, 0.4, { rz: -0.95, rx: 0.18 });
  // Snow drifts resting on foredeck & bridge roof + timber gangplank down to the fjord ice
  placeMesh(g, boxGeo(4.5, 0.16, 2.6), snow, -2.4, 4.06, 0, { receive: true });
  placeMesh(g, boxGeo(6.4, 0.14, 2.7), snow, 2.2, 2.42, 0, { receive: true });
  placeMesh(g, worldUvBox(0.95, 0.12, 3.6, 1.2), ctx.lib.standard('planks', { tint: '#755c42' }), 1.2, 1.0, 2.8, { rx: 0.42 });
  return { object: g };
};

/** Monumental Geodesic Arctic Radome on octagonal concrete ring foundation with steel service catwalk & waveguide tunnel. */
const buildRadome = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const concrete = ctx.lib.standard('concrete', { tint: '#707c86', roughness: 0.88 });
  const steel = ctx.lib.color('#384048', { roughness: 0.55, metalness: 0.55 });
  const shell = new THREE.MeshStandardMaterial({ color: '#e6edf4', roughness: 0.48, metalness: 0.05, flatShading: true });
  ctx.lib.track(shell);
  // Heavy octagonal reinforced drum base & maintenance catwalk ring
  placeMesh(g, cylGeo(2.45, 2.7, 1.15, 8), concrete, 0, 0.58, 0, { receive: true });
  placeMesh(g, new THREE.TorusGeometry(2.65, 0.12, 6, 16), steel, 0, 1.2, 0, { rx: Math.PI / 2 });
  // Geodesic dome sphere
  const geo = new THREE.IcosahedronGeometry(2.5, 2);
  ctx.lib.track(geo);
  placeMesh(g, geo, shell, 0, 2.95, 0, { receive: true });
  // Waveguide entry tunnel extending south
  placeMesh(g, boxGeo(1.1, 1.1, 2.4), concrete, 0, 0.55, 2.4, { receive: true });
  // Top red aircraft warning beacon
  const red = new THREE.MeshStandardMaterial({ color: '#ff3a28', emissive: '#ff2214', emissiveIntensity: 2.2 });
  ctx.lib.track(red);
  placeMesh(g, new THREE.SphereGeometry(0.14, 8, 6), red, 0, 5.55, 0, { cast: false });
  return {
    object: g,
    animate: (time) => {
      red.emissiveIntensity = Math.sin(time * 2.6) > 0.1 ? 2.5 : 0.25;
    },
  };
};

/** Covered Star Ferry pier shelter: colonial green steel columns, pitched corrugated canopy, timber benches & lifebuoy. */
const buildFerryCanopy = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const green = ctx.lib.color('#264c3b', { roughness: 0.65, metalness: 0.35 });
  const roofMat = ctx.lib.standard('corrugated', { tint: '#4c5c54', roughness: 0.82 });
  const wood = ctx.lib.standard('planks', { tint: '#7d5a38', roughness: 0.9 });
  const w = 8.4;
  const d = 14.0;
  for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) {
    for (const z of [-d / 2 + 0.8, 0, d / 2 - 0.8]) {
      placeMesh(g, cylGeo(0.11, 0.13, 3.6, 8), green, x, 1.8, z);
    }
    placeMesh(g, boxGeo(0.16, 0.22, d - 0.4), green, x, 3.55, 0);
  }
  // Pitched corrugated roof leaves
  placeMesh(g, boxGeo(w * 0.56, 0.12, d + 0.6), roofMat, -w * 0.26, 4.12, 0, { rz: 0.22 });
  placeMesh(g, boxGeo(w * 0.56, 0.12, d + 0.6), roofMat, w * 0.26, 4.12, 0, { rz: -0.22 });
  // Waiting benches & warm under-canopy lamps
  placeMesh(g, boxGeo(0.65, 0.45, 4.0), wood, -2.5, 0.25, -2.5);
  placeMesh(g, boxGeo(0.65, 0.45, 4.0), wood, 2.5, 0.25, 2.5);
  const bulb = ctx.lib.color('#ffdf9e', { emissive: '#ffaa44', emissiveIntensity: 1.8 });
  for (const z of [-4, 0, 4]) placeMesh(g, new THREE.SphereGeometry(0.15, 8, 6), bulb, 0, 3.7, z, { cast: false });
  // Red-and-white lifebuoy mounted on front post
  placeMesh(g, new THREE.TorusGeometry(0.28, 0.08, 6, 12), ctx.lib.color('#c93224', { roughness: 0.7 }), w / 2 - 0.25, 1.6, d / 2 - 0.8, { ry: Math.PI / 2 });
  return { object: g };
};

/** 1950s Kowloon waterfront market stall with striped awning, tea chests, baskets & glowing paper lantern. */
const buildMarketStall = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: '#6e4e2e', roughness: 0.92 });
  const cloth = ctx.lib.color(seed % 2 === 0 ? '#a83424' : '#2d5c48', { roughness: 0.9 });
  const stripe = ctx.lib.color('#e2d2ad', { roughness: 0.9 });
  for (const [x, z] of [
    [-1.4, -0.85],
    [1.4, -0.85],
    [-1.4, 0.85],
    [1.4, 0.85],
  ] as Array<[number, number]>) {
    placeMesh(g, cylGeo(0.05, 0.06, 2.5, 6), wood, x, 1.25, z);
  }
  placeMesh(g, boxGeo(2.8, 0.85, 1.1), wood, 0, 0.42, 0.2, { receive: true });
  placeMesh(g, boxGeo(3.2, 0.08, 2.1), cloth, 0, 2.55, 0, { rx: 0.16 });
  placeMesh(g, boxGeo(3.22, 0.09, 0.45), stripe, 0, 2.6, -0.45, { rx: 0.16 });
  placeMesh(g, boxGeo(3.22, 0.09, 0.45), stripe, 0, 2.48, 0.45, { rx: 0.16 });
  placeMesh(g, boxGeo(0.55, 0.45, 0.55), ctx.lib.color('#b5894e', { roughness: 0.9 }), -0.7, 1.05, 0.2);
  placeMesh(g, cylGeo(0.24, 0.18, 0.35, 8), ctx.lib.color('#c2a46a', { roughness: 0.9 }), 0.6, 1.0, 0.2);
  placeMesh(g, new THREE.SphereGeometry(0.14, 8, 6), ctx.lib.color('#ff6a33', { emissive: '#ff521a', emissiveIntensity: 1.9 }), 1.2, 2.15, 0.8, { cast: false });
  return { object: g };
};

/** Lush subtropical Hong Kong banyan tree: gnarled fluted trunk, hanging aerial roots & textured layered foliage crown. */
const buildBanyanTree = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const rng = createRng(seed * 17 + 5);
  const bark = ctx.lib.standard('rock', { tint: '#4b3d2f', roughness: 1 });
  placeMesh(g, cylGeo(0.32, 0.62, 2.5, 9), bark, 0, 1.25, 0, { receive: true });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rng.next() * 0.45;
    const dist = 0.65 + rng.next() * 0.75;
    placeMesh(g, cylGeo(0.04, 0.09, 2.7, 5), bark, Math.cos(a) * dist, 1.35, Math.sin(a) * dist, { rz: Math.cos(a) * 0.16 });
    placeMesh(g, cylGeo(0.08, 0.15, 1.8, 6), bark, Math.cos(a) * 0.5, 2.5, Math.sin(a) * 0.5, {
      rz: -Math.cos(a) * 0.85,
      rx: Math.sin(a) * 0.85,
    });
  }
  const leafMat = ctx.lib.standard('foliage', { roughness: 0.96, vertexColors: true, grayscale: true });
  const shades = ['#385e22', '#4c752c', '#2e501c'];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rng.next() * 0.35;
    const r = i < 2 ? 0.35 * i : 1.05 + rng.next() * 1.05;
    const rad = i < 2 ? 1.55 : 0.92 + rng.next() * 0.45;
    const baseGreen = new THREE.Color(shades[i % shades.length]!);
    const geo = paintVertexColors(blobGeometry(rad, seed + i * 11, 0.58, 0.38), baseGreen, {
      minY: -rad,
      maxY: rad,
      seed: seed + i,
    });
    ctx.lib.track(geo);
    placeMesh(g, geo, leafMat, Math.cos(a) * r, 3.0 + (i < 2 ? 0.85 : rng.next() * 0.65), Math.sin(a) * r, { receive: true });
  }
  return { object: g };
};

/** Graceful subtropical coastal palm: curved ringed trunk, coconut cluster & 3-segment arching tapered fronds. */
const buildPalmTree = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const trunk = ctx.lib.standard('planks', { tint: '#6b533c', roughness: 0.96 });
  const frondDark = ctx.lib.standard('foliage', { tint: '#3b6424', roughness: 0.9 });
  const frondLight = ctx.lib.standard('foliage', { tint: '#548032', roughness: 0.9 });
  const coconutMat = ctx.lib.color('#4a351e', { roughness: 0.85 });
  const lean = 0.14 + (seed % 5) * 0.03;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < 7; i++) {
    const segH = 0.84;
    const r = 0.24 - i * 0.02;
    const tilt = lean * (i + 1) * 0.25;
    placeMesh(g, cylGeo(r * 0.92, r * 1.06, segH, 7), trunk, cx, cy + segH * 0.5, 0, { rz: -tilt });
    cx += Math.sin(tilt) * segH;
    cy += Math.cos(tilt) * segH;
  }
  // Coconuts tucked under the frond crown
  for (let c = 0; c < 3; c++) {
    const ca = (c / 3) * Math.PI * 2 + seed;
    placeMesh(g, new THREE.SphereGeometry(0.14, 6, 5), coconutMat, cx + Math.cos(ca) * 0.2, cy - 0.18, Math.sin(ca) * 0.2);
  }
  // 10 gracefully arching 3-segment curved palm fronds (rise -> arch -> droop)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + (seed % 7) * 0.25;
    const upper = i % 2 === 0;
    const mat = upper ? frondLight : frondDark;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const s1 = upper ? 0.32 : 0.12;
    const s2 = upper ? -0.18 : -0.4;
    const s3 = upper ? -0.72 : -0.92;
    const r1 = 0.55;
    const r2 = 1.48;
    const r3 = 2.28;
    const y1 = cy + (upper ? 0.25 : 0.06);
    const y2 = y1 + (upper ? 0.14 : -0.12);
    const y3 = y2 - 0.52;
    placeMesh(g, boxGeo(1.05, 0.05, 0.42), mat, cx + cosA * r1, y1, sinA * r1, { ry: -a, rz: s1 });
    placeMesh(g, boxGeo(1.05, 0.045, 0.36), mat, cx + cosA * r2, y2, sinA * r2, { ry: -a, rz: s2 });
    placeMesh(g, boxGeo(0.9, 0.04, 0.2), mat, cx + cosA * r3, y3, sinA * r3, { ry: -a, rz: s3 });
  }
  return { object: g };
};

/** Floating steel harbour navigation buoy with gently bobbing red/green blinker. */
const buildHarbourBuoy = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const isRed = seed % 2 === 0;
  const paint = ctx.lib.color(isRed ? '#a82c22' : '#2a6b48', { roughness: 0.6, metalness: 0.35 });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: isRed ? '#ff5544' : '#44ff88',
    emissive: isRed ? '#ff2a18' : '#22dd66',
    emissiveIntensity: 2.0,
  });
  ctx.lib.track(beaconMat);
  placeMesh(g, cylGeo(0.65, 0.55, 0.55, 10), paint, 0, 0.25, 0);
  placeMesh(g, cylGeo(0.16, 0.42, 1.35, 8), paint, 0, 1.15, 0);
  placeMesh(g, new THREE.SphereGeometry(0.14, 8, 6), beaconMat, 0, 1.95, 0, { cast: false });
  return {
    object: g,
    animate: (time) => {
      g.position.y = Math.sin(time * 1.8 + seed) * 0.06;
      g.rotation.z = Math.sin(time * 1.3 + seed) * 0.08;
      beaconMat.emissiveIntensity = Math.sin(time * 2.4 + seed) > 0.2 ? 2.4 : 0.2;
    },
  };
};

/** Heavy dockside cargo pallet with stacked wooden crates draped in folded canvas tarpaulin & rope lashings. */
const buildTarpedCargo = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: '#755638', roughness: 0.92 });
  const tarp = ctx.lib.standard('corrugated', { tint: seed % 2 === 0 ? '#556142' : '#736544', roughness: 0.92 });
  const rope = ctx.lib.color('#2a2218', { roughness: 0.95 });
  // Timber skid pallet
  placeMesh(g, worldUvBox(2.5, 0.16, 1.85, 1.2), wood, 0, 0.08, 0, { receive: true });
  // Peeking lower wooden crates
  placeMesh(g, worldUvBox(1.05, 0.82, 0.9, 1.2), wood, -0.58, 0.56, 0.32, { receive: true });
  placeMesh(g, worldUvBox(0.95, 0.72, 0.82, 1.2), wood, 0.55, 0.52, -0.35, { receive: true });
  // Folded angular tarpaulin cover draped unevenly over the stack (zero smooth egg!)
  placeMesh(g, boxGeo(2.15, 0.98, 1.48), tarp, -0.04, 0.74, 0, { receive: true, rz: 0.03 });
  placeMesh(g, boxGeo(1.55, 0.52, 1.26), tarp, -0.12, 1.38, -0.05, { receive: true, rz: -0.06, rx: 0.04 });
  // Crossed dark rope lashings tying the tarp down to the pallet
  for (const x of [-0.62, 0.54]) {
    placeMesh(g, boxGeo(0.06, 1.32, 1.54), rope, x, 0.82, 0, { cast: false });
  }
  placeMesh(g, boxGeo(2.2, 0.06, 1.54), rope, -0.04, 0.55, 0, { cast: false });
  return { object: g };
};

/** Cylindrical riveted Arctic fuel storage silo on concrete cradles with hazard band & snow cap. */
const buildFuelSilo = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#5d6c72', { roughness: 0.58, metalness: 0.45 });
  const band = ctx.lib.color('#a82e24', { roughness: 0.65 });
  const concrete = ctx.lib.standard('concrete', { tint: '#7a848c', roughness: 0.9 });
  const snow = ctx.lib.standard('snow', { roughness: 0.98 });
  for (const x of [-1.45, 0, 1.45]) placeMesh(g, boxGeo(0.45, 0.75, 2.3), concrete, x, 0.38, 0, { receive: true });
  placeMesh(g, cylGeo(1.18, 1.18, 4.4, 18), steel, 0, 1.72, 0, { rz: Math.PI / 2, receive: true });
  placeMesh(g, cylGeo(1.21, 1.21, 0.42, 18), band, 0, 1.72, 0, { rz: Math.PI / 2 });
  if (ctx.snowy) {
    placeMesh(g, boxGeo(4.1, 0.16, 1.1), snow, 0, 2.9, 0, { receive: true });
  }
  return { object: g };
};

/** Half-buried curved concrete & sandbagged polar pillbox bunker with snow-mounded dome roof. */
const buildSnowBunker = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const concrete = ctx.lib.standard('concrete', { tint: '#63707a', roughness: 0.9 });
  const slit = ctx.lib.color('#111518', { roughness: 0.95 });
  const snow = ctx.lib.standard('snow', { roughness: 0.98 });
  placeMesh(g, cylGeo(1.75, 2.05, 1.45, 10), concrete, 0, 0.72, 0, { receive: true });
  placeMesh(g, boxGeo(1.6, 0.28, 0.5), slit, 0, 1.05, 1.72, { cast: false });
  placeMesh(g, new THREE.SphereGeometry(1.9, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.46), snow, 0, 1.25, 0, { sy: 0.42, receive: true });
  return { object: g };
};

/** Pulsing amber Arctic airstrip edge beacon on a short steel tripod. */
const buildRunwayBeacon = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#384048', { roughness: 0.6, metalness: 0.5 });
  const lamp = new THREE.MeshStandardMaterial({ color: '#ffcc55', emissive: '#ff991a', emissiveIntensity: 2.2 });
  ctx.lib.track(lamp);
  placeMesh(g, cylGeo(0.06, 0.16, 0.85, 6), steel, 0, 0.42, 0);
  placeMesh(g, new THREE.SphereGeometry(0.14, 8, 6), lamp, 0, 0.92, 0, { cast: false });
  return {
    object: g,
    animate: (time) => {
      lamp.emissiveIntensity = 1.4 + Math.sin(time * 3.5 + seed * 0.5) * 0.9;
    },
  };
};

/** Polar supply sled with lashed crates & upright wooden skis. */
const buildSledCache = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const wood = ctx.lib.standard('planks', { tint: '#755638', roughness: 0.9 });
  const tarp = ctx.lib.color('#4c5c48', { roughness: 0.9 });
  for (const dz of [-0.42, 0.42]) placeMesh(g, boxGeo(2.3, 0.08, 0.1), wood, 0, 0.06, dz);
  placeMesh(g, boxGeo(1.9, 0.1, 0.95), wood, -0.05, 0.24, 0, { receive: true });
  placeMesh(g, boxGeo(1.3, 0.62, 0.82), tarp, -0.1, 0.6, 0);
  placeMesh(g, boxGeo(0.08, 1.5, 0.14), wood, 0.9, 0.72, 0.55, { rz: -0.15 });
  placeMesh(g, boxGeo(0.08, 1.5, 0.14), wood, 1.04, 0.72, 0.55, { rz: -0.12 });
  return { object: g };
};

/** 1952 Divided Berlin Sector Checkpoint: striped red-white lifting barrier arm & timber/concrete guard kiosk. */
const buildCheckpointBooth = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const concrete = ctx.lib.standard('concrete', { tint: '#8e8c82', roughness: 0.9 });
  const roof = ctx.lib.color('#383c3e', { roughness: 0.8 });
  const red = ctx.lib.color('#b52a20', { roughness: 0.6 });
  const white = ctx.lib.color('#ece6d6', { roughness: 0.7 });
  const glass = ctx.lib.color('#ffdba0', { emissive: '#ffa63a', emissiveIntensity: 0.9 });
  // Guard kiosk
  placeMesh(g, boxGeo(1.7, 2.3, 1.7), concrete, -1.6, 1.15, 0, { receive: true });
  placeMesh(g, boxGeo(2.05, 0.18, 2.05), roof, -1.6, 2.38, 0);
  placeMesh(g, boxGeo(1.2, 0.65, 1.74), glass, -1.6, 1.65, 0, { cast: false });
  // Counterweighted lifting barrier post & striped red/white pole
  placeMesh(g, boxGeo(0.32, 1.25, 0.32), red, -0.1, 0.62, 0);
  for (let i = 0; i < 6; i++) {
    placeMesh(g, cylGeo(0.05, 0.05, 0.7, 8), i % 2 === 0 ? red : white, 0.35 + i * 0.7, 1.05, 0, { rz: Math.PI / 2 });
  }
  placeMesh(g, boxGeo(0.35, 0.35, 0.35), roof, -0.55, 1.05, 0);
  return { object: g };
};

/** Iconic cylindrical 1950s Berlin advertising pillar (Litfaßsäule) with conical cap & poster bands. */
const buildLitfassPillar = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const stone = ctx.lib.color('#4a4a48', { roughness: 0.85 });
  const poster1 = ctx.lib.color('#dfd3b4', { roughness: 0.85 });
  const poster2 = ctx.lib.color('#a84232', { roughness: 0.85 });
  const cap = ctx.lib.color('#2e3834', { roughness: 0.6, metalness: 0.3 });
  placeMesh(g, cylGeo(0.62, 0.66, 0.4, 16), stone, 0, 0.2, 0, { receive: true });
  placeMesh(g, cylGeo(0.56, 0.56, 2.4, 16), poster1, 0, 1.6, 0);
  placeMesh(g, cylGeo(0.57, 0.57, 0.65, 16), poster2, 0, 1.95, 0);
  placeMesh(g, new THREE.ConeGeometry(0.72, 0.68, 16), cap, 0, 3.15, 0);
  return { object: g };
};

/** Postwar shelled 1952 Berlin brick ruin corner with jagged broken masonry & rubble heap. */
const buildRuinedWall = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const brick = ctx.lib.standard('brick', { tint: '#7d4636', roughness: 0.95 });
  const rubble = ctx.lib.standard('rock', { tint: '#6a5e54', roughness: 0.98 });
  placeMesh(g, worldUvBox(3.4, 2.6, 0.45, 2.2), brick, 0, 1.3, -1.2, { receive: true });
  placeMesh(g, worldUvBox(1.8, 3.5, 0.45, 2.2), brick, -0.8, 1.75, -1.2, { receive: true });
  placeMesh(g, worldUvBox(0.45, 2.2, 2.6, 2.2), brick, -1.5, 1.1, 0.1, { receive: true });
  placeMesh(g, blobGeometry(1.1, seed, 0.45, 0.35), rubble, -0.4, 0.3, -0.2, { receive: true, sx: 1.4 });
  placeMesh(g, blobGeometry(0.75, seed + 5, 0.42, 0.3), rubble, 0.9, 0.22, -0.7, { receive: true });
  return { object: g };
};

/** Circular carved stone European courtyard/park fountain with basin, water pool & central tier. */
const buildStoneFountain = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const stone = ctx.lib.standard('concrete', { tint: '#b8b2a2', roughness: 0.85 });
  const pool = ctx.lib.color('#2a555e', { roughness: 0.18, metalness: 0.15 });
  placeMesh(g, cylGeo(2.05, 2.15, 0.62, 18), stone, 0, 0.31, 0, { receive: true });
  placeMesh(g, cylGeo(1.75, 1.75, 0.56, 18), pool, 0, 0.34, 0, { cast: false });
  placeMesh(g, cylGeo(0.32, 0.46, 1.55, 12), stone, 0, 0.95, 0);
  placeMesh(g, cylGeo(0.88, 0.55, 0.24, 14), stone, 0, 1.65, 0);
  placeMesh(g, new THREE.SphereGeometry(0.24, 10, 8), stone, 0, 1.92, 0);
  return { object: g };
};

/** Cast-iron 1950s Berlin streetcar waiting shelter with curved green roof & wooden bench. */
const buildTramStop = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const iron = ctx.lib.color('#2a3d34', { roughness: 0.6, metalness: 0.45 });
  const wood = ctx.lib.standard('planks', { tint: '#785a3a', roughness: 0.9 });
  for (const x of [-1.7, 1.7]) {
    placeMesh(g, cylGeo(0.06, 0.07, 2.7, 7), iron, x, 1.35, -0.65);
    placeMesh(g, cylGeo(0.06, 0.07, 2.7, 7), iron, x, 1.35, 0.65);
  }
  placeMesh(g, boxGeo(3.6, 2.2, 0.08), iron, 0, 1.2, -0.65);
  placeMesh(g, boxGeo(3.9, 0.14, 1.75), iron, 0, 2.75, 0, { rx: 0.08 });
  placeMesh(g, boxGeo(2.8, 0.42, 0.55), wood, 0, 0.28, -0.22);
  return { object: g };
};

/** Industrial electrical substation transformer bank with cooling fins & stacked ceramic insulators. */
const buildTransformerBank = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#424a4c', { roughness: 0.6, metalness: 0.55 });
  const ceramic = ctx.lib.color('#7a4e36', { roughness: 0.35, metalness: 0.1 });
  const concrete = ctx.lib.standard('concrete', { tint: '#7a7a74', roughness: 0.9 });
  placeMesh(g, boxGeo(2.8, 0.24, 1.8), concrete, 0, 0.12, 0, { receive: true });
  for (const x of [-0.72, 0.72]) {
    placeMesh(g, boxGeo(1.05, 1.55, 1.15), steel, x, 1.0, 0);
    for (const dx of [-0.28, 0, 0.28]) {
      placeMesh(g, cylGeo(0.07, 0.1, 0.72, 8), ceramic, x + dx, 2.1, 0);
    }
  }
  return { object: g };
};

export const buildPropVisual = (lib: MaterialLibrary, p: PropDef, snowy: boolean): PropVisual => {
  const ctx: PropBuildContext = { lib, snowy };
  const seed = Math.round(p.x * 31 + p.z * 17);
  let visual: PropVisual;
  const kind: PropKind = p.kind;
  switch (kind) {
    case 'oak':
      visual = buildOak(ctx, p);
      break;
    case 'pine':
      visual = buildPine(ctx, snowy);
      break;
    case 'snow_pine':
      visual = buildPine(ctx, true);
      break;
    case 'dead_tree': {
      const g = new THREE.Group();
      const bark = lib.color('#3e352c', { roughness: 1 });
      placeMesh(g, cylGeo(0.1, 0.2, 3.2, 7), bark, 0, 1.6, 0);
      placeMesh(g, cylGeo(0.04, 0.08, 1.4, 5), bark, 0.4, 2.6, 0, { rz: -0.8 });
      placeMesh(g, cylGeo(0.03, 0.07, 1.2, 5), bark, -0.3, 2.9, 0.2, { rz: 0.7, rx: 0.3 });
      visual = { object: g };
      break;
    }
    case 'bush':
      visual = buildBush(ctx);
      break;
    case 'rock':
      visual = buildRock(ctx, 0.95, seed);
      break;
    case 'boulder':
      visual = buildRock(ctx, 1.55, seed);
      break;
    case 'crate_stack':
      visual = buildCrateStack(ctx, seed);
      break;
    case 'barrel': {
      const g = new THREE.Group();
      addBarrel(ctx, g, 0, 0, seed);
      visual = { object: g };
      break;
    }
    case 'fuel_drums': {
      const g = new THREE.Group();
      addBarrel(ctx, g, -0.35, -0.3, seed);
      addBarrel(ctx, g, 0.3, -0.35, seed);
      addBarrel(ctx, g, 0.0, 0.3, seed + 1);
      addBarrel(ctx, g, 0.62, 0.32, seed);
      addBarrel(ctx, g, -0.4, 0.65, seed + 2, true);
      visual = { object: g };
      break;
    }
    case 'telegraph_pole':
      visual = buildTelegraphPole(ctx);
      break;
    case 'lamp_post':
      visual = buildLampPost(ctx);
      break;
    case 'hedgehog':
      visual = buildHedgehog(ctx);
      break;
    case 'wire_coil':
      visual = buildWireCoil(ctx);
      break;
    case 'rail_track':
      visual = buildRailTrack(ctx, p.length ?? 12);
      break;
    case 'flag':
      visual = buildFlag(ctx);
      break;
    case 'snowdrift':
      visual = buildSnowdrift(ctx, seed);
      break;
    case 'bollard':
      visual = buildBollard(ctx);
      break;
    case 'junk_boat':
      visual = buildJunk(ctx, seed);
      break;
    case 'crane':
      visual = buildCrane(ctx);
      break;
    case 'antenna_mast':
      visual = buildAntennaMast(ctx);
      break;
    case 'tire_stack':
      visual = buildTireStack(ctx);
      break;
    case 'lantern_string':
      visual = buildLanternString(ctx, p.length ?? 10);
      break;
    case 'radome':
      visual = buildRadome(ctx);
      break;
    case 'clock_tower':
      visual = buildClockTower(ctx);
      break;
    case 'sampan':
      visual = buildSampan(ctx, seed);
      break;
    case 'ice_ridge':
      visual = buildIceRidge(ctx, seed);
      break;
    case 'trawler':
      visual = buildTrawler(ctx);
      break;
    case 'ferry_canopy':
      visual = buildFerryCanopy(ctx);
      break;
    case 'market_stall':
      visual = buildMarketStall(ctx, seed);
      break;
    case 'banyan_tree':
      visual = buildBanyanTree(ctx, seed);
      break;
    case 'palm_tree':
      visual = buildPalmTree(ctx, seed);
      break;
    case 'harbour_buoy':
      visual = buildHarbourBuoy(ctx, seed);
      break;
    case 'tarped_cargo':
      visual = buildTarpedCargo(ctx, seed);
      break;
    case 'fuel_silo':
      visual = buildFuelSilo(ctx);
      break;
    case 'snow_bunker':
      visual = buildSnowBunker(ctx);
      break;
    case 'runway_beacon':
      visual = buildRunwayBeacon(ctx, seed);
      break;
    case 'sled_cache':
      visual = buildSledCache(ctx);
      break;
    case 'iceberg':
      visual = buildIceberg(ctx, seed);
      break;
    case 'checkpoint_booth':
      visual = buildCheckpointBooth(ctx);
      break;
    case 'litfass_pillar':
      visual = buildLitfassPillar(ctx);
      break;
    case 'ruined_wall':
      visual = buildRuinedWall(ctx, seed);
      break;
    case 'stone_fountain':
      visual = buildStoneFountain(ctx);
      break;
    case 'tram_stop':
      visual = buildTramStop(ctx);
      break;
    case 'transformer_bank':
      visual = buildTransformerBank(ctx);
      break;
    case 'field_desk':
      visual = buildFieldDesk(ctx);
      break;
    case 'bunk':
      visual = buildBunk(ctx);
      break;
  }
  visual.object.position.set(p.x, p.floor * 4, p.z);
  visual.object.rotation.y = -p.rotation;
  visual.object.scale.setScalar(p.scale);
  visual.object.userData.propId = p.id;
  return visual;
};

// Sagging catenary wires between linked telegraph poles.
export const buildWireBetween = (a: THREE.Vector3[], b: THREE.Vector3[], material: THREE.LineBasicMaterial): THREE.Line[] => {
  const lines: THREE.Line[] = [];
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const p0 = a[i]!;
    const p1 = b[i]!;
    const pts: THREE.Vector3[] = [];
    const sag = p0.distanceTo(p1) * 0.045;
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      const v = new THREE.Vector3().lerpVectors(p0, p1, t);
      v.y -= Math.sin(t * Math.PI) * sag;
      pts.push(v);
    }
    lines.push(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), material));
  }
  return lines;
};
