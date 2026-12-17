import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p462-roof-flag',
  name: 'Roof flag',
  place: 'Moscow parade',
  footprint: { w: 6.6, d: 3.4 },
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
    const addSpan = (
      mat: THREE.Material,
      x0: number,
      y0: number,
      z0: number,
      x1: number,
      y1: number,
      z1: number,
      r: number,
    ): void => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dz = z1 - z0;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 5)), mat);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };

    const plaster = lib.color('#e4ddd0', { roughness: 0.94 });
    const plasterDark = lib.color('#cfc6b6', { roughness: 0.95 });
    const granite = lib.color('#8a8680', { roughness: 0.9 });
    const wet = lib.color('#4a5258', { roughness: 0.4, metalness: 0.05 });
    const timber = lib.color('#6b4e36', { roughness: 0.88 });
    const timberDark = lib.color('#3f2e22', { roughness: 0.9 });
    const cloth = lib.color('#b11f28', { roughness: 0.94 });
    const clothDeep = lib.color('#8c1820', { roughness: 0.96 });
    const clothBright = lib.color('#c43238', { roughness: 0.9 });
    const gold = lib.color('#c6a15a', { roughness: 0.42, metalness: 0.62 });
    const stay = lib.color('#9aa0a4', { roughness: 0.4, metalness: 0.5 });

    addBox(root, wet, 0, 0, 0, 6.6, 0.04, 3.4);
    addBox(root, plaster, 0.25, 0.04, 1.85, 2.7, 2.35, 1.25);
    addBox(root, plasterDark, 0.25, 0.9, 1.8, 2.7, 0.08, 0.06);
    addBox(root, plasterDark, 1.4, 1.5, 1.8, 0.7, 0.5, 0.05);
    addBox(root, wet, 0.4, 0.5, 1.78, 0.35, 1.4, 0.03);
    addBox(root, granite, 0.18, 2.39, 1.35, 2.85, 0.18, 1.85);
    addBox(root, granite, 0.18, 2.57, 1.35, 2.85, 0.16, 0.16);
    addBox(root, wet, 0.4, 2.57, 1.52, 1.6, 0.012, 0.9);

    addBox(root, timberDark, 0.95, 2.57, 1.48, 0.28, 0.08, 0.28);
    addBox(root, timber, 1.04, 2.65, 1.56, 0.12, 1.28, 0.12);
    addBox(root, timberDark, 1.0, 3.9, 1.52, 0.2, 0.08, 0.2);

    addBox(root, clothDeep, 1.0, 3.28, 0.52, 0.42, 0.5, 1.14);
    addBox(root, cloth, 1.28, 3.22, 0.58, 4.15, 0.32, 0.06);
    addBox(root, clothBright, 1.32, 2.88, 0.62, 4.05, 0.3, 0.055);
    addBox(root, clothDeep, 1.36, 2.52, 0.56, 3.95, 0.32, 0.06);
    addBox(root, cloth, 1.4, 2.16, 0.64, 3.82, 0.3, 0.05);
    addBox(root, clothBright, 1.44, 1.82, 0.58, 3.7, 0.28, 0.06);
    addBox(root, clothDeep, 1.5, 1.5, 0.62, 3.45, 0.28, 0.05);
    addBox(root, cloth, 1.28, 3.5, 0.6, 0.08, 0.08, 0.55);

    for (let i = 0; i < 16; i += 1) {
      addBox(root, gold, 1.55 + i * 0.21, 1.28, 0.57, 0.06, 0.22, 0.045);
    }
    const flyX = [5.4, 5.34, 5.28, 5.2, 5.1, 4.92];
    const flyY = [3.22, 2.88, 2.52, 2.16, 1.82, 1.5];
    for (let i = 0; i < flyX.length; i += 1) {
      addBox(root, gold, flyX[i] ?? 0, flyY[i] ?? 0, 0.56, 0.08, 0.26, 0.07);
    }

    addSpan(stay, 1.12, 3.88, 1.64, 0.42, 2.62, 2.55, 0.012);
    addBox(root, stay, 0.34, 2.56, 2.46, 0.14, 0.08, 0.16);
    return root;
  },
};
