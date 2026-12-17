import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p413-flood-plaque',
  name: 'Flood plaque',
  place: 'Vienna canal',
  footprint: { w: 2.4, d: 0.72 },
  build: (lib) => {
    const group = new THREE.Group();
    const addBox = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const stone = lib.color('#cbbfa8', { roughness: 0.92 });
    const stonePale = lib.color('#e2d6c2', { roughness: 0.88 });
    const stoneDark = lib.color('#a89880', { roughness: 0.94 });
    const damp = lib.color('#7d7364', { roughness: 0.97 });
    const moss = lib.color('#6a6a48', { roughness: 0.95 });
    const iron = lib.color('#4a4038', { roughness: 0.42, metalness: 0.62 });
    const brass = lib.color('#8a6a3c', { roughness: 0.34, metalness: 0.7 });
    const plug = lib.color('#2e3238', { roughness: 0.38, metalness: 0.74 });

    addBox(damp, 0.06, 0, 0.08, 2.28, 0.08, 0.36);
    const courses = [
      { y: 0.08, h: 0.3, a: 0.1, aw: 1.05, b: 1.18, bw: 1.1, mat: damp },
      { y: 0.38, h: 0.28, a: 0.22, aw: 0.96, b: 1.22, bw: 1.06, mat: stoneDark },
      { y: 0.66, h: 0.3, a: 0.08, aw: 1.12, b: 1.24, bw: 1.04, mat: stone },
      { y: 0.96, h: 0.28, a: 0.18, aw: 1.0, b: 1.22, bw: 1.06, mat: stonePale },
      { y: 1.24, h: 0.3, a: 0.1, aw: 1.08, b: 1.22, bw: 1.06, mat: stone },
      { y: 1.54, h: 0.28, a: 0.2, aw: 0.98, b: 1.22, bw: 1.06, mat: stoneDark },
      { y: 1.82, h: 0.3, a: 0.08, aw: 1.14, b: 1.26, bw: 1.02, mat: stonePale },
      { y: 2.12, h: 0.28, a: 0.16, aw: 1.02, b: 1.22, bw: 1.06, mat: stone },
      { y: 2.4, h: 0.3, a: 0.1, aw: 1.1, b: 1.24, bw: 1.04, mat: stonePale },
      { y: 2.7, h: 0.28, a: 0.14, aw: 1.04, b: 1.22, bw: 1.06, mat: stone },
    ];
    courses.forEach((c) => {
      addBox(c.mat, c.a, c.y, 0.1, c.aw, c.h - 0.012, 0.28);
      addBox(c.mat === stonePale ? stone : stonePale, c.b, c.y, 0.1, c.bw, c.h - 0.012, 0.28);
    });
    addBox(stoneDark, 0.12, 2.98, 0.08, 2.14, 0.1, 0.34);
    addBox(moss, 0.2, 0.08, 0.36, 0.4, 0.16, 0.04);
    addBox(damp, 1.4, 0.2, 0.36, 0.55, 0.34, 0.03);

    addBox(brass, 0.28, 2.34, 0.38, 1.86, 0.02, 0.028);
    addBox(iron, 0.38, 1.98, 0.38, 0.028, 0.72, 0.024);
    const ticks = [
      { y: 2.02, w: 0.1 },
      { y: 2.14, w: 0.18 },
      { y: 2.28, w: 0.08 },
      { y: 2.4, w: 0.22 },
      { y: 2.52, w: 0.12 },
      { y: 2.64, w: 0.2 },
    ];
    ticks.forEach((tick) => {
      addBox(plug, 0.4, tick.y, 0.385, tick.w, 0.022, 0.02);
    });
    addBox(iron, 1.2, 2.08, 0.38, 0.46, 0.32, 0.022);
    addBox(brass, 1.28, 2.16, 0.4, 0.3, 0.16, 0.012);
    addBox(plug, 1.78, 2.2, 0.385, 0.08, 0.08, 0.02);
    addBox(plug, 1.92, 2.48, 0.385, 0.12, 0.06, 0.02);
    addBox(plug, 0.7, 2.55, 0.385, 0.07, 0.1, 0.018);
    addBox(iron, 2.02, 2.08, 0.382, 0.04, 0.04, 0.02);
    const bolt = (x: number, y: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 6)), brass);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, 0.42);
      group.add(mesh);
    };
    bolt(1.26, 2.14);
    bolt(1.58, 2.14);
    bolt(1.26, 2.34);
    bolt(1.58, 2.34);

    return group;
  },
};
