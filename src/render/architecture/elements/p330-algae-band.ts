import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p330-algae-band',
  name: 'Algae band',
  place: 'Venice',
  front: '-z',
  footprint: { w: 5.2, d: 1.55 },
  build: (lib) => {
    const group = new THREE.Group();
    const pave = lib.color('#e4ddd0', { roughness: 0.92 });
    const brick = lib.standard('brick', { tint: '#7a4032', roughness: 0.94 });
    const bandBrick = lib.standard('brick', { tint: '#3e5c4c', roughness: 0.9 });
    const dark = lib.color('#1a1c18', { roughness: 0.94 });
    const band = lib.color('#1a3328', { roughness: 0.86 });
    const mortar = lib.color('#14241c', { roughness: 0.92 });
    const plaster = lib.color('#f3efe4', { roughness: 0.9 });
    const plasterClean = lib.color('#f7f4ee', { roughness: 0.82 });

    const wallX = 0.3;
    const wallW = 4.6;
    const wallZ = 0.58;
    const bandY = 0.86;
    const bandH = 0.6;

    box(lib, group, pave, 5.2, 0.05, 1.55, 0, 0, 0, 0.55);
    box(lib, group, brick, wallW, 2.7, 0.28, wallX, 0.05, wallZ, 0.55);
    box(lib, group, dark, wallW, bandY - 0.05, 0.04, wallX, 0.05, wallZ - 0.03, 0.35);
    box(lib, group, bandBrick, wallW, bandH, 0.045, wallX, bandY, wallZ - 0.04, 0.28);
    box(lib, group, band, wallW, 0.04, 0.01, wallX, bandY, wallZ - 0.05, 0.1);
    box(lib, group, band, wallW, 0.035, 0.012, wallX, bandY + bandH - 0.035, wallZ - 0.055, 0.1);

    for (let i = 0; i <= 8; i += 1) {
      box(lib, group, mortar, wallW, 0.012, 0.012, wallX, bandY + i * (bandH / 8), wallZ - 0.055, 0.08);
    }
    for (let i = 0; i <= 16; i += 1) {
      box(lib, group, mortar, 0.012, bandH, 0.01, wallX + i * (wallW / 16), bandY, wallZ - 0.058, 0.06);
    }

    box(lib, group, plaster, wallW + 0.06, 1.3, 0.08, wallX - 0.03, bandY + bandH, wallZ - 0.06, 0.5);
    box(lib, group, plasterClean, 0.9, 0.16, 0.02, wallX + 0.4, bandY + bandH + 0.08, wallZ - 0.08, 0.15);
    return group;
  },
};
