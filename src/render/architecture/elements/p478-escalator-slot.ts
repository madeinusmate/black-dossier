import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p478-escalator-slot',
  name: 'Escalator slot',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 4.8, d: 7.0 },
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

    const stone = lib.color('#6a6862', { roughness: 0.9 });
    const shaft = lib.color('#14161a', { roughness: 0.95 });
    const frame = lib.color('#6a7076', { roughness: 0.42, metalness: 0.5 });
    const door = lib.color('#2c3a34', { roughness: 0.7 });
    const step = lib.color('#8d939a', { roughness: 0.38, metalness: 0.62 });
    const riser = lib.color('#5c636a', { roughness: 0.48, metalness: 0.5 });
    const skirt = lib.color('#3a4046', { roughness: 0.5, metalness: 0.45 });
    const socket = lib.color('#2a2c30', { roughness: 0.6, metalness: 0.3 });
    const lamp = lib.color('#ffe6c2', {
      roughness: 0.28,
      metalness: 0.05,
      emissive: '#ffb25a',
      emissiveIntensity: 1.15,
    });

    add(stone, 0, 0, 0, 4.8, 0.05, 7.0);
    add(shaft, 0.28, 0.05, 0.55, 0.22, 3.25, 6.15);
    add(shaft, 4.22, 0.05, 0.55, 0.22, 3.25, 6.15);
    add(shaft, 0.28, 0.05, 6.52, 4.16, 3.25, 0.28);
    add(shaft, 0.5, 3.12, 0.75, 3.72, 0.14, 5.75);
    add(shaft, 0.55, 0.05, 0.7, 3.62, 0.04, 5.75);
    add(shaft, 0.55, 2.62, 5.6, 3.6, 0.5, 0.9);

    add(frame, 1.15, 0.05, 0.16, 0.12, 2.55, 0.18);
    add(frame, 3.4, 0.05, 0.16, 0.12, 2.55, 0.18);
    add(frame, 1.15, 2.55, 0.16, 2.37, 0.16, 0.18);
    add(frame, 1.27, 0.05, 0.2, 2.13, 0.06, 0.14);
    add(door, 1.02, 0.08, 0.04, 0.08, 2.35, 0.68);
    add(frame, 1.0, 1.15, 0.02, 0.06, 0.1, 0.08);

    add(step, 1.48, 0.1, 0.82, 1.68, 0.04, 0.28);
    for (let i = 0; i < 10; i += 1) {
      const treadY = 0.22 + i * 0.24;
      const treadZ = 1.12 + i * 0.45;
      add(step, 1.5, treadY, treadZ, 1.65, 0.07, 0.3);
      add(step, 1.5, treadY + 0.07, treadZ, 1.65, 0.012, 0.05);
      add(skirt, 1.38, treadY - 0.02, treadZ, 0.08, 0.28, 0.3);
      add(skirt, 3.18, treadY - 0.02, treadZ, 0.08, 0.28, 0.3);
      add(frame, 1.28, treadY + 0.55, treadZ, 0.045, 0.04, 0.34);
      add(frame, 3.26, treadY + 0.55, treadZ, 0.045, 0.04, 0.34);
      if (i === 0) {
        add(riser, 1.5, 0.09, treadZ, 1.65, 0.13, 0.045);
      } else {
        add(riser, 1.5, treadY - 0.17, treadZ, 1.65, 0.17, 0.045);
      }
    }

    for (let i = 0; i < 7; i += 1) {
      const y = 0.98 + i * 0.24;
      const z = 1.35 + i * 0.45;
      add(socket, 3.32, y - 0.02, z - 0.02, 0.14, 0.1, 0.18);
      add(lamp, 3.34, y, z, 0.09, 0.05, 0.12);
    }

    return group;
  },
};
