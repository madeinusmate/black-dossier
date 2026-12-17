import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p334-altana',
  name: 'Altana',
  place: 'Venice',
  footprint: { w: 6.4, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p334-altana';
    const tiles = lib.standard('roof_tiles', { tint: '#a4503a', roughness: 0.9 });
    const tileDark = lib.standard('roof_tiles', { tint: '#6d3428', roughness: 0.94 });
    const wood = lib.standard('planks', { tint: '#8d6842', roughness: 0.88 });
    const woodDark = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.6 });
    const vine = lib.color('#3d6a34', { roughness: 0.9 });
    const leaf = lib.color('#4e7a3c', { roughness: 0.85 });
    const cloth = lib.color('#e7e0d2', { roughness: 0.82 });

    put(group, lib, tiles, 0.25, 0, 0.25, 5.9, 0.18, 4.7, 0.45);
    put(group, lib, tileDark, 0.25, 0.18, 0.4, 5.9, 0.05, 0.12, 0.25);
    put(group, lib, tileDark, 0.25, 0.18, 1.5, 5.9, 0.05, 0.1, 0.25);
    put(group, lib, tileDark, 0.25, 0.18, 2.7, 5.9, 0.05, 0.1, 0.25);
    put(group, lib, tileDark, 0.25, 0.18, 3.9, 5.9, 0.05, 0.12, 0.25);

    put(group, lib, woodDark, 0.7, 0.23, 0.75, 4.7, 0.08, 0.1, 0.3);
    put(group, lib, woodDark, 0.7, 0.23, 4.0, 4.7, 0.08, 0.1, 0.3);
    put(group, lib, woodDark, 0.75, 0.23, 0.85, 0.1, 0.08, 3.15, 0.3);
    put(group, lib, woodDark, 5.25, 0.23, 0.85, 0.1, 0.08, 3.15, 0.3);
    put(group, lib, wood, 0.85, 0.31, 0.9, 4.4, 0.07, 0.55, 0.45);
    put(group, lib, wood, 0.85, 0.31, 1.55, 4.4, 0.07, 0.55, 0.45);
    put(group, lib, wood, 0.85, 0.31, 2.2, 4.4, 0.07, 0.55, 0.45);
    put(group, lib, wood, 0.85, 0.31, 2.85, 4.4, 0.07, 0.55, 0.45);
    put(group, lib, woodDark, 0.85, 0.31, 3.5, 4.4, 0.07, 0.5, 0.45);

    const post = (x: number, z: number): void => {
      put(group, lib, woodDark, x, 0.38, z, 0.12, 1.95, 0.12, 0.25);
    };
    post(0.82, 0.88);
    post(0.82, 3.85);
    post(5.05, 0.88);
    post(5.05, 3.85);

    put(group, lib, woodDark, 0.78, 2.33, 0.88, 4.42, 0.1, 0.12, 0.3);
    put(group, lib, woodDark, 0.78, 2.33, 3.85, 4.42, 0.1, 0.12, 0.3);
    put(group, lib, wood, 0.82, 2.43, 0.95, 0.1, 0.08, 2.95, 0.3);
    put(group, lib, wood, 2.15, 2.43, 0.95, 0.1, 0.08, 2.95, 0.3);
    put(group, lib, wood, 3.5, 2.43, 0.95, 0.1, 0.08, 2.95, 0.3);
    put(group, lib, wood, 4.9, 2.43, 0.95, 0.1, 0.08, 2.95, 0.3);

    put(group, lib, wood, 0.94, 1.15, 0.9, 4.05, 0.05, 0.06, 0.2);
    put(group, lib, wood, 0.94, 1.15, 3.9, 4.05, 0.05, 0.06, 0.2);
    put(group, lib, wood, 0.9, 1.15, 0.96, 0.06, 0.05, 2.9, 0.2);
    put(group, lib, iron, 1.3, 0.55, 0.92, 0.03, 0.62, 0.03, 0.08);
    put(group, lib, iron, 2.6, 0.55, 0.92, 0.03, 0.62, 0.03, 0.08);
    put(group, lib, iron, 3.9, 0.55, 0.92, 0.03, 0.62, 0.03, 0.08);
    put(group, lib, iron, 0.88, 1.15, 1.6, 0.03, 0.03, 0.7, 0.08);
    put(group, lib, iron, 0.88, 1.15, 2.7, 0.03, 0.03, 0.7, 0.08);

    const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.03, 1.9, 6)), vine);
    stem.position.set(0.95, 1.35, 1.05);
    group.add(stem);
    put(group, lib, leaf, 0.7, 0.7, 0.78, 0.28, 0.08, 0.16, 0.2);
    put(group, lib, leaf, 1.05, 1.15, 0.95, 0.22, 0.06, 0.2, 0.2);
    put(group, lib, vine, 1.0, 1.7, 0.9, 0.18, 0.08, 0.22, 0.2);
    put(group, lib, leaf, 1.15, 2.15, 0.95, 0.45, 0.06, 0.16, 0.2);
    put(group, lib, leaf, 1.7, 2.38, 1.0, 0.4, 0.05, 0.22, 0.2);
    put(group, lib, vine, 2.2, 2.4, 1.05, 0.35, 0.04, 0.12, 0.15);

    const sheet = new THREE.Mesh(lib.track(worldUvBox(0.85, 1.15, 0.02, 0.35)), cloth);
    sheet.position.set(3.35, 1.7, 2.15);
    sheet.rotation.y = 0.18;
    sheet.rotation.z = 0.06;
    group.add(sheet);
    const fold = new THREE.Mesh(lib.track(worldUvBox(0.7, 0.95, 0.02, 0.3)), cloth);
    fold.position.set(3.55, 1.62, 2.28);
    fold.rotation.y = -0.25;
    group.add(fold);
    put(group, lib, woodDark, 2.85, 2.28, 2.05, 0.04, 0.16, 0.04, 0.1);
    put(group, lib, woodDark, 3.85, 2.28, 2.2, 0.04, 0.16, 0.04, 0.1);

    return group;
  },
};
