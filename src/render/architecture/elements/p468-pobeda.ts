import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p468-pobeda',
  name: 'Pobeda',
  place: 'Moscow parade',
  footprint: { w: 7.8, d: 4.0 },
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

    const wet = lib.color('#41484e', { roughness: 0.34, metalness: 0.08 });
    const sheen = lib.color('#6d767c', { roughness: 0.24, metalness: 0.12 });
    const granite = lib.color('#8b877f', { roughness: 0.9 });
    const graniteDark = lib.color('#5e5b56', { roughness: 0.88 });
    const pale = lib.color('#ddd6c6', { roughness: 0.52, metalness: 0.06 });
    const paleDust = lib.color('#c9c2b2', { roughness: 0.62 });
    const chrome = lib.color('#d5dadd', { roughness: 0.28, metalness: 0.74 });
    const glass = lib.color('#243038', { roughness: 0.2, metalness: 0.16 });
    const rubber = lib.color('#1c1e20', { roughness: 0.92 });
    const lamp = lib.color('#f3efe4', { roughness: 0.4 });

    addBox(root, wet, 0, 0, 0, 7.8, 0.04, 4.0);
    addBox(root, sheen, 0.5, 0.04, 2.6, 3.5, 0.006, 0.35);
    addBox(root, granite, 0.2, 0.04, 0.12, 7.4, 0.14, 0.32);
    addBox(root, graniteDark, 0.2, 0.18, 0.12, 7.4, 0.035, 0.06);
    addBox(root, wet, 0.4, 0.04, 0.5, 6.6, 0.008, 0.18);

    const wheel = (x: number, z: number): void => {
      addCyl(rubber, x, 0.36, z, 0.32, 0.32, 0.18, 12, 'z');
      addCyl(chrome, x, 0.36, z, 0.14, 0.14, 0.19, 10, 'z');
    };
    wheel(2.15, 1.05);
    wheel(2.15, 2.35);
    wheel(5.15, 1.05);
    wheel(5.15, 2.35);

    addBox(root, paleDust, 1.55, 0.4, 0.95, 1.25, 0.42, 0.48);
    addBox(root, paleDust, 1.55, 0.4, 2.15, 1.25, 0.42, 0.48);
    addBox(root, paleDust, 4.55, 0.4, 0.92, 1.3, 0.44, 0.5);
    addBox(root, paleDust, 4.55, 0.4, 2.16, 1.3, 0.44, 0.5);

    addBox(root, pale, 1.7, 0.48, 1.12, 1.15, 0.4, 1.35);
    addBox(root, pale, 2.55, 0.44, 1.02, 2.15, 0.66, 1.55);
    addBox(root, pale, 2.85, 1.05, 1.18, 1.55, 0.28, 1.22);
    addBox(root, paleDust, 2.7, 1.28, 1.32, 1.35, 0.16, 0.95);
    addBox(root, pale, 4.45, 1.02, 1.22, 0.55, 0.22, 1.15);
    addBox(root, pale, 4.55, 0.62, 1.1, 1.15, 0.32, 1.4);
    addCyl(pale, 5.78, 0.8, 1.7, 0.32, 0.32, 0.95, 12, 'z');
    addBox(root, chrome, 6.02, 0.46, 1.28, 0.12, 0.12, 1.05);
    addBox(root, chrome, 1.48, 0.4, 1.2, 0.12, 0.12, 1.2);

    addBox(root, glass, 4.35, 1.02, 1.22, 0.05, 0.28, 1.15);
    addBox(root, glass, 2.95, 1.0, 1.0, 0.7, 0.26, 0.04);
    addBox(root, glass, 3.85, 1.0, 1.0, 0.45, 0.26, 0.04);
    addBox(root, glass, 2.95, 1.0, 2.55, 0.7, 0.26, 0.04);
    addBox(root, glass, 3.85, 1.0, 2.55, 0.45, 0.26, 0.04);
    addBox(root, glass, 2.15, 0.95, 2.52, 0.55, 0.22, 0.04);

    addBox(root, lamp, 5.85, 0.7, 1.22, 0.08, 0.1, 0.16);
    addBox(root, lamp, 5.85, 0.7, 2.22, 0.08, 0.1, 0.16);
    addBox(root, chrome, 2.7, 0.72, 1.0, 0.55, 0.03, 0.03);
    addBox(root, chrome, 3.9, 0.72, 2.56, 0.08, 0.04, 0.03);
    addBox(root, paleDust, 3.55, 0.44, 1.75, 0.03, 0.5, 0.03);
    return root;
  },
};
