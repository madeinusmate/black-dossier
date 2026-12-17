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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p395-occupation-sign',
  name: 'Occupation sign',
  place: 'Vienna canal',
  footprint: { w: 4.6, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p395-occupation-sign';
    const stone = lib.standard('rock', { tint: '#d6d0c4', roughness: 0.9 });
    const kerb = lib.standard('rock', { tint: '#c4beb2', roughness: 0.86 });
    const post = lib.standard('planks', { tint: '#6a5438', roughness: 0.88 });
    const ply = lib.standard('planks', { tint: '#c4b090', roughness: 0.9 });
    const red = lib.color('#8a3030', { roughness: 0.72 });
    const white = lib.color('#e6e0d4', { roughness: 0.7 });
    const blue = lib.color('#2a3d62', { roughness: 0.68 });
    const crack = lib.color('#2a241c', { roughness: 0.95 });
    const wire = lib.color('#8a9094', { roughness: 0.35, metalness: 0.7 });

    put(group, lib, stone, 0.15, 0, 0.2, 4.3, 0.08, 3.0, 0.7);
    put(group, lib, kerb, 0.15, 0.08, 2.55, 4.3, 0.12, 0.16, 0.4);
    put(group, lib, post, 1.55, 0.08, 1.35, 0.12, 1.85, 0.12, 0.3);

    put(group, lib, ply, 1.72, 1.15, 1.22, 1.55, 0.95, 0.04, 0.4);
    for (let i = 0; i < 7; i++) {
      put(group, lib, i % 2 === 0 ? red : white, 2.15, 1.2 + i * 0.12, 1.26, 1.05, 0.1, 0.02, 0.2);
    }
    put(group, lib, blue, 1.78, 1.62, 1.27, 0.48, 0.42, 0.025, 0.2);
    put(group, lib, white, 1.92, 1.76, 1.3, 0.08, 0.08, 0.015, 0.1);
    put(group, lib, white, 1.86, 1.8, 1.3, 0.2, 0.025, 0.015, 0.1);
    put(group, lib, white, 1.94, 1.72, 1.3, 0.025, 0.16, 0.015, 0.1);

    const split = new THREE.Mesh(lib.track(worldUvBox(0.02, 0.55, 0.012, 0.1)), crack);
    split.position.set(2.85, 1.45, 1.27);
    split.rotation.z = 0.4;
    group.add(split);
    put(group, lib, crack, 2.95, 1.15, 1.2, 0.18, 0.08, 0.03, 0.1);

    const tie = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.008, 5, 10)), wire);
    tie.position.set(1.61, 1.35, 1.41);
    tie.rotation.y = Math.PI / 2;
    group.add(tie);
    const tieB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.008, 5, 10)), wire);
    tieB.position.set(1.61, 1.95, 1.41);
    tieB.rotation.y = Math.PI / 2;
    group.add(tieB);

    return group;
  },
};
