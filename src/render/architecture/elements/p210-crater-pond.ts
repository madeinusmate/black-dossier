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
  tile = 0.6,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p210-crater-pond',
  name: 'Crater pond',
  place: 'East Berlin',
  footprint: { w: 10.5, d: 9.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#5a4636', roughness: 0.98 });
    const rubble = lib.standard('brick', { tint: '#7a4034', roughness: 0.96 });
    const brick = lib.standard('brick', { tint: '#a34b3a', roughness: 0.92 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#1c2a28',
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.82,
    }));
    const weed = lib.color('#3d6a32', { roughness: 0.9 });
    const plank = lib.standard('planks', { tint: '#d8c8a4', roughness: 0.86 });
    const plaster = lib.standard('plaster', { tint: '#b7a894', roughness: 0.96 });

    const lot = new THREE.Mesh(lib.track(worldUvPlane(10.1, 9.1, 1.8)), earth);
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(5.25, 0.55, 4.8);
    group.add(lot);

    addBox(lib, group, earth, 1.3, 0.15, 1.2, 7.6, 0.35, 1.1, 1);
    addBox(lib, group, earth, 1.5, 0.1, 6.9, 7.2, 0.4, 1.3, 1);
    addBox(lib, group, earth, 1.15, 0.12, 2.1, 1.15, 0.38, 5.0, 0.8);
    addBox(lib, group, earth, 8.0, 0.1, 2.3, 1.2, 0.42, 4.6, 0.8);
    addBox(lib, group, water, 2.35, 0.08, 2.45, 5.6, 0.08, 4.3, 1.2);

    addBox(lib, group, brick, 2.4, 0.16, 2.5, 0.9, 0.55, 0.28, 0.35);
    addBox(lib, group, brick, 2.55, 0.28, 3.3, 0.55, 0.4, 0.22, 0.3);
    addBox(lib, group, brick, 6.8, 0.18, 5.4, 1.1, 0.48, 0.26, 0.35);
    addBox(lib, group, plaster, 7.1, 0.22, 4.2, 0.4, 0.3, 0.18, 0.25);
    addBox(lib, group, weed, 3.1, 0.16, 3.4, 0.7, 0.03, 0.55, 0.2);
    addBox(lib, group, weed, 4.6, 0.17, 4.5, 0.9, 0.025, 0.4, 0.2);
    addBox(lib, group, weed, 5.5, 0.16, 3.1, 0.45, 0.02, 0.35, 0.15);

    const board = new THREE.Mesh(lib.track(worldUvBox(2.4, 0.06, 0.28, 0.4)), plank);
    board.position.set(4.6, 0.22, 4.1);
    board.rotation.y = 0.4;
    group.add(board);

    addBox(lib, group, rubble, 1.4, 0.5, 1.35, 1.3, 0.35, 0.7, 0.4);
    addBox(lib, group, rubble, 8.3, 0.5, 7.2, 1.1, 0.4, 0.85, 0.4);
    addBox(lib, group, rubble, 0.4, 0.5, 4.2, 0.7, 0.28, 1.2, 0.35);
    addBox(lib, group, brick, 8.6, 0.52, 2.1, 0.8, 0.45, 0.4, 0.3);

    return group;
  },
};
