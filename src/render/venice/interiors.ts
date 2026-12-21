import * as THREE from 'three';
import { createRng } from '../../sim/rng';
import type { BuildingDef } from '../../sim/types';
import type { MaterialLibrary } from '../materials';
import { Masonry, planHouses } from './houses';

// In tactical ground view, retain a low masonry cap for the closed houses.
// Partition lines follow party walls rather than implying playable interiors.
export function closedBlock(lib: MaterialLibrary, stone: THREE.Material, b: BuildingDef) {
  const group = new THREE.Group(),
    m = new Masonry();
  for (const h of planHouses(b)) {
    const x = h.x + h.w / 2,
      z = h.z + h.d / 2;
    m.box(x, 0, z, h.w, 0.84, h.d, '#685549');
    for (const sign of [-1, 1]) {
      m.box(x, 0.84, z + sign * (h.d / 2 - 0.23), h.w, 0.29, 0.46, '#b9a78f');
      m.box(x + sign * (h.w / 2 - 0.23), 0.84, z, 0.46, 0.29, h.d - 0.92, '#b9a78f');
    }
    for (let j = 0; j < 6; j++) {
      const d = (h.d - 1) / 6;
      m.box(x, 0.84, h.z + 0.5 + (j + 0.5) * d, h.w - 1, 0.06, d - 0.05, j % 2 ? '#826b5b' : '#917965');
    }
  }
  m.emit(lib, group, stone);
  return group;
}

export function furnishRoom(
  lib: MaterialLibrary,
  stone: THREE.Material,
  b: BuildingDef,
  floor: number,
  group: THREE.Group,
) {
  const m = new Masonry(),
    rng = createRng(311 + floor);
  const oak = '#69422a',
    brass = '#bd9050',
    ivory = '#e6d4b0',
    leather = '#4f2f24';
  const bookColors = ['#ac513a', '#4e6150', '#ac874e', '#784635', '#324455'];
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
    m.box(b.x + x, y, b.z + z, w, h, d, c);
  function table(x: number, z: number, width: number, depth: number) {
    for (const a of [-1, 1])
      for (const c of [-1, 1]) box(x + a * (width / 2 - 0.1), 0, z + c * (depth / 2 - 0.1), 0.12, 0.85, 0.12, leather);
    box(x, 0.84, z, width, 0.14, depth, oak);
    box(x, 0.98, z, 0.56, 0.025, 0.42, ivory);
    box(x + 0.15, 1.005, z + 0.07, 0.38, 0.025, 0.36, '#faf0cd');
  }
  if (b.id === 'bldg_study') {
    // Four bookcases against the wall opposite the entry, away from the stair.
    for (let i = 0; i < 4; i++) {
      const x = 9.8 + i * 3.05;
      box(x, 0, 0.54, 3, 2.7, 0.18, leather);
      for (const a of [-1, 1]) box(x + a * 1.47, 0, 0.78, 0.1, 2.75, 0.56, oak);
      for (let level = 0; level <= 5; level++) {
        const y = 0.17 + level * 0.5;
        box(x, y, 0.8, 3.05, 0.08, 0.65, oak);
        if (level === 5) break;
        for (let k = 0; k < 15; k++)
          box(x - 1.29 + k * 0.184, y + 0.08, 0.85, 0.166, rng.range(0.27, 0.42), 0.35, bookColors[rng.int(0, 4)]!);
      }
    }
    table(17, 3, 3.1, 1.42);
    box(16, 0.98, 3, 0.34, 0.08, 0.34, brass);
    box(16, 1.06, 3, 0.07, 0.48, 0.07, brass);
    box(16, 1.54, 3, 0.68, 0.17, 0.34, '#315447');
    const x = 12,
      z = 8;
    for (const [i, color] of [leather, brass, '#782e29', ivory, '#893830'].entries())
      box(x, 0.012 + i * 0.008, z, 7.8 - i * 0.35, 0.008, 5.8 - i * 0.35, color);
    for (const a of [-1, 1])
      for (const c of [-1, 1]) {
        box(x + a * 2.65, 0.052, z + c * 1.7, 0.65, 0.008, 0.65, brass);
        box(x + a * 2.65, 0.06, z + c * 1.7, 0.4, 0.008, 0.4, '#353f3b');
      }
  } else {
    box(12, 0, 0.96, 9, 1.16, 0.98, leather);
    box(12, 1.16, 0.96, 9.2, 0.12, 1.22, ivory);
    for (let i = 0; i < 12; i++) {
      box(9 + i * 0.52, 1.28, 0.96, 0.2, 0.35, 0.2, '#314d37');
      box(9 + i * 0.52, 1.63, 0.96, 0.09, 0.17, 0.09, brass);
    }
    for (const z of [4, 8, 11.5]) {
      table(16.2, z, 1.25, 1.25);
      for (const s of [-1, 1]) {
        box(16.2, 0, z + s, 0.56, 0.51, 0.56, oak);
        box(16.2, 0.5, z + s * 1.25, 0.56, 0.55, 0.08, leather);
      }
    }
  }
  const furniture = new THREE.Group();
  m.emit(lib, furniture, stone);
  furniture.userData.interiorDetail = true;
  group.add(furniture);
}
