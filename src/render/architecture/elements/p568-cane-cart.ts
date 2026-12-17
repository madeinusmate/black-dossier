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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addWheel = (
  lib: MaterialLibrary,
  group: THREE.Group,
  wood: THREE.Material,
  tire: THREE.Material,
  x: number,
  z: number,
  radius: number,
): void => {
  const wheel = new THREE.Group();
  wheel.position.set(x, radius + 0.015, z);
  wheel.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius - 0.05, radius - 0.05, 0.09, 14)), wood);
  wheel.add(rim);
  const iron = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, 0.06, 14)), tire);
  wheel.add(iron);
  const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 8)), wood);
  wheel.add(hub);
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(lib.track(worldUvBox(radius * 0.72, 0.04, 0.04, 0.2)), wood);
    spoke.rotation.y = -a;
    spoke.position.set(Math.cos(a) * radius * 0.4, 0, Math.sin(a) * radius * 0.4);
    wheel.add(spoke);
  }
  group.add(wheel);
};

export const element: ArchitectureElement = {
  id: 'p568-cane-cart',
  name: 'Cane cart',
  place: 'Cuba cane',
  footprint: { w: 6.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const timber = lib.color('#6b4a30', { roughness: 0.9 });
    const timberDark = lib.color('#3f2c1c', { roughness: 0.93 });
    const tire = lib.color('#8a9088', { roughness: 0.45, metalness: 0.4 });
    const cane = lib.color('#e2c24a', { roughness: 0.74 });
    const caneDeep = lib.color('#c9a838', { roughness: 0.78 });

    addBox(lib, group, earth, 0.1, 0, 0.15, 6.6, 0.05, 3.3, 1.2);

    const axleX = 3.55;
    const radius = 0.84;
    addWheel(lib, group, timber, tire, axleX, 0.95, radius);
    addWheel(lib, group, timberDark, tire, axleX, 2.7, radius);
    const axle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 6)), timberDark);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(axleX, radius + 0.015, 1.825);
    group.add(axle);

    addBox(lib, group, timber, 2.15, 1.02, 1.25, 2.85, 0.1, 1.2, 0.45);
    addBox(lib, group, timberDark, 2.15, 1.12, 1.25, 2.85, 0.42, 0.06, 0.3);
    addBox(lib, group, timberDark, 2.15, 1.12, 2.39, 2.85, 0.42, 0.06, 0.3);
    addBox(lib, group, timber, 2.15, 1.12, 1.31, 0.08, 0.55, 1.08, 0.25);
    addBox(lib, group, timber, 4.92, 1.12, 1.31, 0.08, 0.55, 1.08, 0.25);
    for (let i = 0; i < 4; i++) {
      addBox(lib, group, timberDark, 2.45 + i * 0.7, 1.12, 1.28, 0.06, 0.62, 0.06, 0.15);
      addBox(lib, group, timberDark, 2.45 + i * 0.7, 1.12, 2.36, 0.06, 0.62, 0.06, 0.15);
    }

    const stalks: Array<[number, number, THREE.Material]> = [
      [1.2, 1.42, cane],
      [1.2, 1.68, caneDeep],
      [1.2, 1.94, cane],
      [1.2, 2.2, caneDeep],
      [1.32, 1.55, caneDeep],
      [1.32, 1.82, cane],
      [1.32, 2.08, caneDeep],
      [1.46, 1.48, cane],
      [1.46, 1.74, caneDeep],
      [1.46, 2.0, cane],
      [1.46, 2.16, cane],
      [1.6, 1.62, caneDeep],
      [1.6, 1.88, cane],
      [1.74, 1.74, cane],
    ];
    for (const [y, z, mat] of stalks) {
      const stalk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 2.55, 6)), mat);
      stalk.rotation.z = Math.PI / 2;
      stalk.position.set(3.55, y, z);
      group.add(stalk);
    }

    addBox(lib, group, timber, 0.28, 0.05, 1.45, 1.35, 0.1, 0.1, 0.25);
    addBox(lib, group, timber, 0.28, 0.05, 2.05, 1.35, 0.1, 0.1, 0.25);
    addBox(lib, group, timberDark, 0.4, 0.08, 1.4, 0.14, 0.12, 0.8, 0.2);
    addBox(lib, group, timberDark, 1.35, 0.12, 1.55, 0.18, 0.08, 0.5, 0.15);

    return group;
  },
};
