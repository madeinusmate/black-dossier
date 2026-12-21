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

export const element: ArchitectureElement = {
  id: 'p274-rain-chain',
  name: 'Rain chain',
  place: 'Hong Kong harbour',
  front: '-z',
  footprint: { w: 2.8, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6e726e', roughness: 0.92 });
    const wet = lib.standard('concrete', { tint: '#5a605c', roughness: 0.8 });
    const wall = lib.standard('plaster', { tint: '#c4b8a4', roughness: 0.9 });
    const eave = lib.standard('planks', { tint: '#6a5438', roughness: 0.88 });
    const iron = lib.color('#2c3032', { roughness: 0.4, metalness: 0.65 });
    const greenIron = lib.color('#3d5a48', { roughness: 0.55, metalness: 0.4 });
    const rust = lib.color('#b85a2e', { roughness: 0.75, metalness: 0.35 });
    const stain = lib.color('#3d6a48', { roughness: 0.9 });
    const stainDark = lib.color('#24543c', { roughness: 0.88 });
    const rock = lib.standard('rock', { tint: '#7a756c', roughness: 0.95 });
    const rockDark = lib.standard('rock', { tint: '#5c5852', roughness: 0.96 });

    addBox(lib, group, concrete, 0.12, 0, 0.12, 2.5, 0.06, 2.05, 0.6);
    addBox(lib, group, wet, 0.55, 0.05, 0.4, 1.3, 0.02, 0.9, 0.3);
    addBox(lib, group, stain, 0.7, 0.065, 0.45, 1.05, 0.02, 0.7, 0.25);
    addBox(lib, group, stainDark, 1.05, 0.07, 0.6, 0.45, 0.02, 0.4, 0.2);
    addBox(lib, group, stain, 1.15, 0.06, 0.35, 0.2, 0.025, 0.55, 0.15);

    addBox(lib, group, wall, 0.25, 0, 1.25, 2.25, 3.1, 0.85, 0.7);
    addBox(lib, group, stainDark, 1.15, 0.2, 1.22, 0.28, 0.7, 0.04, 0.15);
    addBox(lib, group, eave, 0.18, 3.02, 0.32, 2.4, 0.1, 1.7, 0.4);
    addBox(lib, group, eave, 0.22, 2.94, 0.38, 2.3, 0.08, 0.12, 0.2);
    addBox(lib, group, rust, 1.2, 2.96, 0.7, 0.18, 0.04, 0.12, 0.1);

    const eye = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.035, 0.01, 6, 8)), iron);
    eye.rotation.y = Math.PI / 2;
    eye.position.set(1.3, 2.98, 0.78);
    group.add(eye);

    for (let i = 0; i < 16; i++) {
      const link = new THREE.Mesh(
        lib.track(new THREE.TorusGeometry(0.05, 0.016, 6, 8)),
        i > 11 ? greenIron : iron,
      );
      link.position.set(1.3, 2.9 - i * 0.16, 0.78);
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }
    const foot = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.05, 0.016, 6, 8)), greenIron);
    foot.position.set(1.3, 0.36, 0.78);
    group.add(foot);

    addBox(lib, group, rock, 1.05, 0.06, 0.55, 0.42, 0.28, 0.38, 0.3);
    addBox(lib, group, rockDark, 1.15, 0.1, 0.68, 0.32, 0.22, 0.28, 0.25);
    addBox(lib, group, rock, 1.28, 0.18, 0.6, 0.18, 0.14, 0.22, 0.2);
    addBox(lib, group, stain, 1.18, 0.3, 0.7, 0.16, 0.04, 0.14, 0.1);
    addBox(lib, group, rust, 1.22, 0.55, 0.74, 0.08, 0.06, 0.06, 0.08);

    return group;
  },
};
