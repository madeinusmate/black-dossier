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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p166-bilingual-sign',
  name: 'Bilingual sign',
  place: 'Syria pump station',
  front: '-z',
  footprint: { w: 2.8, d: 1.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2b0', roughness: 0.97 });
    const concrete = lib.standard('concrete', { tint: '#d5d0c2', roughness: 0.92 });
    const steel = lib.color('#8a8680', { roughness: 0.5, metalness: 0.58 });
    const white = lib.color('#f3f0e6', { roughness: 0.7 });
    const red = lib.color('#9e2a22', { roughness: 0.55 });
    const ink = lib.color('#2a2826', { roughness: 0.75 });
    const back = lib.color('#c4b496', { roughness: 0.88 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(2.6, 0.95, 0.8)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.4, 0.01, 0.55);
    group.add(ground);

    addBox(lib, group, concrete, 0.32, 0, 0.38, 0.28, 0.08, 0.28, 0.25);
    addBox(lib, group, concrete, 2.08, 0, 0.38, 0.28, 0.08, 0.28, 0.25);
    addBox(lib, group, steel, 0.42, 0.08, 0.48, 0.08, 1.5, 0.08, 0.12);
    addBox(lib, group, steel, 2.18, 0.08, 0.48, 0.08, 1.5, 0.08, 0.12);

    addBox(lib, group, white, 0.22, 1.55, 0.42, 2.32, 0.84, 0.045, 0.4);
    addBox(lib, group, red, 0.22, 1.55, 0.395, 2.32, 0.09, 0.02, 0.2);

    addBox(lib, group, ink, 0.38, 2.16, 0.4, 0.74, 0.045, 0.02, 0.1);
    addBox(lib, group, ink, 0.38, 2.04, 0.4, 0.48, 0.04, 0.02, 0.1);
    addBox(lib, group, ink, 0.38, 1.92, 0.4, 0.86, 0.042, 0.02, 0.1);
    addBox(lib, group, ink, 0.38, 1.8, 0.4, 0.36, 0.04, 0.02, 0.1);

    addBox(lib, group, ink, 1.42, 2.18, 0.4, 0.52, 0.04, 0.02, 0.1);
    addBox(lib, group, ink, 1.42, 2.06, 0.4, 0.78, 0.038, 0.02, 0.1);
    addBox(lib, group, ink, 1.42, 1.94, 0.4, 0.4, 0.04, 0.02, 0.1);
    addBox(lib, group, ink, 1.42, 1.82, 0.4, 0.66, 0.04, 0.02, 0.1);

    addBox(lib, group, ink, 1.78, 1.68, 0.395, 0.34, 0.035, 0.02, 0.08);
    const headUp = new THREE.Mesh(lib.track(worldUvBox(0.14, 0.028, 0.016, 0.08)), ink);
    headUp.position.set(2.16, 1.74, 0.386);
    headUp.rotation.z = 0.5;
    group.add(headUp);
    const headDn = new THREE.Mesh(lib.track(worldUvBox(0.14, 0.028, 0.016, 0.08)), ink);
    headDn.position.set(2.16, 1.66, 0.386);
    headDn.rotation.z = -0.5;
    group.add(headDn);

    const curl = new THREE.Mesh(lib.track(worldUvBox(0.18, 0.1, 0.018, 0.1)), back);
    curl.position.set(2.38, 2.28, 0.48);
    curl.rotation.z = -0.65;
    curl.rotation.x = 0.55;
    group.add(curl);

    return group;
  },
};
