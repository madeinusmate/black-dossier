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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p558-gravel-footprints',
  name: 'Gravel footprints',
  place: 'Panmunjom',
  footprint: { w: 8.4, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const gravel = lib.standard('rock', { tint: '#e4dccf', roughness: 0.96 });
    const groove = lib.standard('rock', { tint: '#c9c0b2', roughness: 0.94 });
    const printMat = lib.standard('dirt', { tint: '#2e2822', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#8a6844', roughness: 0.88 });
    const timberDark = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });

    addBox(lib, group, gravel, 0.15, 0, 0.12, 8.1, 0.04, 3.15, 0.55);

    const lineGeo = lib.track(worldUvBox(0.016, 0.008, 2.2, 0.4));
    for (let i = 0; i < 26; i++) {
      const line = new THREE.Mesh(lineGeo, groove);
      line.position.set(0.55 + i * 0.3 + 0.008, 0.044, 0.85 + 1.1);
      line.receiveShadow = true;
      group.add(line);
    }

    const sole = lib.track(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 10));
    const heel = lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 8));
    for (let i = 0; i < 8; i++) {
      const x = 0.9 + i * 0.82;
      const shift = i % 2 === 0 ? 0.04 : -0.03;
      const feet: Array<[number, number, number]> = [
        [x, 1.2 + shift, -0.1],
        [x + 0.06, 2.02 - shift, 0.08],
      ];
      for (const [fx, fz, toe] of feet) {
        const pad = new THREE.Mesh(sole, printMat);
        pad.position.set(fx, 0.05, fz);
        pad.scale.set(1.45, 1, 0.82);
        pad.rotation.y = toe;
        pad.receiveShadow = true;
        group.add(pad);
        const back = new THREE.Mesh(heel, printMat);
        back.position.set(fx - 0.1, 0.052, fz);
        back.scale.set(1.1, 1, 0.85);
        back.receiveShadow = true;
        group.add(back);
      }
    }

    addBox(lib, group, timber, 0.4, 0.045, 0.28, 1.6, 0.028, 0.03, 0.2);
    addBox(lib, group, timberDark, 1.95, 0.042, 0.1, 0.04, 0.03, 0.58, 0.15);
    for (let i = 0; i < 7; i++) {
      addBox(lib, group, timberDark, 1.98, 0.04, 0.14 + i * 0.075, 0.16, 0.012, 0.014, 0.08);
    }

    return group;
  },
};
