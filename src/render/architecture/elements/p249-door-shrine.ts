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
  tile = 0.3,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCharm = (
  lib: MaterialLibrary,
  group: THREE.Group,
  gold: THREE.Material,
  red: THREE.Material,
  x: number,
  y: number,
  z: number,
): void => {
  const string = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4)), red);
  string.position.set(x, y - 0.05, z);
  group.add(string);
  const disc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 10)), gold);
  disc.rotation.x = Math.PI / 2;
  disc.position.set(x, y - 0.12, z);
  group.add(disc);
  addBox(lib, group, red, x - 0.02, y - 0.22, z - 0.01, 0.04, 0.1, 0.02, 0.08);
};

export const element: ArchitectureElement = {
  id: 'p249-door-shrine',
  name: 'Door shrine',
  place: 'Hong Kong harbour',
  footprint: { w: 1.9, d: 1.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#cfc6b6', roughness: 0.9 });
    const stain = lib.standard('concrete', { tint: '#5c574e', roughness: 0.55, metalness: 0.05 });
    const door = lib.standard('planks', { tint: '#6a4a32', roughness: 0.86 });
    const bamboo = lib.standard('planks', { tint: '#c9a15a', roughness: 0.8 });
    const red = lib.color('#c4312c', { roughness: 0.42 });
    const redDeep = lib.color('#8e1c22', { roughness: 0.5 });
    const gold = lib.color('#e0c36a', { roughness: 0.28, metalness: 0.7 });
    const ash = lib.color('#9a9590', { roughness: 0.95 });
    const cup = lib.color('#d9d3c6', { roughness: 0.4, metalness: 0.12 });
    const zinc = lib.color('#8d9490', { roughness: 0.35, metalness: 0.6 });

    addBox(lib, group, plaster, 0, 0, 0, 1.9, 2.55, 0.2, 0.55);
    addBox(lib, group, stain, 0.15, 0, 0.16, 1.6, 0.08, 0.55, 0.3);
    addBox(lib, group, door, 0.42, 0.02, 0.18, 1.02, 2.12, 0.07, 0.35);
    addBox(lib, group, bamboo, 0.34, 0, 0.16, 0.08, 2.22, 0.1, 0.2);
    addBox(lib, group, bamboo, 1.44, 0, 0.16, 0.08, 2.22, 0.1, 0.2);
    addBox(lib, group, bamboo, 0.34, 2.14, 0.16, 1.18, 0.1, 0.1, 0.2);
    addBox(lib, group, zinc, 1.28, 1.02, 0.24, 0.04, 0.12, 0.06, 0.08);

    addBox(lib, group, red, 0.66, 1.38, 0.24, 0.52, 0.04, 0.26, 0.12);
    addBox(lib, group, redDeep, 0.7, 1.28, 0.28, 0.06, 0.1, 0.16, 0.1);
    addBox(lib, group, redDeep, 1.08, 1.28, 0.28, 0.06, 0.1, 0.16, 0.1);
    addBox(lib, group, red, 0.88, 1.62, 0.25, 0.11, 0.15, 0.012, 0.08);
    addBox(lib, group, gold, 0.9, 1.7, 0.26, 0.07, 0.02, 0.012, 0.05);

    const cupMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 8)), cup);
    cupMesh.position.set(0.8, 1.455, 0.38);
    group.add(cupMesh);
    const ashPile = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.03, 0.035, 7)), ash);
    ashPile.position.set(1.02, 1.42, 0.4);
    group.add(ashPile);
    addBox(lib, group, ash, 0.98, 1.42, 0.36, 0.08, 0.012, 0.07, 0.08);
    addBox(lib, group, bamboo, 0.9, 1.42, 0.36, 0.012, 0.16, 0.012, 0.06);
    addBox(lib, group, bamboo, 0.94, 1.42, 0.4, 0.012, 0.18, 0.012, 0.06);

    addCharm(lib, group, gold, red, 0.92, 1.38, 0.42);

    return group;
  },
};
