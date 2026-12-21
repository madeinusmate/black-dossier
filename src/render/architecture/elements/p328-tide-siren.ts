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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const span = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  a: [number, number, number],
  b: [number, number, number],
): void => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p328-tide-siren',
  name: 'Tide siren',
  place: 'Venice',
  front: '-z',
  footprint: { w: 2.4, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const pave = lib.color('#e5dfd2', { roughness: 0.92 });
    const grey = lib.color('#8d9398', { roughness: 0.45, metalness: 0.62 });
    const greyDark = lib.color('#5c6368', { roughness: 0.4, metalness: 0.55 });
    const cable = lib.color('#1a1c1e', { roughness: 0.55, metalness: 0.35 });
    const board = lib.color('#d8c7a4', { roughness: 0.86 });
    const paper = lib.color('#f3ead6', { roughness: 0.9 });
    const frame = lib.color('#4a3a28', { roughness: 0.8 });

    box(lib, group, pave, 2.4, 0.05, 1.8, 0, 0, 0, 0.5);
    const foot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 10)), greyDark);
    foot.position.set(0.58, 0.08, 0.72);
    group.add(foot);
    const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.055, 2.4, 10)), grey);
    post.position.set(0.58, 1.28, 0.72);
    group.add(post);

    const horn = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.04, 0.3, 10)), grey);
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(0.82, 2.22, 0.72);
    group.add(horn);
    const mouth = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.012, 6, 12)), greyDark);
    mouth.rotation.y = Math.PI / 2;
    mouth.position.set(0.97, 2.22, 0.72);
    group.add(mouth);
    box(lib, group, greyDark, 0.08, 0.08, 0.08, 0.5, 2.1, 0.68, 0.1);

    span(lib, group, cable, 0.01, [0.66, 2.14, 0.72], [0.66, 1.35, 0.72]);
    span(lib, group, cable, 0.01, [0.66, 1.35, 0.72], [1.2, 1.35, 0.55]);

    box(lib, group, frame, 0.78, 0.7, 0.05, 1.15, 1.02, 0.48, 0.15);
    box(lib, group, paper, 0.64, 0.54, 0.02, 1.22, 1.1, 0.46, 0.12);
    box(lib, group, board, 0.64, 0.08, 0.015, 1.22, 1.12, 0.45, 0.08);
    box(lib, group, board, 0.5, 0.035, 0.012, 1.28, 1.28, 0.448, 0.06);
    box(lib, group, board, 0.42, 0.035, 0.012, 1.28, 1.36, 0.448, 0.06);
    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 1.02, 6)), frame);
    peg.position.set(1.28, 0.56, 0.52);
    group.add(peg);
    const pegB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 1.02, 6)), frame);
    pegB.position.set(1.78, 0.56, 0.52);
    group.add(pegB);
    return group;
  },
};
