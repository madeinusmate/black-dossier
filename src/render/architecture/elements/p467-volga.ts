import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p467-volga',
  name: 'Volga',
  place: 'Moscow parade',
  footprint: { w: 10.2, d: 4.4 },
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

    const wet = lib.color('#3a4248', { roughness: 0.32, metalness: 0.1 });
    const wetDeep = lib.color('#2a3136', { roughness: 0.4, metalness: 0.06 });
    const sheen = lib.color('#6a737a', { roughness: 0.22, metalness: 0.14 });
    const black = lib.color('#141618', { roughness: 0.42, metalness: 0.12 });
    const blackSoft = lib.color('#23262a', { roughness: 0.5, metalness: 0.08 });
    const chrome = lib.color('#e4e8ea', { roughness: 0.22, metalness: 0.86 });
    const glass = lib.color('#1a242c', { roughness: 0.18, metalness: 0.2 });
    const curtain = lib.color('#efe6d4', { roughness: 0.9 });
    const curtainFold = lib.color('#d9d0bc', { roughness: 0.92 });
    const cloth = lib.color('#b4232a', { roughness: 0.94 });
    const rubber = lib.color('#1a1c1e', { roughness: 0.92 });
    const lamp = lib.color('#f4f0e4', { roughness: 0.35 });

    addBox(root, wet, 0, 0, 0, 10.2, 0.045, 4.4);
    addBox(root, sheen, 0.4, 0.045, 0.35, 4.2, 0.006, 0.28);
    addBox(root, sheen, 5.6, 0.045, 3.5, 3.4, 0.006, 0.22);
    addBox(root, wetDeep, 1.3, 0.045, 1.25, 7.2, 0.008, 1.9);

    const wheel = (x: number, z: number): void => {
      addCyl(rubber, x, 0.385, z, 0.34, 0.2, 12, 'z');
      addCyl(chrome, x, 0.385, z, 0.16, 0.21, 10, 'z');
      addCyl(black, x, 0.385, z, 0.06, 0.22, 8, 'z');
    };
    wheel(2.4, 1.4);
    wheel(2.4, 3.0);
    wheel(7.2, 1.4);
    wheel(7.2, 3.0);

    addBox(root, black, 1.55, 0.42, 1.32, 1.7, 0.48, 0.55);
    addBox(root, black, 1.55, 0.42, 2.55, 1.7, 0.48, 0.55);
    addBox(root, black, 6.35, 0.42, 1.28, 1.7, 0.5, 0.58);
    addBox(root, black, 6.35, 0.42, 2.56, 1.7, 0.5, 0.58);

    addBox(root, chrome, 1.18, 0.32, 1.38, 0.16, 0.16, 1.66);
    addBox(root, chrome, 8.22, 0.32, 1.32, 0.18, 0.18, 1.78);
    addBox(root, black, 1.32, 0.5, 1.5, 2.15, 0.46, 1.42);
    addBox(root, blackSoft, 1.45, 0.9, 1.62, 1.7, 0.16, 1.18);
    addBox(root, black, 3.25, 0.46, 1.42, 2.85, 0.7, 1.58);
    addBox(root, black, 3.5, 1.12, 1.58, 2.35, 0.4, 1.26);
    addBox(root, black, 5.85, 0.68, 1.5, 2.4, 0.3, 1.42);
    addBox(root, blackSoft, 6.15, 0.9, 1.68, 1.55, 0.1, 1.06);

    addBox(root, glass, 5.55, 1.02, 1.62, 0.06, 0.42, 1.18);
    addBox(root, glass, 3.4, 1.05, 1.68, 0.05, 0.38, 1.06);
    addBox(root, glass, 3.7, 1.02, 1.4, 0.7, 0.36, 0.04);
    addBox(root, glass, 4.6, 1.02, 1.4, 0.85, 0.36, 0.04);
    addBox(root, glass, 3.7, 1.02, 2.98, 0.7, 0.36, 0.04);
    addBox(root, glass, 4.55, 1.02, 2.98, 0.9, 0.36, 0.04);
    addBox(root, glass, 1.7, 0.98, 2.96, 1.15, 0.34, 0.04);
    addBox(root, curtain, 2.05, 1.0, 2.9, 0.42, 0.3, 0.035);
    addBox(root, curtainFold, 2.4, 1.02, 2.92, 0.1, 0.26, 0.04);

    addBox(root, chrome, 1.5, 0.78, 1.46, 6.5, 0.035, 0.03);
    addBox(root, chrome, 1.5, 0.78, 2.93, 6.5, 0.035, 0.03);
    addBox(root, chrome, 8.05, 0.62, 1.72, 0.06, 0.28, 0.98);
    for (let i = 0; i < 7; i += 1) {
      addBox(root, chrome, 8.08, 0.66, 1.8 + i * 0.12, 0.03, 0.2, 0.03);
    }
    addBox(root, lamp, 8.12, 0.58, 1.48, 0.08, 0.1, 0.16);
    addBox(root, lamp, 8.12, 0.58, 2.78, 0.08, 0.1, 0.16);
    addBox(root, chrome, 8.1, 0.56, 1.46, 0.03, 0.14, 0.2);
    addBox(root, chrome, 8.1, 0.56, 2.76, 0.03, 0.14, 0.2);

    addBox(root, chrome, 3.85, 0.7, 2.98, 0.08, 0.04, 0.03);
    addBox(root, chrome, 4.85, 0.7, 2.98, 0.08, 0.04, 0.03);
    addBox(root, blackSoft, 3.35, 0.46, 2.15, 0.025, 0.55, 0.02);
    addBox(root, blackSoft, 4.55, 0.46, 2.15, 0.025, 0.55, 0.02);

    addCyl(chrome, 6.95, 1.08, 1.42, 0.012, 0.32, 6, 'y');
    addBox(root, cloth, 6.9, 1.02, 1.26, 0.34, 0.14, 0.2);
    addBox(root, cloth, 7.12, 0.98, 1.22, 0.14, 0.08, 0.12);
    return root;
  },
};
