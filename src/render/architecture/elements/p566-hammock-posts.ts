import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const sagY = (t: number): number => 1.68 - Math.sin(Math.PI * t) * 0.72;

export const element: ArchitectureElement = {
  id: 'p566-hammock-posts',
  name: 'Hammock posts',
  place: 'Cuba cane',
  footprint: { w: 5.8, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const timber = lib.color('#6a4a30', { roughness: 0.92 });
    const timberDark = lib.color('#3e2c1c', { roughness: 0.94 });
    const stripeA = lib.color('#f1ece2', { roughness: 0.88 });
    const stripeB = lib.color('#9a3a32', { roughness: 0.86 });
    const rope = lib.color('#c2b48a', { roughness: 0.9 });
    const hook = lib.color('#8a9088', { roughness: 0.4, metalness: 0.55 });

    addBox(lib, group, earth, 0.15, 0, 0.2, 5.5, 0.05, 2.4, 1.1);

    addBox(lib, group, timber, 0.48, 0.05, 1.22, 0.16, 2.2, 0.16, 0.3);
    addBox(lib, group, timber, 4.95, 0.05, 1.22, 0.16, 2.2, 0.16, 0.3);
    addBox(lib, group, timberDark, 0.42, 0.05, 1.16, 0.28, 0.12, 0.28, 0.2);
    addBox(lib, group, timberDark, 4.89, 0.05, 1.16, 0.28, 0.12, 0.28, 0.2);

    addBox(lib, group, hook, 0.64, 1.64, 1.26, 0.18, 0.045, 0.08, 0.12);
    addBox(lib, group, hook, 0.76, 1.46, 1.275, 0.04, 0.2, 0.05, 0.1);

    const x0 = 0.95;
    const x1 = 4.7;
    const pieces = 8;
    const span = (x1 - x0) / pieces;
    for (let i = 0; i < pieces; i++) {
      const t0 = i / pieces;
      const t1 = (i + 1) / pieces;
      const y0 = sagY(t0) - 0.08;
      const y1 = sagY(t1) - 0.08;
      const yc = (y0 + y1) / 2;
      const ang = Math.atan2(y1 - y0, span);
      const cloth = new THREE.Mesh(lib.track(worldUvBox(span * 1.02, 0.05, 0.68, 0.3)), i % 2 === 0 ? stripeA : stripeB);
      cloth.position.set(x0 + (i + 0.5) * span, yc, 1.4);
      cloth.rotation.z = ang;
      group.add(cloth);
    }

    const cords = 7;
    for (let i = 0; i < cords; i++) {
      const tA = i / cords;
      const tB = (i + 1) / cords;
      const ax = x0 + tA * (x1 - x0);
      const bx = x0 + tB * (x1 - x0);
      const ay = sagY(tA);
      const by = sagY(tB);
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy);
      const alpha = Math.atan2(dy, dx);
      const cord = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, len, 5)), rope);
      cord.position.set((ax + bx) / 2, (ay + by) / 2, 1.4);
      cord.rotation.z = alpha - Math.PI / 2;
      group.add(cord);
    }

    const tieL = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 5)), rope);
    tieL.rotation.z = Math.PI / 2;
    tieL.position.set(0.82, 1.66, 1.4);
    group.add(tieL);
    const tieR = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 5)), rope);
    tieR.rotation.z = Math.PI / 2;
    tieR.position.set(4.82, 1.66, 1.4);
    group.add(tieR);

    return group;
  },
};
