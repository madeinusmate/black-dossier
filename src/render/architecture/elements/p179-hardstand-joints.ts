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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p179-hardstand-joints',
  name: 'Hardstand joints',
  place: 'Syria pump station',
  footprint: { w: 9.2, d: 6.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const track = lib.color('#cbb892', { roughness: 0.96 });
    const rut = lib.color('#8d7348', { roughness: 0.94 });
    const slab = lib.color('#cfc6b4', { roughness: 0.88 });
    const slabB = lib.color('#b7b0a0', { roughness: 0.9 });
    const tar = lib.color('#141210', { roughness: 0.32, metalness: 0.06 });
    const crack = lib.color('#2a241c', { roughness: 0.7 });

    addBox(lib, group, sand, 0.15, 0, 0.2, 8.9, 0.04, 6.0, 0.9);
    addBox(lib, group, track, 0.2, 0.03, 2.05, 3.95, 0.045, 2.35, 0.7);
    addBox(lib, group, rut, 0.25, 0.06, 2.28, 3.85, 0.03, 0.28, 0.25);
    addBox(lib, group, rut, 0.25, 0.06, 3.85, 3.85, 0.03, 0.32, 0.25);
    addBox(lib, group, sand, 3.7, 0.07, 2.35, 0.55, 0.04, 1.7, 0.3);

    const x0 = 4.15;
    const z0 = 1.25;
    const S = 1.88;
    const G = 0.1;
    const slabH = 0.14;

    addBox(lib, group, slab, x0, 0.05, z0 + S + G, S, slabH, S, 0.8);
    addBox(lib, group, slabB, x0 + S + G, 0.05, z0, S, slabH, S, 0.8);
    addBox(lib, group, slab, x0 + S + G, 0.05, z0 + S + G, S, slabH, S, 0.8);

    addBox(lib, group, slabB, x0, 0.05, z0, 1.12, slabH, S, 0.7);
    addBox(lib, group, slab, x0 + 1.28, 0.06, z0 + 0.28, 0.52, 0.11, 1.15, 0.6);
    const chunk = new THREE.Mesh(lib.track(worldUvBox(0.36, 0.08, 0.28, 0.3)), slab);
    chunk.position.set(x0 + 1.15, 0.1, z0 + 1.55);
    chunk.rotation.y = 0.35;
    chunk.rotation.z = 0.08;
    group.add(chunk);
    addBox(lib, group, crack, x0 + 1.12, 0.07, z0 + 0.15, 0.06, 0.04, 1.6, 0.1);

    addBox(lib, group, tar, x0 + S, 0.06, z0, G, 0.08, S, 0.08);
    addBox(lib, group, sand, x0 + S, 0.08, z0 + S + G, G, 0.05, S, 0.15);
    addBox(lib, group, tar, x0, 0.06, z0 + S, S * 2 + G, 0.07, G, 0.08);
    addBox(lib, group, tar, x0 - 0.06, 0.05, z0 - 0.06, S * 2 + G + 0.12, 0.05, 0.06, 0.08);
    addBox(lib, group, tar, x0 - 0.06, 0.05, z0 + S * 2 + G, S * 2 + G + 0.12, 0.05, 0.06, 0.08);
    addBox(lib, group, tar, x0 + S * 2 + G, 0.05, z0, 0.06, 0.05, S * 2 + G, 0.08);

    addBox(lib, group, crack, x0 + 0.15, 0.19, z0 + 1.35, 0.55, 0.02, 0.035, 0.08);
    addBox(lib, group, sand, x0 + 1.4, 0.12, z0 + 0.15, 0.22, 0.02, 0.18, 0.1);

    return group;
  },
};
