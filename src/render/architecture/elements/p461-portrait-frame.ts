import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p461-portrait-frame',
  name: 'Portrait frame',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 5.2, d: 2.7 },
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

    const wet = lib.color('#3e454c', { roughness: 0.38, metalness: 0.06 });
    const granite = lib.color('#8b877f', { roughness: 0.92 });
    const graniteDark = lib.color('#5e5b56', { roughness: 0.88 });
    const plaster = lib.color('#e7e0d2', { roughness: 0.94 });
    const plasterStain = lib.color('#cfc6b4', { roughness: 0.96 });
    const timber = lib.color('#6d5138', { roughness: 0.88 });
    const timberDark = lib.color('#4a3426', { roughness: 0.9 });
    const canvas = lib.color('#efe6d2', { roughness: 0.82 });
    const skin = lib.color('#d7a07a', { roughness: 0.78 });
    const skinDeep = lib.color('#b97858', { roughness: 0.8 });
    const hair = lib.color('#2c241c', { roughness: 0.9 });
    const ink = lib.color('#1a1614', { roughness: 0.7 });
    const cloth = lib.color('#a31d24', { roughness: 0.96 });
    const clothDeep = lib.color('#7e151b', { roughness: 0.97 });
    const wire = lib.color('#8d9296', { roughness: 0.45, metalness: 0.55 });

    addBox(root, wet, 0, 0, 0, 5.2, 0.04, 2.7);
    addBox(root, granite, 0.15, 0.04, 0.2, 4.9, 0.05, 2.3);
    addBox(root, graniteDark, 0.15, 0.09, 1.15, 4.9, 0.008, 0.04);
    addBox(root, wet, 0.4, 0.09, 0.35, 1.4, 0.006, 0.7);

    addBox(root, plaster, 0.25, 0.09, 1.92, 4.7, 4.45, 0.52);
    addBox(root, plasterStain, 0.7, 2.4, 1.88, 0.9, 0.55, 0.04);
    addBox(root, plasterStain, 3.4, 1.3, 1.88, 0.55, 0.8, 0.04);
    addBox(root, granite, 0.2, 0.09, 1.78, 4.8, 0.28, 0.7);
    addBox(root, graniteDark, 0.2, 0.37, 1.78, 4.8, 0.06, 0.12);

    addBox(root, timberDark, 1.02, 0.18, 1.66, 0.16, 3.92, 0.16);
    addBox(root, timberDark, 3.92, 0.18, 1.66, 0.16, 3.92, 0.16);
    addBox(root, timber, 1.02, 3.94, 1.64, 3.06, 0.16, 0.18);
    addBox(root, timber, 1.02, 0.18, 1.68, 3.06, 0.14, 0.14);
    addBox(root, timber, 1.22, 0.36, 1.6, 0.08, 3.52, 0.1);
    addBox(root, timber, 3.8, 0.36, 1.6, 0.08, 3.52, 0.1);
    addBox(root, timber, 1.22, 3.76, 1.58, 2.66, 0.1, 0.12);
    addBox(root, timber, 1.22, 0.36, 1.6, 2.66, 0.08, 0.1);

    addBox(root, canvas, 1.38, 0.5, 1.74, 2.34, 3.18, 0.03);
    addBox(root, hair, 1.72, 2.78, 1.66, 1.66, 0.72, 0.07);
    addBox(root, skin, 1.88, 2.48, 1.64, 1.34, 0.38, 0.06);
    addBox(root, skin, 1.68, 1.82, 1.63, 1.74, 0.7, 0.07);
    addBox(root, skinDeep, 1.92, 1.38, 1.64, 1.26, 0.48, 0.06);
    addBox(root, ink, 2.02, 2.28, 1.58, 0.26, 0.1, 0.04);
    addBox(root, ink, 2.78, 2.28, 1.58, 0.26, 0.1, 0.04);
    addBox(root, skinDeep, 2.38, 1.96, 1.56, 0.2, 0.36, 0.05);
    addBox(root, ink, 2.18, 1.62, 1.58, 0.5, 0.07, 0.03);
    addBox(root, skinDeep, 1.62, 2.05, 1.64, 0.1, 0.28, 0.05);
    addBox(root, skinDeep, 3.18, 2.05, 1.64, 0.1, 0.28, 0.05);

    addSpan(wire, 1.1, 4.02, 1.7, 0.38, 0.14, 0.32, 0.012);
    addSpan(wire, 4.0, 4.02, 1.7, 4.78, 0.14, 0.36, 0.012);
    addSpan(wire, 1.1, 3.98, 1.82, 0.48, 3.15, 2.12, 0.01);
    addSpan(wire, 4.0, 3.98, 1.82, 4.62, 3.2, 2.16, 0.01);
    addBox(root, wire, 0.3, 0.1, 0.24, 0.16, 0.06, 0.16);
    addBox(root, wire, 4.68, 0.1, 0.28, 0.16, 0.06, 0.16);
    addBox(root, timberDark, 0.34, 0.16, 0.28, 0.08, 0.16, 0.08);
    addBox(root, timberDark, 4.72, 0.16, 0.32, 0.08, 0.16, 0.08);

    addBox(root, cloth, 1.7, 0.1, 1.42, 0.7, 0.16, 0.08);
    addBox(root, clothDeep, 2.35, 0.08, 1.38, 0.55, 0.12, 0.1);
    addBox(root, cloth, 2.85, 0.12, 1.46, 0.4, 0.18, 0.06);
    return root;
  },
};
