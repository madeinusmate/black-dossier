import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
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
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p540-concertina',
  name: 'Concertina',
  place: 'Panmunjom',
  footprint: { w: 8, d: 2.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#cfc8b8', roughness: 0.97 });
    const mud = lib.standard('dirt', { tint: '#5a4632', roughness: 1 });
    const steel = lib.color('#8a9094', { roughness: 0.38, metalness: 0.72 });
    const timber = lib.standard('planks', { tint: '#5c4632', roughness: 0.9 });
    const grass = lib.standard('foliage', { tint: '#5d7a32', roughness: 0.9 });
    const grassDark = lib.standard('foliage', { tint: '#3e5a24', roughness: 0.92 });

    addBox(lib, root, gravel, 0, 0, 0, 8, 0.03, 2.4, 0.7);
    addBox(lib, root, mud, 3.25, 0.03, 0.55, 1.15, 0.02, 1.2, 0.4);

    const coilAt = (x: number, z: number, radius: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.TorusGeometry(radius, 0.011, 5, 12)), steel);
      mesh.rotation.y = Math.PI / 2;
      mesh.position.set(x, radius + 0.045, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    for (let i = 0; i < 9; i++) {
      const x = 0.55 + i * 0.3;
      coilAt(x, i % 2 === 0 ? 1.02 : 1.18, i % 2 === 0 ? 0.26 : 0.3);
    }
    for (let i = 0; i < 9; i++) {
      const x = 4.45 + i * 0.32;
      coilAt(x, i % 2 === 0 ? 1.16 : 1.0, i % 2 === 0 ? 0.28 : 0.24);
    }

    addCyl(lib, root, timber, 1.15, 0.42, 1.1, 0.035, 0.84, 6, 'y');
    addBox(lib, root, timber, 1.05, 0.02, 1.02, 0.2, 0.04, 0.08, 0.15);

    const tuft = (x: number, z: number, h: number, mat: THREE.Material) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.045, h, 4)), mat);
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = true;
      root.add(mesh);
    };
    const clumps: Array<[number, number, number]> = [
      [3.45, 0.85, 0.28],
      [3.7, 1.15, 0.36],
      [3.95, 1.45, 0.22],
      [4.15, 0.7, 0.3],
      [0.4, 1.7, 0.2],
      [2.4, 0.45, 0.24],
      [5.6, 1.85, 0.26],
      [7.3, 0.5, 0.18],
      [6.4, 1.75, 0.22],
    ];
    for (const [x, z, h] of clumps) {
      tuft(x, z, h, h > 0.26 ? grass : grassDark);
    }

    return root;
  },
};
