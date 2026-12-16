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
  tile = 0.8,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const geo = lib.track(worldUvBox(w, h, d, tile));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const hash = (x: number, z: number): number => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const build = (lib: MaterialLibrary): THREE.Group => {
  const group = new THREE.Group();
  const settA = lib.standard('cobble', { tint: '#b7b3aa', roughness: 0.94 });
  const settB = lib.standard('rock', { tint: '#8e8a84', roughness: 0.95 });
  const settC = lib.standard('cobble', { tint: '#c4bfb4', roughness: 0.92 });
  const asphalt = lib.color('#2a2c2e', { roughness: 0.93, metalness: 0.02 });
  const asphaltEdge = lib.color('#1e2022', { roughness: 0.9 });
  const bed = lib.standard('concrete', { tint: '#4e4a44', roughness: 0.95 });
  const kerb = lib.standard('rock', { tint: '#b5b0a6', roughness: 0.88 });
  const rail = lib.color('#9aa0a4', { roughness: 0.32, metalness: 0.84 });
  const sleeper = lib.standard('planks', { tint: '#5c4a38', roughness: 0.9 });
  const weed = lib.standard('foliage', { tint: '#4a6238', roughness: 0.96 });
  const iron = lib.color('#3e4348', { roughness: 0.5, metalness: 0.55 });

  const stoneW = 0.46;
  const stoneD = 0.3;
  const gapX = 0.045;
  const gapZ = 0.04;
  const inPatch = (x: number, z: number): boolean => x >= 1.4 && x <= 14.55 && z >= 3.5 && z <= 6.25;
  const mats = [settA, settB, settC];
  for (let x = 0.4; x < 15.5; x += stoneW + gapX) {
    for (let z = 0.4; z < 6.02; z += stoneD + gapZ) {
      if (inPatch(x, z)) continue;
      const n = hash(x, z);
      const h = 0.045 + n * 0.04;
      const mat = mats[Math.floor(n * 3)] ?? settA;
      const wobble = (n - 0.5) * 0.02;
      addBox(lib, group, mat, x + wobble, 0, z, stoneW - 0.01, h, stoneD - 0.01, 0.4);
    }
  }

  addBox(lib, group, asphalt, 1.5, 0.02, 3.58, 12.9, 0.035, 2.55, 1.5);
  addBox(lib, group, asphaltEdge, 1.5, 0.02, 3.52, 12.9, 0.07, 0.08, 0.4);
  addBox(lib, group, asphaltEdge, 1.5, 0.02, 6.08, 12.9, 0.07, 0.08, 0.4);
  addBox(lib, group, asphaltEdge, 1.42, 0.02, 3.52, 0.08, 0.07, 2.64, 0.4);
  addBox(lib, group, asphaltEdge, 14.4, 0.02, 3.52, 0.08, 0.07, 2.64, 0.4);

  addBox(lib, group, kerb, 0.25, 0, 0.22, 15.5, 0.14, 0.16, 0.6);
  addBox(lib, group, kerb, 0.25, 0, 6.32, 15.5, 0.16, 0.18, 0.6);
  addBox(lib, group, kerb, 0.25, 0, 9.62, 15.5, 0.14, 0.16, 0.6);

  addBox(lib, group, bed, 0.3, 0, 6.55, 15.4, 0.06, 3.0, 1.4);
  addBox(lib, group, rail, 0.4, 0.06, 7.32, 15.2, 0.04, 0.16, 0.3);
  addBox(lib, group, rail, 0.4, 0.1, 7.35, 15.2, 0.08, 0.07, 0.3);
  addBox(lib, group, rail, 0.4, 0.06, 8.78, 15.2, 0.04, 0.16, 0.3);
  addBox(lib, group, rail, 0.4, 0.1, 8.81, 15.2, 0.08, 0.07, 0.3);
  for (let x = 0.55; x < 15.4; x += 0.85) {
    addBox(lib, group, sleeper, x, 0.045, 7.05, 0.18, 0.05, 2.05, 0.5);
  }

  const cover = lib.track(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 12));
  const coverMesh = new THREE.Mesh(cover, iron);
  coverMesh.position.set(8.1, 0.08, 4.85);
  group.add(coverMesh);
  const ring = lib.track(new THREE.TorusGeometry(0.36, 0.035, 6, 14));
  const ringMesh = new THREE.Mesh(ring, iron);
  ringMesh.position.set(8.1, 0.07, 4.85);
  ringMesh.rotation.x = Math.PI / 2;
  group.add(ringMesh);
  addBox(lib, group, asphalt, 7.85, 0.085, 4.7, 0.5, 0.012, 0.06, 0.2);
  addBox(lib, group, asphalt, 7.85, 0.085, 4.95, 0.5, 0.012, 0.06, 0.2);

  const weeds: Array<[number, number]> = [
    [1.1, 1.2],
    [3.4, 2.4],
    [6.2, 0.9],
    [9.8, 2.7],
    [12.6, 1.6],
    [14.8, 3.1],
    [0.7, 5.4],
    [15.1, 4.8],
    [0.9, 4.2],
    [15.2, 5.5],
  ];
  for (const [x, z] of weeds) {
    addBox(lib, group, weed, x, 0.05, z, 0.08, 0.12, 0.05, 0.2);
    addBox(lib, group, weed, x + 0.02, 0.05, z - 0.02, 0.05, 0.1, 0.08, 0.2);
  }

  return group;
};

export const element: ArchitectureElement = {
  id: 'p31-street-surfaces',
  name: 'Cobble, patch, tram bed',
  place: 'East Berlin',
  footprint: { w: 16, d: 10 },
  build,
};
