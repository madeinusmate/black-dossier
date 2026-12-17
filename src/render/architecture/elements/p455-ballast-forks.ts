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
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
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

const span = (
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 6)), mat);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.05, z, 0.04, h, 0.035);
  addBox(lib, parent, mat, x + 0.07, 0.05, z + 0.04, 0.03, h * 0.65, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p455-ballast-forks',
  name: 'Ballast forks',
  place: 'Chop gauge yard',
  footprint: { w: 4.8, d: 3.9 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#6a5140', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2e24', roughness: 0.93 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.4 });
    const steel = lib.color('#5a5e62', { roughness: 0.42, metalness: 0.6 });
    const stone = lib.standard('rock', { tint: '#8b8e88', roughness: 0.96 });
    const stoneDark = lib.standard('rock', { tint: '#6a6d68', roughness: 0.95 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 4.8, 0.05, 3.9, 1.3);
    addBox(lib, root, dust, 2.6, 0.05, 2.8, 1.4, 0.01, 0.7);
    for (let x = 0.3; x < 4.3; x += 0.7) {
      addBox(lib, root, sleeper, x, 0.05, 0.55, 0.2, 0.08, 1.7, 0.8);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(4.1, 0.1, 0.06)), rail);
      mesh.position.set(2.4, 0.18, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(0.85);
    addRail(1.95);

    const pile: Array<[number, number, number, number, number, number]> = [
      [0.7, 0.05, 1.15, 0.28, 0.16, 0.22],
      [0.95, 0.05, 1.35, 0.22, 0.2, 0.18],
      [1.15, 0.12, 1.2, 0.2, 0.14, 0.2],
      [0.8, 0.16, 1.4, 0.18, 0.12, 0.16],
      [1.3, 0.05, 1.5, 0.24, 0.18, 0.2],
      [1.05, 0.22, 1.28, 0.16, 0.1, 0.14],
      [1.45, 0.05, 1.25, 0.18, 0.14, 0.16],
      [0.6, 0.05, 1.55, 0.2, 0.12, 0.18],
    ];
    for (const [x, y, z, w, h, d] of pile) {
      addBox(lib, root, stone, x, y, z, w, h, d);
    }
    addBox(lib, root, stoneDark, 0.9, 0.05, 1.05, 0.7, 0.1, 0.7);

    addBox(lib, root, timber, 1.02, 0.35, 1.28, 0.06, 1.25, 0.06, 0.4);
    addBox(lib, root, steel, 0.78, 0.32, 1.22, 0.55, 0.04, 0.08);
    for (let i = 0; i < 7; i += 1) {
      addBox(lib, root, steel, 0.82 + i * 0.07, 0.12, 1.24, 0.025, 0.22, 0.025);
    }

    span(lib, root, timber, 0.45, 0.1, 2.85, 1.55, 0.16, 2.55, 0.025);
    addBox(lib, root, steel, 1.48, 0.08, 2.4, 0.28, 0.02, 0.32);
    addBox(lib, root, steel, 1.55, 0.1, 2.48, 0.16, 0.08, 0.16);
    addBox(lib, root, timber, 0.4, 0.08, 2.78, 0.12, 0.04, 0.16);

    addCyl(lib, root, steel, 2.55, 0.28, 2.35, 0.22, 0.08, 12, 'z');
    addBox(lib, root, timber, 2.7, 0.32, 2.05, 1.15, 0.08, 0.9, 0.6);
    addBox(lib, root, timber, 2.75, 0.4, 2.08, 1.05, 0.22, 0.06);
    addBox(lib, root, timber, 2.75, 0.4, 2.86, 1.05, 0.22, 0.06);
    addBox(lib, root, timber, 3.7, 0.4, 2.08, 0.06, 0.22, 0.84);
    addBox(lib, root, dark, 3.85, 0.42, 2.15, 0.7, 0.06, 0.08);
    addBox(lib, root, dark, 3.85, 0.42, 2.75, 0.7, 0.06, 0.08);
    addBox(lib, root, timber, 3.15, 0.08, 2.15, 0.08, 0.24, 0.08);
    addBox(lib, root, timber, 3.15, 0.08, 2.75, 0.08, 0.24, 0.08);
    addBox(lib, root, stone, 2.85, 0.62, 2.2, 0.35, 0.16, 0.28);
    addBox(lib, root, stoneDark, 3.15, 0.6, 2.35, 0.28, 0.2, 0.32);
    addBox(lib, root, stone, 3.0, 0.74, 2.5, 0.22, 0.14, 0.24);
    addBox(lib, root, stone, 3.35, 0.62, 2.55, 0.2, 0.18, 0.22);
    addBox(lib, root, stoneDark, 2.95, 0.78, 2.28, 0.16, 0.1, 0.16);
    addBox(lib, root, stone, 3.4, 0.05, 1.85, 0.16, 0.1, 0.14);
    addBox(lib, root, stone, 2.4, 0.05, 2.7, 0.14, 0.08, 0.12);

    clump(lib, root, weed, 0.2, 0.25, 0.26);
    clump(lib, root, weed, 4.3, 0.3, 0.3);
    clump(lib, root, weed, 4.35, 3.4, 0.22);
    return root;
  },
};
