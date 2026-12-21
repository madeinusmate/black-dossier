import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p489-broken-slab',
  name: 'Broken slab',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 8.8, d: 8.0 },
  build: (lib) => {
    const group = new THREE.Group();

    const addBox = (
      parent: THREE.Group,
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
      parent.add(mesh);
      return mesh;
    };

    const mud = lib.color('#5a4634', { roughness: 0.98 });
    const mudDark = lib.color('#3e3024', { roughness: 1 });
    const mudWet = lib.color('#2a241c', { roughness: 0.4, metalness: 0.06 });
    const asphalt = lib.color('#3a3c3a', { roughness: 0.9 });
    const concrete = lib.color('#8c8a84', { roughness: 0.88 });
    const concreteDark = lib.color('#6a6862', { roughness: 0.92 });
    const hole = lib.color('#0c0e10', { roughness: 0.95 });
    const water = lib.color('#1a2422', { roughness: 0.14, metalness: 0.18 });
    const sett = lib.color('#6e6a64', { roughness: 0.9 });
    const settDark = lib.color('#524e48', { roughness: 0.94 });
    const plaster = lib.color('#c2b8a6', { roughness: 0.86 });
    const stain = lib.color('#8a7a64', { roughness: 0.9 });
    const rust = lib.color('#7a4a32', { roughness: 0.7, metalness: 0.35 });
    const weed = lib.color('#3d6a34', { roughness: 0.9 });
    const pipe = lib.color('#7a8084', { roughness: 0.4, metalness: 0.55 });

    addBox(group, mud, 0, 0, 0, 8.8, 0.06, 8.0);
    addBox(group, mudDark, 0.4, 0.06, 0.8, 4.2, 0.025, 3.4);
    addBox(group, mudWet, 1.1, 0.08, 3.6, 2.4, 0.02, 1.6);
    addBox(group, asphalt, 0.3, 0.07, 0.45, 3.6, 0.04, 1.15);
    addBox(group, asphalt, 4.4, 0.065, 0.5, 2.8, 0.035, 0.9);

    const slabA = new THREE.Group();
    addBox(slabA, concrete, 0, 0, 0, 2.15, 0.11, 1.05);
    addBox(slabA, concreteDark, 1.55, 0.11, 0.15, 0.5, 0.035, 0.7);
    addBox(slabA, rust, 1.92, 0.11, 0.32, 0.02, 0.28, 0.02);
    addBox(slabA, rust, 1.78, 0.11, 0.7, 0.02, 0.18, 0.02);
    slabA.position.set(0.85, 0.08, 1.4);
    slabA.rotation.z = 0.5;
    group.add(slabA);

    const slabB = new THREE.Group();
    addBox(slabB, concreteDark, -1.9, 0, 0, 1.9, 0.12, 0.95);
    addBox(slabB, concrete, -0.7, 0.12, 0.15, 0.4, 0.03, 0.55);
    slabB.position.set(6.55, 0.08, 1.25);
    slabB.rotation.z = -0.42;
    group.add(slabB);

    const slabC = new THREE.Group();
    addBox(slabC, concrete, 0, 0, -1.65, 1.25, 0.1, 1.65);
    addBox(slabC, concreteDark, 0.2, 0.1, -1.5, 0.7, 0.03, 0.45);
    slabC.position.set(2.35, 0.08, 5.2);
    slabC.rotation.x = 0.45;
    group.add(slabC);

    addBox(group, concrete, 3.35, 0.08, 2.55, 0.85, 0.08, 0.55);
    addBox(group, concreteDark, 6.9, 0.07, 3.1, 1.15, 0.07, 0.7);

    addBox(group, hole, 5.15, 0.015, 4.3, 1.2, 0.05, 1.0);
    addBox(group, concreteDark, 4.95, 0.08, 4.15, 1.6, 0.1, 0.16);
    addBox(group, concrete, 4.95, 0.08, 5.15, 1.6, 0.12, 0.16);
    addBox(group, concreteDark, 4.95, 0.08, 4.3, 0.16, 0.14, 1.02);
    addBox(group, concrete, 6.2, 0.08, 4.3, 0.18, 0.11, 1.02);
    addBox(group, mudDark, 5.25, 0.06, 4.42, 0.95, 0.03, 0.75);

    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.36, 0.025, 14)), water);
    puddle.position.set(5.75, 0.09, 4.8);
    group.add(puddle);
    const rut = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.42, 0.5, 0.02, 14)), water);
    rut.position.set(1.7, 0.1, 4.35);
    group.add(rut);

    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const mat = (col + row) % 2 === 0 ? sett : settDark;
        const lift = (col * 3 + row) % 3 === 0 ? 0.025 : 0.01;
        addBox(group, mat, 0.4 + col * 0.34, 0.08 + lift, 5.55 + row * 0.22, 0.28, 0.06, 0.16);
      }
    }

    addBox(group, weed, 3.15, 0.1, 2.4, 0.08, 0.14, 0.06);
    addBox(group, weed, 4.55, 0.09, 4.05, 0.1, 0.18, 0.05);
    addBox(group, weed, 6.55, 0.09, 3.55, 0.06, 0.12, 0.08);
    addBox(group, plaster, 0.15, 0, 6.5, 8.5, 2.15, 1.3);
    addBox(group, stain, 1.4, 0.4, 6.42, 0.7, 1.15, 0.08);
    addBox(group, stain, 4.8, 0.2, 6.42, 0.35, 1.6, 0.06);
    addBox(group, pipe, 7.55, 0.15, 6.4, 0.08, 1.9, 0.1);
    addBox(group, mudWet, 0.2, 0.07, 6.15, 8.3, 0.02, 0.28);

    return group;
  },
};
