import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p143-copper-stall',
  name: 'Copper stall',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: 3.8, d: 2.4 },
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
    const cyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      seg = 8,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const ground = lib.color('#cfc3ae', { roughness: 0.95 });
    const groundDark = lib.color('#b7aa94', { roughness: 0.96 });
    const plaster = lib.color('#f2ece2', { roughness: 0.9 });
    const plasterDim = lib.color('#e3d8c8', { roughness: 0.92 });
    const wood = lib.color('#6b4a30', { roughness: 0.86 });
    const woodDark = lib.color('#4a321f', { roughness: 0.88 });
    const door = lib.color('#0e0d0c', { roughness: 0.92 });
    const frame = lib.color('#5c4030', { roughness: 0.8 });
    const cloth = lib.color('#e6d3b8', { roughness: 0.94 });
    const stripe = lib.color('#8d3a38', { roughness: 0.92 });
    const peg = lib.color('#2a241c', { roughness: 0.7 });
    const copper = lib.color('#d47848', { roughness: 0.28, metalness: 0.74 });
    const copperMid = lib.color('#b85e34', { roughness: 0.4, metalness: 0.62 });
    const tarnish = lib.color('#6e4a34', { roughness: 0.62, metalness: 0.4 });
    const brass = lib.color('#d4b15a', { roughness: 0.3, metalness: 0.7 });
    const brassDark = lib.color('#8a7340', { roughness: 0.48, metalness: 0.52 });
    const verde = lib.color('#3e7a62', { roughness: 0.55, metalness: 0.32 });

    box(ground, 0, 0, 0, 3.8, 0.05, 2.4);
    box(groundDark, 0.3, 0.05, 0.4, 2.2, 0.012, 1.15);

    box(plaster, 0.3, 0.05, 1.58, 2.42, 2.4, 0.24);
    box(plaster, 2.72, 1.9, 1.58, 0.58, 0.55, 0.24);
    box(plaster, 3.12, 0.05, 1.58, 0.18, 2.4, 0.24);
    box(plasterDim, 0.3, 0.05, 1.54, 3.0, 0.32, 0.08);
    box(door, 2.78, 0.05, 1.7, 0.32, 1.82, 0.2);
    box(frame, 2.72, 0.05, 1.52, 0.07, 1.9, 0.12);
    box(frame, 3.1, 0.05, 1.52, 0.07, 1.9, 0.12);
    box(frame, 2.72, 1.82, 1.52, 0.45, 0.1, 0.12);
    box(woodDark, 2.76, 0.05, 1.48, 0.4, 0.04, 0.16);

    const trays: Array<[number, number, number, THREE.Material]> = [
      [0.52, 0.78, 0.16, copper],
      [1.02, 0.7, 0.18, tarnish],
      [1.52, 0.84, 0.15, brass],
      [2.02, 0.72, 0.17, copperMid],
      [2.48, 0.86, 0.13, verde],
      [0.58, 1.28, 0.15, brassDark],
      [1.08, 1.22, 0.18, copper],
      [1.58, 1.32, 0.14, tarnish],
      [2.08, 1.24, 0.16, brass],
      [2.5, 1.34, 0.12, copperMid],
      [0.7, 1.76, 0.16, copper],
      [1.2, 1.7, 0.13, verde],
      [1.68, 1.8, 0.17, brassDark],
      [2.16, 1.74, 0.14, tarnish],
      [0.82, 2.14, 0.12, brass],
      [1.32, 2.1, 0.15, copperMid],
      [1.82, 2.16, 0.13, copper],
      [2.28, 2.08, 0.12, brassDark],
    ];
    trays.forEach(([x, y, r, mat]) => {
      const tray = cyl(mat, x, y, 1.5, r, 0.014, 14);
      tray.rotation.x = Math.PI / 2;
      tray.position.set(x, y, 1.5);
      const boss = cyl(mat, x, y, 1.49, r * 0.22, 0.02, 8);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(x, y, 1.488);
      box(peg, x - 0.015, y + r + 0.02, 1.52, 0.03, 0.05, 0.03);
    });

    box(woodDark, 0.42, 0.05, 0.82, 0.06, 0.38, 0.06);
    box(woodDark, 1.95, 0.05, 0.82, 0.06, 0.38, 0.06);
    box(woodDark, 0.42, 0.05, 1.18, 0.06, 0.38, 0.06);
    box(woodDark, 1.95, 0.05, 1.18, 0.06, 0.38, 0.06);
    box(wood, 0.36, 0.42, 0.78, 1.7, 0.05, 0.46);
    const benchTray = cyl(copper, 0.9, 0.5, 1.0, 0.16, 0.012, 14);
    benchTray.rotation.x = 1.15;
    benchTray.position.set(0.95, 0.52, 0.98);

    cyl(wood, 0.42, 0.05, 0.55, 0.045, 1.9, 6);
    cyl(wood, 2.55, 0.05, 0.55, 0.045, 1.9, 6);
    const awning = box(cloth, 0.28, 1.95, 0.42, 2.45, 0.02, 1.2);
    awning.rotation.x = -0.16;
    const sag = box(cloth, 0.5, 1.88, 0.7, 1.95, 0.015, 0.7);
    sag.rotation.x = -0.1;
    [0.4, 0.75, 1.1, 1.45, 1.8, 2.15, 2.45].forEach((x) => {
      const band = box(stripe, x, 1.96, 0.46, 0.1, 0.018, 1.12);
      band.rotation.x = -0.16;
    });
    box(woodDark, 0.28, 2.18, 1.5, 2.5, 0.05, 0.08);

    return group;
  },
};
