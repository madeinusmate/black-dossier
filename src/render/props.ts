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
  const ballast = ctx.lib.standard('dirt', { tint: '#8c877c', roughness: 1 });
  const steel = ctx.lib.color('#5c5f62', { roughness: 0.35, metalness: 0.8 });
  const sleeperMat = ctx.lib.color('#3b2c1e', { roughness: 0.95 });
  const bGeo = worldUvBox(length, 0.08, 2.6, 2);
  ctx.lib.track(bGeo);
  placeMesh(g, bGeo, ballast, 0, 0.04, 0, { cast: false, receive: true });
  const n = Math.floor(length / 0.65);
  const sleeper = boxGeo(0.24, 0.1, 2.1);
  for (let i = 0; i < n; i++) {
    placeMesh(g, sleeper, sleeperMat, -length / 2 + 0.3 + i * 0.65, 0.12, 0, { cast: false, receive: true });
  }
  const rail = boxGeo(length, 0.1, 0.08);
  placeMesh(g, rail, steel, 0, 0.21, 0.72, { cast: false });
  placeMesh(g, rail, steel, 0, 0.21, -0.72, { cast: false });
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

const buildBollard = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const iron = ctx.lib.color('#1c1e1f', { roughness: 0.5, metalness: 0.6 });
  placeMesh(g, cylGeo(0.14, 0.17, 0.55, 10), iron, 0, 0.27, 0);
  placeMesh(g, cylGeo(0.2, 0.2, 0.08, 10), iron, 0, 0.58, 0);
  return { object: g };
};

const buildJunk = (ctx: PropBuildContext, seed: number): PropVisual => {
  const g = new THREE.Group();
  const hullMat = ctx.lib.standard('planks', { tint: '#6a4a2c', roughness: 0.9 });
  const key = 'junk_hull';
  let hull = templateCache.get(key);
  if (!hull) {
    const geo = new THREE.BoxGeometry(7, 1.3, 2.6, 8, 2, 2);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const taper = 1 - Math.pow(Math.abs(x) / 3.5, 2.2) * 0.65;
      pos.setZ(i, pos.getZ(i) * taper * (y < 0 ? 0.75 : 1));
      pos.setY(i, y + Math.pow(Math.abs(x) / 3.5, 2) * 0.6);
    }
    geo.computeVertexNormals();
    hull = geo;
    templateCache.set(key, hull);
  }
  placeMesh(g, hull, hullMat, 0, 0.4, 0, { receive: true });
  placeMesh(g, boxGeo(1.6, 0.9, 1.8), hullMat, -2.3, 1.4, 0);
  const mast = ctx.lib.color('#3a2a1c', { roughness: 0.9 });
  const sail = new THREE.MeshStandardMaterial({ color: '#9a5e34', roughness: 0.95, side: THREE.DoubleSide });
  ctx.lib.track(sail);
  for (const [mx, h, w] of [
    [0.8, 6.2, 3.2],
    [-1.4, 4.6, 2.4],
  ] as Array<[number, number, number]>) {
    placeMesh(g, cylGeo(0.07, 0.09, h, 6), mast, mx, h / 2 + 0.6, 0);
    const sGeo = new THREE.PlaneGeometry(w, h * 0.75, 1, 6);
    ctx.lib.track(sGeo);
    placeMesh(g, sGeo, sail, mx - w * 0.38, h * 0.55 + 0.7, 0.05, { ry: Math.PI / 2 - 0.35, cast: true });
  }
  const phase = seed * 0.7;
  return {
    object: g,
    animate: (time) => {
      g.position.y = Math.sin(time * 1.1 + phase) * 0.08 - 0.15;
      g.rotation.z = Math.sin(time * 0.8 + phase) * 0.025;
    },
  };
};

const buildCrane = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const paint = ctx.lib.color('#a8862f', { roughness: 0.7, metalness: 0.3 });
  const dark = ctx.lib.color('#2a2a28', { roughness: 0.6, metalness: 0.5 });
  placeMesh(g, boxGeo(1.6, 0.6, 1.6), dark, 0, 0.3, 0);
  const h = 8.5;
  for (const [x, z] of [
    [-0.45, -0.45],
    [0.45, -0.45],
    [-0.45, 0.45],
    [0.45, 0.45],
  ] as Array<[number, number]>) {
    placeMesh(g, boxGeo(0.1, h, 0.1), paint, x, h / 2 + 0.6, z);
  }
  for (let i = 0; i < 6; i++) {
    const y = 1.4 + i * 1.3;
    placeMesh(g, boxGeo(1.0, 0.07, 0.07), paint, 0, y, 0.45, { rz: 0.6 });
    placeMesh(g, boxGeo(0.07, 0.07, 1.0), paint, 0.45, y + 0.6, 0, { rx: 0.6 });
  }
  placeMesh(g, boxGeo(9, 0.45, 0.45), paint, 3.2, h + 0.8, 0);
  placeMesh(g, boxGeo(1.4, 1.0, 1.0), dark, -1.6, h + 0.6, 0);
  placeMesh(g, cylGeo(0.015, 0.015, 5.5, 4), dark, 7.2, h - 2.0, 0, { cast: false });
  placeMesh(g, boxGeo(0.3, 0.3, 0.3), dark, 7.2, h - 4.8, 0);
  return { object: g };
};

const buildAntennaMast = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const steel = ctx.lib.color('#8a9096', { roughness: 0.4, metalness: 0.7 });
  const h = 9;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    placeMesh(g, cylGeo(0.03, 0.05, h, 5), steel, Math.cos(a) * 0.3, h / 2, Math.sin(a) * 0.3, {
      rz: -Math.cos(a) * 0.03,
      rx: Math.sin(a) * 0.03,
    });
  }
  for (let y = 1; y < h; y += 1.5) {
    placeMesh(g, new THREE.TorusGeometry(0.3 * (1 - y / h / 3), 0.02, 4, 12), steel, 0, y, 0, { rx: Math.PI / 2 });
  }
  placeMesh(g, new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), steel, 0.4, h - 1.2, 0, { rz: Math.PI / 2 });
  const red = new THREE.MeshStandardMaterial({ color: '#ff4b3a', emissive: '#ff2a18', emissiveIntensity: 2 });
  ctx.lib.track(red);
  const beacon = placeMesh(g, new THREE.SphereGeometry(0.08, 8, 6), red, 0, h + 0.1, 0, { cast: false });
  return {
    object: g,
    animate: (time) => {
      red.emissiveIntensity = Math.sin(time * 3) > 0.2 ? 2.4 : 0.15;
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
  placeMesh(g, cylGeo(0.06, 0.07, 3.4, 6), wood, -length / 2, 1.7, 0);
  placeMesh(g, cylGeo(0.06, 0.07, 3.4, 6), wood, length / 2, 1.7, 0);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector3(-length / 2 + t * length, 3.3 - Math.sin(t * Math.PI) * 0.6, 0));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: '#1a1410' }),
  );
  g.add(line);
  const lantern = new THREE.MeshStandardMaterial({ color: '#e0623a', emissive: '#ff6a2a', emissiveIntensity: 1.6, roughness: 0.6 });
  ctx.lib.track(lantern);
  const lGeo = new THREE.SphereGeometry(0.17, 10, 8);
  ctx.lib.track(lGeo);
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    placeMesh(g, lGeo, lantern, -length / 2 + t * length, 3.05 - Math.sin(t * Math.PI) * 0.6, 0, { sy: 1.25, cast: false });
  }
  return { object: g };
};

const buildRadome = (ctx: PropBuildContext): PropVisual => {
  const g = new THREE.Group();
  const shell = ctx.lib.color('#e3e6e8', { roughness: 0.55 });
  const geo = new THREE.IcosahedronGeometry(2.2, 2);
  ctx.lib.track(geo);
  const dome = placeMesh(g, geo, shell, 0, 2.3, 0, { receive: true });
  (dome.material as THREE.MeshStandardMaterial).flatShading = true;
  placeMesh(g, cylGeo(2.0, 2.2, 0.6, 18), ctx.lib.color('#6b7378', { roughness: 0.7 }), 0, 0.3, 0);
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
