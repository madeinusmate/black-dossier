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

export const element: ArchitectureElement = {
  id: 'p569-trapiche',
  name: 'Trapiche',
  place: 'Cuba cane',
  footprint: { w: 6.6, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const timber = lib.color('#6a4a30', { roughness: 0.9 });
    const timberDark = lib.color('#3e2c1c', { roughness: 0.93 });
    const roller = lib.color('#5c4030', { roughness: 0.84 });
    const band = lib.color('#8a9088', { roughness: 0.42, metalness: 0.45 });
    const juice = lib.color('#6b3a16', { roughness: 0.35 });
    const stalk = lib.color('#d8c48a', { roughness: 0.9 });
    const stalkDry = lib.color('#c2ae78', { roughness: 0.92 });

    addBox(lib, group, earth, 0.15, 0, 0.12, 6.3, 0.05, 4.55, 1.2);
    addBox(lib, group, timberDark, 3.25, 0.05, 1.7, 2.35, 0.1, 1.7, 0.4);

    const xs = [3.85, 4.4, 4.95];
    for (const x of xs) {
      const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.22, 1.35, 12)), roller);
      drum.position.set(x, 0.15 + 0.675, 2.45);
      group.add(drum);
      const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10)), band);
      cap.position.set(x, 1.53, 2.45);
      group.add(cap);
      const hoop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.235, 0.235, 0.05, 12)), band);
      hoop.position.set(x, 0.85, 2.45);
      group.add(hoop);
    }

    const posts: Array<[number, number]> = [
      [3.35, 1.85],
      [5.25, 1.85],
      [3.35, 2.9],
      [5.25, 2.9],
    ];
    for (const [x, z] of posts) {
      addBox(lib, group, timber, x, 0.15, z, 0.12, 1.55, 0.12, 0.3);
    }
    addBox(lib, group, timberDark, 3.35, 1.62, 1.9, 2.02, 0.1, 0.12, 0.3);
    addBox(lib, group, timberDark, 3.35, 1.62, 2.88, 2.02, 0.1, 0.12, 0.3);
    addBox(lib, group, timber, 3.4, 1.62, 1.9, 0.1, 0.1, 1.1, 0.25);
    addBox(lib, group, timber, 5.22, 1.62, 1.9, 0.1, 0.1, 1.1, 0.25);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.06, 3.55, 6)), timber);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(2.15, 1.58, 2.45);
    group.add(pole);
    addBox(lib, group, timberDark, 3.85, 1.5, 2.38, 0.6, 0.1, 0.14, 0.2);
    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 6)), timberDark);
    peg.position.set(0.5, 1.7, 2.45);
    group.add(peg);

    addBox(lib, group, timber, 3.5, 0.05, 0.4, 1.85, 0.08, 1.15, 0.35);
    addBox(lib, group, timberDark, 3.5, 0.13, 0.4, 1.85, 0.16, 0.06, 0.2);
    addBox(lib, group, timberDark, 3.5, 0.13, 1.49, 1.85, 0.16, 0.06, 0.2);
    addBox(lib, group, timberDark, 3.5, 0.13, 0.4, 0.06, 0.16, 1.15, 0.2);
    addBox(lib, group, timberDark, 5.29, 0.13, 0.4, 0.06, 0.16, 1.15, 0.2);
    addBox(lib, group, juice, 3.62, 0.14, 0.52, 1.6, 0.05, 0.9, 0.3);

    const crush: Array<[number, number, number, number]> = [
      [5.35, 3.15, 0.55, 0.2],
      [5.7, 3.45, 0.4, -0.4],
      [5.45, 3.8, 0.48, 0.6],
      [5.9, 3.2, 0.36, 0.3],
    ];
    for (const [x, z, len, yaw] of crush) {
      const bit = new THREE.Group();
      bit.position.set(x, 0.1, z);
      bit.rotation.y = yaw;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.035, len, 5)), stalk);
      mesh.rotation.z = Math.PI / 2;
      bit.add(mesh);
      group.add(bit);
    }
    addBox(lib, group, stalkDry, 5.4, 0.05, 3.35, 0.55, 0.06, 0.4, 0.25);
    addBox(lib, group, stalk, 5.6, 0.1, 3.55, 0.35, 0.04, 0.22, 0.2);

    return group;
  },
};
