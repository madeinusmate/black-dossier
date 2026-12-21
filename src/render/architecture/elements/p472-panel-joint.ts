import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p472-panel-joint',
  name: 'Panel joint',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 3.8, d: 1.55 },
  build: (lib): THREE.Group => {
    const root = new THREE.Group();
    const addBox = (
      parent: THREE.Object3D,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
    };

    const wet = lib.color('#3c444a', { roughness: 0.34, metalness: 0.08 });
    const wetDeep = lib.color('#2a3136', { roughness: 0.4 });
    const concrete = lib.color('#b5b1a8', { roughness: 0.92 });
    const concreteDark = lib.color('#8e8a82', { roughness: 0.94 });
    const plaster = lib.color('#e4ddd0', { roughness: 0.93 });
    const rust = lib.color('#7a4528', { roughness: 0.88 });
    const rustPale = lib.color('#8d5a32', { roughness: 0.9 });
    const gasket = lib.color('#161616', { roughness: 0.72 });
    const bolt = lib.color('#6a6e72', { roughness: 0.48, metalness: 0.4 });

    addBox(root, wet, 0, 0, 0, 3.8, 0.04, 1.55);
    addBox(root, wetDeep, 1.2, 0.04, 0.15, 0.7, 0.008, 0.35);
    addBox(root, concrete, 0.15, 0.04, 0.48, 1.52, 4.25, 0.34);
    addBox(root, concreteDark, 1.78, 0.04, 0.5, 1.82, 4.22, 0.32);
    addBox(root, plaster, 0.15, 0.04, 0.78, 0.08, 4.25, 0.04);
    addBox(root, concreteDark, 1.67, 0.2, 0.55, 0.11, 3.9, 0.18);

    addBox(root, gasket, 1.69, 0.35, 0.58, 0.08, 1.35, 0.12);
    addBox(root, gasket, 1.69, 3.15, 0.58, 0.08, 0.85, 0.12);
    addBox(root, gasket, 1.6, 1.85, 0.28, 0.16, 0.7, 0.14);
    addBox(root, gasket, 1.66, 2.5, 0.32, 0.1, 0.28, 0.1);
    addBox(root, gasket, 1.72, 0.08, 0.22, 0.1, 0.06, 0.22);

    addBox(root, bolt, 1.64, 3.85, 0.42, 0.1, 0.1, 0.08);
    addBox(root, rust, 1.52, 1.15, 0.42, 0.07, 2.65, 0.02);
    addBox(root, rustPale, 1.46, 0.35, 0.4, 0.2, 1.05, 0.025);
    addBox(root, rust, 1.58, 0.12, 0.38, 0.12, 0.28, 0.03);
    addBox(root, rustPale, 1.7, 2.4, 0.46, 0.05, 1.3, 0.015);
    return root;
  },
};
