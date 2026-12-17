import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p301-trail-wands',
  name: 'Trail wands',
  place: 'Arctic station',
  footprint: { w: 11.6, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const bamboo = lib.color('#c6a15a', { roughness: 0.72 });
    const node = lib.color('#a8843e', { roughness: 0.68 });
    const red = lib.color('#d12626', { roughness: 0.58 });
    const faded = lib.color('#e07a55', { roughness: 0.62 });
    const snow = lib.color('#f5f8fb', { roughness: 0.94 });
    const shade = lib.color('#d2dce8', { roughness: 0.95 });

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const spots: Array<[number, number, number, number, boolean]> = [
      [0.75, 2.1, 1.45, 0, false],
      [1.9, 2.45, 1.22, 0.12, false],
      [3.05, 1.95, 0.72, 0, true],
      [4.2, 2.65, 1.52, 0, false],
      [5.35, 2.15, 1.12, -0.1, false],
      [6.5, 2.5, 0.68, 0, true],
      [7.65, 1.9, 1.35, 0.08, false],
      [8.8, 2.4, 1.18, 0, false],
      [9.9, 2.05, 0.7, 0, true],
      [10.85, 2.55, 1.4, 0, false],
    ];

    for (let i = 0; i < spots.length; i++) {
      const spot = spots[i];
      if (!spot) continue;
      const [x, z, h, lean, buried] = spot;
      const geo = new THREE.CylinderGeometry(0.011, 0.017, h, 5);
      geo.translate(0, h / 2, 0);
      const pole = new THREE.Mesh(lib.track(geo), bamboo);
      pole.position.set(x, 0.015, z);
      pole.rotation.z = lean;
      group.add(pole);
      const flag = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.014, 0.15, 0.2)), i % 4 === 0 ? faded : red);
      flag.position.set(0.012, h - 0.02, 0.07);
      flag.rotation.y = 0.45;
      pole.add(flag);
      if (!buried) {
        const knuckle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.028, 6)), node);
        knuckle.position.set(0, h * 0.55, 0);
        pole.add(knuckle);
      }
      if (buried) lump(i % 2 === 0 ? snow : shade, x, 0, z, 0.48, 0.34, 0.4);
      else lump(snow, x, 0, z + 0.02, 0.22, 0.08, 0.18);
    }

    lump(shade, 2.4, 0, 3.55, 0.4, 0.16, 0.28);
    lump(snow, 4.7, 0, 1.15, 0.36, 0.12, 0.26);
    lump(shade, 7.1, 0, 3.6, 0.42, 0.18, 0.3);
    lump(snow, 9.3, 0, 1.2, 0.34, 0.11, 0.24);
    lump(shade, 0.7, 0, 3.4, 0.3, 0.1, 0.22);

    return group;
  },
};
