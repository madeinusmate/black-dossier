import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

type Lib = Parameters<ArchitectureElement['build']>[0];

const box = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const cyl = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: 'x' | 'y' | 'z',
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 6)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p500-rebar-mat',
  name: 'Rebar mat',
  place: 'Bratsk dam',
  footprint: { w: 5.2, d: 5 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7c3828', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#542016', { roughness: 0.95, metalness: 0.02 });
    const timber = lib.color('#8a623c', { roughness: 0.9, metalness: 0.03 });
    const timberDark = lib.color('#6a4a2c', { roughness: 0.92, metalness: 0.03 });
    const rust = lib.color('#8a4528', { roughness: 0.74, metalness: 0.42 });
    const rustDark = lib.color('#5c3018', { roughness: 0.8, metalness: 0.36 });
    const wire = lib.color('#3a342e', { roughness: 0.7, metalness: 0.3 });

    box(lib, group, mud, 0, 0, 0, 5.2, 0.04, 5);
    box(lib, group, mudDark, 0.35, 0.04, 0.3, 4.5, 0.025, 4.35);

    const timbers = [0.7, 1.85, 3.05, 4.15];
    for (const z of timbers) {
      box(lib, group, z === 1.85 ? timberDark : timber, 0.45, 0.04, z, 4.3, 0.14, 0.18);
    }

    for (let i = 0; i < 17; i += 1) {
      const z = 0.55 + i * 0.25;
      cyl(lib, group, i % 3 === 0 ? rustDark : rust, 2.6, 0.2, z, 0.011, 4, 'x');
    }
    for (let i = 0; i < 17; i += 1) {
      const x = 0.6 + i * 0.25;
      cyl(lib, group, i % 2 === 0 ? rust : rustDark, x, 0.224, 2.55, 0.011, 4, 'z');
    }
    for (let i = 0; i < 17; i += 3) {
      for (let j = 0; j < 17; j += 3) {
        const x = 0.6 + i * 0.25;
        const z = 0.55 + j * 0.25;
        cyl(lib, group, wire, x, 0.236, z, 0.006, 0.055, 'x');
        cyl(lib, group, wire, x, 0.236, z, 0.006, 0.055, 'z');
      }
    }

    cyl(lib, group, rustDark, 1.15, 0.07, 4.72, 0.011, 0.7, 'x');
    cyl(lib, group, rust, 4.35, 0.07, 0.4, 0.011, 0.55, 'z');
    box(lib, group, timber, 4.55, 0.04, 1.4, 0.16, 0.1, 0.7);

    return group;
  },
};
