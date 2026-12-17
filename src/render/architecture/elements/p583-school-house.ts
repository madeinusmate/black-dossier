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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 0.5)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p583-school-house',
  name: 'School house',
  place: 'Cuba cane',
  footprint: { w: 9.8, d: 7.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#9a3b28', roughness: 0.98 });
    const stain = lib.standard('dirt', { tint: '#7a3224', roughness: 1 });
    const plaster = lib.standard('plaster', { tint: '#efe2c8', roughness: 0.94 });
    const palm = lib.standard('planks', { tint: '#c6a15a', roughness: 0.96 });
    const palmDark = lib.standard('planks', { tint: '#9a743c', roughness: 0.97 });
    const timber = lib.standard('planks', { tint: '#7a5a3a', roughness: 0.9 });
    const board = lib.color('#1a221c', { roughness: 0.55 });
    const chalk = lib.color('#f4f1e4', { roughness: 0.7 });

    addBox(lib, root, earth, 0, 0, 0, 9.8, 0.07, 7.6, 1.2);

    addBox(lib, root, plaster, 0.7, 0.07, 2.3, 0.16, 2.35, 4.0, 0.8);
    addBox(lib, root, plaster, 5.15, 0.07, 2.3, 0.16, 2.35, 4.0, 0.8);
    addBox(lib, root, plaster, 0.7, 0.07, 6.14, 4.61, 2.35, 0.16, 0.8);
    addBox(lib, root, plaster, 0.7, 0.07, 2.3, 2.15, 2.35, 0.16, 0.7);
    addBox(lib, root, plaster, 3.85, 0.07, 2.3, 1.46, 2.35, 0.16, 0.7);
    addBox(lib, root, plaster, 2.85, 1.98, 2.3, 1.0, 0.44, 0.16, 0.4);
    addBox(lib, root, stain, 0.7, 0.07, 2.22, 4.61, 0.28, 0.1, 0.3);
    addBox(lib, root, timber, 2.8, 0.07, 2.05, 1.1, 0.06, 0.28, 0.25);

    addBox(lib, root, timber, 0.88, 0.78, 2.08, 1.85, 0.08, 0.08, 0.2);
    addBox(lib, root, timber, 0.88, 1.95, 2.08, 1.85, 0.08, 0.08, 0.2);
    addBox(lib, root, timber, 0.88, 0.78, 2.08, 0.08, 1.25, 0.08, 0.2);
    addBox(lib, root, timber, 2.65, 0.78, 2.08, 0.08, 1.25, 0.08, 0.2);
    addBox(lib, root, board, 0.96, 0.86, 2.1, 1.69, 1.09, 0.05, 0.25);
    addBox(lib, root, chalk, 1.15, 1.55, 2.04, 0.7, 0.03, 0.02, 0.1);
    addBox(lib, root, chalk, 1.3, 1.25, 2.04, 0.45, 0.025, 0.02, 0.1);
    addBox(lib, root, chalk, 1.9, 1.7, 2.04, 0.35, 0.025, 0.02, 0.1);
    addBox(lib, root, timber, 0.96, 0.74, 2.02, 1.7, 0.05, 0.1, 0.2);
    addBox(lib, root, chalk, 2.15, 0.76, 1.95, 0.08, 0.03, 0.03, 0.08);

    addBox(lib, root, timber, 5.3, 1.15, 3.45, 0.05, 0.08, 0.9, 0.2);
    addBox(lib, root, timber, 5.3, 1.85, 3.45, 0.05, 0.08, 0.9, 0.2);
    addBox(lib, root, timber, 5.3, 1.15, 3.45, 0.05, 0.78, 0.08, 0.15);
    addBox(lib, root, timber, 5.3, 1.15, 4.27, 0.05, 0.78, 0.08, 0.15);
    addBox(lib, root, board, 5.32, 1.23, 3.53, 0.03, 0.62, 0.74, 0.15);

    slope(lib, root, palm, 0.35, 5.5, 0.1, 2.42, 1.9, 3.28, 4.3);
    slope(lib, root, palmDark, 0.5, 5.2, 0.06, 2.5, 2.15, 3.18, 4.25);
    slope(lib, root, palm, 0.35, 5.5, 0.1, 3.28, 4.3, 2.42, 6.7);
    slope(lib, root, palmDark, 0.5, 5.2, 0.06, 3.18, 4.35, 2.5, 6.45);
    addBox(lib, root, palmDark, 0.4, 3.2, 4.15, 5.4, 0.1, 0.28, 0.3);

    for (let i = 0; i < 5; i++) {
      const x = 2.55 + i * 1.35;
      addBox(lib, root, timber, x, 0.4, 0.95, 1.1, 0.06, 0.36, 0.3);
      addBox(lib, root, timber, x + 0.06, 0.07, 1.0, 0.06, 0.33, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.06, 0.07, 1.2, 0.06, 0.33, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.98, 0.07, 1.0, 0.06, 0.33, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.98, 0.07, 1.2, 0.06, 0.33, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.06, 0.46, 1.22, 0.06, 0.36, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.98, 0.46, 1.22, 0.06, 0.36, 0.06, 0.15);
      addBox(lib, root, timber, x + 0.06, 0.78, 1.2, 0.98, 0.05, 0.05, 0.2);
    }

    return root;
  },
};
