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
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p567-chicken-coop',
  name: 'Chicken coop',
  place: 'Cuba cane',
  footprint: { w: 4.6, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const red = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const pale = lib.color('#e6d6bc', { roughness: 0.96 });
    const scratch = lib.color('#c4b098', { roughness: 0.94 });
    const scratchDark = lib.color('#b09a80', { roughness: 0.95 });
    const wood = lib.color('#6a4a30', { roughness: 0.9 });
    const wire = lib.color('#6a6e68', { roughness: 0.42, metalness: 0.48 });
    const tin = lib.standard('corrugated', { tint: '#b7bdb6', roughness: 0.46, metalness: 0.38 });
    const tinDark = lib.color('#7d847e', { roughness: 0.5, metalness: 0.32 });

    addBox(lib, group, red, 0.1, 0, 0.1, 4.4, 0.04, 3.3, 1.1);
    addBox(lib, group, pale, 0.35, 0.04, 0.35, 3.9, 0.035, 2.75, 0.8);

    const marks: Array<[number, number, number, number, THREE.Material]> = [
      [0.7, 0.55, 0.9, 0.2, scratch],
      [1.4, 1.1, 0.7, -0.35, scratchDark],
      [2.2, 0.7, 1.1, 0.15, scratch],
      [2.8, 1.6, 0.85, 0.4, scratchDark],
      [1.6, 2.2, 0.75, -0.2, scratch],
      [3.2, 2.4, 0.6, 0.55, scratch],
    ];
    for (const [x, z, len, yaw, mat] of marks) {
      const line = new THREE.Mesh(lib.track(worldUvBox(len, 0.012, 0.025, 0.2)), mat);
      line.position.set(x, 0.09, z);
      line.rotation.y = yaw;
      group.add(line);
    }

    const ox = 1.15;
    const oz = 1.2;
    const cw = 2.35;
    const cd = 1.5;
    const posts: Array<[number, number]> = [
      [ox, oz],
      [ox + cw - 0.04, oz],
      [ox, oz + cd - 0.04],
      [ox + cw - 0.04, oz + cd - 0.04],
    ];
    for (const [x, z] of posts) {
      addBox(lib, group, wood, x, 0.07, z, 0.04, 0.58, 0.04, 0.15);
    }

    const wireY = [0.2, 0.36, 0.52];
    for (const y of wireY) {
      addBox(lib, group, wire, ox, y, oz + cd, cw, 0.012, 0.012, 0.12);
      addBox(lib, group, wire, ox, y, oz, 0.012, 0.012, cd, 0.12);
      addBox(lib, group, wire, ox + cw, y, oz, 0.012, 0.012, cd, 0.12);
      if (y > 0.4) {
        addBox(lib, group, wire, ox, y, oz, cw, 0.012, 0.012, 0.12);
      } else {
        addBox(lib, group, wire, ox, y, oz, 0.85, 0.012, 0.012, 0.12);
        addBox(lib, group, wire, ox + 1.5, y, oz, cw - 1.5, 0.012, 0.012, 0.12);
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = ox + 0.15 + i * 0.4;
      const inDoor = x > ox + 0.9 && x < ox + 1.45;
      if (!inDoor) addBox(lib, group, wire, x, 0.16, oz, 0.012, 0.4, 0.012, 0.1);
      addBox(lib, group, wire, x, 0.16, oz + cd, 0.012, 0.4, 0.012, 0.1);
    }
    for (let i = 0; i < 4; i++) {
      addBox(lib, group, wire, ox, 0.16, oz + 0.2 + i * 0.35, 0.012, 0.4, 0.012, 0.1);
      addBox(lib, group, wire, ox + cw, 0.16, oz + 0.2 + i * 0.35, 0.012, 0.4, 0.012, 0.1);
    }

    const ridgeX = ox + cw / 2;
    const south = new THREE.Mesh(lib.track(worldUvBox(2.7, 0.04, 1.05, 0.4)), tin);
    south.position.set(ridgeX, 0.9, 1.35);
    south.rotation.x = -0.32;
    group.add(south);
    const north = new THREE.Mesh(lib.track(worldUvBox(2.7, 0.04, 1.05, 0.4)), tin);
    north.position.set(ridgeX, 0.9, 2.55);
    north.rotation.x = 0.32;
    group.add(north);
    addBox(lib, group, tinDark, ridgeX - 1.32, 1.02, 1.82, 2.64, 0.03, 0.2, 0.25);

    const ramp = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.028, 0.7, 0.25)), wood);
    ramp.position.set(2.28, 0.14, 0.86);
    ramp.rotation.x = -0.28;
    group.add(ramp);

    return group;
  },
};
