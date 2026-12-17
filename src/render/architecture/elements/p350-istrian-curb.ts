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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p350-istrian-curb',
  name: 'Istrian curb',
  place: 'Venice',
  footprint: { w: 10.4, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#f3eee6', { roughness: 0.78 });
    const stoneShadow = lib.color('#d9d3c6', { roughness: 0.88 });
    const brick = lib.color('#a8483a', { roughness: 0.94 });
    const brick2 = lib.color('#8e3d32', { roughness: 0.95 });
    const algae = lib.color('#1e4a40', { roughness: 0.97 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, brick, 0.2, 0.16, 0.12, 10.0, 0.16, 0.55, 0.35);
    addBox(lib, group, brick2, 0.2, 0.16, 0.67, 10.0, 0.18, 0.48, 0.35);
    addBox(lib, group, brick, 0.2, 0.18, 1.15, 10.0, 0.22, 0.32, 0.3);

    addBox(lib, group, stoneShadow, 0.18, 0.04, 1.38, 6.7, 0.34, 0.26, 0.6);
    addBox(lib, group, stoneShadow, 7.22, 0.04, 1.38, 2.95, 0.34, 0.26, 0.6);
    addBox(lib, group, stone, 0.15, 0.38, 1.32, 6.78, 0.18, 0.62, 0.7);
    addBox(lib, group, stone, 7.18, 0.38, 1.32, 3.02, 0.18, 0.62, 0.7);

    addBox(lib, group, algae, 0.35, 0.32, 1.7, 6.4, 0.04, 0.2, 0.2);
    addBox(lib, group, algae, 7.35, 0.32, 1.7, 2.6, 0.04, 0.18, 0.2);

    addBox(lib, group, stone, 6.88, 0.16, 1.92, 0.26, 0.07, 0.16, 0.15);
    addBox(lib, group, stoneShadow, 6.98, 0.38, 1.36, 0.16, 0.1, 0.18, 0.12);

    addBox(lib, group, water, 0.12, 0.02, 1.88, 10.12, 0.08, 1.78, 1.2);

    return group;
  },
};
