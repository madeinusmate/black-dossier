import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p471-panel-canopy',
  name: 'Panel canopy',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 4.8, d: 3.6 },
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
    const plaster = lib.color('#e6dfd0', { roughness: 0.93 });
    const plasterDark = lib.color('#d2cbb8', { roughness: 0.94 });
    const concrete = lib.color('#b7b3ab', { roughness: 0.9 });
    const concreteRaw = lib.color('#9e9a92', { roughness: 0.94 });
    const door = lib.color('#6a5340', { roughness: 0.84 });
    const doorDark = lib.color('#3f3024', { roughness: 0.88 });
    const matte = lib.color('#5c4634', { roughness: 0.96 });
    const bulb = lib.color('#ffe6c2', { roughness: 0.32, emissive: '#ffb15a', emissiveIntensity: 0.9 });
    const socket = lib.color('#c8ccd0', { roughness: 0.4, metalness: 0.45 });

    addBox(root, wet, 0, 0, 0, 4.8, 0.04, 3.6);
    addBox(root, wet, 1.4, 0.04, 0.4, 1.6, 0.008, 0.7);
    addBox(root, plaster, 0.15, 0.04, 2.45, 4.5, 3.35, 0.85);
    addBox(root, plasterDark, 1.55, 0.04, 2.4, 0.08, 2.15, 0.08);
    addBox(root, plasterDark, 2.85, 0.04, 2.4, 0.08, 2.15, 0.08);
    addBox(root, plasterDark, 1.55, 2.12, 2.4, 1.38, 0.1, 0.08);
    addBox(root, door, 1.7, 0.12, 2.38, 1.1, 1.95, 0.06);
    addBox(root, doorDark, 1.84, 0.4, 2.34, 0.82, 0.7, 0.03);
    addBox(root, doorDark, 1.84, 1.2, 2.34, 0.82, 0.65, 0.03);
    addBox(root, socket, 2.68, 1.05, 2.32, 0.06, 0.08, 0.04);

    addBox(root, concrete, 1.15, 2.28, 0.72, 2.2, 0.07, 1.8);
    addBox(root, concreteRaw, 1.15, 2.26, 0.72, 2.2, 0.02, 0.08);
    addBox(root, concreteRaw, 1.4, 2.05, 2.15, 0.16, 0.23, 0.28);
    addBox(root, concreteRaw, 2.95, 2.05, 2.15, 0.16, 0.23, 0.28);

    addCyl(socket, 2.25, 2.16, 1.55, 0.012, 0.24, 6, 'y');
    addBox(root, socket, 2.18, 2.08, 1.48, 0.14, 0.06, 0.14);
    const glow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 10, 8)), bulb);
    glow.position.set(2.25, 2.02, 1.55);
    glow.castShadow = true;
    root.add(glow);

    addBox(root, concrete, 1.45, 0.04, 1.55, 1.6, 0.14, 0.7);
    addBox(root, concreteRaw, 1.45, 0.18, 1.55, 1.6, 0.025, 0.08);
    addBox(root, matte, 1.7, 0.04, 1.05, 0.85, 0.025, 0.42);
    addBox(root, matte, 1.82, 0.065, 1.12, 0.6, 0.012, 0.28);
    return root;
  },
};
