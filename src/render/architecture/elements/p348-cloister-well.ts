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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addArchAlongX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  x1: number,
  z: number,
  depth: number,
): void => {
  const span = x1 - x0;
  const mid = (x0 + x1) / 2;
  const rise = 0.76;
  const spring = 1.58;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const ang = Math.PI * (1 - t);
    const cx = mid + Math.cos(ang) * (span * 0.46);
    const cy = spring + Math.sin(ang) * rise;
    const seg = (span / n) * 1.18;
    const mesh = new THREE.Mesh(lib.track(worldUvBox(seg, 0.22, depth, 0.35)), mat);
    mesh.position.set(cx, cy, z + depth / 2);
    mesh.rotation.z = ang - Math.PI / 2;
    group.add(mesh);
  }
};

const addArchAlongZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  z0: number,
  z1: number,
  x: number,
  depth: number,
): void => {
  const span = z1 - z0;
  const mid = (z0 + z1) / 2;
  const rise = 0.76;
  const spring = 1.58;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const ang = Math.PI * (1 - t);
    const cz = mid + Math.cos(ang) * (span * 0.46);
    const cy = spring + Math.sin(ang) * rise;
    const seg = (span / n) * 1.18;
    const mesh = new THREE.Mesh(lib.track(worldUvBox(depth, 0.22, seg, 0.35)), mat);
    mesh.position.set(x + depth / 2, cy, cz);
    mesh.rotation.x = Math.PI / 2 - ang;
    group.add(mesh);
  }
};

export const element: ArchitectureElement = {
  id: 'p348-cloister-well',
  name: 'Cloister well',
  place: 'Venice',
  footprint: { w: 9.6, d: 9.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const brick = lib.color('#a44436', { roughness: 0.94 });
    const brickDark = lib.color('#7a382e', { roughness: 0.96 });
    const stone = lib.color('#f0ebe2', { roughness: 0.84 });
    const iron = lib.color('#1a1c1e', { roughness: 0.4, metalness: 0.68 });
    const shaft = lib.color('#2a2826', { roughness: 0.9 });
    const weed = lib.color('#4c7336', { roughness: 0.92 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, brick, 0.3, 0, 0.3, 9.0, 0.05, 9.0, 0.45);

    const piers: Array<[number, number]> = [
      [0.36, 0.36],
      [4.55, 0.36],
      [8.74, 0.36],
      [0.36, 4.55],
      [8.74, 4.55],
      [0.36, 8.74],
      [4.55, 8.74],
      [8.74, 8.74],
    ];
    for (const [x, z] of piers) {
      addBox(lib, group, brickDark, x, 0, z, 0.5, 0.16, 0.5, 0.25);
      addBox(lib, group, brick, x, 0.16, z, 0.5, 2.3, 0.5, 0.4);
      addBox(lib, group, stone, x - 0.05, 1.5, z - 0.05, 0.6, 0.1, 0.6, 0.3);
      addBox(lib, group, stone, x - 0.04, 2.36, z - 0.04, 0.58, 0.1, 0.58, 0.3);
    }

    addArchAlongX(lib, group, brick, 0.9, 4.52, 0.36, 0.5);
    addArchAlongX(lib, group, brick, 5.08, 8.72, 0.36, 0.5);
    addArchAlongX(lib, group, brick, 0.9, 4.52, 8.74, 0.5);
    addArchAlongX(lib, group, brick, 5.08, 8.72, 8.74, 0.5);
    addArchAlongZ(lib, group, brick, 0.9, 4.52, 0.36, 0.5);
    addArchAlongZ(lib, group, brick, 5.08, 8.72, 0.36, 0.5);
    addArchAlongZ(lib, group, brick, 0.9, 4.52, 8.74, 0.5);
    addArchAlongZ(lib, group, brick, 5.08, 8.72, 8.74, 0.5);

    addBox(lib, group, brickDark, 0.28, 2.46, 0.28, 9.04, 0.18, 0.66, 0.4);
    addBox(lib, group, brickDark, 0.28, 2.46, 8.66, 9.04, 0.18, 0.66, 0.4);
    addBox(lib, group, brickDark, 0.28, 2.46, 0.28, 0.66, 0.18, 9.04, 0.4);
    addBox(lib, group, brickDark, 8.66, 2.46, 0.28, 0.66, 0.18, 9.04, 0.4);

    addBox(lib, group, stone, 3.55, 0.05, 3.55, 2.5, 0.16, 2.5, 0.6);
    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.68, 0.74, 0.7, 12)), stone);
    drum.position.set(4.8, 0.56, 4.8);
    group.add(drum);
    const lip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.84, 0.78, 0.12, 12)), stone);
    lip.position.set(4.8, 0.96, 4.8);
    group.add(lip);
    const mouth = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 12)), water);
    mouth.position.set(4.8, 0.94, 4.8);
    group.add(mouth);
    const hole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.36, 0.5, 12)), shaft);
    hole.position.set(4.8, 0.62, 4.8);
    group.add(hole);
    addBox(lib, group, iron, 4.02, 0.98, 4.77, 1.56, 0.04, 0.06, 0.1);
    addBox(lib, group, stone, 4.02, 0.9, 4.02, 0.16, 0.14, 0.16, 0.15);
    addBox(lib, group, stone, 5.42, 0.9, 4.02, 0.16, 0.14, 0.16, 0.15);
    addBox(lib, group, stone, 4.02, 0.9, 5.42, 0.16, 0.14, 0.16, 0.15);
    addBox(lib, group, stone, 5.42, 0.9, 5.42, 0.16, 0.14, 0.16, 0.15);

    addBox(lib, group, weed, 6.55, 0.05, 3.05, 0.03, 0.22, 0.04, 0.08);
    addBox(lib, group, weed, 6.62, 0.05, 3.1, 0.025, 0.16, 0.035, 0.08);
    addBox(lib, group, weed, 6.5, 0.05, 3.12, 0.028, 0.18, 0.03, 0.08);
    addBox(lib, group, weed, 6.58, 0.05, 3.0, 0.08, 0.03, 0.1, 0.08);

    return group;
  },
};
