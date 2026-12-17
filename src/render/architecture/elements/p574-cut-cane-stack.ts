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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p574-cut-cane-stack',
  name: 'Cut cane stack',
  place: 'Cuba cane',
  footprint: { w: 3.8, d: 2 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const cane = lib.color('#e2c24a', { roughness: 0.74 });
    const caneDeep = lib.color('#c9a838', { roughness: 0.78 });
    const green = lib.color('#2f7a3c', { roughness: 0.7 });
    const leaf = lib.color('#1e5a2c', { roughness: 0.84 });
    const rope = lib.color('#b89a62', { roughness: 0.9 });

    addBox(lib, group, earth, 0.1, 0, 0.15, 3.6, 0.04, 1.7, 0.8);

    const spots: Array<[number, number, THREE.Material]> = [
      [0.12, 0.9, cane],
      [0.12, 1.02, caneDeep],
      [0.12, 1.14, cane],
      [0.2, 0.84, caneDeep],
      [0.2, 0.96, cane],
      [0.2, 1.08, caneDeep],
      [0.2, 1.2, cane],
      [0.28, 0.9, cane],
      [0.28, 1.02, caneDeep],
      [0.28, 1.14, cane],
      [0.36, 0.96, caneDeep],
      [0.36, 1.08, cane],
    ];
    for (const [y, z, mat] of spots) {
      const stalk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6)), mat);
      stalk.rotation.z = Math.PI / 2;
      stalk.position.set(1.6, y, z);
      group.add(stalk);
    }

    const greenTop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.042, 0.55, 6)), green);
    greenTop.rotation.z = Math.PI / 2;
    greenTop.position.set(3.02, 0.36, 1.02);
    group.add(greenTop);

    for (let i = 0; i < 5; i++) {
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.46, 0.016, 0.065, 0.15)), i % 2 === 0 ? green : leaf);
      blade.position.set(3.22, 0.52, 1.02);
      blade.rotation.y = -0.55 + i * 0.27;
      blade.rotation.z = -0.5;
      group.add(blade);
    }

    for (const x of [1.15, 2.15]) {
      const tie = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.24, 0.016, 6, 14)), rope);
      tie.rotation.y = Math.PI / 2;
      tie.position.set(x, 0.28, 1.02);
      group.add(tie);
    }
    const tail = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4)), rope);
    tail.position.set(1.15, 0.1, 1.26);
    group.add(tail);

    return group;
  },
};
