import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p482-militia-booth',
  name: 'Militia booth',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 3.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const add = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const floor = lib.color('#6a6560', { roughness: 0.9 });
    const frame = lib.color('#4a5864', { roughness: 0.55, metalness: 0.35 });
    const glass = lib.color('#9eb4c4', { roughness: 0.12, metalness: 0.2 });
    const back = lib.color('#3d4a54', { roughness: 0.7 });
    const roof = lib.color('#3a4650', { roughness: 0.62, metalness: 0.25 });
    const shelf = lib.color('#6e5a40', { roughness: 0.84 });
    const phone = lib.color('#1c1c1c', { roughness: 0.45, metalness: 0.25 });
    const hook = lib.color('#c4c8cc', { roughness: 0.35, metalness: 0.65 });
    const bulb = lib.color('#fff1d2', {
      roughness: 0.22,
      metalness: 0.04,
      emissive: '#ffc56a',
      emissiveIntensity: 1.05,
    });
    const socket = lib.color('#2a2a2a', { roughness: 0.55 });

    add(floor, 0.42, 0, 0.38, 2.3, 0.1, 2.05);
    add(frame, 0.42, 0.1, 0.38, 0.08, 2.02, 0.08);
    add(frame, 2.64, 0.1, 0.38, 0.08, 2.02, 0.08);
    add(frame, 0.42, 0.1, 2.32, 0.08, 2.02, 0.08);
    add(frame, 2.64, 0.1, 2.32, 0.08, 2.02, 0.08);
    add(back, 0.5, 0.1, 2.28, 2.14, 2.0, 0.08);
    add(frame, 0.42, 0.1, 0.46, 0.06, 0.4, 1.82);
    add(frame, 2.66, 0.1, 0.46, 0.06, 0.4, 1.82);
    add(glass, 0.44, 0.5, 0.5, 0.035, 1.45, 1.75);
    add(glass, 2.66, 0.5, 0.5, 0.035, 1.45, 1.75);
    add(glass, 0.52, 0.5, 0.4, 0.55, 1.45, 0.04);
    add(glass, 1.95, 0.5, 0.4, 0.65, 1.45, 0.04);
    add(frame, 0.5, 0.5, 0.38, 0.58, 0.05, 0.05);
    add(frame, 1.93, 0.5, 0.38, 0.68, 0.05, 0.05);
    add(frame, 1.05, 0.12, 0.08, 0.07, 1.9, 0.62);
    add(frame, 1.02, 1.05, 0.06, 0.08, 0.08, 0.08);

    add(roof, 0.3, 2.12, 0.26, 2.55, 0.1, 2.28);
    add(roof, 0.38, 2.22, 0.34, 2.4, 0.05, 2.12);
    add(socket, 1.42, 1.98, 1.15, 0.08, 0.14, 0.08);
    add(bulb, 1.4, 1.84, 1.13, 0.12, 0.12, 0.12);
    add(socket, 1.44, 2.08, 1.16, 0.03, 0.06, 0.03);

    add(shelf, 1.18, 1.05, 1.72, 0.72, 0.04, 0.38);
    add(shelf, 1.22, 0.85, 1.74, 0.04, 0.2, 0.04);
    add(shelf, 1.82, 0.85, 1.74, 0.04, 0.2, 0.04);
    add(phone, 1.38, 1.09, 1.84, 0.18, 0.05, 0.14);
    add(phone, 1.4, 1.14, 1.86, 0.05, 0.04, 0.1);
    add(phone, 1.36, 1.18, 1.84, 0.07, 0.07, 0.07);
    add(phone, 1.52, 1.18, 1.9, 0.07, 0.07, 0.07);
    add(phone, 1.4, 1.2, 1.86, 0.16, 0.035, 0.045);

    add(hook, 0.52, 1.32, 1.15, 0.04, 0.14, 0.08);
    add(hook, 0.54, 1.3, 1.17, 0.12, 0.03, 0.04);

    return group;
  },
};
