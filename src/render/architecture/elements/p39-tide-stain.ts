import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';

// One harbour line. Wall, pier, piles, and steps are cut on these exact heights.
const BAND0 = 0.66;
const BAND1 = 1.52;
const SALT1 = 1.6;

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

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
): void => {
  if (height < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, height, 12)), mat);
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
};

type BandMats = { wet: THREE.Material; band: THREE.Material; salt: THREE.Material; dry: THREE.Material };

export const element: ArchitectureElement = {
  id: 'p39-tide-stain',
  name: 'Tide stain',
  place: 'Hong Kong harbour',
  footprint: { w: 24, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p39-tide-stain';

    const concrete: BandMats = {
      wet: lib.color('#7d8682', { roughness: 0.94 }),
      band: lib.color('#8ea39b', { roughness: 0.9 }),
      salt: lib.color('#f4f1e8', { roughness: 0.55 }),
      dry: lib.standard('concrete', { tint: '#e2ddd2', roughness: 0.9 }),
    };
    const brick: BandMats = {
      wet: lib.color('#3a2c26', { roughness: 0.96 }),
      band: lib.color('#101c18', { roughness: 0.82 }),
      salt: lib.color('#f7f3ea', { roughness: 0.5 }),
      dry: lib.standard('brick', { tint: '#c46a50', roughness: 0.9 }),
    };
    const timber: BandMats = {
      wet: lib.color('#3a322a', { roughness: 0.95 }),
      band: lib.color('#1a2620', { roughness: 0.86 }),
      salt: lib.color('#f3efe4', { roughness: 0.55 }),
      dry: lib.standard('planks', { tint: '#d0a068', roughness: 0.86 }),
    };
    const waterMat = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#3e6a72' }));

    const layBox = (
      x: number,
      z: number,
      w: number,
      d: number,
      y0: number,
      y1: number,
      mats: BandMats,
      saltGrow = 0.03,
    ): void => {
      const slices: Array<[number, number, THREE.Material, number]> = [
        [y0, Math.min(y1, BAND0), mats.wet, 0],
        [Math.max(y0, BAND0), Math.min(y1, BAND1), mats.band, 0],
        [Math.max(y0, BAND1), Math.min(y1, SALT1), mats.salt, saltGrow],
        [Math.max(y0, SALT1), y1, mats.dry, 0],
      ];
      for (const [a, b, mat, grow] of slices) {
        if (b - a < 0.016) continue;
        const sink = a > y0 + 0.001 ? 0.012 : 0;
        addBox(group, lib, w + grow * 2, b - a + sink, d + grow * 2, x - grow, a - sink, z - grow, mat, 1.4);
      }
    };

    const layCyl = (x: number, z: number, radius: number, y0: number, y1: number, mats: BandMats): void => {
      const slices: Array<[number, number, THREE.Material, number]> = [
        [y0, Math.min(y1, BAND0), mats.wet, radius],
        [Math.max(y0, BAND0), Math.min(y1, BAND1), mats.band, radius],
        [Math.max(y0, BAND1), Math.min(y1, SALT1), mats.salt, radius + 0.028],
        [Math.max(y0, SALT1), y1, mats.dry, radius],
      ];
      for (const [a, b, mat, r] of slices) {
        if (b - a < 0.016) continue;
        const sink = a > y0 + 0.001 ? 0.01 : 0;
        addCyl(group, lib, r, b - a + sink, x, a - sink, z, mat);
      }
    };

    layBox(0.45, 3.7, 23.1, 2.8, 0, 4.25, concrete, 0.035);
    addBox(group, lib, 23.2, 3.4, 3.5, 0.4, 0, 0.3, concrete.dry, 2.2);

    layBox(12.85, 6.35, 4.5, 6.7, 0, 2.62, brick, 0.04);

    const piles = [
      { x: 2.15, z: 10.15, h: 3.15 },
      { x: 4.15, z: 11.85, h: 2.75 },
      { x: 6.35, z: 10.45, h: 3.35 },
      { x: 8.7, z: 12.15, h: 2.9 },
      { x: 19.15, z: 10.7, h: 3.2 },
      { x: 21.35, z: 12.35, h: 2.65 },
    ];
    for (const pile of piles) layCyl(pile.x, pile.z, 0.18, 0, pile.h, timber);

    const riser = 0.36;
    const tread = 0.5;
    for (let i = 0; i < 9; i++) {
      const yTop = 0.2 + (i + 1) * riser;
      const zBack = 6.5 + (8 - i) * tread;
      layBox(0.7, zBack, 3.55, tread, 0, yTop, concrete, 0.02);
    }
    layBox(4.42, 6.45, 0.46, 5.05, 0, 3.5, concrete, 0.03);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.035, 6, 12)), lib.color('#3a3e42', { roughness: 0.45, metalness: 0.55 }));
    ring.position.set(10.2, 2.35, 6.55);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);

    const water = new THREE.Mesh(lib.track(worldUvPlane(23.4, 11.2, 2.4)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(12, BAND0 + 0.02, 11.95);
    group.add(water);

    return group;
  },
};
