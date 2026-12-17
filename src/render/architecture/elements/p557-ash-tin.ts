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
  tile = 0.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p557-ash-tin',
  name: 'Ash tin',
  place: 'Panmunjom',
  footprint: { w: 1.9, d: 1.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6a503c', roughness: 0.98 });
    const tin = lib.color('#1c1e20', { roughness: 0.48, metalness: 0.55 });
    const tinEdge = lib.color('#3a3e42', { roughness: 0.4, metalness: 0.62 });
    const ash = lib.color('#c4c0b8', { roughness: 0.97 });
    const ashDark = lib.color('#9a968e', { roughness: 0.98 });
    const scorch = lib.color('#2a221c', { roughness: 0.96 });
    const scorchHot = lib.color('#4a3428', { roughness: 0.9 });
    const scoopMat = lib.color('#8a8e92', { roughness: 0.36, metalness: 0.6 });

    addBox(lib, group, dirt, 0, 0, 0, 1.9, 0.025, 1.5, 0.5);

    const mark = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.3, 0.008, 16)), scorch);
    mark.position.set(1.48, 0.028, 1.02);
    mark.receiveShadow = true;
    group.add(mark);
    const markCore = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.14, 0.01, 12)), scorchHot);
    markCore.position.set(1.42, 0.032, 0.98);
    group.add(markCore);

    addBox(lib, group, tin, 0.22, 0.025, 0.32, 0.86, 0.012, 0.58, 0.25);
    addBox(lib, group, tinEdge, 0.22, 0.037, 0.32, 0.86, 0.07, 0.018, 0.12);
    addBox(lib, group, tinEdge, 0.22, 0.037, 0.882, 0.86, 0.07, 0.018, 0.12);
    addBox(lib, group, tinEdge, 0.22, 0.037, 0.32, 0.018, 0.07, 0.58, 0.12);
    addBox(lib, group, tinEdge, 1.062, 0.037, 0.32, 0.018, 0.07, 0.58, 0.12);
    addBox(lib, group, ash, 0.26, 0.037, 0.36, 0.78, 0.045, 0.5, 0.2);
    const mound = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.16, 8, 6)), ashDark);
    mound.scale.set(1.6, 0.28, 1.1);
    mound.position.set(0.64, 0.09, 0.61);
    mound.castShadow = true;
    group.add(mound);
    addBox(lib, group, scorch, 0.9, 0.1, 0.48, 0.12, 0.012, 0.22, 0.08);

    addBox(lib, group, tinEdge, 0.16, 0.05, 0.52, 0.07, 0.012, 0.16, 0.08);
    addBox(lib, group, tinEdge, 1.07, 0.05, 0.52, 0.07, 0.012, 0.16, 0.08);

    addBox(lib, group, scoopMat, 1.22, 0.03, 0.38, 0.16, 0.035, 0.12, 0.12);
    addBox(lib, group, scoopMat, 1.26, 0.055, 0.4, 0.08, 0.02, 0.08, 0.08);
    addBox(lib, group, scoopMat, 1.36, 0.045, 0.42, 0.38, 0.014, 0.018, 0.08);
    addBox(lib, group, ash, 1.25, 0.06, 0.41, 0.08, 0.012, 0.06, 0.06);

    return group;
  },
};
