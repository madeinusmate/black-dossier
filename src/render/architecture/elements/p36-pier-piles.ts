import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  segments = 10,
): void => {
  if (height < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, height, segments)), mat);
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p36-pier-piles',
  name: 'Pier on piles',
  place: 'Hong Kong harbour',
  footprint: { w: 22, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p36-pier-piles';

    const concrete = lib.standard('concrete', { tint: '#c2beb4', roughness: 0.93 });
    const concreteDark = lib.standard('concrete', { tint: '#8d8980', roughness: 0.95 });
    const plank = lib.standard('planks', { tint: '#c49a68', roughness: 0.84 });
    const joist = lib.standard('planks', { tint: '#7a5a38', roughness: 0.9 });
    const wet = lib.color('#3c342c', { roughness: 0.94 });
    const tide = lib.color('#24302a', { roughness: 0.88 });
    const salt = lib.color('#e7e2d6', { roughness: 0.62 });
    const dry = lib.standard('planks', { tint: '#c49660', roughness: 0.86 });
    const iron = lib.color('#2e3236', { roughness: 0.45, metalness: 0.55 });
    const waterMat = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#3e6a72' }));

    const waterY = 0.58;
    const deckTop = waterY + 3.6;
    const quayFace = 5.05;

    addBox(group, lib, 20, deckTop, quayFace - 0.3, 1.0, 0, 0.3, concrete, 2.2);
    addBox(group, lib, 20, 0.86, 0.08, 1.0, waterY, quayFace - 0.02, tide, 0.8);
    addBox(group, lib, 20, 0.07, 0.1, 1.0, waterY + 0.84, quayFace - 0.03, salt, 0.4);
    addBox(group, lib, 7.3, 0.22, 0.28, 7.45, deckTop - 0.22, quayFace - 0.18, joist, 0.7);

    const pileX = [8.55, 11.05, 13.55];
    const pileZ = [6.35, 8.55, 10.75, 12.95, 15.05];
    const pileTop = 3.48;
    for (const x of pileX) {
      for (const z of pileZ) {
        addCyl(group, lib, 0.2, waterY, x, 0, z, wet, 10);
        addCyl(group, lib, 0.2, 0.84, x, waterY - 0.01, z, tide, 10);
        addCyl(group, lib, 0.225, 0.08, x, waterY + 0.82, z, salt, 10);
        addCyl(group, lib, 0.2, pileTop - (waterY + 0.9), x, waterY + 0.88, z, dry, 10);
      }
    }
    for (const z of pileZ) {
      addBox(group, lib, 5.5, 0.34, 0.26, 8.3, pileTop - 0.04, z - 0.13, joist, 0.8);
    }
    for (const x of [8.7, 13.4]) {
      addBox(group, lib, 0.24, 0.34, 9.3, x, deckTop - 0.45, 6.15, joist, 1);
    }

    const plankZ0 = 5.15;
    const plankSpan = 0.42;
    for (let i = 0; i < 26; i++) {
      const z = plankZ0 + i * (plankSpan + 0.03);
      addBox(group, lib, 7.15, 0.11, plankSpan, 7.5, deckTop - 0.11, z, plank, 0.9);
    }
    addBox(group, lib, 0.16, 0.18, 11.2, 7.55, deckTop, 5.2, joist, 1);
    addBox(group, lib, 0.16, 0.18, 11.2, 14.45, deckTop, 5.2, joist, 1);

    const bollard = (x: number, z: number): void => {
      addCyl(group, lib, 0.22, 0.12, x, deckTop, z, iron, 10);
      addCyl(group, lib, 0.12, 0.48, x, deckTop + 0.1, z, iron, 10);
      addCyl(group, lib, 0.16, 0.08, x, deckTop + 0.56, z, iron, 10);
    };
    bollard(11.05, 15.55);
    bollard(10.2, 5.55);

    const ladderZ = 14.15;
    addBox(group, lib, 0.08, 3.25, 0.08, 14.85, 0.9, ladderZ, iron, 0.3);
    addBox(group, lib, 0.08, 3.25, 0.08, 14.85, 0.9, ladderZ + 0.42, iron, 0.3);
    for (let i = 0; i < 8; i++) {
      addBox(group, lib, 0.06, 0.05, 0.5, 14.86, 1.15 + i * 0.36, ladderZ, iron, 0.2);
    }

    const water = new THREE.Mesh(lib.track(worldUvPlane(21.2, 12.7, 2.5)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(11, waterY, 11.2);
    group.add(water);

    addBox(group, lib, 1.4, 0.35, 0.9, 2.2, deckTop, 1.4, concreteDark, 0.8);

    return group;
  },
};
