import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p419-poster-case',
  name: 'Poster case',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 3.6, d: 3.0 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p419-poster-case';

    const plaster = lib.color('#e3dcd0', { roughness: 0.92 });
    const pave = lib.color('#c8bfb0', { roughness: 0.93 });
    const brass = lib.color('#b08a45', { roughness: 0.32, metalness: 0.68 });
    const brassDark = lib.color('#8a6a32', { roughness: 0.4, metalness: 0.6 });
    const glass = lib.color('#c9d2cc', { roughness: 0.08, metalness: 0.22 });
    const paper = lib.color('#f3efe2', { roughness: 0.9 });
    const aged = lib.color('#e4d3a4', { roughness: 0.92 });
    const ink = lib.color('#8d2e2a', { roughness: 0.8 });
    const back = lib.color('#2c2a28', { roughness: 0.88 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.75,color:'#6e5a3a'}));

    const box = (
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

    const alongZ = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      len: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 8)), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z + len / 2);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 3.48, 0.1, 0.58);
    box(pave, 0.1, 0, 0.7, 3.4, 0.08, 2.12);
    box(plaster, 0.22, 0.08, 2.32, 3.1, 0.28, 0.4);
    box(plaster, 0.22, 0.36, 2.38, 3.1, 2.05, 0.3);

    box(brassDark, 0.52, 0.52, 1.82, 2.4, 0.08, 0.58);
    box(brass, 0.52, 0.6, 1.92, 0.1, 1.58, 0.32);
    box(brass, 2.82, 0.6, 1.92, 0.1, 1.58, 0.32);
    box(brass, 0.52, 2.08, 1.92, 2.4, 0.1, 0.32);
    box(back, 0.66, 0.72, 2.16, 2.12, 1.32, 0.06);
    box(paper, 0.74, 0.8, 2.08, 1.95, 1.15, 0.015);
    box(aged, 0.8, 0.76, 2.1, 1.82, 1.18, 0.012);
    box(ink, 0.9, 1.35, 2.07, 1.5, 0.16, 0.01);
    box(glass, 0.7, 0.74, 1.96, 2.04, 1.26, 0.035);
    box(paper, 1.15, 0.48, 1.98, 0.72, 0.55, 0.012);

    box(paper, 0.78, 0.6, 1.58, 0.7, 0.014, 0.42);
    box(aged, 0.84, 0.614, 1.62, 0.64, 0.014, 0.4);
    box(paper, 0.74, 0.628, 1.55, 0.76, 0.012, 0.46);
    box(aged, 0.9, 0.64, 1.66, 0.52, 0.012, 0.36);
    box(ink, 0.82, 0.652, 1.6, 0.58, 0.01, 0.08);

    box(brassDark, 2.78, 1.22, 1.78, 0.16, 0.22, 0.14);
    box(brass, 0.48, 0.85, 1.88, 0.06, 0.1, 0.08);
    box(brass, 0.48, 1.7, 1.88, 0.06, 0.1, 0.08);
    alongZ(brassDark, 2.86, 1.28, 1.74, 0.016, 0.05);

    const shackle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.042, 0.011, 6, 10)), brass);
    shackle.position.set(2.86, 1.48, 1.74);
    group.add(shackle);

    return group;
  },
};
