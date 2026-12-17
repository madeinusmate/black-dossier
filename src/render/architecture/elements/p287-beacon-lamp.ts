import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p287-beacon-lamp',
  name: 'Beacon lamp',
  place: 'Arctic station',
  footprint: { w: 5.2, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.standard('rock', { tint: '#7e7a74', roughness: 0.98 });
    const dark = lib.standard('rock', { tint: '#534e48', roughness: 0.98 });
    const wet = lib.standard('rock', { tint: '#3c4446', roughness: 0.9 });
    const timber = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });
    const red = lib.color('#c42020', { roughness: 0.22, metalness: 0.15, emissive: '#ff2a2a', emissiveIntensity: 0.85 });
    const cap = lib.color('#2c2420', { roughness: 0.6, metalness: 0.4 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.4, color: '#d5ecf8', roughness: 0.08 }));
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.74, color: '#143044', roughness: 0.15, metalness: 0.14 }));
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c5d4e4', roughness: 0.96 });

    const stones: Array<[number, number, number, number, number, number]> = [
      [0.6, 0.35, 0.8, 0.9, 0.42, 0.7],
      [1.5, 0.2, 0.55, 1.1, 0.55, 0.8],
      [2.5, 0.15, 0.7, 0.85, 0.48, 0.65],
      [1.1, 0.4, 1.5, 1.3, 0.5, 0.75],
      [2.4, 0.25, 1.45, 0.95, 0.62, 0.7],
      [1.7, 0.55, 2.0, 0.8, 0.35, 0.55],
      [0.8, 0.2, 2.15, 0.7, 0.4, 0.6],
      [2.7, 0.1, 2.2, 0.75, 0.38, 0.5],
    ];
    for (let i = 0; i < stones.length; i++) {
      const s = stones[i];
      if (!s) continue;
      box(lib, group, i % 3 === 0 ? dark : i % 3 === 1 ? wet : stone, s[3], s[4], s[5], s[0], 0, s[1] === 0 ? s[2] : s[2], 0.8);
    }
    for (let i = 0; i < stones.length; i++) {
      const s = stones[i];
      if (!s) continue;
      box(lib, group, i % 3 === 0 ? dark : i % 3 === 1 ? wet : stone, s[3], s[4], s[5], s[0], 0, s[2], 0.7);
    }

    box(lib, group, water, 4.4, 0.07, 0.85, 0.4, 0, 3.4, 1.2);
    box(lib, group, ice, 1.5, 0.04, 0.16, 0.7, 0.05, 3.28, 0.4);
    box(lib, group, snow, 0.8, 0.16, 0.35, 0.3, 0, 0.25, 0.6);
    box(lib, group, shade, 0.4, 0.1, 0.22, 0.5, 0.1, 0.4, 0.4);
    box(lib, group, snow, 0.6, 0.2, 0.3, 4.2, 0, 0.4, 0.5);

    box(lib, group, timber, 0.12, 1.05, 0.12, 2.15, 0.45, 1.85, 0.4);
    box(lib, group, cap, 0.2, 0.06, 0.2, 2.11, 1.5, 1.81, 0.2);
    box(lib, group, red, 0.12, 0.16, 0.12, 2.15, 1.34, 1.85, 0.2);
    const glow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), red);
    glow.position.set(2.21, 1.42, 1.91);
    group.add(glow);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const len = 0.16 + n01(i, 2) * 0.1;
      const spike = new THREE.Mesh(lib.track(worldUvBox(0.03, len, 0.02, 0.15)), ice);
      spike.position.set(2.21 + Math.cos(a) * 0.12, 1.42, 1.91 + Math.sin(a) * 0.12);
      spike.lookAt(2.21 + Math.cos(a), 1.42 + 0.15, 1.91 + Math.sin(a));
      group.add(spike);
    }
    box(lib, group, ice, 0.08, 0.14, 0.04, 2.17, 1.22, 1.95, 0.15);
    box(lib, group, ice, 0.05, 0.08, 0.04, 2.24, 1.2, 1.82, 0.1);

    return group;
  },
};
