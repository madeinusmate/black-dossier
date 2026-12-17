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
  tile = 0.25,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p573-knife-stand',
  name: 'Knife stand',
  place: 'Cuba cane',
  footprint: { w: 2.3, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const block = lib.color('#6a4a30', { roughness: 0.9 });
    const blockDark = lib.color('#3e2c1c', { roughness: 0.93 });
    const grip = lib.color('#4a321c', { roughness: 0.88 });
    const steel = lib.color('#d5d8dc', { roughness: 0.28, metalness: 0.72 });
    const steelEdge = lib.color('#9aa0a4', { roughness: 0.32, metalness: 0.6 });
    const rag = lib.color('#cfc6b4', { roughness: 0.92 });
    const ragDark = lib.color('#8a7d6c', { roughness: 0.94 });
    const stone = lib.color('#3e4442', { roughness: 0.9 });
    const stonePale = lib.color('#6a706c', { roughness: 0.86 });

    addBox(lib, group, earth, 0.08, 0, 0.08, 2.14, 0.04, 1.64, 0.7);

    const bx = 0.72;
    const bz = 0.48;
    addBox(lib, group, block, bx, 0.04, bz, 0.66, 0.86, 0.44, 0.35);
    addBox(lib, group, blockDark, bx + 0.06, 0.9, bz + 0.06, 0.54, 0.04, 0.32, 0.2);

    const pivotX = bx + 0.33;
    const pivotZ = bz + 0.22;
    const len = 0.5;
    for (let i = 0; i < 5; i++) {
      const tilt = (i - 2) * 0.28;
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.015, len, 0.068, 0.15)), i === 2 ? steel : steelEdge);
      blade.rotation.z = -tilt;
      blade.position.set(
        pivotX + Math.sin(tilt) * (len / 2),
        0.94 + Math.cos(tilt) * (len / 2),
        pivotZ,
      );
      group.add(blade);
      const handle = new THREE.Mesh(lib.track(worldUvBox(0.042, 0.14, 0.048, 0.12)), grip);
      handle.rotation.z = -tilt;
      handle.position.set(pivotX + Math.sin(tilt) * 0.04, 0.84, pivotZ);
      group.add(handle);
    }

    addBox(lib, group, rag, 1.28, 0.82, 0.52, 0.22, 0.035, 0.28, 0.2);
    addBox(lib, group, ragDark, 1.42, 0.4, 0.58, 0.045, 0.44, 0.2, 0.2);
    addBox(lib, group, rag, 1.46, 0.38, 0.64, 0.03, 0.36, 0.12, 0.15);

    addBox(lib, group, stone, 0.22, 0.04, 1.15, 0.32, 0.07, 0.16, 0.2);
    addBox(lib, group, stonePale, 0.28, 0.11, 1.18, 0.18, 0.025, 0.1, 0.12);

    return group;
  },
};
