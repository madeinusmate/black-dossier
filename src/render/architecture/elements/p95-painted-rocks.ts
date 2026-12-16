import * as THREE from 'three';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Stone = { x: number; z: number; wear: 'white' | 'rock' | 'chip'; knock: boolean };

export const element: ArchitectureElement = {
  id: 'p95-painted-rocks',
  name: 'Painted rock border',
  place: 'Panmunjom',
  footprint: { w: 18, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p95-painted-rocks';

    const earth = lib.standard('dirt', { tint: '#4a3b2c', roughness: 1, metalness: 0 });
    const gravel = lib.color('#e4ded0', { roughness: 0.96, metalness: 0 });
    const white = lib.color('#f4f4f0', { roughness: 0.7, metalness: 0 });
    const rockMat = lib.standard('rock', { tint: '#8d877c', roughness: 0.96, metalness: 0 });
    const chipMat = lib.standard('rock', { tint: '#6f6a62', roughness: 1, metalness: 0 });

    const place = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ): void => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    place(lib.track(worldUvBox(18, 0.04, 14, 1.8)), earth, 18, 0.04, 14, 0, 0, 0);
    place(lib.track(new THREE.BoxGeometry(16.2, 0.035, 4.05)), gravel, 16.2, 0.035, 4.05, 0.9, 0.035, 3.85);
    place(lib.track(new THREE.BoxGeometry(2.7, 0.035, 5.15)), gravel, 2.7, 0.035, 5.15, 6.55, 0.035, 7.94);

    const stones: Stone[] = [];
    const addLine = (
      x0: number,
      z0: number,
      x1: number,
      z1: number,
      spacing: number,
      skipStart: boolean,
      gap: ((x: number) => boolean) | null,
    ): void => {
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      const steps = Math.max(1, Math.round(len / spacing));
      for (let i = skipStart ? 1 : 0; i <= steps; i++) {
        const t = i / steps;
        const x = x0 + dx * t;
        const z = z0 + dz * t;
        if (gap && gap(x)) continue;
        stones.push({ x, z, wear: 'white', knock: false });
      }
    };

    const spacing = 0.44;
    addLine(1.15, 3.7, 16.85, 3.7, spacing, false, null);
    addLine(1.15, 8.05, 16.85, 8.05, spacing, false, (x) => x > 6.35 && x < 9.45);
    addLine(1.15, 3.7, 1.15, 8.05, spacing, true, null);
    addLine(16.85, 3.7, 16.85, 8.05, spacing, true, null);

    const north = stones.filter((stone) => Math.abs(stone.z - 3.7) < 0.01);
    const south = stones.filter((stone) => Math.abs(stone.z - 8.05) < 0.01 && !stone.knock);
    const east = stones.filter((stone) => Math.abs(stone.x - 16.85) < 0.01);
    const wornNorth = north[4];
    const wornSouth = south[6];
    const wornEast = east[3];
    const chipped = north[12];
    const knocked = south.find((stone) => stone.x > 10.4 && stone.x < 11.6);
    if (wornNorth) wornNorth.wear = 'rock';
    if (wornSouth) wornSouth.wear = 'rock';
    if (wornEast) wornEast.wear = 'rock';
    if (chipped) chipped.wear = 'chip';
    if (knocked) {
      knocked.knock = true;
      knocked.z = 8.52;
    }

    const rockGeo = lib.track(new THREE.IcosahedronGeometry(0.085, 0));
    stones.forEach((stone, i) => {
      const scale = 0.88 + hash(i + 3) * 0.34;
      const radius = 0.085 * scale;
      const mesh = new THREE.Mesh(rockGeo, stone.wear === 'rock' ? rockMat : white);
      mesh.scale.setScalar(scale);
      mesh.position.set(stone.x, 0.07 + radius * 0.62, stone.z);
      mesh.rotation.set(hash(i + 11) * 2.2, hash(i + 19) * 3.1, hash(i + 29) * 1.6);
      if (stone.knock) mesh.rotation.z += 0.8;
      group.add(mesh);
      if (stone.wear === 'chip') {
        const nub = new THREE.Mesh(rockGeo, chipMat);
        nub.scale.setScalar(scale * 0.48);
        nub.position.set(stone.x + 0.015, 0.07 + radius * 1.05, stone.z - 0.01);
        nub.rotation.set(0.4, 0.8, 0.2);
        group.add(nub);
      }
    });

    return group;
  },
};
