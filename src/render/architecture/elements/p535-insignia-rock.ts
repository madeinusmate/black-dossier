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
  tile = 0.3,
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
  id: 'p535-insignia-rock',
  name: 'Insignia rock',
  place: 'Panmunjom',
  footprint: { w: 3.4, d: 2.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#d4cfc2', roughness: 0.97 });
    const rock = lib.standard('rock', { tint: '#7a756c', roughness: 0.97 });
    const rockDark = lib.standard('rock', { tint: '#5c5852', roughness: 0.98 });
    const white = lib.color('#f4f1e8', { roughness: 0.6 });
    const field = lib.color('#2e3a28', { roughness: 0.7 });
    const device = lib.color('#c6b48a', { roughness: 0.55 });

    addBox(lib, root, gravel, 0, 0, 0, 3.4, 0.04, 2.8, 0.6);

    const boulder = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.66, 10, 8)), rock);
    boulder.scale.set(1.32, 0.78, 1.08);
    boulder.position.set(1.7, 0.56, 1.55);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    root.add(boulder);

    const lump = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.32, 8, 6)), rockDark);
    lump.scale.set(1.2, 0.7, 1.05);
    lump.position.set(2.28, 0.28, 1.35);
    lump.castShadow = true;
    lump.receiveShadow = true;
    root.add(lump);

    const chip = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.16, 7, 5)), rock);
    chip.position.set(1.05, 0.18, 1.25);
    chip.castShadow = true;
    root.add(chip);

    const sx = 1.46;
    const sy = 0.42;
    const sz = 0.78;
    addBox(lib, root, white, sx, sy, sz, 0.06, 0.62, 0.03, 0.08);
    addBox(lib, root, white, sx + 0.46, sy, sz, 0.06, 0.62, 0.03, 0.08);
    addBox(lib, root, white, sx, sy + 0.56, sz, 0.52, 0.06, 0.03, 0.08);
    addBox(lib, root, white, sx, sy, sz, 0.52, 0.06, 0.03, 0.08);
    addBox(lib, root, field, sx + 0.08, sy + 0.08, sz - 0.02, 0.36, 0.46, 0.025, 0.08);
    addCyl(lib, root, device, 1.72, 0.74, sz - 0.03, 0.07, 0.02, 10, 'z');
    addBox(lib, root, white, sx + 0.22, sy + 0.18, sz - 0.035, 0.08, 0.22, 0.012, 0.06);

    return root;
  },
};
