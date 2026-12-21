import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p470-side-court',
  name: 'Side court',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 9.4, d: 7.8 },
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
      rTop: number,
      rBot: number,
      h: number,
      seg: number,
      axis: 'x' | 'y' | 'z',
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rTop, rBot, h, seg)), mat);
      if (axis === 'x') mesh.rotation.z = Math.PI / 2;
      if (axis === 'z') mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    const earth = lib.color('#6b4a30', { roughness: 0.98 });
    const earthDark = lib.color('#543820', { roughness: 1 });
    const earthPale = lib.color('#8a6240', { roughness: 0.96 });
    const lime = lib.color('#e3e6b4', { roughness: 0.92 });
    const limeDeep = lib.color('#c9cc96', { roughness: 0.94 });
    const timber = lib.color('#6e5138', { roughness: 0.9 });
    const timberDark = lib.color('#3f2c1e', { roughness: 0.92 });
    const leaf = lib.color('#4c6b32', { roughness: 0.95 });
    const leafDark = lib.color('#3a5426', { roughness: 0.96 });
    const cloth = lib.color('#a31d24', { roughness: 0.96 });

    addBox(root, earth, 0, 0, 0, 9.4, 0.05, 7.8);
    addBox(root, earthDark, 0.4, 0.05, 0.4, 2.4, 0.015, 1.6);
    addBox(root, earthPale, 2.2, 0.05, 2.4, 3.2, 0.012, 2.1);
    addBox(root, earthDark, 4.6, 0.05, 3.6, 2.6, 0.02, 0.7);
    addBox(root, earthDark, 5.4, 0.05, 4.2, 0.7, 0.015, 2.4);
    addBox(root, earthPale, 1.1, 0.05, 5.5, 1.8, 0.01, 1.4);

    addBox(root, lime, 7.65, 0.05, 0.35, 1.4, 3.15, 2.85);
    addBox(root, lime, 7.65, 0.05, 4.45, 1.4, 3.15, 2.95);
    addBox(root, lime, 7.65, 2.15, 3.05, 1.4, 1.05, 1.55);
    addBox(root, limeDeep, 7.6, 1.4, 0.8, 0.05, 0.7, 1.1);
    addBox(root, limeDeep, 7.6, 0.6, 5.2, 0.05, 0.45, 0.8);
    addBox(root, timberDark, 7.58, 0.05, 3.15, 0.12, 2.15, 0.1);
    addBox(root, timberDark, 7.58, 0.05, 4.35, 0.12, 2.15, 0.1);
    addBox(root, timberDark, 7.58, 2.08, 3.15, 0.12, 0.1, 1.3);
    addBox(root, timber, 7.68, 0.08, 3.28, 0.08, 2.0, 1.05);
    addBox(root, timberDark, 7.74, 0.35, 3.42, 0.02, 0.7, 0.75);
    addBox(root, timberDark, 7.74, 1.2, 3.42, 0.02, 0.7, 0.75);
    addBox(root, timberDark, 7.76, 1.05, 4.15, 0.04, 0.08, 0.08);

    addBox(root, timberDark, 0.7, 0.05, 1.35, 0.08, 0.42, 0.08);
    addBox(root, timberDark, 2.15, 0.05, 1.35, 0.08, 0.42, 0.08);
    addBox(root, timberDark, 0.7, 0.05, 2.15, 0.08, 0.42, 0.08);
    addBox(root, timberDark, 2.15, 0.05, 2.15, 0.08, 0.42, 0.08);
    addBox(root, timber, 0.55, 0.47, 1.28, 1.8, 0.06, 0.95);
    addBox(root, timberDark, 0.6, 0.53, 1.4, 0.08, 0.45, 0.08);
    addBox(root, timberDark, 2.15, 0.53, 1.4, 0.08, 0.45, 0.08);
    addBox(root, timber, 0.62, 0.7, 1.42, 1.6, 0.28, 0.06);
    addBox(root, cloth, 1.15, 0.53, 1.5, 0.55, 0.04, 0.4);
    addBox(root, cloth, 1.28, 0.57, 1.58, 0.28, 0.03, 0.22);

    addCyl(timberDark, 3.55, 1.3, 5.05, 0.14, 0.18, 2.5, 8, 'y');
    addCyl(timber, 3.15, 2.45, 5.05, 0.05, 0.07, 1.05, 6, 'x');
    addCyl(timber, 3.55, 2.4, 5.55, 0.045, 0.06, 1.05, 6, 'z');
    addBox(root, leafDark, 2.3, 2.35, 3.85, 1.5, 0.7, 1.3);
    addBox(root, leaf, 3.2, 2.7, 4.4, 1.7, 0.85, 1.5);
    addBox(root, leaf, 2.7, 3.2, 4.7, 1.4, 0.55, 1.15);
    addBox(root, leafDark, 3.6, 2.5, 5.5, 1.2, 0.6, 1.0);
    addBox(root, leaf, 2.5, 2.85, 5.15, 0.9, 0.4, 0.8);
    return root;
  },
};
