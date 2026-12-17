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
  tile = 0.45,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p259-street-stair',
  name: 'Street stair',
  place: 'Hong Kong harbour',
  footprint: { w: 6.4, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5a615e', roughness: 0.55, metalness: 0.05 });
    const wet = lib.standard('concrete', { tint: '#3e4643', roughness: 0.3, metalness: 0.12 });
    const soffit = lib.standard('concrete', { tint: '#6a6458', roughness: 0.85 });
    const zinc = lib.color('#b7beb8', { roughness: 0.32, metalness: 0.72 });
    const red = lib.color('#a42328', { roughness: 0.48 });
    const bamboo = lib.standard('planks', { tint: '#c9a25a', roughness: 0.82 });
    const dark = lib.color('#2c2420', { roughness: 0.8 });
    const bulbMat = lib.color('#fff0c4', { roughness: 0.2, emissive: '#ffd28a', emissiveIntensity: 1.05 });
    const gold = lib.color('#d4b15e', { roughness: 0.35, metalness: 0.55 });
    const glow = lib.color('#ffb07a', { roughness: 0.5, emissive: '#e87840', emissiveIntensity: 0.55 });

    const rise = 0.22;
    const tread = 0.36;
    const landTop = rise * 10;

    for (let i = 0; i < 10; i++) {
      addBox(lib, group, i % 2 === 0 ? wet : concrete, 0.18 + i * tread, 0, 3.28, tread + 0.02, rise * (i + 1), 1.18, 0.5);
    }
    for (let j = 0; j < 6; j++) {
      const h = landTop + rise * (j + 1);
      const x = 5.9 - (j + 1) * tread;
      addBox(lib, group, j % 2 === 0 ? concrete : wet, x, 0, 0.18, tread + 0.02, h, 1.22, 0.5);
    }
    addBox(lib, group, concrete, 3.55, landTop - 0.2, 0.18, 2.6, 0.2, 4.32, 0.55);
    addBox(lib, group, soffit, 3.7, landTop - 0.24, 1.5, 2.3, 0.03, 1.7, 0.4);
    addBox(lib, group, concrete, 3.25, landTop + rise * 6 - 0.18, 0.18, 0.7, 0.18, 1.22, 0.4);

    addBox(lib, group, concrete, 3.7, 0, 1.48, 0.1, landTop - 0.2, 1.75, 0.4);
    addBox(lib, group, concrete, 3.8, 0, 1.48, 2.15, 2.0, 0.08, 0.35);
    addBox(lib, group, concrete, 3.8, 0, 3.15, 2.15, 2.0, 0.08, 0.35);
    addBox(lib, group, dark, 3.8, 0.15, 1.62, 0.04, 1.7, 1.48, 0.3);
    addBox(lib, group, glow, 3.84, 1.1, 1.85, 0.03, 0.65, 1.05, 0.2);
    addBox(lib, group, bamboo, 4.5, 0.9, 1.7, 0.7, 0.08, 0.4, 0.2);
    addBox(lib, group, bamboo, 5.3, 0, 1.85, 0.35, 0.45, 0.35, 0.25);
    addBox(lib, group, gold, 4.65, 0.98, 1.78, 0.12, 0.16, 0.1, 0.08);
    addBox(lib, group, red, 4.9, 0, 2.35, 0.4, 0.55, 0.4, 0.25);

    for (let s = 0; s < 6; s++) {
      addBox(lib, group, red, 6.02, 1.35 + s * 0.09, 1.58, 0.06, 0.07, 1.55, 0.12);
    }
    addBox(lib, group, red, 5.55, 1.55, 1.52, 0.5, 0.7, 0.04, 0.15);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), bulbMat);
    bulb.position.set(4.7, 1.78, 2.35);
    group.add(bulb);
    addRod(lib, group, zinc, 4.7, landTop - 0.24, 2.35, 4.7, 1.85, 2.35, 0.006);

    addRod(lib, group, zinc, 0.35, 1.15, 4.5, 3.75, 3.08, 4.5, 0.02);
    addRod(lib, group, zinc, 5.7, 3.15, 0.14, 3.7, 4.4, 0.14, 0.02);
    for (let i = 0; i < 5; i++) {
      const x = 0.4 + i * 0.7;
      const y = 0.35 + i * 0.42;
      addBox(lib, group, zinc, x, y, 4.46, 0.04, 0.85, 0.04, 0.1);
    }
    for (let j = 0; j < 4; j++) {
      const x = 5.4 - j * 0.5;
      const y = 2.35 + j * 0.32;
      addBox(lib, group, zinc, x, y, 0.12, 0.04, 0.8, 0.04, 0.1);
    }
    addBox(lib, group, gold, 6.08, 1.15, 2.05, 0.04, 0.22, 0.55, 0.1);

    return group;
  },
};
