import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p463-horn-cluster',
  name: 'Horn cluster',
  place: 'Moscow parade',
  footprint: { w: 3.6, d: 2.3 },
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

    const wet = lib.color('#455055', { roughness: 0.42, metalness: 0.05 });
    const granite = lib.color('#8d8982', { roughness: 0.92 });
    const graniteDark = lib.color('#5c5954', { roughness: 0.88 });
    const steel = lib.color('#8e9498', { roughness: 0.38, metalness: 0.62 });
    const steelDark = lib.color('#5c6266', { roughness: 0.48, metalness: 0.5 });
    const horn = lib.color('#9aa0a4', { roughness: 0.55, metalness: 0.28 });
    const throat = lib.color('#6a7074', { roughness: 0.5, metalness: 0.35 });
    const conduit = lib.color('#4e5458', { roughness: 0.46, metalness: 0.4 });

    addBox(root, wet, 0, 0, 0, 3.6, 0.04, 2.3);
    addBox(root, granite, 0.55, 0.04, 0.4, 1.35, 0.28, 1.45);
    addBox(root, graniteDark, 0.55, 0.32, 0.4, 1.35, 0.05, 0.08);
    addBox(root, wet, 0.7, 0.04, 0.15, 0.9, 0.012, 0.22);

    addBox(root, steelDark, 0.95, 0.37, 0.85, 0.22, 1.15, 0.22);
    addBox(root, steel, 1.05, 1.35, 0.55, 0.7, 0.08, 1.2);
    addBox(root, steel, 1.02, 1.43, 0.62, 0.1, 0.55, 0.1);
    addBox(root, steel, 1.02, 1.43, 1.55, 0.1, 0.55, 0.1);
    addBox(root, steelDark, 1.15, 1.22, 0.95, 0.55, 0.08, 0.45);
    addBox(root, steel, 1.08, 1.68, 0.82, 0.72, 0.08, 0.84);
    addBox(root, steel, 1.08, 1.96, 0.92, 0.72, 0.08, 0.48);

    const seats: Array<[number, number]> = [
      [1.42, 0.72],
      [1.42, 1.32],
      [1.76, 0.98],
      [1.76, 1.52],
      [2.05, 1.12],
    ];
    for (const [y, z] of seats) {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.04, 0.78, 8)), horn);
      mesh.rotation.z = -Math.PI / 2;
      mesh.position.set(1.9, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      addCyl(throat, 1.55, y, z, 0.045, 0.045, 0.18, 8, 'x');
    }

    addCyl(conduit, 1.12, 0.85, 1.05, 0.045, 0.045, 1.15, 7, 'y');
    addCyl(conduit, 0.7, 0.14, 1.05, 0.04, 0.04, 0.9, 7, 'x');
    addBox(root, conduit, 1.02, 0.08, 0.98, 0.14, 0.12, 0.14);
    addBox(root, steelDark, 0.22, 0.08, 0.96, 0.16, 0.1, 0.18);
    return root;
  },
};
