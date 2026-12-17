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
  tile = 0.3,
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
  mesh.receiveShadow = true;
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
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p548-camp-speaker',
  name: 'Camp speaker',
  place: 'Panmunjom',
  footprint: { w: 3.9, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6a4e38', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#3e2e22', roughness: 0.92 });
    const wire = lib.color('#141618', { roughness: 0.45, metalness: 0.25 });
    const ceramic = lib.color('#f3f1ea', { roughness: 0.4 });
    const dark = lib.color('#1c1e20', { roughness: 0.7 });
    const steel = lib.color('#6e7478', { roughness: 0.4, metalness: 0.55 });
    const hornMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#8d9296',
        roughness: 0.42,
        metalness: 0.64,
        side: THREE.DoubleSide,
      }),
    );

    addBox(lib, group, dirt, 0, 0, 0, 3.9, 0.04, 2.5, 0.7);
    addCyl(lib, group, dirt, 0.8, 0.06, 1.0, 0.24, 0.05, 12);
    addBox(lib, group, timber, 0.72, 0.04, 0.92, 0.14, 1.22, 0.14, 0.25);
    addSpan(lib, group, timberDark, 0.86, 0.24, 1.02, 1.28, 0.06, 1.48, 0.04);

    const horn = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.2, 0.46, 14, 1, true)), hornMat);
    horn.position.set(1.24, 1.05, 0.99);
    horn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0));
    horn.castShadow = true;
    group.add(horn);
    addCyl(lib, group, hornMat, 0.92, 1.05, 0.99, 0.045, 0.28, 10, 0, Math.PI / 2);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.19, 0.015, 6, 16)), hornMat);
    ring.position.set(1.46, 1.05, 0.99);
    ring.rotation.y = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);
    addCyl(lib, group, dark, 1.44, 1.05, 0.99, 0.13, 0.018, 12, 0, Math.PI / 2);
    addBox(lib, group, steel, 0.8, 0.96, 0.94, 0.28, 0.032, 0.1, 0.1);

    addCyl(lib, group, ceramic, 0.9, 0.55, 1.12, 0.028, 0.045, 8);
    addSpan(lib, group, wire, 0.9, 1.0, 1.08, 0.9, 0.16, 1.12, 0.014);
    addSpan(lib, group, wire, 0.9, 0.18, 1.12, 1.2, 0.06, 1.72, 0.014);
    addSpan(lib, group, wire, 1.2, 0.06, 1.72, 3.5, 0.055, 2.1, 0.014);

    return group;
  },
};
