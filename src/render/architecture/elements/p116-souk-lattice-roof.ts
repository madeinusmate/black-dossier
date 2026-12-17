import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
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
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p116-souk-lattice-roof',
  name: 'Souk lattice roof',
  place: 'Algiers casbah',
  footprint: { w: 8, d: 4 },
  build: (lib) => {
    const group = new THREE.Group();
    const timber = lib.color('#f0e2c8', { roughness: 0.84, metalness: 0.03 });
    const timberDark = lib.color('#cbb892', { roughness: 0.88, metalness: 0.04 });
    const post = lib.color('#d7c4a2', { roughness: 0.86, metalness: 0.04 });
    const lane = lib.color('#5a5148', { roughness: 0.96, metalness: 0.02 });
    const light = lib.color('#e7d3a8', { roughness: 0.9, metalness: 0.02 });
    const stall = lib.color('#3a342e', { roughness: 0.92, metalness: 0.04 });
    const cloth = lib.color('#6a3038', { roughness: 0.88, metalness: 0.02 });
    const goods = lib.color('#2a2622', { roughness: 0.9, metalness: 0.05 });
    const bowl = lib.color('#243028', { roughness: 0.7, metalness: 0.08 });

    box(lib, group, lane, 0.15, 0, 0.2, 7.7, 0.04, 3.6);
    box(lib, group, light, 1.15, 0.04, 1.35, 0.55, 0.015, 1.15);
    box(lib, group, light, 2.55, 0.04, 1.5, 0.4, 0.015, 0.9);
    box(lib, group, light, 4.05, 0.04, 1.25, 0.7, 0.015, 1.3);
    box(lib, group, light, 5.7, 0.04, 1.6, 0.45, 0.015, 0.85);
    box(lib, group, light, 6.55, 0.04, 1.4, 0.35, 0.015, 1.05);

    const postAt = (x: number, z: number) => {
      box(lib, group, post, x, 0.04, z, 0.14, 2.62, 0.14);
      box(lib, group, timberDark, x - 0.03, 2.6, z - 0.03, 0.2, 0.08, 0.2);
    };
    postAt(0.2, 0.22);
    postAt(0.2, 3.58);
    postAt(3.9, 0.22);
    postAt(3.9, 3.58);
    postAt(7.6, 0.22);
    postAt(7.6, 3.58);

    box(lib, group, timber, 0.2, 2.52, 0.24, 7.55, 0.1, 0.12);
    box(lib, group, timber, 0.2, 2.52, 3.58, 7.55, 0.1, 0.12);
    box(lib, group, timberDark, 0.2, 2.42, 1.9, 7.55, 0.08, 0.1);

    for (let i = 0; i < 9; i++) {
      box(lib, group, timber, 0.38 + i * 0.8, 2.46, 0.28, 0.07, 0.07, 3.4);
    }
    for (let i = 0; i < 6; i++) {
      box(lib, group, timberDark, 0.55 + i * 1.15, 2.58, 1.15, 0.58, 0.035, 0.05);
      box(lib, group, timber, 0.85 + i * 1.15, 2.6, 2.55, 0.42, 0.03, 0.045);
    }

    const hang = box(lib, group, timberDark, 2.1, 2.15, 1.7, 0.62, 0.04, 0.05);
    hang.rotation.z = 0.55;
    const hangB = box(lib, group, timber, 5.2, 2.05, 2.2, 0.5, 0.035, 0.04);
    hangB.rotation.z = -0.4;

    box(lib, group, stall, 0.45, 0.04, 0.28, 2.8, 0.78, 0.7);
    box(lib, group, stall, 4.3, 0.04, 0.32, 2.9, 0.72, 0.62);
    box(lib, group, stall, 0.7, 0.04, 3.05, 2.4, 0.7, 0.62);
    box(lib, group, stall, 4.6, 0.04, 3.1, 2.5, 0.66, 0.55);
    box(lib, group, cloth, 0.5, 0.82, 0.3, 2.6, 0.04, 0.78);
    box(lib, group, cloth, 4.4, 0.76, 0.34, 2.6, 0.035, 0.68);
    box(lib, group, goods, 0.7, 0.82, 0.42, 0.35, 0.28, 0.3);
    box(lib, group, goods, 1.3, 0.82, 0.48, 0.42, 0.18, 0.28);
    box(lib, group, goods, 4.7, 0.76, 0.45, 0.5, 0.22, 0.32);
    box(lib, group, goods, 0.95, 0.74, 3.2, 0.4, 0.2, 0.28);
    box(lib, group, goods, 5.1, 0.7, 3.22, 0.55, 0.16, 0.26);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 8)), bowl);
    drum.position.set(1.85, 1.0, 0.62);
    group.add(drum);
    const drumB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 8)), bowl);
    drumB.position.set(5.55, 0.92, 3.35);
    group.add(drumB);

    return group;
  },
};
