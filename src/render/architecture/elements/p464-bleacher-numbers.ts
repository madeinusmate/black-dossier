import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p464-bleacher-numbers',
  name: 'Bleacher numbers',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 7.6, d: 4.2 },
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

    const wet = lib.color('#3c444a', { roughness: 0.4, metalness: 0.05 });
    const granite = lib.color('#8c8880', { roughness: 0.92 });
    const graniteDark = lib.color('#615e58', { roughness: 0.9 });
    const timber = lib.color('#6e5340', { roughness: 0.9 });
    const timberDark = lib.color('#4a3428', { roughness: 0.92 });
    const white = lib.color('#f4f1ea', { roughness: 0.72 });
    const chipMat = lib.color('#e7e2d8', { roughness: 0.8 });
    const shadow = lib.color('#2a2e32', { roughness: 0.95 });
    const cloth = lib.color('#a31d24', { roughness: 0.96 });

    addBox(root, wet, 0, 0, 0, 7.6, 0.04, 4.2);
    addBox(root, granite, 0.2, 0.04, 0.08, 7.2, 0.05, 0.7);
    addBox(root, graniteDark, 0.2, 0.09, 0.55, 7.2, 0.012, 0.04);
    addBox(root, wet, 2.2, 0.09, 0.15, 2.4, 0.006, 0.35);

    addBox(root, timberDark, 0.35, 0.09, 0.85, 0.16, 1.55, 0.16);
    addBox(root, timberDark, 7.05, 0.09, 0.85, 0.16, 1.55, 0.16);
    addBox(root, timber, 0.45, 0.2, 0.95, 6.7, 0.12, 0.1);
    addBox(root, timber, 0.45, 0.55, 0.95, 6.7, 0.12, 0.1);
    addBox(root, timber, 0.45, 0.9, 0.95, 6.7, 0.12, 0.1);
    addBox(root, timber, 0.45, 1.25, 0.95, 6.7, 0.16, 0.12);
    addBox(root, timberDark, 0.4, 0.09, 1.15, 6.8, 0.16, 1.15);
    addBox(root, timber, 0.55, 0.25, 1.22, 6.5, 0.08, 0.95);

    addBox(root, timberDark, 0.5, 0.33, 2.35, 0.14, 1.15, 0.14);
    addBox(root, timberDark, 6.95, 0.33, 2.35, 0.14, 1.15, 0.14);
    addBox(root, timber, 0.55, 1.4, 2.4, 6.5, 0.1, 0.9);
    addBox(root, timberDark, 0.5, 0.33, 2.28, 6.6, 1.05, 0.1);

    const z = 0.84;
    const d = 0.12;
    addBox(root, white, 1.55, 0.32, z, 0.42, 0.12, d);
    addBox(root, white, 1.78, 0.44, z, 0.16, 1.05, d);
    addBox(root, white, 1.58, 1.35, z, 0.34, 0.12, d);

    addBox(root, white, 3.15, 1.28, z, 0.62, 0.14, d);
    addBox(root, white, 3.62, 0.9, z, 0.14, 0.4, d);
    addBox(root, white, 3.15, 0.78, z, 0.62, 0.14, d);
    addBox(root, white, 3.15, 0.4, z, 0.14, 0.4, d);
    addBox(root, white, 3.15, 0.28, z, 0.76, 0.14, d);

    addBox(root, chipMat, 3.82, 0.33, 1.42, 0.16, 0.035, 0.09);
    addBox(root, chipMat, 3.9, 0.365, 1.48, 0.07, 0.025, 0.05);
    addBox(root, shadow, 1.85, 0.09, 0.12, 2.55, 0.012, 0.42);

    addBox(root, cloth, 5.4, 0.33, 1.4, 0.7, 0.04, 0.45);
    addBox(root, cloth, 5.55, 0.37, 1.5, 0.4, 0.03, 0.28);
    return root;
  },
};
