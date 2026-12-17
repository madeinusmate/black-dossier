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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p244-shoulder-pole',
  name: 'Shoulder pole',
  place: 'Hong Kong harbour',
  footprint: { w: 5.2, d: 1.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3e4744', roughness: 0.66, metalness: 0.06 });
    const bamboo = lib.standard('planks', { tint: '#d2b06a', roughness: 0.8 });
    const band = lib.standard('planks', { tint: '#8a6236', roughness: 0.84 });
    const basket = lib.standard('planks', { tint: '#c49a58', roughness: 0.9 });
    const greens = lib.color('#4f6a38', { roughness: 0.86 });
    const straw = lib.color('#d8c27a', { roughness: 0.9 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.8, metalness: 0.2 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(5.0, 1.7, 0.7)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(2.6, 0.01, 0.95);
    group.add(pad);
    addBox(lib, group, wet, 0.3, 0.012, 0.4, 4.5, 0.01, 0.85, 0.45);

    const basketAt = (x: number, fill: THREE.Material): void => {
      addBox(lib, group, basket, x, 0.02, 0.48, 0.68, 0.28, 0.52, 0.25);
      addBox(lib, group, band, x - 0.02, 0.28, 0.46, 0.72, 0.035, 0.56, 0.15);
      addBox(lib, group, bamboo, x + 0.06, 0.3, 0.5, 0.035, 0.2, 0.035, 0.1);
      addBox(lib, group, bamboo, x + 0.58, 0.3, 0.5, 0.035, 0.2, 0.035, 0.1);
      addBox(lib, group, bamboo, x + 0.06, 0.3, 0.94, 0.035, 0.2, 0.035, 0.1);
      addBox(lib, group, bamboo, x + 0.58, 0.3, 0.94, 0.035, 0.2, 0.035, 0.1);
      addBox(lib, group, fill, x + 0.1, 0.3, 0.58, 0.48, 0.1, 0.32, 0.15);
    };
    basketAt(0.42, greens);
    basketAt(3.85, rust);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 4.35, 8)), bamboo);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(2.55, 0.4, 0.74);
    group.add(pole);
    const wrapA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 8)), band);
    wrapA.rotation.z = Math.PI / 2;
    wrapA.position.set(0.85, 0.4, 0.74);
    group.add(wrapA);
    const wrapB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 8)), band);
    wrapB.rotation.z = Math.PI / 2;
    wrapB.position.set(4.25, 0.4, 0.74);
    group.add(wrapB);

    const brim = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.22, 0.07, 14)), straw);
    brim.position.set(2.35, 0.06, 1.32);
    group.add(brim);
    const crown = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.09, 0.05, 10)), straw);
    crown.position.set(2.35, 0.1, 1.32);
    group.add(crown);

    return group;
  },
};
