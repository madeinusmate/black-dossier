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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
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
  seg: number,
  rotX = 0,
  rotZ = 0,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rotX;
  mesh.rotation.z = rotZ;
  mesh.castShadow = true;
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.12)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p559-tent-stove-pipe',
  name: 'Tent stove pipe',
  place: 'Panmunjom',
  footprint: { w: 4.4, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6a4e38', roughness: 0.98 });
    const canvas = lib.color('#6a7044', { roughness: 0.92 });
    const canvasDark = lib.color('#51562f', { roughness: 0.94 });
    const pipe = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.55 });
    const tin = lib.color('#c8c4b8', { roughness: 0.4, metalness: 0.48 });
    const rope = lib.color('#cbb892', { roughness: 0.86 });
    const stakeMat = lib.standard('planks', { tint: '#4a3828', roughness: 0.92 });

    addBox(lib, group, dirt, 0, 0, 0, 4.4, 0.03, 3.4, 0.7);
    addBox(lib, group, canvas, 0.4, 0.03, 0.42, 3.45, 2.12, 0.12, 0.6);
    addBox(lib, group, canvasDark, 0.4, 0.9, 0.4, 3.45, 0.025, 0.14, 0.3);
    addBox(lib, group, canvasDark, 1.7, 0.03, 0.4, 0.03, 2.12, 0.14, 0.15);
    addBox(lib, group, canvas, 0.36, 0.03, 0.5, 0.12, 2.05, 1.85, 0.55);
    addBox(lib, group, canvasDark, 0.34, 1.15, 0.5, 0.14, 0.03, 1.85, 0.2);

    const diamond = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.42, 0.018, 0.2)), tin);
    diamond.position.set(2.2, 1.48, 0.56);
    diamond.rotation.z = Math.PI / 4;
    diamond.castShadow = true;
    group.add(diamond);
    const collar = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.012, 6, 12)), tin);
    collar.position.set(2.2, 1.48, 0.57);
    collar.rotation.y = Math.PI / 2;
    group.add(collar);

    addCyl(lib, group, pipe, 2.2, 1.48, 0.72, 0.042, 0.7, 10, Math.PI / 2);
    addCyl(lib, group, pipe, 2.2, 2.02, 1.02, 0.042, 1.15, 10);
    const joint = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), pipe);
    joint.position.set(2.2, 1.48, 1.02);
    joint.castShadow = true;
    group.add(joint);

    addCyl(lib, group, pipe, 2.2, 2.58, 1.02, 0.09, 0.02, 10);
    const cap = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.11, 0.14, 10)), pipe);
    cap.position.set(2.2, 2.66, 1.02);
    cap.castShadow = true;
    group.add(cap);

    addBox(lib, group, stakeMat, 3.48, 0.03, 2.48, 0.06, 0.28, 0.06, 0.12);
    addSpan(lib, group, rope, 2.24, 1.95, 1.06, 3.5, 0.28, 2.5, 0.012);
    addSpan(lib, group, rope, 3.5, 0.28, 2.5, 3.51, 0.08, 2.51, 0.01);

    return group;
  },
};
