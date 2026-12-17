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
  tile = 0.2,
): void => {
  if (w < 0.006 || h < 0.006 || d < 0.006) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p255-bird-cages',
  name: 'Bird cages',
  place: 'Hong Kong harbour',
  footprint: { w: 3.5, d: 1.35 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#59605c', roughness: 0.48, metalness: 0.06 });
    const bamboo = lib.standard('planks', { tint: '#d2a85c', roughness: 0.76 });
    const bambooDark = lib.standard('planks', { tint: '#8a6234', roughness: 0.84 });
    const cloth = lib.color('#6e2430', { roughness: 0.86 });
    const seed = lib.color('#d8c48a', { roughness: 0.7 });
    const cup = lib.color('#c4a45a', { roughness: 0.35, metalness: 0.45 });
    const bird = lib.color('#1c1e18', { roughness: 0.7 });
    const zinc = lib.color('#b7beb8', { roughness: 0.32, metalness: 0.6 });

    addBox(lib, group, concrete, 0.15, 0, 0.25, 3.2, 0.04, 0.9, 0.4);
    const post = (x: number): void => {
      const stick = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), bamboo);
      stick.position.set(x, 0.95, 0.68);
      group.add(stick);
    };
    post(0.38);
    post(3.12);
    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 2.85, 7)), bamboo);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(1.75, 1.88, 0.68);
    group.add(pole);

    const addCage = (x: number, covered: boolean): void => {
      const y = 1.18;
      const z = 0.5;
      const s = 0.36;
      addBox(lib, group, zinc, x + s / 2 - 0.01, 1.56, 0.66, 0.015, 0.32, 0.015, 0.08);
      addBox(lib, group, bambooDark, x, y + s - 0.03, z, s, 0.03, s, 0.12);
      addBox(lib, group, bambooDark, x, y, z, s, 0.03, s, 0.12);
      addBox(lib, group, bamboo, x, y, z, 0.02, s, 0.02, 0.1);
      addBox(lib, group, bamboo, x + s - 0.02, y, z, 0.02, s, 0.02, 0.1);
      addBox(lib, group, bamboo, x, y, z + s - 0.02, 0.02, s, 0.02, 0.1);
      addBox(lib, group, bamboo, x + s - 0.02, y, z + s - 0.02, 0.02, s, 0.02, 0.1);
      for (let i = 0; i < 4; i++) {
        addBox(lib, group, bamboo, x + 0.06 + i * 0.08, y + 0.03, z, 0.012, s - 0.06, 0.012, 0.08);
        addBox(lib, group, bamboo, x + 0.06 + i * 0.08, y + 0.03, z + s - 0.012, 0.012, s - 0.06, 0.012, 0.08);
      }
      addBox(lib, group, bamboo, x + 0.04, y + 0.16, z + 0.04, s - 0.08, 0.015, 0.015, 0.08);
      if (covered) {
        addBox(lib, group, cloth, x - 0.02, y + s - 0.02, z - 0.02, s + 0.04, 0.06, s + 0.04, 0.15);
        addBox(lib, group, cloth, x - 0.02, y + 0.12, z - 0.025, 0.02, s - 0.08, s + 0.05, 0.12);
        addBox(lib, group, cloth, x + s, y + 0.12, z - 0.025, 0.02, s - 0.08, s + 0.05, 0.12);
        addBox(lib, group, cloth, x - 0.01, y + 0.18, z - 0.02, s + 0.02, s - 0.16, 0.02, 0.12);
      } else {
        const body = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 6, 5)), bird);
        body.position.set(x + s / 2, y + 0.2, z + s / 2);
        group.add(body);
      }
    };
    addCage(0.72, false);
    addCage(1.58, true);
    addCage(2.44, false);

    const cupMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.035, 0.05, 8)), cup);
    cupMesh.position.set(0.9, 1.08, 0.68);
    group.add(cupMesh);
    addBox(lib, group, seed, 0.87, 1.1, 0.65, 0.06, 0.02, 0.06, 0.06);
    const hook = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4)), zinc);
    hook.position.set(0.9, 1.12, 0.68);
    group.add(hook);

    return group;
  },
};
