import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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

export const element: ArchitectureElement = {
  id: 'p243-sack-chute',
  name: 'Sack chute',
  place: 'Hong Kong harbour',
  footprint: { w: 6.2, d: 3.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3d4643', roughness: 0.68, metalness: 0.05 });
    const plaster = lib.standard('plaster', { tint: '#b3a894', roughness: 0.92 });
    const timber = lib.standard('planks', { tint: '#c4a15c', roughness: 0.84 });
    const darkWood = lib.standard('planks', { tint: '#6d4c30', roughness: 0.88 });
    const sack = lib.color('#c6a56e', { roughness: 0.92 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.8, metalness: 0.25 });
    const dark = lib.color('#141311', { roughness: 0.94 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(5.9, 2.7, 0.8)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(3.1, 0.01, 1.5);
    group.add(pad);
    addBox(lib, group, wet, 3.6, 0.012, 1.05, 1.8, 0.015, 0.9, 0.4);

    addBox(lib, group, plaster, 0.16, 0, 0.35, 0.3, 3.4, 0.7, 0.5);
    addBox(lib, group, plaster, 0.16, 0, 2.05, 0.3, 3.4, 0.65, 0.5);
    addBox(lib, group, plaster, 0.16, 0, 1.05, 0.3, 1.62, 1.0, 0.4);
    addBox(lib, group, plaster, 0.16, 2.9, 1.05, 0.3, 0.5, 1.0, 0.35);
    addBox(lib, group, dark, 0.28, 1.62, 1.15, 0.1, 1.22, 0.82, 0.25);
    addBox(lib, group, timber, 0.12, 1.55, 1.05, 0.08, 1.4, 0.08, 0.12);
    addBox(lib, group, timber, 0.12, 1.55, 1.95, 0.08, 1.4, 0.08, 0.12);
    addBox(lib, group, timber, 0.12, 2.85, 1.05, 0.08, 0.08, 0.98, 0.12);
    addBox(lib, group, rust, 0.32, 1.64, 1.28, 0.28, 0.08, 0.48, 0.12);

    const run = 4.15;
    const drop = 1.4;
    const angle = Math.atan2(drop, run);
    const len = Math.hypot(run, drop);
    const chute = new THREE.Group();
    chute.position.set(2.5, 1.02, 1.5);
    chute.rotation.z = -angle;
    group.add(chute);

    const floor = new THREE.Mesh(lib.track(worldUvBox(len, 0.05, 0.42, 0.35)), timber);
    chute.add(floor);
    const sideL = new THREE.Mesh(lib.track(worldUvBox(len, 0.16, 0.04, 0.25)), darkWood);
    sideL.position.set(0, 0.09, -0.2);
    chute.add(sideL);
    const sideR = new THREE.Mesh(lib.track(worldUvBox(len, 0.16, 0.04, 0.25)), darkWood);
    sideR.position.set(0, 0.09, 0.2);
    chute.add(sideR);
    for (let i = 0; i < 5; i++) {
      const batten = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.035, 0.42, 0.12)), darkWood);
      batten.position.set(-1.6 + i * 0.8, 0.04, 0);
      chute.add(batten);
    }

    addBox(lib, group, sack, 4.5, 0, 1.18, 0.72, 0.4, 0.52, 0.25);
    addBox(lib, group, sack, 4.7, 0.18, 1.32, 0.48, 0.28, 0.36, 0.2);
    addBox(lib, group, sack, 5.15, 0, 1.4, 0.5, 0.32, 0.4, 0.2);
    addBox(lib, group, rust, 5.35, 0.3, 1.55, 0.12, 0.08, 0.12, 0.08);
    addBox(lib, group, timber, 4.35, 0, 1.1, 0.08, 0.22, 0.08, 0.1);
    addBox(lib, group, timber, 4.35, 0, 1.7, 0.08, 0.22, 0.08, 0.1);

    return group;
  },
};
