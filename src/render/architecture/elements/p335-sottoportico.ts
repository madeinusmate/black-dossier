import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p335-sottoportico',
  name: 'Sottoportico',
  place: 'Venice',
  footprint: { w: 8.8, d: 7.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p335-sottoportico';
    const brick = lib.standard('brick', { tint: '#9c4336', roughness: 0.94 });
    const brickDark = lib.standard('brick', { tint: '#4a302c', roughness: 0.96 });
    const stone = lib.standard('rock', { tint: '#e5ded2', roughness: 0.82 });
    const damp = lib.standard('rock', { tint: '#5e6560', roughness: 0.98 });
    const calle = lib.standard('cobble', { tint: '#8d8880', roughness: 0.95 });
    const wood = lib.standard('planks', { tint: '#7a5a3c', roughness: 0.88 });
    const iron = lib.color('#1a1c1f', { roughness: 0.42, metalness: 0.7 });
    const glow = lib.color('#ffd7a4', { emissive: '#e39a45', emissiveIntensity: 0.7, roughness: 0.4 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d7ebe4',
      transparent: true,
      opacity: 0.4,
      roughness: 0.08,
    }));
    const algae = lib.color('#2c684e', { roughness: 0.95 });

    put(group, lib, calle, 2.55, 0, 0.12, 3.2, 0.08, 7.1, 0.55);
    put(group, lib, damp, 2.7, 0.08, 0.9, 3.0, 0.04, 5.5, 0.4);
    put(group, lib, algae, 2.85, 0.12, 1.4, 0.8, 0.02, 1.2, 0.2);
    put(group, lib, algae, 4.3, 0.12, 4.2, 1.1, 0.02, 0.7, 0.2);

    put(group, lib, brick, 0.35, 0, 0.8, 2.35, 4.45, 5.7, 0.36);
    put(group, lib, brick, 5.7, 0, 0.8, 2.7, 4.45, 5.7, 0.36);
    put(group, lib, brickDark, 0.35, 2.95, 0.8, 8.05, 1.5, 5.7, 0.4);
    put(group, lib, stone, 0.35, 2.88, 0.72, 2.35, 0.16, 0.16, 0.25);
    put(group, lib, stone, 5.7, 2.88, 0.72, 2.7, 0.16, 0.16, 0.25);
    put(group, lib, stone, 0.35, 2.88, 6.4, 2.35, 0.16, 0.16, 0.25);
    put(group, lib, stone, 5.7, 2.88, 6.4, 2.7, 0.16, 0.16, 0.25);

    put(group, lib, damp, 2.45, 0.1, 0.85, 0.22, 0.85, 5.55, 0.35);
    put(group, lib, damp, 5.5, 0.1, 0.85, 0.22, 0.7, 5.55, 0.35);
    put(group, lib, algae, 2.48, 0.12, 2.2, 0.06, 0.35, 1.4, 0.2);
    put(group, lib, algae, 5.52, 0.1, 3.6, 0.06, 0.28, 1.1, 0.2);

    put(group, lib, wood, 2.7, 2.72, 1.35, 3.0, 0.16, 0.18, 0.3);
    put(group, lib, wood, 2.7, 2.72, 2.55, 3.0, 0.16, 0.18, 0.3);
    put(group, lib, wood, 2.7, 2.72, 3.85, 3.0, 0.14, 0.2, 0.3);
    put(group, lib, wood, 2.7, 2.72, 5.15, 3.0, 0.16, 0.18, 0.3);

    put(group, lib, brickDark, 0.55, 1.35, 0.68, 0.7, 1.05, 0.14, 0.25);
    put(group, lib, brickDark, 1.55, 1.55, 0.68, 0.55, 0.8, 0.12, 0.2);
    put(group, lib, stone, 0.48, 1.22, 0.64, 0.84, 0.08, 0.1, 0.15);
    put(group, lib, brickDark, 6.15, 1.7, 6.36, 0.8, 0.95, 0.14, 0.25);
    put(group, lib, brickDark, 7.2, 1.4, 6.36, 0.6, 1.15, 0.14, 0.25);

    const hook = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6)), iron);
    hook.position.set(4.2, 2.5, 3.55);
    group.add(hook);
    put(group, lib, iron, 4.02, 2.22, 3.4, 0.36, 0.08, 0.36, 0.15);
    put(group, lib, glass, 4.08, 2.02, 3.46, 0.24, 0.2, 0.24, 0.15);
    put(group, lib, glow, 4.14, 2.06, 3.52, 0.12, 0.12, 0.12, 0.1);

    put(group, lib, brickDark, 2.5, 1.15, 2.85, 0.28, 0.55, 0.38, 0.2);
    put(group, lib, stone, 2.7, 1.08, 2.78, 0.08, 0.68, 0.08, 0.12);
    put(group, lib, stone, 2.7, 1.08, 3.16, 0.08, 0.68, 0.08, 0.12);
    put(group, lib, stone, 2.7, 1.7, 2.78, 0.08, 0.08, 0.46, 0.12);
    put(group, lib, stone, 2.68, 1.12, 2.86, 0.08, 0.05, 0.36, 0.1);
    put(group, lib, glow, 2.58, 1.2, 2.98, 0.06, 0.1, 0.06, 0.08);
    put(group, lib, iron, 2.56, 1.3, 2.96, 0.06, 0.04, 0.08, 0.08);
    put(group, lib, stone, 2.6, 1.42, 3.0, 0.05, 0.16, 0.06, 0.1);

    put(group, lib, stone, 0.3, 4.28, 0.75, 8.15, 0.16, 5.8, 0.4);

    return group;
  },
};
