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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p380-halt-line',
  name: 'Halt line',
  place: 'Bornholmer',
  footprint: { w: 10.4, d: 7.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.standard('concrete', { tint: '#2a2c30', roughness: 0.97, grayscale: true });
    const crack = lib.color('#16181a', { roughness: 0.96 });
    const white = lib.color('#f4f1ea', { roughness: 0.62 });
    const rubber = lib.color('#2a241c', { roughness: 0.95 });

    const road = new THREE.Mesh(lib.track(worldUvPlane(10.05, 6.85, 1.6)), asphalt);
    road.rotation.x = -Math.PI / 2;
    road.position.set(5.2, 0.008, 3.6);
    group.add(road);

    addBox(lib, group, crack, 0.6, 0.02, 0.8, 0.06, 0.02, 2.4, 0.2);
    addBox(lib, group, crack, 1.8, 0.02, 2.1, 3.4, 0.02, 0.05, 0.2);
    addBox(lib, group, crack, 6.2, 0.02, 1.4, 0.05, 0.02, 3.6, 0.2);
    addBox(lib, group, crack, 7.4, 0.02, 4.6, 2.2, 0.02, 0.045, 0.2);
    addBox(lib, group, crack, 3.3, 0.09, 2.5, 0.05, 0.02, 1.7, 0.15);

    addBox(lib, group, white, 0.55, 0.02, 1.2, 9.3, 0.05, 0.46, 0.3);

    const smear = new THREE.Mesh(lib.track(worldUvBox(2.5, 0.03, 0.5, 0.3)), rubber);
    smear.position.set(5.5, 0.055, 1.4);
    smear.rotation.y = 0.22;
    group.add(smear);

    const block = (x: number, z: number, w: number, d: number): void => {
      addBox(lib, group, white, x, 0.025, z, w, 0.07, d, 0.25);
    };

    block(1.7, 2.45, 0.36, 2.05);
    block(2.85, 2.45, 0.36, 2.05);
    block(1.7, 3.3, 1.51, 0.34);

    block(3.7, 2.45, 0.34, 2.05);
    block(4.85, 2.45, 0.34, 2.05);
    block(3.85, 3.35, 1.15, 0.32);
    block(3.68, 4.12, 1.52, 0.38);

    block(5.7, 2.45, 0.36, 2.05);
    block(5.7, 2.45, 1.2, 0.34);

    block(7.4, 4.14, 1.65, 0.36);
    block(8.05, 2.45, 0.36, 1.7);

    return group;
  },
};
