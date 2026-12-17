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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const SIDE = 2.2;
const COUNT = 7;
const SW = 0.24;
const THICK = 0.15;
const GAP = (SIDE - COUNT * SW) / (COUNT - 1);

export const element: ArchitectureElement = {
  id: 'p175-sleeper-stack',
  name: 'Sleeper stack',
  place: 'Syria pump station',
  footprint: { w: 3.6, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const cap = lib.color('#efe0bc', { roughness: 0.95 });
    const tarA = lib.color('#241c14', { roughness: 0.48, metalness: 0.14 });
    const tarB = lib.color('#3a2c20', { roughness: 0.55, metalness: 0.1 });
    const tar = lib.color('#0c0b09', { roughness: 0.24, metalness: 0.08 });
    const ox = 0.7;
    const oz = 0.65;

    addBox(lib, group, sand, 0.15, 0, 0.15, 3.3, 0.04, 3.15, 0.7);

    for (let course = 0; course < 10; course += 1) {
      const mat = course % 2 === 0 ? tarA : tarB;
      const y = course * THICK;
      for (let i = 0; i < COUNT; i += 1) {
        const o = i * (SW + GAP);
        if (course % 2 === 0) addBox(lib, group, mat, ox, y, oz + o, SIDE, THICK, SW, 0.45);
        else addBox(lib, group, mat, ox + o, y, oz, SW, THICK, SIDE, 0.45);
      }
    }

    addBox(lib, group, cap, ox + 0.12, 10 * THICK, oz + 0.12, SIDE - 0.24, 0.045, SIDE - 0.24, 0.3);
    addBox(lib, group, tar, ox + 0.35, 1.5, oz + 0.4, 0.55, 0.02, 0.4, 0.15);
    addBox(lib, group, tar, ox - 0.02, 0.35, oz + 0.45, 0.045, 0.85, 0.14, 0.1);
    addBox(lib, group, tar, ox + SIDE - 0.04, 0.55, oz + 1.2, 0.05, 0.7, 0.12, 0.1);
    addBox(lib, group, tar, ox + 0.2, 0.04, oz + SIDE + 0.02, 0.7, 0.025, 0.35, 0.12);
    addBox(lib, group, cap, ox + SIDE - 0.15, 0.04, oz - 0.08, 0.35, 0.03, 0.22, 0.12);
    addBox(lib, group, tar, 0.35, 0.04, 0.35, 0.4, 0.02, 0.28, 0.1);

    return group;
  },
};
