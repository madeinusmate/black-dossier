import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p466-confetti',
  name: 'Confetti',
  place: 'Moscow parade',
  footprint: { w: 6.4, d: 5.2 },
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
    const scrap = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      tilt: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.rotation.z = tilt;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    const wet = lib.color('#3a4348', { roughness: 0.34, metalness: 0.08 });
    const wetDeep = lib.color('#2c3438', { roughness: 0.3, metalness: 0.1 });
    const granite = lib.color('#8d8982', { roughness: 0.9 });
    const graniteDark = lib.color('#6a6660', { roughness: 0.92 });
    const red = lib.color('#c43238', { roughness: 0.86 });
    const redDeep = lib.color('#8e1820', { roughness: 0.9 });
    const paper = lib.color('#f7f4ee', { roughness: 0.8 });
    const paperWarm = lib.color('#e7e0d0', { roughness: 0.84 });
    const iron = lib.color('#4a4e52', { roughness: 0.55, metalness: 0.4 });

    addBox(root, wetDeep, 0, 0, 0, 6.4, 0.035, 5.2);
    addBox(root, wet, 0.3, 0.035, 0.4, 2.2, 0.006, 1.1);
    addBox(root, wet, 3.4, 0.035, 3.6, 1.8, 0.006, 0.7);

    for (let col = 0; col < 4; col += 1) {
      for (let row = 0; row < 4; row += 1) {
        if (col === 3 && row === 2) continue;
        const x = 0.22 + col * 1.5;
        const z = 0.22 + row * 1.22;
        addBox(root, (col + row) % 2 === 0 ? granite : graniteDark, x, 0.035, z, 1.4, 0.055, 1.12);
      }
    }

    const reds = [red, redDeep];
    const whites = [paper, paperWarm];
    const jointsX = [1.62, 3.12, 4.62];
    for (let i = 0; i < jointsX.length; i += 1) {
      const jx = jointsX[i] ?? 0;
      scrap(reds[i % 2] ?? red, jx, 0.09, 0.55 + i * 0.35, 0.07, 0.012, 0.16, 0.35);
      scrap(whites[i % 2] ?? paper, jx - 0.01, 0.09, 2.15, 0.08, 0.01, 0.12, -0.5);
      scrap(i % 2 === 0 ? paper : red, jx, 0.09, 3.55, 0.06, 0.014, 0.18, 0.2);
    }
    const jointsZ = [1.34, 2.56, 3.78];
    for (let i = 0; i < jointsZ.length; i += 1) {
      const jz = jointsZ[i] ?? 0;
      scrap(i % 2 === 0 ? red : paper, 0.45 + i * 0.4, 0.09, jz, 0.16, 0.01, 0.07, 0.15);
      scrap(i % 2 === 0 ? paperWarm : redDeep, 2.4, 0.095, jz, 0.14, 0.012, 0.06, -0.4);
      scrap(i % 2 === 0 ? redDeep : paper, 4.85, 0.09, jz, 0.12, 0.01, 0.07, 0.55);
    }
    scrap(red, 1.6, 0.1, 1.32, 0.1, 0.008, 0.08, 0.8);
    scrap(paper, 3.1, 0.1, 2.54, 0.09, 0.01, 0.11, -0.7);
    scrap(redDeep, 4.58, 0.095, 3.76, 0.11, 0.012, 0.07, 0.25);

    addBox(root, wetDeep, 4.78, 0.02, 2.7, 0.95, 0.03, 0.7);
    addBox(root, iron, 4.72, 0.05, 2.64, 1.08, 0.04, 0.08);
    addBox(root, iron, 4.72, 0.05, 3.32, 1.08, 0.04, 0.08);
    addBox(root, iron, 4.72, 0.05, 2.64, 0.08, 0.04, 0.76);
    addBox(root, iron, 5.72, 0.05, 2.64, 0.08, 0.04, 0.76);
    for (let i = 0; i < 5; i += 1) {
      addBox(root, iron, 4.88, 0.07, 2.78 + i * 0.1, 0.76, 0.02, 0.035);
    }
    scrap(paper, 4.85, 0.1, 2.66, 0.1, 0.01, 0.08, 0.4);
    scrap(red, 5.45, 0.1, 3.28, 0.12, 0.012, 0.06, -0.3);
    return root;
  },
};
