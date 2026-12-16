import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 6.4;
const D = 8.25;

export const element: ArchitectureElement = {
  id: 'p04-cart-workshop',
  name: 'Cart-width workshop',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const groundMat = lib.color('#b7a48c', { roughness: 0.94 });
    const upper = lib.color('#f4ecdc', { roughness: 0.9 });
    const roofLime = lib.color('#f7f3e8', { roughness: 0.88 });
    const dark = lib.color('#3a342e', { roughness: 0.96 });
    const floor = lib.color('#5c5348', { roughness: 0.95 });
    const timber = lib.standard('planks', { tint: '#7a5336', roughness: 0.82 });
    const sackMat = lib.color('#c2b49a', { roughness: 0.95 });

    const bodyD = 7.15;
    const groundH = 2.84;
    const pier = 0.4;
    const openingH = 2.58;

    addBox(group, lib, groundMat, 0, 0, 0, pier, groundH, bodyD);
    addBox(group, lib, groundMat, W - pier, 0, 0, pier, groundH, bodyD);
    addBox(group, lib, groundMat, 0, 0, 0, W, groundH, 0.42);
    addBox(group, lib, groundMat, pier, openingH, bodyD - 0.46, W - pier * 2, groundH - openingH, 0.46);

    addBox(group, lib, floor, pier, 0.04, 0.42, W - pier * 2, 0.08, bodyD - 0.9);
    addBox(group, lib, dark, pier, 0.12, 0.42, W - pier * 2, 2.3, 0.08);
    addBox(group, lib, timber, 1.6, 0.08, 6.35, 2.6, 0.2, 0.24, 0.7);
    addBox(group, lib, timber, 0.7, 2.28, 6.55, W - 1.4, 0.16, 0.9, 0.6);

    const sack = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.36, 10, 8)), sackMat);
    sack.scale.set(1.05, 0.7, 0.88);
    sack.position.set(1.15, 0.28, 6.2);
    group.add(sack);

    const hangLeaf = (x: number, angle: number): void => {
      const hinge = new THREE.Group();
      hinge.position.set(x, 0, bodyD - 0.2);
      hinge.rotation.y = angle;
      const leaf = new THREE.Mesh(lib.track(worldUvBox(0.78, 2.28, 0.07, 0.45)), timber);
      leaf.position.set(0.39, 1.14, 0);
      hinge.add(leaf);
      group.add(hinge);
    };
    hangLeaf(0.48, -1.05);
    hangLeaf(1.35, -0.72);

    addBox(group, lib, upper, 0, groundH, 0, W, 0.22, D);
    const bracketX = [1.05, 2.45, 3.9, 5.25];
    for (const bx of bracketX) {
      addBox(group, lib, timber, bx, 2.32, 6.85, 0.16, 0.22, 0.55, 0.4);
      addBox(group, lib, timber, bx, 2.52, 7.15, 0.16, 0.18, 0.62, 0.4);
      addBox(group, lib, timber, bx, 2.68, 7.45, 0.14, 0.16, 0.62, 0.4);
      const brace = new THREE.Mesh(lib.track(worldUvBox(0.1, 0.1, 1.05, 0.4)), timber);
      brace.position.set(bx + 0.08, 2.48, 7.35);
      brace.rotation.x = -0.52;
      group.add(brace);
    }

    const upperY = groundH + 0.22;
    const upperH = 2.55;
    addBox(group, lib, upper, 0.1, upperY, 0.1, W - 0.2, upperH, 0.38);
    addBox(group, lib, upper, 0.1, upperY, 0.1, 0.38, upperH, D - 0.55);
    addBox(group, lib, upper, W - 0.48, upperY, 0.1, 0.38, upperH, D - 0.55);
    addBox(group, lib, upper, 0.1, upperY, D - 0.42, W - 0.2, upperH, 0.32);
    addBox(group, lib, dark, 2.55, upperY + 0.85, D - 0.28, 0.85, 1.05, 0.12);

    const roofY = upperY + upperH;
    addBox(group, lib, roofLime, 0, roofY, 0, W, 0.16, D);
    addBox(group, lib, upper, 0, roofY + 0.16, 0, W, 0.55, 0.16);
    addBox(group, lib, upper, 0, roofY + 0.16, D - 0.16, W, 0.55, 0.16);
    addBox(group, lib, upper, 0, roofY + 0.16, 0.16, 0.16, 0.55, D - 0.32);
    addBox(group, lib, upper, W - 0.16, roofY + 0.16, 0.16, 0.16, 0.55, D - 0.32);

    return group;
  },
};
