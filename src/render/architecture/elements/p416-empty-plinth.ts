import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p416-empty-plinth',
  name: 'Empty plinth',
  place: 'Vienna canal',
  footprint: { w: 4.4, d: 4.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p416-empty-plinth';

    const pave = lib.color('#c8c0b2', { roughness: 0.92 });
    const joint = lib.color('#aea498', { roughness: 0.95 });
    const stone = lib.color('#e7e2d6', { roughness: 0.78 });
    const weathered = lib.color('#d4cec2', { roughness: 0.86 });
    const clean = lib.color('#f7f4ee', { roughness: 0.62 });
    const rust = lib.color('#7a4030', { roughness: 0.72, metalness: 0.35 });
    const rustDark = lib.color('#54281e', { roughness: 0.8, metalness: 0.28 });
    const dirt = lib.color('#6a5a44', { roughness: 0.96 });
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

    const upright = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 10)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 4.28, 0.11, 0.82);
    box(pave, 0.1, 0, 0.95, 4.2, 0.08, 3.05);
    box(joint, 0.1, 0.08, 1.9, 4.2, 0.012, 0.025);
    box(joint, 0.1, 0.08, 2.85, 4.2, 0.012, 0.025);
    box(joint, 2.15, 0.08, 0.95, 0.025, 0.012, 3.05);

    box(weathered, 0.85, 0.08, 1.55, 2.6, 0.18, 2.2);
    box(stone, 1.05, 0.26, 1.75, 2.2, 0.16, 1.8);
    box(stone, 1.22, 0.42, 1.92, 1.86, 0.8, 1.46);
    box(weathered, 1.08, 1.22, 1.78, 2.14, 0.12, 1.74);
    box(clean, 1.42, 1.34, 2.12, 1.05, 0.028, 0.9);
    box(dirt, 1.1, 1.22, 1.8, 0.35, 0.02, 0.22);
    box(dirt, 2.7, 1.22, 3.15, 0.28, 0.018, 0.2);

    upright(rustDark, 2.15, 1.34, 2.58, 0.09, 0.03);
    upright(rust, 2.15, 1.37, 2.58, 0.042, 0.16);
    upright(rustDark, 2.18, 1.5, 2.6, 0.028, 0.05);
    box(rust, 2.08, 0.7, 1.86, 0.07, 0.54, 0.05);
    box(rustDark, 2.32, 1.345, 2.42, 0.14, 0.035, 0.07);

    return group;
  },
};
