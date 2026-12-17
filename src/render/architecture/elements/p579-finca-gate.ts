import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.5,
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
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p579-finca-gate',
  name: 'Finca gate',
  place: 'Cuba cane',
  footprint: { w: 6.4, d: 8.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a24430', roughness: 0.98 });
    const rut = lib.standard('dirt', { tint: '#6a2818', roughness: 1 });
    const lip = lib.standard('dirt', { tint: '#c25a3e', roughness: 0.96 });
    const log = lib.standard('planks', { tint: '#8a8680', roughness: 0.93 });
    const wire = lib.color('#2a2c2e', { roughness: 0.35, metalness: 0.72 });

    addBox(lib, root, earth, 0, 0, 0, 6.4, 0.06, 8.5, 1.1);
    addBox(lib, root, rut, 2.15, 0.06, 0.15, 0.55, 0.02, 8.2, 0.7);
    addBox(lib, root, rut, 3.65, 0.06, 0.15, 0.55, 0.02, 8.2, 0.7);
    addBox(lib, root, lip, 1.85, 0.06, 0.2, 0.28, 0.06, 8.05, 0.5);
    addBox(lib, root, lip, 2.72, 0.06, 0.2, 0.22, 0.05, 8.05, 0.5);
    addBox(lib, root, lip, 3.4, 0.06, 0.2, 0.22, 0.05, 8.05, 0.5);
    addBox(lib, root, lip, 4.22, 0.06, 0.2, 0.28, 0.06, 8.05, 0.5);

    addCyl(lib, root, log, 1.2, 0.9, 4.15, 0.14, 1.7, 8);
    addCyl(lib, root, log, 5.15, 0.9, 4.15, 0.13, 1.68, 8);
    addBox(lib, root, log, 1.02, 1.05, 4.02, 0.16, 0.08, 0.16, 0.2);

    const bar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.075, 0.075, 3.45, 8)), log);
    bar.rotation.z = Math.PI / 2 + 0.16;
    bar.position.set(3.15, 1.16, 4.15);
    bar.castShadow = true;
    bar.receiveShadow = true;
    root.add(bar);

    const loop = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.014, 6, 12)), wire);
    loop.position.set(4.92, 1.18, 4.15);
    loop.castShadow = true;
    root.add(loop);

    return root;
  },
};
