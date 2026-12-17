import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p469-bread-truck',
  name: 'Bread truck',
  place: 'Moscow parade',
  footprint: { w: 8.2, d: 3.9 },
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

    const wet = lib.color('#3e464c', { roughness: 0.36, metalness: 0.07 });
    const cream = lib.color('#f0e6c8', { roughness: 0.58 });
    const creamDark = lib.color('#d9cdb0', { roughness: 0.64 });
    const timber = lib.color('#7a5a3c', { roughness: 0.9 });
    const timberDark = lib.color('#4e3828', { roughness: 0.92 });
    const crust = lib.color('#c9a36a', { roughness: 0.86 });
    const crustDark = lib.color('#a07840', { roughness: 0.9 });
    const rubber = lib.color('#1a1c1e', { roughness: 0.92 });
    const steel = lib.color('#b7bcc0', { roughness: 0.4, metalness: 0.55 });
    const glass = lib.color('#243038', { roughness: 0.2, metalness: 0.14 });

    addBox(root, wet, 0, 0, 0, 8.2, 0.04, 3.9);
    addBox(root, wet, 0.6, 0.04, 0.4, 2.4, 0.008, 0.35);

    const wheel = (x: number, z: number): void => {
      addCyl(rubber, x, 0.36, z, 0.32, 0.18, 10, 'z');
      addCyl(steel, x, 0.36, z, 0.12, 0.19, 8, 'z');
    };
    wheel(1.35, 1.15);
    wheel(1.35, 2.75);
    wheel(4.55, 1.15);
    wheel(4.55, 2.75);

    addBox(root, creamDark, 0.85, 0.4, 1.05, 1.05, 0.4, 0.42);
    addBox(root, creamDark, 0.85, 0.4, 2.45, 1.05, 0.4, 0.42);
    addBox(root, creamDark, 3.9, 0.4, 1.02, 1.3, 0.42, 0.45);
    addBox(root, creamDark, 3.9, 0.4, 2.45, 1.3, 0.42, 0.45);

    addBox(root, cream, 0.55, 0.48, 1.22, 1.7, 0.55, 1.5);
    addBox(root, creamDark, 0.7, 1.0, 1.32, 1.35, 0.72, 1.3);
    addBox(root, glass, 0.62, 1.12, 1.4, 0.05, 0.42, 1.14);
    addBox(root, glass, 0.85, 1.15, 1.2, 0.7, 0.38, 0.04);
    addBox(root, glass, 0.85, 1.15, 2.7, 0.7, 0.38, 0.04);
    addBox(root, steel, 0.42, 0.42, 1.35, 0.12, 0.14, 1.25);

    addBox(root, cream, 2.15, 0.5, 1.12, 3.5, 0.1, 1.7);
    addBox(root, cream, 2.15, 0.6, 1.08, 3.5, 1.85, 0.08);
    addBox(root, cream, 2.15, 0.6, 2.78, 3.5, 1.85, 0.08);
    addBox(root, cream, 2.15, 2.38, 1.12, 3.5, 0.1, 1.7);
    addBox(root, creamDark, 2.15, 0.6, 1.16, 0.08, 1.8, 1.62);
    addBox(root, timberDark, 5.55, 0.58, 1.12, 0.08, 1.82, 0.08);
    addBox(root, timberDark, 5.55, 0.58, 2.74, 0.08, 1.82, 0.08);
    addBox(root, timberDark, 5.55, 2.28, 1.12, 0.08, 0.1, 1.7);

    addBox(root, timber, 2.45, 0.62, 1.28, 0.08, 1.7, 0.08);
    addBox(root, timber, 2.45, 0.62, 2.55, 0.08, 1.7, 0.08);
    addBox(root, timber, 5.15, 0.62, 1.28, 0.08, 1.7, 0.08);
    addBox(root, timber, 5.15, 0.62, 2.55, 0.08, 1.7, 0.08);
    const shelfY = [0.78, 1.18, 1.58, 1.95];
    for (const y of shelfY) {
      addBox(root, timber, 2.5, y, 1.32, 2.7, 0.04, 1.28);
      for (let i = 0; i < 6; i += 1) {
        const loaf = i % 2 === 0 ? crust : crustDark;
        addBox(root, loaf, 2.65 + i * 0.4, y + 0.04, 1.45, 0.28, 0.1, 0.12);
        addBox(root, loaf, 2.7 + i * 0.4, y + 0.04, 2.15, 0.26, 0.09, 0.11);
      }
    }

    const leftDoor = new THREE.Group();
    addBox(leftDoor, cream, 0, 0, 0, 0.05, 1.72, 0.78);
    addBox(leftDoor, creamDark, 0.03, 0.16, 0.08, 0.02, 1.4, 0.6);
    addBox(leftDoor, steel, 0.04, 0.85, 0.62, 0.04, 0.08, 0.1);
    leftDoor.position.set(5.62, 0.58, 1.18);
    leftDoor.rotation.y = 1.15;
    root.add(leftDoor);

    const rightDoor = new THREE.Group();
    addBox(rightDoor, cream, -0.05, 0, -0.78, 0.05, 1.72, 0.78);
    addBox(rightDoor, creamDark, -0.05, 0.16, -0.68, 0.02, 1.4, 0.6);
    addBox(rightDoor, steel, -0.06, 0.85, -0.72, 0.03, 0.08, 0.1);
    rightDoor.position.set(5.62, 0.58, 2.76);
    rightDoor.rotation.y = -1.15;
    root.add(rightDoor);

    addBox(root, steel, 5.78, 0.04, 1.5, 0.62, 0.08, 1.0);
    addBox(root, steel, 5.84, 0.12, 1.58, 0.5, 0.06, 0.84);
    addBox(root, timber, 5.9, 0.18, 1.7, 0.38, 0.04, 0.6);
    return root;
  },
};
