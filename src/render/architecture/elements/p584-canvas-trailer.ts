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
  tile = 0.45,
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
  axis: 'x' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slope = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 0.55)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p584-canvas-trailer',
  name: 'Canvas trailer',
  place: 'Cuba cane',
  footprint: { w: 11.8, d: 3.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#c45a3c', roughness: 1 });
    const bed = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const canvas = lib.color('#5c6238', { roughness: 0.92 });
    const canvasDark = lib.color('#454a2c', { roughness: 0.94 });
    const rope = lib.color('#c2b49a', { roughness: 0.84 });
    const tire = lib.color('#1a1a1a', { roughness: 0.94 });
    const steel = lib.color('#5c6166', { roughness: 0.46, metalness: 0.55 });

    addBox(lib, root, earth, 0, 0, 0, 11.8, 0.05, 3.8, 1.1);
    addBox(lib, root, dust, 6.4, 0.05, 0.25, 2.8, 0.02, 3.3, 0.6);
    addBox(lib, root, dust, 1.2, 0.05, 1.3, 1.4, 0.015, 1.1, 0.4);

    addBox(lib, root, bed, 1.75, 0.58, 0.85, 8.35, 0.14, 2.1, 0.5);
    addBox(lib, root, bed, 1.8, 0.72, 0.78, 8.2, 0.32, 0.08, 0.35);
    addBox(lib, root, bed, 1.8, 0.72, 2.94, 8.2, 0.32, 0.08, 0.35);
    addBox(lib, root, bed, 9.9, 0.72, 0.85, 0.1, 0.32, 2.1, 0.3);
    addBox(lib, root, canvasDark, 1.78, 0.72, 0.9, 0.08, 0.48, 2.0, 0.3);
    addBox(lib, root, canvas, 1.78, 1.16, 1.4, 0.08, 0.46, 1.0, 0.25);
    addBox(lib, root, canvasDark, 9.95, 0.72, 0.9, 0.08, 0.48, 2.0, 0.3);
    addBox(lib, root, canvas, 9.95, 1.16, 1.4, 0.08, 0.46, 1.0, 0.25);

    slope(lib, root, canvas, 1.85, 8.15, 0.08, 1.02, 0.82, 1.7, 1.9);
    slope(lib, root, canvasDark, 2.0, 7.85, 0.05, 1.08, 1.05, 1.62, 1.88);
    slope(lib, root, canvas, 1.85, 8.15, 0.08, 1.7, 1.9, 1.02, 2.98);
    slope(lib, root, canvasDark, 2.0, 7.85, 0.05, 1.62, 1.92, 1.08, 2.75);
    addBox(lib, root, canvasDark, 1.9, 1.02, 0.78, 8.05, 0.28, 0.08, 0.3);
    addBox(lib, root, canvasDark, 1.9, 1.02, 2.94, 8.05, 0.28, 0.08, 0.3);
    addBox(lib, root, dust, 2.1, 0.98, 0.74, 7.6, 0.08, 0.06, 0.2);
    addBox(lib, root, dust, 2.1, 0.98, 3.0, 7.6, 0.08, 0.06, 0.2);

    const ties = [2.4, 4.0, 5.6, 7.2, 8.8];
    for (const x of ties) {
      slope(lib, root, rope, x, 0.04, 0.03, 1.08, 0.78, 1.76, 1.9);
      slope(lib, root, rope, x, 0.04, 0.03, 1.76, 1.9, 1.08, 3.02);
      addBox(lib, root, rope, x - 0.02, 0.78, 0.7, 0.04, 0.28, 0.08, 0.1);
      addBox(lib, root, rope, x - 0.02, 0.78, 3.02, 0.04, 0.28, 0.08, 0.1);
    }

    addCyl(lib, root, tire, 7.25, 0.38, 0.58, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 7.25, 0.38, 3.22, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 8.8, 0.38, 0.58, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 8.8, 0.38, 3.22, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, steel, 7.25, 0.38, 1.9, 0.035, 2.55, 8, 'z');
    addCyl(lib, root, steel, 8.8, 0.38, 1.9, 0.035, 2.55, 8, 'z');
    addBox(lib, root, bed, 6.95, 0.62, 0.42, 0.7, 0.08, 0.28, 0.25);
    addBox(lib, root, bed, 8.5, 0.62, 0.42, 0.7, 0.08, 0.28, 0.25);
    addBox(lib, root, bed, 6.95, 0.62, 3.1, 0.7, 0.08, 0.28, 0.25);
    addBox(lib, root, bed, 8.5, 0.62, 3.1, 0.7, 0.08, 0.28, 0.25);

    addBox(lib, root, steel, 0.4, 0.48, 1.82, 1.4, 0.08, 0.1, 0.2);
    addBox(lib, root, steel, 0.35, 0.42, 1.7, 0.18, 0.16, 0.36, 0.15);
    addBox(lib, root, steel, 0.85, 0.08, 1.82, 0.08, 0.42, 0.08, 0.12);
    addBox(lib, root, steel, 0.72, 0.06, 1.7, 0.34, 0.04, 0.32, 0.15);

    return root;
  },
};
