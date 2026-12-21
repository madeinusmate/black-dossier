import * as THREE from 'three';
import { finishWall } from '../masonry';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p142-sewing-window',
  name: 'Sewing window',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: 2.4, d: 1.4 },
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
      seg = 10,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const plaster = lib.color('#f3ecdf', { roughness: 0.91 });
    const plasterDim = lib.color('#e4d9c8', { roughness: 0.93 });
    const street = lib.color('#c9bba4', { roughness: 0.95 });
    const frame = lib.color('#1e5c58', { roughness: 0.62 });
    const frameDark = lib.color('#143e3c', { roughness: 0.7 });
    const room = lib.color('#161412', { roughness: 0.9 });
    const sill = lib.color('#d8c8a8', { roughness: 0.8 });
    const black = lib.color('#141416', { roughness: 0.42, metalness: 0.45 });
    const blackSoft = lib.color('#2a2a2c', { roughness: 0.5, metalness: 0.3 });
    const cloth = lib.color('#efe6d4', { roughness: 0.92 });
    const stripeRed = lib.color('#9a3038', { roughness: 0.9 });
    const stripeBlue = lib.color('#24506a', { roughness: 0.9 });
    const red = lib.color('#c42828', { roughness: 0.55 });
    const cobalt = lib.color('#2a3f8a', { roughness: 0.5 });
    const yellow = lib.color('#e2c04a', { roughness: 0.55 });
    const green = lib.color('#2f7a3a', { roughness: 0.55 });
    const white = lib.color('#f4f1ea', { roughness: 0.5 });
    const threadOrange = lib.color('#e07020', { roughness: 0.55 });
    const brass = lib.color('#b08a3e', { roughness: 0.4, metalness: 0.55 });
    const shade = lib.color('#f0e2c4', { roughness: 0.7 });
    const glow = lib.color('#ffe6c0', { roughness: 0.25, emissive: '#ffb050', emissiveIntensity: 0.9 });

    box(street, 0, 0, 0, 2.4, 0.04, 0.7);
    box(plaster, 0.12, 0, 0.72, 2.16, 1.14, 0.46);
    box(plaster, 0.12, 1.9, 0.72, 2.16, 0.48, 0.46);
    box(plaster, 0.12, 1.14, 0.72, 0.4, 0.76, 0.46);
    box(plaster, 1.88, 1.14, 0.72, 0.4, 0.76, 0.46);
    box(plasterDim, 0.12, 0, 0.7, 2.16, 0.28, 0.08);
    box(room, 0.52, 1.16, 1.02, 1.36, 0.72, 0.12);

    box(frame, 0.48, 1.1, 0.66, 1.44, 0.06, 0.12);
    box(frame, 0.48, 1.84, 0.66, 1.44, 0.08, 0.12);
    box(frame, 0.48, 1.14, 0.66, 0.07, 0.72, 0.12);
    box(frame, 1.85, 1.14, 0.66, 0.07, 0.72, 0.12);
    box(sill, 0.46, 1.12, 0.52, 1.48, 0.05, 0.28);

    [0.16, 0.32, 0.48, 0.64].forEach((sy) => {
      box(frameDark, 0.16, 1.16 + sy, 0.56, 0.34, 0.035, 0.04);
    });
    box(frame, 0.14, 1.12, 0.52, 0.06, 0.78, 0.08);
    box(frame, 0.14, 1.12, 0.84, 0.38, 0.78, 0.05);

    box(black, 0.78, 1.17, 0.66, 0.52, 0.045, 0.26);
    box(black, 1.05, 1.215, 0.74, 0.22, 0.2, 0.16);
    box(black, 0.8, 1.38, 0.76, 0.46, 0.045, 0.12);
    box(blackSoft, 0.8, 1.22, 0.8, 0.04, 0.17, 0.04);
    box(black, 0.79, 1.17, 0.78, 0.03, 0.06, 0.03);
    const wheel = cyl(blackSoft, 1.3, 1.24, 0.82, 0.07, 0.02, 12);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(1.32, 1.32, 0.82);
    box(brass, 1.36, 1.3, 0.8, 0.03, 0.045, 0.02);
    cyl(red, 1.12, 1.42, 0.8, 0.018, 0.045, 8);
    box(red, 0.86, 1.2, 0.84, 0.012, 0.16, 0.012);

    const spools: Array<[number, number, THREE.Material]> = [
      [0.62, 0.62, red],
      [0.7, 0.66, cobalt],
      [1.48, 0.64, yellow],
      [1.56, 0.7, green],
      [1.64, 0.6, white],
      [1.42, 0.78, threadOrange],
    ];
    spools.forEach(([x, z, mat]) => {
      cyl(mat, x, 1.17, z, 0.022, 0.05, 8);
      cyl(blackSoft, x, 1.17, z, 0.026, 0.012, 8);
      cyl(blackSoft, x, 1.208, z, 0.026, 0.012, 8);
    });
    box(cobalt, 0.66, 1.18, 0.58, 0.01, 0.01, 0.22);
    box(yellow, 1.5, 1.2, 0.58, 0.012, 0.008, 0.18);
    box(green, 1.58, 1.16, 0.74, 0.16, 0.008, 0.01);

    box(cloth, 0.74, 1.215, 0.6, 0.36, 0.012, 0.34);
    box(stripeRed, 0.78, 1.226, 0.6, 0.045, 0.01, 0.34);
    box(stripeBlue, 0.9, 1.226, 0.6, 0.04, 0.01, 0.34);
    box(cloth, 0.72, 0.82, 0.5, 0.32, 0.4, 0.02);
    box(stripeRed, 0.8, 0.84, 0.49, 0.04, 0.36, 0.012);
    box(stripeBlue, 0.96, 0.86, 0.49, 0.035, 0.32, 0.012);
    const fold = box(cloth, 0.7, 1.05, 0.5, 0.34, 0.08, 0.06);
    fold.rotation.x = 0.4;

    box(brass, 1.52, 1.17, 0.78, 0.12, 0.03, 0.12);
    cyl(brass, 1.58, 1.2, 0.84, 0.012, 0.14, 6);
    box(shade, 1.5, 1.34, 0.76, 0.16, 0.09, 0.16);
    box(glow, 1.53, 1.36, 0.79, 0.1, 0.06, 0.1);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.028, 8, 6)), glow);
    bulb.position.set(1.58, 1.38, 0.84);
    group.add(bulb);

    finishWall(group, lib, 'limestone', 0.12, 0.72, 2.16, 2.38, 0.46);
    return group;
  },
};
