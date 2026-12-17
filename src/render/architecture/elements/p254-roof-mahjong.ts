import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.4,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p254-roof-mahjong',
  name: 'Roof mahjong',
  place: 'Hong Kong harbour',
  footprint: { w: 5.6, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.42, metalness: 0.1 });
    const wet = lib.standard('concrete', { tint: '#3c4441', roughness: 0.28, metalness: 0.14 });
    const bamboo = lib.standard('planks', { tint: '#d2a85c', roughness: 0.78 });
    const cloth = lib.color('#1e6a42', { roughness: 0.72 });
    const tileFace = lib.color('#efe6d4', { roughness: 0.6 });
    const tileBack = lib.color('#2f6a48', { roughness: 0.55 });
    const zinc = lib.color('#b7beb8', { roughness: 0.32, metalness: 0.72 });
    const bulbMat = lib.color('#fff0c4', { roughness: 0.2, emissive: '#ffd48a', emissiveIntensity: 1.15 });
    const red = lib.color('#a4282c', { roughness: 0.5 });

    addBox(lib, group, concrete, 0, 0, 0, 5.6, 0.14, 5.4, 0.7);
    addBox(lib, group, wet, 1.4, 0.14, 1.6, 2.6, 0.015, 2.2, 0.4);
    addBox(lib, group, concrete, 0, 0.14, 0, 5.6, 0.58, 0.12, 0.45);
    addBox(lib, group, concrete, 0, 0.14, 5.28, 5.6, 0.58, 0.12, 0.45);
    addBox(lib, group, concrete, 0, 0.14, 0, 0.12, 0.58, 5.4, 0.45);
    addBox(lib, group, concrete, 5.48, 0.14, 0, 0.12, 0.58, 5.4, 0.45);
    addBox(lib, group, zinc, 5.42, 0.28, 2.4, 0.16, 0.08, 0.18, 0.1);
    addBox(lib, group, concrete, 4.15, 0.14, 0.18, 1.28, 1.35, 1.15, 0.5);
    addBox(lib, group, wet, 4.22, 0.4, 1.2, 0.7, 1.05, 0.06, 0.25);
    addBox(lib, group, zinc, 4.7, 1.49, 0.55, 0.28, 0.45, 0.28, 0.15);

    const tx = 2.15;
    const tz = 2.2;
    addBox(lib, group, bamboo, tx, 0.16, tz + 0.08, 0.08, 0.58, 0.08, 0.15);
    addBox(lib, group, bamboo, tx + 0.86, 0.16, tz + 0.08, 0.08, 0.58, 0.08, 0.15);
    addBox(lib, group, bamboo, tx, 0.16, tz + 0.8, 0.08, 0.58, 0.08, 0.15);
    addBox(lib, group, bamboo, tx + 0.86, 0.16, tz + 0.8, 0.08, 0.58, 0.08, 0.15);
    addBox(lib, group, bamboo, tx, 0.7, tz, 0.96, 0.06, 0.96, 0.25);
    addBox(lib, group, cloth, tx - 0.04, 0.76, tz - 0.04, 1.04, 0.025, 1.04, 0.3);

    const rack = (x: number, z: number, alongX: boolean): void => {
      for (let i = 0; i < 8; i++) {
        const ox = alongX ? x + i * 0.045 : x;
        const oz = alongX ? z : z + i * 0.045;
        addBox(lib, group, i % 2 === 0 ? tileFace : tileBack, ox, 0.785, oz, 0.035, 0.09, 0.06, 0.08);
      }
    };
    rack(tx + 0.28, tz + 0.08, true);
    rack(tx + 0.28, tz + 0.82, true);
    rack(tx + 0.08, tz + 0.28, false);
    rack(tx + 0.82, tz + 0.28, false);

    const addStool = (x: number, z: number): void => {
      const seat = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.15, 0.04, 8)), bamboo);
      seat.position.set(x, 0.5, z);
      group.add(seat);
      [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]].forEach(([dx, dz]) => {
        const leg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.02, 0.34, 5)), bamboo);
        leg.position.set(x + (dx ?? 0), 0.31, z + (dz ?? 0));
        group.add(leg);
      });
    };
    addStool(1.62, 2.68);
    addStool(3.62, 2.68);
    addStool(2.62, 1.72);
    addStool(2.62, 3.62);

    const pole = (x: number): void => {
      const stick = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.035, 1.7, 6)), bamboo);
      stick.position.set(x, 1.0, 2.7);
      group.add(stick);
    };
    pole(1.85);
    pole(3.4);
    addRod(lib, group, zinc, 1.85, 1.82, 2.7, 3.4, 1.78, 2.7, 0.008);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), bulbMat);
    bulb.position.set(2.62, 1.52, 2.7);
    group.add(bulb);
    addRod(lib, group, zinc, 2.62, 1.8, 2.7, 2.62, 1.59, 2.7, 0.006);
    addBox(lib, group, red, 4.35, 0.2, 1.55, 0.35, 0.08, 0.22, 0.12);

    return group;
  },
};
