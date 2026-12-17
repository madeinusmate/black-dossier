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
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addSlopeX = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  z: number,
  depth: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const span = Math.hypot(dx, dy);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(span, thick, depth, 0.7)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + depth / 2);
  mesh.rotation.z = Math.atan2(dy, dx);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addStalk = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  cane: THREE.Material,
  leaf: THREE.Material,
  x: number,
  z: number,
  base: number,
  h: number,
  lean: number,
): void => {
  const stalk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.022, 0.04, h, 5)), cane);
  stalk.position.set(x - Math.sin(lean) * h * 0.5, base + Math.cos(lean) * h * 0.5, z);
  stalk.rotation.z = lean;
  stalk.castShadow = true;
  parent.add(stalk);
  const tipX = x - Math.sin(lean) * h;
  const tipY = base + Math.cos(lean) * h;
  const blade = new THREE.Mesh(lib.track(worldUvBox(0.58, 0.012, 0.07, 0.2)), leaf);
  blade.position.set(tipX + 0.16, tipY - 0.02, z);
  blade.rotation.z = -1.05;
  blade.castShadow = true;
  parent.add(blade);
  const flag = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.012, 0.5, 0.2)), leaf);
  flag.position.set(tipX, tipY - 0.04, z + 0.14);
  flag.rotation.x = 0.65;
  flag.castShadow = true;
  parent.add(flag);
};

export const element: ArchitectureElement = {
  id: 'p591-steep-ditch',
  name: 'Steep ditch',
  place: 'Cuba cane',
  footprint: { w: 12, d: 16 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const cut = lib.standard('dirt', { tint: '#6e2c1c', roughness: 0.98 });
    const floor = lib.standard('dirt', { tint: '#241410', roughness: 1 });
    const cane = lib.standard('foliage', { tint: '#3f8a34', roughness: 0.78 });
    const leaf = lib.standard('foliage', { tint: '#2f7a34', roughness: 0.86 });
    const lip = lib.standard('foliage', { tint: '#1e5c28', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#5c463c', roughness: 0.95 });
    const trickle = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a2e2c',
      roughness: 0.18,
      metalness: 0.06,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(11.6, 15.6, 1.6)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(6, 0.02, 8);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, earth, 0.3, 0, 0.4, 4.35, 1.62, 15.2, 1.2);
    addBox(lib, root, earth, 7.4, 0, 0.4, 4.3, 1.62, 15.2, 1.2);
    addBox(lib, root, lip, 0.5, 1.62, 0.6, 3.9, 0.07, 14.8, 0.5);
    addBox(lib, root, lip, 7.6, 1.62, 0.6, 3.9, 0.07, 14.8, 0.5);
    addSlopeX(lib, root, cut, 4.5, 1.62, 5.45, 0.16, 0.45, 15.1, 0.2);
    addSlopeX(lib, root, cut, 6.6, 0.16, 7.55, 1.62, 0.45, 15.1, 0.2);
    addBox(lib, root, floor, 5.4, 0.04, 0.55, 1.25, 0.1, 14.9, 0.6);

    const runs: Array<[number, number, number]> = [
      [5.72, 0.8, 3.4],
      [5.95, 4.0, 3.6],
      [5.68, 7.5, 3.3],
      [5.9, 10.7, 4.2],
    ];
    for (const [x, z, d] of runs) {
      addBox(lib, root, trickle, x, 0.15, z, 0.2, 0.035, d, 0.3);
    }

    addBox(lib, root, stone, 5.55, 0.14, 3.2, 0.28, 0.12, 0.2, 0.2);
    addBox(lib, root, stone, 6.15, 0.14, 8.4, 0.22, 0.1, 0.26, 0.2);
    addBox(lib, root, stone, 5.7, 0.14, 12.6, 0.34, 0.14, 0.18, 0.2);

    const clumps: Array<[number, number]> = [
      [1.3, 2.2],
      [2.8, 5.4],
      [1.8, 8.8],
      [3.2, 12.6],
      [8.7, 2.6],
      [10.3, 5.8],
      [8.9, 9.4],
      [10.5, 13.1],
    ];
    const offs: Array<[number, number, number, number]> = [
      [0, 0, 2.35, 0.04],
      [0.16, 0.14, 2.05, -0.08],
      [-0.14, 0.18, 2.5, 0.1],
      [0.1, -0.16, 1.8, -0.05],
      [-0.12, -0.12, 2.15, 0.07],
    ];
    for (const [cx, cz] of clumps) {
      for (const [ox, oz, h, lean] of offs) {
        addStalk(lib, root, cane, leaf, cx + ox, cz + oz, 1.68, h, lean);
      }
    }

    return root;
  },
};
