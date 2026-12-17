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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg = 12,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p231-dai-pai-dong',
  name: 'Dai pai dong',
  place: 'Hong Kong harbour',
  footprint: { w: 6.4, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5a615e', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3c4643', roughness: 0.7, metalness: 0.08 });
    const zinc = lib.standard('corrugated', { tint: '#8e938d', roughness: 0.58, metalness: 0.5 });
    const soot = lib.standard('corrugated', { tint: '#2c302e', roughness: 0.86, metalness: 0.28 });
    const tile = lib.standard('plaster', { tint: '#c9d4c8', roughness: 0.76 });
    const bamboo = lib.standard('planks', { tint: '#c4a15c', roughness: 0.86 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.78, metalness: 0.3 });
    const iron = lib.color('#4a4f4c', { roughness: 0.42, metalness: 0.74 });
    const lamp = lib.color('#ffd0a4', { roughness: 0.32, emissive: '#ff9b42', emissiveIntensity: 1.5 });
    const dark = lib.color('#1c1916', { roughness: 0.88 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(6.15, 5.3, 0.9)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(3.2, 0.012, 2.75);
    group.add(pad);
    addBox(lib, group, wet, 0.85, 0.012, 1.05, 4.3, 0.018, 3.15, 0.7);
    addBox(lib, group, tile, 1.0, 0.02, 1.25, 2.5, 0.02, 2.05, 0.25);

    const posts: Array<[number, number]> = [[0.85, 1.0], [4.62, 1.0], [0.85, 3.85], [4.62, 3.85]];
    for (const [px, pz] of posts) addBox(lib, group, iron, px, 0, pz, 0.07, 1.82, 0.07, 0.18);

    addBox(lib, group, zinc, 0.55, 1.82, 0.72, 4.5, 0.04, 3.48, 0.32);
    addBox(lib, group, soot, 0.75, 1.86, 0.9, 3.9, 0.018, 2.9, 0.35);
    addBox(lib, group, zinc, 0.55, 1.68, 0.72, 4.5, 0.08, 0.055, 0.18);
    addBox(lib, group, zinc, 0.55, 1.7, 4.15, 4.5, 0.06, 0.05, 0.18);

    addBox(lib, group, rust, 4.28, 0.55, 1.12, 0.62, 0.62, 0.5, 0.22);
    addBox(lib, group, iron, 4.48, 1.05, 1.28, 0.22, 0.22, 0.22, 0.12);
    addCyl(lib, group, iron, 4.64, 1.2, 1.38, 0.085, 2.35, 10);
    addCyl(lib, group, soot, 4.64, 3.52, 1.38, 0.14, 0.07, 10);
    addCyl(lib, group, rust, 4.64, 2.35, 1.38, 0.1, 0.06, 10);

    addBox(lib, group, tile, 1.05, 0.78, 1.35, 2.3, 0.07, 0.7, 0.2);
    addBox(lib, group, iron, 1.12, 0.08, 1.4, 0.05, 0.7, 0.05, 0.12);
    addBox(lib, group, iron, 3.22, 0.08, 1.4, 0.05, 0.7, 0.05, 0.12);
    addBox(lib, group, iron, 1.12, 0.08, 1.95, 0.05, 0.7, 0.05, 0.12);
    addBox(lib, group, iron, 3.22, 0.08, 1.95, 0.05, 0.7, 0.05, 0.12);
    addBox(lib, group, bamboo, 1.15, 0.85, 2.2, 0.62, 0.035, 0.26, 0.16);
    addCyl(lib, group, dark, 1.32, 0.885, 2.3, 0.035, 0.09, 8);
    addCyl(lib, group, rust, 1.48, 0.885, 2.34, 0.03, 0.11, 8);

    addBox(lib, group, iron, 3.5, 0.92, 1.22, 1.05, 0.035, 0.4, 0.16);
    addCyl(lib, group, dark, 3.78, 0.955, 1.38, 0.15, 0.06, 14);
    addCyl(lib, group, iron, 4.18, 0.955, 1.46, 0.12, 0.05, 14);

    addCyl(lib, group, bamboo, 1.4, 0.02, 4.5, 0.15, 0.44, 10);
    addCyl(lib, group, bamboo, 2.2, 0.02, 4.62, 0.14, 0.42, 10);
    addCyl(lib, group, bamboo, 3.0, 0.02, 4.46, 0.15, 0.45, 10);
    addBox(lib, group, iron, 1.33, 0.24, 4.43, 0.14, 0.025, 0.14, 0.1);
    addBox(lib, group, iron, 2.13, 0.24, 4.55, 0.14, 0.025, 0.14, 0.1);
    addBox(lib, group, iron, 2.93, 0.24, 4.39, 0.14, 0.025, 0.14, 0.1);

    addBox(lib, group, iron, 2.32, 1.5, 2.42, 0.016, 0.32, 0.016, 0.08);
    addBox(lib, group, lamp, 2.24, 1.36, 2.34, 0.16, 0.13, 0.16, 0.1);
    addBox(lib, group, rust, 2.26, 1.49, 2.36, 0.12, 0.03, 0.12, 0.1);
    addBox(lib, group, wet, 3.35, 0.02, 3.55, 1.45, 0.012, 0.85, 0.4);

    return group;
  },
};
