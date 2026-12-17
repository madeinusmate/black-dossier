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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p160-kilometer-stone',
  name: 'Kilometer stone',
  place: 'Syria pump station',
  footprint: { w: 3.4, d: 2.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e3d2b2', roughness: 0.97 });
    const rut = lib.color('#b79a72', { roughness: 0.94 });
    const concrete = lib.standard('concrete', { tint: '#d9d3c4', roughness: 0.92 });
    const concreteBare = lib.color('#c4bfb2', { roughness: 0.9 });
    const black = lib.color('#161412', { roughness: 0.78 });
    const crack = lib.color('#5c574e', { roughness: 0.95 });
    const steel = lib.color('#8a8680', { roughness: 0.55, metalness: 0.62 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(3.2, 1.8, 1.2)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.7, 0.012, 0.95);
    group.add(ground);

    addBox(lib, group, rut, 0.12, 0.012, 0.28, 3.05, 0.025, 0.12, 0.8);
    addBox(lib, group, rut, 0.12, 0.012, 0.62, 3.05, 0.025, 0.14, 0.8);
    addBox(lib, group, sand, 0.2, 0.02, 0.42, 2.7, 0.02, 0.16, 0.6);

    addBox(lib, group, concrete, 1.48, 0, 1.02, 0.56, 0.08, 0.48, 0.45);
    addBox(lib, group, concrete, 1.58, 0.08, 1.1, 0.36, 0.98, 0.32, 0.4);
    addBox(lib, group, concrete, 1.52, 1.06, 1.06, 0.48, 0.06, 0.4, 0.35);
    addBox(lib, group, sand, 1.35, 0, 0.95, 0.28, 0.06, 0.35, 0.3);
    addBox(lib, group, sand, 1.95, 0, 1.28, 0.4, 0.05, 0.28, 0.3);

    addBox(lib, group, concreteBare, 1.6, 0.38, 1.086, 0.24, 0.52, 0.02, 0.2);
    addBox(lib, group, black, 1.7, 0.58, 1.078, 0.045, 0.26, 0.02, 0.12);
    addBox(lib, group, black, 1.64, 0.74, 1.076, 0.16, 0.04, 0.02, 0.12);
    addBox(lib, group, black, 1.76, 0.46, 1.074, 0.07, 0.055, 0.02, 0.1);
    addBox(lib, group, black, 1.63, 0.5, 1.072, 0.04, 0.09, 0.02, 0.1);
    addBox(lib, group, black, 1.8, 0.66, 1.07, 0.035, 0.07, 0.02, 0.1);

    addBox(lib, group, crack, 1.73, 0.18, 1.074, 0.02, 0.72, 0.02, 0.1);
    addBox(lib, group, crack, 1.74, 0.58, 1.068, 0.12, 0.02, 0.02, 0.1);
    addBox(lib, group, crack, 1.78, 0.86, 1.07, 0.02, 0.16, 0.02, 0.08);

    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 8)), steel);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(2.28, 0.74, 1.24);
    group.add(pipe);
    addBox(lib, group, steel, 1.88, 0.68, 1.2, 0.08, 0.12, 0.08, 0.1);
    addBox(lib, group, steel, 2.58, 0.7, 1.16, 0.16, 0.035, 0.16, 0.1);
    addBox(lib, group, steel, 2.7, 0.715, 1.2, 0.14, 0.03, 0.08, 0.08);

    const headUp = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.028, 0.05, 0.08)), steel);
    headUp.position.set(2.66, 0.78, 1.24);
    headUp.rotation.z = 0.45;
    group.add(headUp);
    const headDn = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.028, 0.05, 0.08)), steel);
    headDn.position.set(2.66, 0.7, 1.24);
    headDn.rotation.z = -0.45;
    group.add(headDn);

    return group;
  },
};
