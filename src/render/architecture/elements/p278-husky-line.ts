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
  tile = 1.1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p278-husky-line',
  name: 'Husky line',
  place: 'Arctic station',
  footprint: { w: 6.6, d: 6.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const board = lib.standard('planks', { tint: '#6d5438', roughness: 0.94 });
    const raw = lib.standard('planks', { tint: '#8a6a42', roughness: 0.96 });
    const gnaw = lib.standard('planks', { tint: '#c4a574', roughness: 0.88 });
    const steel = lib.color('#8d9398', { roughness: 0.42, metalness: 0.72 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#b7c6d6', roughness: 0.96 });
    const yellow = lib.color('#d2c06a', { roughness: 0.9 });
    const bowlMat = lib.color('#9aa0a4', { roughness: 0.38, metalness: 0.55 });
    const cx = 3.55;
    const cz = 3.35;

    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const rad = 1.72 + n01(i, 2) * 0.38;
      const bw = 0.42 + n01(i, 3) * 0.28;
      const bd = 0.36 + n01(i, 4) * 0.22;
      const bh = 0.18 + n01(i, 5) * 0.28;
      const x = cx + Math.cos(a) * rad - bw / 2;
      const z = cz + Math.sin(a) * rad - bd / 2;
      box(lib, group, i % 3 === 0 ? shade : snow, bw, bh, bd, x, 0, z, 0.8);
      if (n01(i, 6) > 0.55) {
        box(lib, group, snow, bw * 0.55, bh * 0.45, bd * 0.4, x + bw * 0.2, bh * 0.72, z + 0.04, 0.5);
      }
    }

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const rad = 0.45 + n01(i, 8) * 0.7;
      box(
        lib,
        group,
        i % 2 === 0 ? yellow : shade,
        0.28 + n01(i, 9) * 0.2,
        0.05 + n01(i, 10) * 0.04,
        0.22 + n01(i, 11) * 0.16,
        cx + Math.cos(a) * rad - 0.15,
        0,
        cz + Math.sin(a) * rad - 0.12,
        0.4,
      );
    }

    box(lib, group, snow, 1.4, 0.26, 0.45, 0.25, 0, 0.3, 0.9);
    box(lib, group, shade, 0.7, 0.16, 0.55, 0.4, 0.18, 0.55, 0.6);
    box(lib, group, snow, 1.1, 0.2, 0.4, 5.1, 0, 5.35, 0.8);
    box(lib, group, shade, 0.5, 0.12, 0.32, 5.3, 0.14, 5.5, 0.5);

    const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.09, 0.92, 7)), board);
    post.position.set(cx, 0.46, cz);
    group.add(post);
    box(lib, group, gnaw, 0.05, 0.08, 0.04, cx - 0.02, 0.28, cz + 0.06, 0.2);
    box(lib, group, gnaw, 0.04, 0.06, 0.05, cx + 0.05, 0.38, cz - 0.02, 0.2);
    box(lib, group, raw, 0.1, 0.04, 0.1, cx - 0.05, 0.9, cz - 0.05, 0.3);

    for (let i = 0; i < 16; i++) {
      const a = -0.4 + (i / 15) * 2.3;
      const rad = 1.35;
      const x = cx + Math.cos(a) * rad;
      const z = cz + Math.sin(a) * rad;
      const link = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.07, 0.035, 0.028)), steel);
      link.position.set(x, 0.045 + (i % 2) * 0.012, z);
      link.rotation.y = a + Math.PI / 2;
      group.add(link);
    }

    const kx = 0.35;
    const kz = 0.4;
    for (let i = 0; i < 5; i++) {
      box(lib, group, i % 2 === 0 ? raw : board, 1.35, 0.08, 0.06, kx, 0.08 + i * 0.12, kz, 0.5);
      box(lib, group, board, 0.06, 0.08, 1.05, kx, 0.08 + i * 0.12, kz, 0.5);
      box(lib, group, raw, 0.06, 0.08, 1.05, kx + 1.29, 0.08 + i * 0.12, kz, 0.5);
    }
    box(lib, group, board, 1.45, 0.06, 1.2, kx - 0.05, 0.68, kz - 0.06, 0.7);
    box(lib, group, snow, 0.7, 0.1, 0.4, kx + 0.2, 0.74, kz + 0.15, 0.5);
    box(lib, group, shade, 0.35, 0.08, 0.28, kx + 0.85, 0.78, kz + 0.7, 0.4);

    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.1, 0.07, 8)), bowlMat);
    bowl.position.set(4.85, 0.05, 4.55);
    group.add(bowl);
    box(lib, group, yellow, 0.22, 0.03, 0.16, 4.55, 0, 4.35, 0.3);

    return group;
  },
};
