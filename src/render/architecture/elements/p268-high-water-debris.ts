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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p268-high-water-debris',
  name: 'High-water debris',
  place: 'Hong Kong harbour',
  footprint: { w: 8.6, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#3a342c', roughness: 0.98 });
    const mudWet = lib.color('#2a302e', { roughness: 0.9 });
    const dry = lib.standard('concrete', { tint: '#c4b8a4', roughness: 0.92 });
    const dryDark = lib.standard('concrete', { tint: '#a89884', roughness: 0.9 });
    const weed = lib.standard('foliage', { tint: '#4a5a32', roughness: 0.95 });
    const weedDark = lib.color('#2f3a28', { roughness: 0.96 });
    const wood = lib.standard('planks', { tint: '#8a7048', roughness: 0.92 });
    const woodDark = lib.standard('planks', { tint: '#5c4632', roughness: 0.94 });
    const salt = lib.color('#e6e2d6', { roughness: 0.9 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#6f9a78',
      transparent: true,
      opacity: 0.55,
      roughness: 0.16,
    }));
    const cap = lib.color('#c4b8a0', { roughness: 0.6 });

    addBox(lib, group, mud, 0.1, 0, 0.1, 8.35, 0.08, 2.4, 0.9);
    addBox(lib, group, mudWet, 0.2, 0.06, 0.2, 8.1, 0.025, 1.6, 0.7);
    addBox(lib, group, dry, 0.12, 0.04, 2.38, 8.3, 0.1, 2.85, 0.8);
    addBox(lib, group, dryDark, 0.4, 0.14, 3.4, 2.2, 0.02, 1.1, 0.5);
    addBox(lib, group, salt, 1.2, 0.14, 2.7, 0.8, 0.025, 0.35, 0.25);
    addBox(lib, group, salt, 5.4, 0.14, 3.1, 1.1, 0.02, 0.4, 0.3);

    addBox(lib, group, weed, 0.3, 0.1, 2.28, 7.95, 0.03, 0.16, 0.35);
    addBox(lib, group, weedDark, 0.5, 0.12, 2.32, 2.4, 0.025, 0.1, 0.25);
    addBox(lib, group, weed, 3.3, 0.125, 2.26, 1.6, 0.04, 0.2, 0.3);
    addBox(lib, group, weedDark, 5.6, 0.12, 2.34, 2.2, 0.03, 0.12, 0.25);
    addBox(lib, group, weed, 1.4, 0.13, 2.22, 0.35, 0.06, 0.22, 0.2);
    addBox(lib, group, weed, 6.8, 0.13, 2.2, 0.45, 0.05, 0.28, 0.2);

    const plank = new THREE.Mesh(lib.track(worldUvBox(1.15, 0.06, 0.14, 0.35)), wood);
    plank.position.set(2.15, 0.18, 2.4);
    plank.rotation.y = 0.12;
    group.add(plank);
    const stick = new THREE.Mesh(lib.track(worldUvBox(0.7, 0.04, 0.05, 0.2)), woodDark);
    stick.position.set(6.35, 0.16, 2.38);
    stick.rotation.y = -0.18;
    group.add(stick);
    addBox(lib, group, wood, 4.85, 0.14, 2.3, 0.42, 0.05, 0.1, 0.25);
    addBox(lib, group, woodDark, 7.4, 0.14, 2.26, 0.55, 0.04, 0.08, 0.2);

    const bottle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 8)), glass);
    bottle.rotation.z = Math.PI / 2;
    bottle.position.set(3.85, 0.17, 2.4);
    group.add(bottle);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.02, 0.07, 6)), glass);
    neck.rotation.z = Math.PI / 2;
    neck.position.set(4.0, 0.17, 2.4);
    group.add(neck);
    addBox(lib, group, cap, 4.02, 0.155, 2.38, 0.03, 0.03, 0.03, 0.08);

    return group;
  },
};
