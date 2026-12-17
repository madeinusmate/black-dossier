import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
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
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p122-oil-tin-planters',
  name: 'Oil-tin planters',
  place: 'Algiers casbah',
  footprint: { w: 2.4, d: 0.95 },
  build: (lib) => {
    const group = new THREE.Group();
    const white = lib.color('#f3efe6', { roughness: 0.9, metalness: 0.02 });
    const whiteShade = lib.color('#e0d9cc', { roughness: 0.94, metalness: 0.02 });
    const rust = lib.color('#a85a32', { roughness: 0.78, metalness: 0.38 });
    const rustDark = lib.color('#6e3a24', { roughness: 0.82, metalness: 0.32 });
    const hole = lib.color('#2a1814', { roughness: 0.9, metalness: 0.2 });
    const leaf = lib.color('#3f7a34', { roughness: 0.7, metalness: 0.03 });
    const leafDark = lib.color('#2a5228', { roughness: 0.76, metalness: 0.03 });
    const stem = lib.color('#6a8a40', { roughness: 0.8, metalness: 0.03 });
    const drip = lib.color('#8a4a28', { roughness: 0.88, metalness: 0.12 });

    box(lib, group, white, 0.1, 0, 0.18, 2.15, 0.56, 0.5);
    box(lib, group, whiteShade, 0.08, 0.56, 0.16, 2.2, 0.05, 0.54);
    box(lib, group, whiteShade, 0.15, 0.12, 0.16, 0.7, 0.28, 0.025);

    const punch = (x: number, y: number, z: number, cols: number, rows: number) => {
      for (let ix = 0; ix < cols; ix++) {
        for (let iy = 0; iy < rows; iy++) {
          box(lib, group, hole, x + ix * 0.04, y + iy * 0.04, z, 0.012, 0.012, 0.008);
        }
      }
    };

    const sprig = (x: number, y: number, z: number, h: number, lean: number, mat: THREE.Material) => {
      const stalk = box(lib, group, stem, x, y, z, 0.014, h, 0.014);
      stalk.rotation.z = lean;
      box(lib, group, mat, x - 0.02, y + h * 0.55, z, 0.05, 0.012, 0.028);
      box(lib, group, leafDark, x + 0.01, y + h * 0.8, z - 0.01, 0.04, 0.01, 0.022);
    };

    box(lib, group, rust, 0.28, 0.61, 0.32, 0.2, 0.22, 0.16);
    box(lib, group, rustDark, 0.3, 0.8, 0.34, 0.16, 0.02, 0.12);
    punch(0.32, 0.68, 0.478, 3, 3);
    sprig(0.34, 0.8, 0.38, 0.14, 0.15, leaf);
    sprig(0.4, 0.8, 0.36, 0.1, -0.2, leafDark);

    box(lib, group, rustDark, 0.78, 0.61, 0.28, 0.28, 0.36, 0.2);
    box(lib, group, rust, 0.8, 0.94, 0.3, 0.24, 0.025, 0.16);
    punch(0.84, 0.72, 0.478, 4, 4);
    sprig(0.86, 0.94, 0.34, 0.16, 0.12, leaf);
    sprig(0.94, 0.94, 0.38, 0.12, -0.18, leafDark);
    sprig(0.9, 0.94, 0.32, 0.18, 0.05, leaf);

    box(lib, group, rust, 1.48, 0.61, 0.34, 0.16, 0.16, 0.14);
    box(lib, group, rustDark, 1.5, 0.75, 0.36, 0.12, 0.018, 0.1);
    punch(1.51, 0.66, 0.478, 2, 2);
    sprig(1.52, 0.75, 0.38, 0.11, -0.12, leaf);

    box(lib, group, drip, 0.88, 0.22, 0.155, 0.06, 0.36, 0.04);
    box(lib, group, drip, 0.84, 0.06, 0.15, 0.16, 0.18, 0.045);
    box(lib, group, rustDark, 0.9, 0.4, 0.158, 0.03, 0.12, 0.03);

    return group;
  },
};
