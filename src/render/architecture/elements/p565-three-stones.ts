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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p565-three-stones',
  name: 'Three stones',
  place: 'Cuba cane',
  footprint: { w: 2.7, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const scorched = lib.color('#4a3028', { roughness: 0.95 });
    const stone = lib.color('#1c1e20', { roughness: 0.94 });
    const stoneEdge = lib.color('#2e3134', { roughness: 0.9 });
    const ash = lib.color('#f3f0e8', { roughness: 0.98 });
    const ashGrey = lib.color('#d4d0c6', { roughness: 0.96 });
    const clay = lib.color('#c4623c', { roughness: 0.76 });
    const claySoot = lib.color('#5a3428', { roughness: 0.88 });
    const stickMat = lib.color('#6a4a2e', { roughness: 0.92 });
    const char = lib.color('#161412', { roughness: 0.9 });

    addBox(lib, group, earth, 0.08, 0, 0.08, 2.54, 0.05, 2.34, 0.7);
    addBox(lib, group, scorched, 0.7, 0.05, 0.55, 1.15, 0.02, 1.05, 0.4);

    const ashDisc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.38, 0.42, 0.03, 10)), ash);
    ashDisc.position.set(1.28, 0.075, 1.02);
    group.add(ashDisc);
    const ashCore = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.2, 0.025, 8)), ashGrey);
    ashCore.position.set(1.22, 0.095, 0.98);
    group.add(ashCore);

    const s1 = new THREE.Mesh(lib.track(worldUvBox(0.46, 0.28, 0.4, 0.25)), stone);
    s1.position.set(0.82, 0.2, 0.72);
    s1.rotation.y = 0.35;
    group.add(s1);
    const s1b = new THREE.Mesh(lib.track(worldUvBox(0.22, 0.12, 0.18, 0.2)), stoneEdge);
    s1b.position.set(0.98, 0.32, 0.8);
    s1b.rotation.y = 0.2;
    group.add(s1b);

    const s2 = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.26, 0.36, 0.25)), stone);
    s2.position.set(1.78, 0.19, 0.68);
    s2.rotation.y = -0.4;
    group.add(s2);
    const s2b = new THREE.Mesh(lib.track(worldUvBox(0.2, 0.1, 0.16, 0.2)), stoneEdge);
    s2b.position.set(1.66, 0.3, 0.78);
    group.add(s2b);

    const s3 = new THREE.Mesh(lib.track(worldUvBox(0.4, 0.3, 0.44, 0.25)), stone);
    s3.position.set(1.22, 0.21, 1.52);
    s3.rotation.y = 0.6;
    group.add(s3);
    const s3b = new THREE.Mesh(lib.track(worldUvBox(0.18, 0.1, 0.2, 0.2)), stoneEdge);
    s3b.position.set(1.38, 0.34, 1.42);
    s3b.rotation.z = 0.15;
    group.add(s3b);

    const pot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.11, 0.16, 8)), clay);
    pot.position.set(1.26, 0.18, 1.02);
    group.add(pot);
    const potBelly = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.13, 0.08, 8)), clay);
    potBelly.position.set(1.26, 0.16, 1.02);
    group.add(potBelly);
    const potFoot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 8)), claySoot);
    potFoot.position.set(1.26, 0.1, 1.02);
    group.add(potFoot);
    const potRim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.145, 0.12, 0.03, 8)), clay);
    potRim.position.set(1.26, 0.275, 1.02);
    group.add(potRim);

    const stick = new THREE.Mesh(lib.track(worldUvBox(0.035, 0.78, 0.035, 0.15)), stickMat);
    stick.position.set(1.95, 0.32, 1.62);
    stick.rotation.z = 0.82;
    group.add(stick);
    addBox(lib, group, char, 2.12, 0.52, 1.58, 0.05, 0.08, 0.05, 0.1);

    return group;
  },
};
