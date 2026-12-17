import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.6,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addPipe = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dir = new THREE.Vector3(dx, dy, dz);
  const len = dir.length();
  dir.normalize();
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mesh.castShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p596-concrete-cistern',
  name: 'Concrete cistern',
  place: 'Cuba cane',
  footprint: { w: 7.2, d: 6.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const concrete = lib.standard('concrete', { tint: '#8e8e86', roughness: 0.92 });
    const band = lib.standard('concrete', { tint: '#6e6e68', roughness: 0.9 });
    const pipeMat = lib.color('#8a9094', { roughness: 0.4, metalness: 0.55 });
    const wet = lib.track(new THREE.MeshStandardMaterial({
      color: '#4a2820',
      roughness: 0.22,
      metalness: 0.04,
    }));
    const soak = lib.standard('dirt', { tint: '#6a3028', roughness: 0.85 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(6.9, 6.1, 1.3)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(3.6, 0.02, 3.2);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, concrete, 1.7, 0, 1.6, 0.22, 1.74, 0.22, 0.3);
    addBox(lib, root, concrete, 4.18, 0, 1.6, 0.22, 1.74, 0.22, 0.3);
    addBox(lib, root, concrete, 1.7, 0, 3.85, 0.22, 1.74, 0.22, 0.3);
    addBox(lib, root, concrete, 4.18, 0, 3.85, 0.22, 1.74, 0.22, 0.3);
    addBox(lib, root, concrete, 1.7, 1.68, 1.66, 2.7, 0.12, 0.16, 0.4);
    addBox(lib, root, concrete, 1.7, 1.68, 3.9, 2.7, 0.12, 0.16, 0.4);
    addBox(lib, root, concrete, 1.74, 1.68, 1.6, 0.16, 0.12, 2.47, 0.4);
    addBox(lib, root, concrete, 4.22, 1.68, 1.6, 0.16, 0.12, 2.47, 0.4);

    addBox(lib, root, concrete, 1.5, 1.8, 1.4, 3.1, 1.42, 2.75, 0.8);
    addBox(lib, root, band, 1.44, 2.15, 1.34, 3.22, 0.07, 2.87, 0.4);
    addBox(lib, root, band, 1.44, 2.7, 1.34, 3.22, 0.07, 2.87, 0.4);
    addBox(lib, root, concrete, 1.42, 3.22, 1.32, 3.26, 0.1, 2.91, 0.5);
    addBox(lib, root, band, 2.35, 3.34, 2.25, 1.3, 0.06, 1.05, 0.3);

    addPipe(lib, root, pipeMat, 4.6, 2.05, 2.75, 5.55, 2.05, 2.75, 0.045);
    addPipe(lib, root, pipeMat, 5.55, 2.05, 2.75, 5.55, 1.08, 2.75, 0.04);
    addPipe(lib, root, pipeMat, 5.55, 1.08, 2.75, 6.2, 1.08, 2.75, 0.032);
    addBox(lib, root, pipeMat, 5.48, 1.12, 2.68, 0.05, 0.16, 0.14, 0.1);

    addBox(lib, root, soak, 5.4, 0.025, 2.15, 1.45, 0.03, 1.25, 0.8);
    addBox(lib, root, wet, 5.7, 0.05, 2.4, 0.85, 0.025, 0.75, 0.4);

    return root;
  },
};
