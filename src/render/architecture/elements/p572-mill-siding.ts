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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addWheel = (
  lib: MaterialLibrary,
  parent: THREE.Group,
  wood: THREE.Material,
  iron: THREE.Material,
  x: number,
  y: number,
  z: number,
): void => {
  const wheel = new THREE.Group();
  wheel.position.set(x, y, z);
  wheel.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 10)), wood);
  wheel.add(rim);
  const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.21, 0.21, 0.045, 10)), iron);
  wheel.add(tire);
  const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 6)), iron);
  wheel.add(hub);
  parent.add(wheel);
};

export const element: ArchitectureElement = {
  id: 'p572-mill-siding',
  name: 'Mill siding',
  place: 'Cuba cane',
  footprint: { w: 14.2, d: 5 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const earthDark = lib.color('#7a3426', { roughness: 0.97 });
    const timber = lib.color('#6a4a30', { roughness: 0.91 });
    const timberDark = lib.color('#3e2c1c', { roughness: 0.94 });
    const rail = lib.color('#6e746e', { roughness: 0.42, metalness: 0.55 });
    const cane = lib.color('#e2c24a', { roughness: 0.76 });
    const caneDeep = lib.color('#c9a838', { roughness: 0.8 });

    addBox(lib, group, earth, 0.15, 0, 0.2, 13.9, 0.05, 4.6, 1.5);
    addBox(lib, group, earthDark, 0.4, 0.05, 1.35, 10.8, 0.04, 2.35, 1);

    const sleeperZ = 1.5;
    for (let i = 0; i < 16; i++) {
      addBox(lib, group, i % 2 === 0 ? timber : timberDark, 0.48 + i * 0.68, 0.09, sleeperZ, 0.2, 0.07, 2.05, 0.35);
    }
    addBox(lib, group, rail, 0.5, 0.16, 1.86, 10.45, 0.07, 0.06, 0.2);
    addBox(lib, group, rail, 0.5, 0.16, 3.12, 10.45, 0.07, 0.06, 0.2);

    const wheelY = 0.44;
    addWheel(lib, group, timber, rail, 6.35, wheelY, 1.89);
    addWheel(lib, group, timber, rail, 7.95, wheelY, 1.89);
    addWheel(lib, group, timber, rail, 6.35, wheelY, 3.15);
    addWheel(lib, group, timber, rail, 7.95, wheelY, 3.15);
    const axleA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 1.26, 6)), rail);
    axleA.rotation.x = Math.PI / 2;
    axleA.position.set(6.35, wheelY, 2.52);
    group.add(axleA);
    const axleB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 1.26, 6)), rail);
    axleB.rotation.x = Math.PI / 2;
    axleB.position.set(7.95, wheelY, 2.52);
    group.add(axleB);

    addBox(lib, group, timber, 6.05, 0.52, 2.08, 2.2, 0.1, 0.9, 0.35);
    addBox(lib, group, timberDark, 6.05, 0.62, 2.08, 2.2, 0.28, 0.06, 0.25);
    addBox(lib, group, timberDark, 6.05, 0.62, 2.92, 2.2, 0.28, 0.06, 0.25);
    addBox(lib, group, timber, 6.05, 0.62, 2.14, 0.07, 0.32, 0.78, 0.2);
    addBox(lib, group, timber, 8.18, 0.62, 2.14, 0.07, 0.32, 0.78, 0.2);

    for (const z of [2.25, 2.48, 2.72]) {
      const stalk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 5)), z === 2.48 ? caneDeep : cane);
      stalk.rotation.z = Math.PI / 2;
      stalk.position.set(7.15, 0.96, z);
      group.add(stalk);
    }

    addBox(lib, group, timberDark, 12.15, 0.05, 1.7, 0.22, 1.15, 0.22, 0.3);
    addBox(lib, group, timberDark, 12.15, 0.05, 3.15, 0.22, 1.15, 0.22, 0.3);
    addBox(lib, group, timber, 12.1, 0.58, 1.65, 0.28, 0.16, 1.78, 0.35);
    addBox(lib, group, timber, 12.12, 0.88, 1.72, 0.22, 0.12, 1.64, 0.3);
    addBox(lib, group, timberDark, 11.7, 0.2, 1.76, 0.5, 0.1, 0.1, 0.2);
    addBox(lib, group, timberDark, 11.7, 0.2, 3.2, 0.5, 0.1, 0.1, 0.2);

    return group;
  },
};
