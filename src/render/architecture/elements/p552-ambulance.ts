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

const addCross = (
  lib: MaterialLibrary,
  group: THREE.Group,
  white: THREE.Material,
  red: THREE.Material,
  x: number,
  y: number,
  z: number,
  size: number,
  axis: 'x' | 'y' | 'z',
  outward: number,
): void => {
  const t = 0.02;
  const bar = size * 0.58;
  const arm = size * 0.16;
  const sign = outward < 0 ? -1 : 1;
  if (axis === 'z') {
    const z0 = sign > 0 ? z : z - t;
    addBox(lib, group, white, x, y, z0, size, size, t, 0.2);
    const z1 = sign > 0 ? z0 + t : z0 - t;
    addBox(lib, group, red, x + (size - bar) / 2, y + (size - arm) / 2, z1, bar, arm, t, 0.08);
    addBox(lib, group, red, x + (size - arm) / 2, y + (size - bar) / 2, z1, arm, bar, t, 0.08);
  } else if (axis === 'x') {
    const x0 = sign > 0 ? x : x - t;
    addBox(lib, group, white, x0, y, z, t, size, size, 0.2);
    const x1 = sign > 0 ? x0 + t : x0 - t;
    addBox(lib, group, red, x1, y + (size - arm) / 2, z + (size - bar) / 2, t, arm, bar, 0.08);
    addBox(lib, group, red, x1, y + (size - bar) / 2, z + (size - arm) / 2, t, bar, arm, 0.08);
  } else {
    addBox(lib, group, white, x, y, z, size, t, size, 0.2);
    addBox(lib, group, red, x + (size - bar) / 2, y + t, z + (size - arm) / 2, bar, t, arm, 0.08);
    addBox(lib, group, red, x + (size - arm) / 2, y + t, z + (size - bar) / 2, arm, t, bar, 0.08);
  }
};

export const element: ArchitectureElement = {
  id: 'p552-ambulance',
  name: 'Ambulance',
  place: 'Panmunjom',
  footprint: { w: 7.5, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const gravel = lib.standard('rock', { tint: '#d9d2c4', roughness: 0.96 });
    const mud = lib.standard('dirt', { tint: '#6a4c34', roughness: 0.98 });
    const olive = lib.color('#5a6236', { roughness: 0.58, metalness: 0.16 });
    const oliveDark = lib.color('#3c4226', { roughness: 0.66, metalness: 0.12 });
    const white = lib.color('#f4f4f0', { roughness: 0.5 });
    const red = lib.color('#d3131a', { roughness: 0.42 });
    const tire = lib.color('#17191b', { roughness: 0.9 });
    const hub = lib.color('#c8ccd0', { roughness: 0.28, metalness: 0.75 });
    const steel = lib.color('#8d9296', { roughness: 0.36, metalness: 0.6 });
    const timber = lib.standard('planks', { tint: '#6b5038', roughness: 0.9 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#c5d0cc',
        roughness: 0.1,
        metalness: 0.06,
        transparent: true,
        opacity: 0.38,
      }),
    );

    addBox(lib, group, gravel, 0.45, 0, 0.35, 6.7, 0.03, 2.8, 0.7);
    addBox(lib, group, mud, 1.2, 0.03, 0.6, 5.4, 0.015, 2.2, 0.6);

    addBox(lib, group, oliveDark, 1.75, 0.4, 1.05, 4.9, 0.1, 1.4, 0.4);
    addBox(lib, group, olive, 1.7, 0.5, 0.95, 3.05, 1.42, 1.6, 0.5);
    addBox(lib, group, oliveDark, 1.78, 0.7, 0.98, 0.04, 1.05, 1.54, 0.2);
    addBox(lib, group, olive, 4.6, 0.5, 1.02, 1.35, 1.15, 1.45, 0.45);
    addBox(lib, group, oliveDark, 5.85, 0.5, 1.12, 0.9, 0.46, 1.25, 0.35);
    addBox(lib, group, steel, 6.68, 0.38, 1.22, 0.12, 0.14, 1.1, 0.15);
    addBox(lib, group, glass, 5.9, 1.02, 1.18, 0.03, 0.42, 1.12, 0.2);
    addBox(lib, group, oliveDark, 5.15, 0.95, 1.04, 0.03, 0.5, 1.4, 0.1);
    addCyl(lib, group, steel, 6.76, 0.7, 1.42, 0.055, 0.06, 8, 0, Math.PI / 2);
    addCyl(lib, group, steel, 6.76, 0.7, 2.12, 0.055, 0.06, 8, 0, Math.PI / 2);

    addCross(lib, group, white, red, 2.4, 1.02, 2.55, 0.62, 'z', 1);
    addCross(lib, group, white, red, 2.4, 1.02, 0.95, 0.62, 'z', -1);
    addCross(lib, group, white, red, 1.7, 1.08, 1.42, 0.56, 'x', -1);
    addCross(lib, group, white, red, 2.85, 1.92, 1.48, 0.48, 'y', 1);

    addBox(lib, group, steel, 1.18, 0.26, 1.22, 0.44, 0.045, 1.05, 0.15);
    addBox(lib, group, steel, 1.28, 0.08, 1.32, 0.05, 0.2, 0.05, 0.08);
    addBox(lib, group, steel, 1.28, 0.08, 2.12, 0.05, 0.2, 0.05, 0.08);
    addBox(lib, group, steel, 1.55, 0.85, 1.55, 0.04, 0.08, 0.16, 0.08);

    const wheels: Array<[number, number]> = [
      [2.45, 0.87],
      [2.45, 2.63],
      [5.55, 0.87],
      [5.55, 2.63],
    ];
    for (const [x, z] of wheels) {
      addCyl(lib, group, tire, x, 0.35, z, 0.32, 0.16, 12, Math.PI / 2);
      addCyl(lib, group, hub, x, 0.35, z, 0.1, 0.17, 8, Math.PI / 2);
      addBox(lib, group, timber, x - 0.5, 0.03, z - 0.08, 0.2, 0.1, 0.16, 0.2);
    }

    return group;
  },
};
