import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p465-crowd-rail',
  name: 'Crowd rail',
  place: 'Moscow parade',
  footprint: { w: 8.8, d: 2.8 },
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
    const addCyl = (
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
      root.add(mesh);
    };

    const wet = lib.color('#3a4248', { roughness: 0.36, metalness: 0.08 });
    const granite = lib.color('#8e8a83', { roughness: 0.9 });
    const graniteDark = lib.color('#64615b', { roughness: 0.88 });
    const galv = lib.color('#c5cacd', { roughness: 0.38, metalness: 0.62 });
    const scuff = lib.color('#6a6e72', { roughness: 0.78, metalness: 0.32 });
    const step = lib.color('#9a968e', { roughness: 0.86 });
    const plaster = lib.color('#e6dfd2', { roughness: 0.94 });

    addBox(root, wet, 0, 0, 0, 8.8, 0.04, 2.8);
    addBox(root, wet, 0.4, 0.04, 0.12, 3.2, 0.008, 0.4);
    addBox(root, granite, 0.25, 0.04, 0.72, 8.3, 0.36, 0.62);
    addBox(root, graniteDark, 0.25, 0.4, 0.72, 8.3, 0.04, 0.08);
    addBox(root, graniteDark, 1.6, 0.4, 0.95, 0.04, 0.03, 0.4);
    addBox(root, plaster, 0.25, 0.18, 1.28, 8.3, 0.16, 0.06);

    const posts = [0.55, 2.05, 3.55, 5.05, 6.55, 8.05];
    for (const x of posts) {
      addCyl(galv, x, 0.78, 1.02, 0.045, 0.78, 8, 'y');
      addBox(root, galv, x - 0.08, 0.38, 0.92, 0.16, 0.04, 0.2);
    }
    addCyl(galv, 4.3, 1.12, 1.02, 0.04, 7.7, 8, 'x');
    addCyl(galv, 4.3, 0.72, 1.02, 0.032, 7.7, 8, 'x');

    addBox(root, scuff, 0.7, 1.15, 0.98, 1.1, 0.025, 0.07);
    addBox(root, scuff, 2.4, 1.145, 0.99, 0.7, 0.02, 0.055);
    addBox(root, scuff, 4.15, 1.15, 0.975, 1.35, 0.028, 0.075);
    addBox(root, scuff, 6.3, 1.148, 0.99, 0.85, 0.02, 0.06);
    addBox(root, scuff, 7.35, 1.14, 1.0, 0.4, 0.018, 0.05);

    addBox(root, step, 0.4, 0.4, 1.36, 8.0, 0.16, 0.95);
    addBox(root, granite, 0.4, 0.56, 1.36, 8.0, 0.04, 0.1);
    addBox(root, wet, 2.8, 0.56, 1.7, 1.6, 0.008, 0.4);
    return root;
  },
};
