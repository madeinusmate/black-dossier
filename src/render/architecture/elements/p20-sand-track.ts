import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { fbm, type MaterialLibrary } from '../../materials';

const W = 24;
const D = 18;
const P0 = { x: 2.4, z: 3.6 };
const P1 = { x: 10.2, z: 14.6 };
const P2 = { x: 21.4, z: 7.2 };

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const bezier = (t: number): { x: number; z: number; tx: number; tz: number } => {
  const u = 1 - t;
  const x = u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x;
  const z = u * u * P0.z + 2 * u * t * P1.z + t * t * P2.z;
  const dx = 2 * u * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dz = 2 * u * (P1.z - P0.z) + 2 * t * (P2.z - P1.z);
  const len = Math.hypot(dx, dz) || 1;
  return { x, z, tx: dx / len, tz: dz / len };
};

const SAMPLES = Array.from({ length: 90 }, (_, i) => bezier(i / 89));

const nearest = (x: number, z: number): { signed: number; t: number } => {
  let best = 1e9;
  let signed = 0;
  let t = 0;
  for (let i = 0; i < SAMPLES.length; i += 1) {
    const s = SAMPLES[i];
    if (!s) continue;
    const dx = x - s.x;
    const dz = z - s.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < best) {
      best = d2;
      signed = s.tx * dz - s.tz * dx;
      t = i / 89;
    }
  }
  return { signed, t };
};

const rutProfile = (d: number): number => {
  const half = 0.36;
  if (d >= half) return 0;
  const u = d / half;
  return (1 - u * u) * (1 - u * 0.2);
};

const FAN = bezier(0.68);

const surfaceY = (x: number, z: number): { y: number; track: number; fan: number; ripple: number } => {
  const edge = Math.min(x, z, W - x, D - z);
  const feather = clamp01(edge / 0.85);
  let y = 0.17 + (fbm(x * 0.16, z * 0.16, 6, 4) - 0.5) * 0.09;
  const ripple = Math.sin(x * 4.7 + z * 0.32);
  y += ripple * 0.04 + Math.sin(x * 9.4 + z * 0.55) * 0.015;
  const hit = nearest(x, z);
  const left = Math.abs(hit.signed - 0.62);
  const right = Math.abs(hit.signed + 0.62);
  const rut = Math.max(rutProfile(left), rutProfile(right));
  const onTrack = Math.abs(hit.signed) < 1.25 ? 1 - clamp01((Math.abs(hit.signed) - 0.85) / 0.4) : 0;
  y -= rut * 0.09;
  if (Math.abs(hit.signed) < 0.24) y += (1 - Math.abs(hit.signed) / 0.24) * 0.032 * onTrack;
  y -= onTrack * 0.012;
  const fd = Math.hypot(x - FAN.x, z - FAN.z);
  let fan = 0;
  if (fd < 2.3) {
    fan = 1 - fd / 2.3;
    const ang = Math.atan2(z - FAN.z, x - FAN.x);
    y += Math.sin(ang * 6.5 + fd * 3.2) * fan * 0.028;
    y -= fan * 0.025;
  }
  y = 0.02 + Math.max(0, y - 0.02) * feather;
  return { y: Math.max(0.015, y), track: Math.max(onTrack, rut > 0 ? 0.85 : 0), fan, ripple };
};

export const element: ArchitectureElement = {
  id: 'p20-sand-track',
  name: 'Sand sheet and packed track',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const sandMat = lib.standard('dirt', {
      grayscale: true,
      tint: '#f6e7c8',
      roughness: 1,
      metalness: 0,
      vertexColors: true,
    });
    const printMat = lib.color('#cbb88a', { roughness: 1 });
    const pebbleMat = lib.standard('rock', { tint: '#c8bfae', roughness: 0.96 });

    const sx = 128;
    const sz = 96;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const trough = new THREE.Color('#b89a68');
    const crest = new THREE.Color('#f3e6c4');
    const track = new THREE.Color('#f7edd6');
    const fanCol = new THREE.Color('#efe2c0');
    for (let iz = 0; iz <= sz; iz += 1) {
      for (let ix = 0; ix <= sx; ix += 1) {
        const x = (W * ix) / sx;
        const z = (D * iz) / sz;
        const s = surfaceY(x, z);
        positions.push(x, s.y, z);
        uvs.push(x / 2.1, z / 2.1);
        const col = trough.clone().lerp(crest, clamp01(0.5 + s.ripple * 0.5));
        col.lerp(track, s.track * 0.85);
        col.lerp(fanCol, s.fan * 0.55);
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
    group.add(new THREE.Mesh(lib.track(geo), sandMat));

    const printGeo = lib.track(new THREE.SphereGeometry(0.16, 6, 4));
    for (let i = 2; i < 24; i += 1) {
      const t = i / 26;
      const p = bezier(t);
      const side = i % 2 === 0 ? 1 : -1;
      const px = p.x - p.tz * side * 0.98;
      const pz = p.z + p.tx * side * 0.98;
      if (px < 0.4 || pz < 0.4 || px > W - 0.4 || pz > D - 0.4) continue;
      const y = surfaceY(px, pz).y;
      const print = new THREE.Mesh(printGeo, printMat);
      print.scale.set(0.62, 0.16, 1.15);
      print.position.set(px, Math.max(0.03, y - 0.01), pz);
      print.rotation.y = Math.atan2(p.tx, p.tz);
      group.add(print);
    }

    const pebbleGeo = lib.track(new THREE.DodecahedronGeometry(0.08, 0));
    const pebbles = [
      [4.2, 6.4, 0.7],
      [8.4, 4.2, 1.1],
      [15.6, 12.4, 0.85],
      [18.2, 3.6, 0.6],
      [6.8, 11.2, 1.25],
      [12.4, 8.6, 0.75],
      [20.2, 11.5, 0.9],
      [3.2, 12.8, 0.8],
    ];
    for (const pebble of pebbles) {
      const x = pebble[0] ?? 0;
      const z = pebble[1] ?? 0;
      const s = pebble[2] ?? 1;
      const mesh = new THREE.Mesh(pebbleGeo, pebbleMat);
      mesh.scale.set(s, s * 0.55, s * 0.9);
      mesh.position.set(x, surfaceY(x, z).y + 0.02, z);
      mesh.rotation.set(s, s * 2, s * 0.4);
      group.add(mesh);
    }

    return group;
  },
};
