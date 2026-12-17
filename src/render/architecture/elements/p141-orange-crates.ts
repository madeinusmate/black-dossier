import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p141-orange-crates',
  name: 'Orange crates',
  place: 'Algiers casbah',
  footprint: { w: 1.8, d: 1.55 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const ground = lib.color('#cbbba2', { roughness: 0.96 });
    const wall = lib.color('#f3eee6', { roughness: 0.91 });
    const wallDirt = lib.color('#ddd2c0', { roughness: 0.94 });
    const wood = lib.color('#ecdcc0', { roughness: 0.88 });
    const woodMid = lib.color('#e0ceb0', { roughness: 0.9 });
    const woodDark = lib.color('#cbb892', { roughness: 0.86 });
    const paper = lib.color('#f07820', { roughness: 0.8 });
    const paperDeep = lib.color('#d85a12', { roughness: 0.82 });
    const orange = lib.color('#f08a1c', { roughness: 0.55 });
    const orangeDark = lib.color('#d86810', { roughness: 0.6 });
    const leaf = lib.color('#3e6a30', { roughness: 0.8 });

    box(ground, 0, 0, 0, 1.8, 0.04, 1.55);
    box(wall, 0.32, 0.04, 1.18, 0.78, 2.15, 0.24);
    box(wallDirt, 0.32, 0.04, 1.14, 0.78, 0.35, 0.08);

    const crate = (x: number, y: number, z: number, mat: THREE.Material, open: boolean) => {
      const w = 0.62;
      const h = 0.4;
      const d = 0.5;
      const t = 0.034;
      box(mat, x, y, z, t, h, t);
      box(mat, x + w - t, y, z, t, h, t);
      box(mat, x, y, z + d - t, t, h, t);
      box(mat, x + w - t, y, z + d - t, t, h, t);
      box(woodDark, x + t, y, z + t, w - t * 2, t, d - t * 2);
      [0.08, 0.18, 0.3].forEach((sy) => {
        box(mat, x, y + sy, z, w, 0.038, t);
        box(mat, x, y + sy, z + d - t, w, 0.038, t);
        box(mat, x, y + sy, z, t, 0.038, d);
        box(mat, x + w - t, y + sy, z, t, 0.038, d);
      });
      if (!open) {
        box(mat, x, y + h - t, z, w, t, 0.09);
        box(mat, x, y + h - t, z + 0.2, w, t, 0.09);
        box(mat, x, y + h - t, z + 0.4, w, t, 0.1);
      }
    };

    const woods = [wood, woodMid, wood, woodDark, wood];
    woods.forEach((mat, i) => {
      crate(0.36, 0.04 + i * 0.4, 0.48, mat, i === 4);
    });

    box(paper, 0.3, 0.42, 0.55, 0.7, 0.012, 0.38);
    const sheet = box(paperDeep, 0.28, 0.28, 0.42, 0.16, 0.22, 0.01);
    sheet.rotation.z = 0.15;
    box(paper, 0.4, 0.82, 0.4, 0.55, 0.01, 0.42);
    const hang = box(paperDeep, 0.88, 0.7, 0.6, 0.012, 0.24, 0.28);
    hang.rotation.z = -0.2;
    box(paper, 0.42, 1.62, 0.55, 0.48, 0.008, 0.36);
    const scrap = box(paper, 1.15, 0.04, 0.85, 0.22, 0.008, 0.16);
    scrap.rotation.y = 0.6;

    const fruit = (x: number, y: number, z: number, r: number, mat: THREE.Material) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 8, 6)), mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    const oranges: Array<[number, number, number, number, THREE.Material]> = [
      [0.5, 1.72, 0.62, 0.042, orange],
      [0.58, 1.72, 0.7, 0.04, orangeDark],
      [0.66, 1.715, 0.6, 0.043, orange],
      [0.74, 1.72, 0.68, 0.038, orangeDark],
      [0.54, 1.79, 0.66, 0.04, orange],
      [0.64, 1.8, 0.64, 0.041, orangeDark],
      [0.7, 1.73, 0.78, 0.039, orange],
      [0.82, 1.71, 0.74, 0.036, orange],
    ];
    oranges.forEach(([x, y, z, r, mat]) => {
      fruit(x, y, z, r, mat);
    });
    box(leaf, 0.6, 1.84, 0.66, 0.05, 0.012, 0.03);
    fruit(1.22, 0.08, 0.55, 0.04, orange);
    fruit(0.28, 0.075, 0.7, 0.038, orangeDark);

    const lid = box(woodMid, 0.4, 1.55, 0.95, 0.55, 0.03, 0.12);
    lid.rotation.x = -0.45;
    lid.rotation.y = 0.2;

    box(woodDark, 1.05, 0.04, 0.22, 0.5, 0.03, 0.42);
    const slatA = box(wood, 1.08, 0.12, 0.3, 0.42, 0.03, 0.07);
    slatA.rotation.z = 0.18;
    slatA.rotation.y = 0.15;
    const slatB = box(woodMid, 1.22, 0.1, 0.5, 0.36, 0.028, 0.06);
    slatB.rotation.x = 0.22;
    slatB.rotation.z = -0.16;
    const slatC = box(wood, 1.32, 0.1, 0.2, 0.28, 0.03, 0.05);
    slatC.rotation.y = -0.45;
    slatC.rotation.z = 0.28;
    box(woodDark, 1.15, 0.04, 0.62, 0.08, 0.14, 0.08);
    const post = box(wood, 1.48, 0.04, 0.38, 0.04, 0.22, 0.04);
    post.rotation.z = 1.15;
    box(paperDeep, 1.1, 0.07, 0.35, 0.18, 0.006, 0.12);

    return group;
  },
};
