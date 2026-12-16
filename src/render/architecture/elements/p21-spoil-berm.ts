import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { fbm, hashNoise, type MaterialLibrary } from '../../materials';

const W = 24;
const D = 10;
const CREST_Z = 1.9;
const GAP_X = 12;

const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

const crestHeight = (x: number): number => {
  const n = fbm(x * 0.21, 2.4, 11, 4);
  return Math.min(1.76, Math.max(1.26, 1.48 + (n - 0.5) * 0.85));
};

const bermY = (x: number, z: number): { y: number; open: number; steep: number; rut: number } => {
  const crest = crestHeight(x);
  let y = 0;
  if (z <= CREST_Z) {
    const t = smoothstep(0.08, CREST_Z, z);
    y = crest * t ** 0.4;
  } else {
    const t = smoothstep(CREST_Z, 8.35, z);
    y = crest * (1 - t ** 0.92);
  }
  y += Math.sin(x * 1.65 + z * 0.4) * 0.035 * Math.min(1, y);
  const end = smoothstep(0.2, 2.15, x) * (1 - smoothstep(W - 2.15, W - 0.2, x));
  y *= end;
  const gapDist = Math.abs(x - GAP_X);
  const open = 1 - smoothstep(1.45, 3.2, gapDist);
  y *= 1 - open;
  const left = Math.abs(x - (GAP_X - 0.58));
  const right = Math.abs(x - (GAP_X + 0.58));
  const profile = (d: number): number => {
    if (d > 0.32) return 0;
    const u = d / 0.32;
    return 1 - u * u;
  };
  const rut = Math.max(profile(left), profile(right));
  if (gapDist < 3.5) {
    y = Math.max(0.02, y - rut * 0.075);
    if (Math.abs(x - GAP_X) < 0.2) y += (1 - Math.abs(x - GAP_X) / 0.2) * 0.03 * Math.max(open, 0.35);
  }
  const steep = z < CREST_Z + 0.35 ? 1 : 0;
  return { y: Math.max(0.018, y), open, steep, rut };
};

export const element: ArchitectureElement = {
  id: 'p21-spoil-berm',
  name: 'Spoil berm',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', {
      grayscale: true,
      tint: '#ffffff',
      roughness: 1,
      vertexColors: true,
    });
    const rockMat = lib.standard('rock', { tint: '#a79f94', roughness: 0.96 });
    const raw = new THREE.Color('#b56b3c');
    const crestCol = new THREE.Color('#d9c4a0');
    const spoil = new THREE.Color('#c6a56e');
    const pale = new THREE.Color('#ead9b4');

    const sx = 96;
    const sz = 40;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let iz = 0; iz <= sz; iz += 1) {
      for (let ix = 0; ix <= sx; ix += 1) {
        const x = (W * ix) / sx;
        const z = (D * iz) / sz;
        const s = bermY(x, z);
        positions.push(x, s.y, z);
        uvs.push(x / 1.8, z / 1.8);
        const col = spoil.clone();
        if (s.steep > 0 && s.y > 0.35) col.lerp(raw, 0.55);
        if (z > CREST_Z - 0.2 && z < CREST_Z + 0.7 && s.y > 0.8) col.lerp(crestCol, 0.65);
        if (s.open > 0.45 || s.rut > 0.2) col.lerp(pale, 0.7);
        colors.push(col.r, col.g, col.b);
      }
    }
    const row = sx + 1;
    for (let iz = 0; iz < sz; iz += 1) {
      for (let ix = 0; ix < sx; ix += 1) {
        const a = iz * row + ix;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(lib.track(geo), earth));

    const rockGeo = lib.track(new THREE.DodecahedronGeometry(0.16, 0));
    const stones = [
      1.8, 2.6, 3.5, 4.4, 5.6, 6.5, 7.4, 8.3, 15.4, 16.3, 17.2, 18.4, 19.5, 20.6, 21.5, 22.2,
    ];
    for (let i = 0; i < stones.length; i += 1) {
      const x = (stones[i] ?? 0) + (hashNoise(i, 1, 3) - 0.5) * 0.35;
      const z = 0.42 + (i % 4) * 0.28 + hashNoise(i, 2, 5) * 0.2;
      const s = bermY(x, z);
      if (s.y < 0.45 || s.open > 0.35) continue;
      const scale = 0.55 + hashNoise(i, 4, 8) * 0.85;
      const mesh = new THREE.Mesh(rockGeo, rockMat);
      mesh.scale.set(scale, scale * (0.65 + hashNoise(i, 5, 2) * 0.4), scale * 0.9);
      mesh.position.set(x, s.y - 0.04, z);
      mesh.rotation.set(hashNoise(i, 6, 1) * 2, hashNoise(i, 7, 4) * 3, hashNoise(i, 8, 9));
      group.add(mesh);
    }

    return group;
  },
};
