import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p317-traghetto',
  name: 'Traghetto',
  place: 'Venice',
  footprint: { w: 8.6, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e7e2d4', { roughness: 0.86, metalness: 0.02 });
    const stoneChip = lib.color('#c9c3b2', { roughness: 0.94 });
    const timber = lib.color('#b58962', { roughness: 0.84 });
    const timberDark = lib.color('#7c5a3a', { roughness: 0.9 });
    const plank = lib.color('#d2b48a', { roughness: 0.8 });
    const walnut = lib.color('#3a2618', { roughness: 0.72 });
    const iron = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.7 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, stone, 8.6, 0.58, 1.5, 0, 0, 0, 0.7);
    box(lib, group, stoneChip, 0.7, 0.1, 0.28, 6.8, 0.58, 1.22, 0.25);
    box(lib, group, water, 8.6, 0.2, 3.7, 0, 0, 1.5, 0.8);

    const bx = 1.45;
    const bz = 2.25;
    const bw = 5.5;
    const bd = 2.15;
    box(lib, group, timberDark, bw, 0.1, bd, bx, 0.1, bz, 0.45);
    box(lib, group, timber, bw, 0.16, 0.08, bx, 0.18, bz, 0.3);
    box(lib, group, timber, bw, 0.16, 0.08, bx, 0.18, bz + bd - 0.08, 0.3);
    box(lib, group, timber, 0.1, 0.18, bd, bx, 0.16, bz, 0.3);
    box(lib, group, timber, 0.1, 0.18, bd, bx + bw - 0.1, 0.16, bz, 0.3);
    box(lib, group, plank, bw - 0.24, 0.035, bd - 0.2, bx + 0.12, 0.2, bz + 0.1, 0.35);
    box(lib, group, timberDark, bw - 0.3, 0.05, 0.16, bx + 0.15, 0.24, bz + 0.55, 0.2);
    box(lib, group, timberDark, bw - 0.3, 0.05, 0.16, bx + 0.15, 0.24, bz + 1.4, 0.2);
    for (let i = 0; i < 6; i += 1) {
      box(lib, group, i % 2 === 0 ? plank : timber, 0.08, 0.02, bd - 0.28, bx + 0.35 + i * 0.82, 0.235, bz + 0.14, 0.2);
    }

    const lock = (x: number, z: number): void => {
      const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.034, 0.26, 8)), walnut);
      post.position.set(x, 0.47, z);
      group.add(post);
      box(lib, group, walnut, 0.035, 0.1, 0.045, x - 0.07, 0.56, z - 0.02, 0.1);
      box(lib, group, walnut, 0.035, 0.1, 0.045, x + 0.035, 0.56, z - 0.02, 0.1);
      box(lib, group, iron, 0.02, 0.02, 0.02, x - 0.01, 0.58, z - 0.01, 0.05);
    };
    lock(bx + 1.5, bz + 0.02);
    lock(bx + 3.9, bz + bd - 0.06);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.014, 6, 12)), iron);
    ring.position.set(2.15, 0.36, 1.48);
    group.add(ring);
    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.038, 0.01, 5, 8)), iron);
      link.position.set(2.15 + t * 0.2, 0.4 - Math.sin(t * Math.PI) * 0.12, 1.42 + t * 0.95);
      link.rotation.x = i % 2 === 0 ? Math.PI / 2 : 0;
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }
    return group;
  },
};
