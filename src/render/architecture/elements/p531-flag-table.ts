import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox, worldUvPlane } from '../../materials';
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
  id: 'p531-flag-table',
  name: 'Flag table',
  place: 'Panmunjom',
  footprint: { w: 9.4, d: 5.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#d2cdc2', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#6a503c', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#3e2e22', roughness: 0.94 });
    const baize = lib.color('#1e6a45', { roughness: 0.78 });
    const pale = lib.color('#f4f1e6', { roughness: 0.84 });
    const olive = lib.color('#2c3a24', { roughness: 0.86 });
    const black = lib.color('#1a1a1a', { roughness: 0.55 });
    const brass = lib.color('#b08d45', { roughness: 0.4, metalness: 0.55 });
    pale.side = THREE.DoubleSide;
    olive.side = THREE.DoubleSide;

    addBox(lib, root, gravel, 0, 0, 0, 9.4, 0.04, 5.6, 0.8);

    addBox(lib, root, timber, 1.2, 0.7, 2.05, 7.0, 0.07, 1.5, 0.45);
    addBox(lib, root, timberDark, 1.2, 0.62, 2.05, 7.0, 0.08, 0.06, 0.3);
    addBox(lib, root, timberDark, 1.2, 0.62, 3.49, 7.0, 0.08, 0.06, 0.3);
    addBox(lib, root, baize, 1.35, 0.77, 2.16, 6.7, 0.02, 1.28, 0.35);

    const legX = [1.45, 4.5, 7.85];
    const legZ = [2.18, 3.32];
    for (const x of legX) {
      for (const z of legZ) {
        addBox(lib, root, timberDark, x, 0, z, 0.08, 0.7, 0.08, 0.2);
      }
    }
    addBox(lib, root, timberDark, 1.5, 0.14, 2.2, 6.4, 0.05, 0.05, 0.25);
    addBox(lib, root, timberDark, 1.5, 0.14, 3.34, 6.4, 0.05, 0.05, 0.25);

    addBox(lib, root, black, 1.5, 0.798, 2.785, 6.4, 0.012, 0.03, 0.15);

    const flag = (x: number, z: number, cloth: THREE.Material, canton: THREE.Material, face: 1 | -1) => {
      addCyl(lib, root, timberDark, x, 1.08, z, 0.015, 0.58, 6, 'y');
      const finial = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.028, 8, 6)), brass);
      finial.position.set(x, 1.39, z);
      root.add(finial);
      addCyl(lib, root, timber, x, 1.3, z, 0.01, 0.42, 5, 'x');
      const clothMesh = new THREE.Mesh(lib.track(worldUvPlane(0.4, 0.26, 0.2)), cloth);
      clothMesh.position.set(x, 1.16, z + face * 0.02);
      if (face < 0) clothMesh.rotation.y = Math.PI;
      clothMesh.castShadow = true;
      root.add(clothMesh);
      addBox(lib, root, canton, x - 0.16, 1.2, z + face * 0.03, 0.1, 0.08, 0.012, 0.08);
    };
    flag(4.55, 2.34, pale, olive, 1);
    flag(4.55, 3.26, olive, pale, -1);

    addCyl(lib, root, black, 6.35, 0.825, 2.8, 0.05, 0.028, 8, 'y');
    addCyl(lib, root, black, 6.35, 0.96, 2.8, 0.012, 0.22, 6, 'y');
    addCyl(lib, root, black, 6.35, 1.08, 2.86, 0.022, 0.1, 8, 'x');

    const chair = (x: number, z: number, back: 's' | 'n') => {
      addBox(lib, root, timber, x, 0.44, z, 0.42, 0.045, 0.42, 0.25);
      const bz = back === 'n' ? z + 0.38 : z;
      addBox(lib, root, timber, x, 0.48, bz, 0.42, 0.46, 0.04, 0.2);
      addBox(lib, root, timberDark, x + 0.02, 0, z + 0.02, 0.045, 0.44, 0.045, 0.15);
      addBox(lib, root, timberDark, x + 0.355, 0, z + 0.02, 0.045, 0.44, 0.045, 0.15);
      addBox(lib, root, timberDark, x + 0.02, 0, z + 0.355, 0.045, 0.44, 0.045, 0.15);
      addBox(lib, root, timberDark, x + 0.355, 0, z + 0.355, 0.045, 0.44, 0.045, 0.15);
    };
    for (const x of [1.55, 3.85, 6.35]) {
      chair(x, 1.2, 's');
      chair(x, 3.72, 'n');
    }

    return root;
  },
};
