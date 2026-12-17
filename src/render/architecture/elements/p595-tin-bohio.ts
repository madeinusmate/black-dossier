import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addSlopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 0.55)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p595-tin-bohio',
  name: 'Tin bohio',
  place: 'Cuba cane',
  footprint: { w: 12, d: 10 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const timber = lib.standard('planks', { tint: '#6a4b34', roughness: 0.88 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.9 });
    const tin = lib.standard('corrugated', { tint: '#d5d9dd', roughness: 0.34, metalness: 0.68 });
    const rib = lib.standard('corrugated', { tint: '#eef1f3', roughness: 0.3, metalness: 0.72 });
    const tankMat = lib.standard('corrugated', { tint: '#c5c9cd', roughness: 0.4, metalness: 0.62 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(11.6, 9.6, 1.5)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(6, 0.02, 5);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, timber, 1.15, 0.16, 0.5, 6.5, 0.12, 2.35, 0.6);
    addBox(lib, root, timber, 1.25, 0.16, 2.7, 6.15, 0.14, 4.8, 0.6);
    addBox(lib, root, dark, 3.45, 0.3, 2.82, 0.85, 1.7, 0.5, 0.4);

    addBox(lib, root, timber, 1.25, 0.3, 2.7, 2.15, 2.2, 0.12, 0.5);
    addBox(lib, root, timber, 4.3, 0.3, 2.7, 3.1, 2.2, 0.12, 0.5);
    addBox(lib, root, timber, 3.4, 2.05, 2.7, 0.9, 0.45, 0.12, 0.3);
    addBox(lib, root, timber, 1.25, 0.3, 2.82, 0.12, 2.2, 4.55, 0.5);
    addBox(lib, root, timber, 7.28, 0.3, 2.82, 0.12, 2.2, 4.55, 0.5);
    addBox(lib, root, timber, 1.37, 0.3, 7.37, 5.91, 2.2, 0.12, 0.5);
    addBox(lib, root, dark, 1.28, 1.15, 4.3, 0.06, 0.55, 0.7, 0.3);
    addBox(lib, root, timber, 1.2, 1.05, 4.15, 0.05, 0.7, 0.16, 0.2);

    const door = new THREE.Mesh(lib.track(worldUvBox(0.8, 1.75, 0.05, 0.4)), timber);
    door.position.set(3.85, 1.18, 2.55);
    door.rotation.y = -0.35;
    door.castShadow = true;
    root.add(door);

    addBox(lib, root, timber, 1.3, 0.3, 1.0, 0.14, 2.15, 0.14, 0.25);
    addBox(lib, root, timber, 4.15, 0.3, 1.0, 0.14, 2.15, 0.14, 0.25);
    addBox(lib, root, timber, 7.2, 0.3, 1.0, 0.14, 2.15, 0.14, 0.25);
    addBox(lib, root, timber, 1.25, 2.4, 0.95, 6.1, 0.1, 0.14, 0.3);
    addBox(lib, root, timber, 3.25, 0, 0.18, 1.25, 0.12, 0.38, 0.3);
    addBox(lib, root, timber, 3.35, 0.12, 0.4, 1.05, 0.1, 0.32, 0.3);

    const gables: Array<[number, number, number, number]> = [
      [2.42, 0.32, 2.95, 4.4],
      [2.9, 0.26, 3.55, 3.2],
      [3.25, 0.24, 4.15, 2.1],
      [3.55, 0.2, 4.7, 1.05],
    ];
    for (const [y, h, z, d] of gables) {
      addBox(lib, root, timber, 1.28, y, z, 0.08, h, d, 0.4);
      addBox(lib, root, timber, 7.32, y, z, 0.08, h, d, 0.4);
    }

    addSlopeZ(lib, root, tin, 0.65, 7.6, 0.05, 2.4, 0.5, 3.9, 5.2);
    addSlopeZ(lib, root, tin, 0.65, 7.6, 0.05, 3.9, 5.2, 2.45, 8.25);
    addBox(lib, root, rib, 0.6, 3.9, 5.02, 7.7, 0.08, 0.2, 0.3);
    for (let i = 0; i < 10; i++) {
      const x = 0.9 + i * 0.72;
      addSlopeZ(lib, root, rib, x, 0.07, 0.04, 2.48, 0.55, 3.96, 5.15);
      addSlopeZ(lib, root, rib, x, 0.07, 0.04, 3.96, 5.25, 2.52, 8.15);
    }

    addBox(lib, root, timber, 8.85, 0, 6.15, 0.1, 0.5, 0.1, 0.2);
    addBox(lib, root, timber, 10.05, 0, 6.15, 0.1, 0.5, 0.1, 0.2);
    addBox(lib, root, timber, 8.85, 0, 7.35, 0.1, 0.5, 0.1, 0.2);
    addBox(lib, root, timber, 10.05, 0, 7.35, 0.1, 0.5, 0.1, 0.2);
    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 12)), tankMat);
    tank.position.set(9.5, 1.075, 6.8);
    tank.castShadow = true;
    tank.receiveShadow = true;
    root.add(tank);
    const lid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 12)), tin);
    lid.position.set(9.5, 1.68, 6.8);
    lid.castShadow = true;
    root.add(lid);
    const spigot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6)), tin);
    spigot.rotation.z = Math.PI / 2;
    spigot.position.set(10.2, 0.85, 6.8);
    root.add(spigot);

    return root;
  },
};
