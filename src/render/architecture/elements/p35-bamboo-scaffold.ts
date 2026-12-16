import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addPole = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  length: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  axis: 'y' | 'x' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius * 0.92, length, 6)), mat);
  mesh.position.set(x, y, z);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p35-bamboo-scaffold',
  name: 'Bamboo scaffold',
  place: 'Hong Kong harbour',
  footprint: { w: 18, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p35-bamboo-scaffold';

    const plaster = lib.standard('plaster', { tint: '#cbbba4', roughness: 0.94 });
    const plasterGrime = lib.standard('plaster', { tint: '#9c8d78', roughness: 0.96 });
    const fresh = lib.color('#f4ecdc', { roughness: 0.86 });
    const bamboo = lib.color('#d2a85c', { roughness: 0.78 });
    const bambooOld = lib.color('#a68446', { roughness: 0.84 });
    const lashing = lib.color('#241c18', { roughness: 0.9 });
    const plank = lib.standard('planks', { tint: '#b88a56', roughness: 0.88 });
    const canvas = lib.color('#d8c6a4', { roughness: 0.96 });
    const glass = lib.color('#2c3438', { roughness: 0.35, metalness: 0.12 });
    const timber = lib.standard('planks', { tint: '#6e4c30', roughness: 0.88 });
    const concrete = lib.standard('concrete', { tint: '#c4c0b6', roughness: 0.95 });
    const tile = lib.standard('roof_tiles', { tint: '#b87458', roughness: 0.86 });

    const faceZ = 9.55;
    const poleZ = faceZ + 0.8;
    addBox(group, lib, 18, 0.07, 14, 0, 0, 0, concrete, 2.2);
    addBox(group, lib, 14.7, 10.15, faceZ - 0.45, 1.75, 0, 0.45, plaster, 1.7);
    addBox(group, lib, 14.7, 0.7, 0.4, 1.75, 0, faceZ - 0.4, plasterGrime, 1.2);
    addBox(group, lib, 14.5, 0.55, 0.28, 1.85, 10.15, faceZ - 0.28, plaster, 1);
    addBox(group, lib, 12.2, 0.16, 6.4, 2.9, 10.22, 1.2, tile, 1.2);
    addBox(group, lib, 1.15, 2.15, 0.08, 7.6, 0.08, faceZ, timber, 0.6);
    addBox(group, lib, 0.08, 5.6, 0.1, 16.48, 0.4, 5.2, lib.color('#667074', { roughness: 0.65, metalness: 0.25 }));

    const wins: Array<[number, number]> = [
      [3.1, 2.4],
      [6.4, 2.35],
      [11.2, 2.5],
      [3.3, 5.55],
      [8.6, 5.7],
      [12.6, 5.45],
      [4.0, 8.15],
      [10.4, 8.25],
    ];
    for (const [x, y] of wins) {
      addBox(group, lib, 1.05, 1.2, 0.07, x, y, faceZ, timber, 0.4);
      addBox(group, lib, 0.82, 0.96, 0.05, x + 0.11, y + 0.12, faceZ + 0.04, glass, 0.3);
    }
    addBox(group, lib, 2.7, 1.85, 0.08, 8.15, 5.85, faceZ + 0.02, fresh, 0.8);
    addBox(group, lib, 0.9, 1.05, 0.06, 9.05, 6.25, faceZ + 0.08, glass, 0.3);
    addBox(group, lib, 0.06, 1.15, 1.05, 16.45, 6.4, 4.8, timber, 0.4);
    addBox(group, lib, 0.05, 0.9, 0.82, 16.49, 6.52, 4.92, glass, 0.3);

    const poles = [
      { x: 2.25, h: 10.55, r: 0.055, old: false },
      { x: 3.85, h: 11.05, r: 0.05, old: true },
      { x: 5.55, h: 10.4, r: 0.06, old: false },
      { x: 7.15, h: 10.85, r: 0.048, old: false },
      { x: 8.9, h: 11.15, r: 0.062, old: true },
      { x: 10.55, h: 10.5, r: 0.052, old: false },
      { x: 12.25, h: 10.95, r: 0.058, old: false },
      { x: 13.9, h: 10.35, r: 0.05, old: true },
      { x: 15.55, h: 10.8, r: 0.055, old: false },
    ];
    const ledgers = [1.65, 3.55, 5.45, 7.25, 9.15];
    for (const pole of poles) {
      addPole(group, lib, pole.r, pole.h, pole.x, pole.h / 2, poleZ, pole.old ? bambooOld : bamboo, 'y');
      for (const y of ledgers) {
        addPole(group, lib, 0.04, 0.82, pole.x, y, faceZ + 0.4, lashing, 'z');
        const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(pole.r + 0.025, pole.r + 0.025, 0.1, 6)), lashing);
        band.position.set(pole.x, y, poleZ);
        group.add(band);
      }
    }
    const x0 = poles[0]?.x ?? 2.25;
    const x1 = poles[poles.length - 1]?.x ?? 15.55;
    for (const y of ledgers) {
      addPole(group, lib, 0.048, x1 - x0, (x0 + x1) / 2, y, poleZ, bamboo, 'x');
    }
    addPole(group, lib, 0.045, 3.4, 6.4, 2.55, poleZ, bambooOld, 'y');
    const brace = (x0b: number, y0b: number, x1b: number, y1b: number): void => {
      const dir = new THREE.Vector3(x1b - x0b, y1b - y0b, 0);
      const len = dir.length();
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, len, 5)), bambooOld);
      mesh.position.set((x0b + x1b) / 2, (y0b + y1b) / 2, poleZ + 0.02);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.multiplyScalar(1 / len));
      group.add(mesh);
    };
    brace(3.85, 1.7, 5.55, 3.5);
    brace(10.55, 5.5, 12.25, 7.2);
    brace(12.25, 7.3, 13.9, 9.1);

    const walk = (y: number, skip: number): void => {
      const boards = [2.3, 4.0, 5.7, 7.4, 9.1, 10.8, 12.4, 14.1];
      boards.forEach((x, i) => {
        if (i === skip) return;
        addBox(group, lib, 1.45, 0.07, 0.62, x, y, 9.68, plank, 0.8);
      });
    };
    walk(3.62, 2);
    walk(7.32, -1);

    const sheetX = 6.35;
    for (let i = 0; i < 5; i++) {
      const hang = 1.35 + Math.sin(((i + 0.5) / 5) * Math.PI) * 0.62;
      const top = 8.7;
      addBox(group, lib, 0.92, hang, 0.045, sheetX + i * 0.86, top - hang, 10.5, canvas, 0.7);
    }
    addBox(group, lib, 0.08, 0.08, 0.12, sheetX, 8.55, 10.42, lashing, 0.2);
    addBox(group, lib, 0.08, 0.08, 0.12, sheetX + 4.15, 8.55, 10.42, lashing, 0.2);

    return group;
  },
};
