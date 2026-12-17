import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.06, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.07, 0.06, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p440-sleeper-crib',
  name: 'Sleeper crib',
  place: 'Chop gauge yard',
  footprint: { w: 3.8, d: 2.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const tar = lib.standard('planks', { tint: '#1c1814', roughness: 0.96 });
    const tar2 = lib.standard('planks', { tint: '#2a2218', roughness: 0.95 });
    const band = lib.color('#5c6166', { roughness: 0.46, metalness: 0.55 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 3.8, 0.06, 2.5, 1.2);
    addBox(lib, root, dust, 0.3, 0.06, 1.9, 1.1, 0.012, 0.35);

    for (let layer = 0; layer < 6; layer++) {
      const y = 0.06 + layer * 0.15;
      const ox = layer % 2 === 0 ? 0 : 0.05;
      const mat = layer % 2 === 0 ? tar : tar2;
      for (let s = 0; s < 4; s++) {
        addBox(lib, root, mat, 0.55 + ox, y, 0.42 + s * 0.34, 2.45, 0.14, 0.3, 1.05);
      }
    }

    addBox(lib, root, band, 0.48, 0.42, 0.36, 2.7, 0.07, 0.035);
    addBox(lib, root, band, 0.48, 0.42, 1.76, 2.7, 0.07, 0.035);
    addBox(lib, root, band, 0.46, 0.42, 0.36, 0.035, 0.07, 1.44);
    addBox(lib, root, band, 3.18, 0.42, 0.36, 0.035, 0.07, 1.44);
    addBox(lib, root, band, 1.7, 0.38, 0.32, 0.16, 0.14, 0.06);
    addBox(lib, root, band, 1.74, 0.5, 0.28, 0.08, 0.06, 0.08);

    clump(lib, root, weed, 0.25, 0.3, 0.24);
    clump(lib, root, weed, 3.2, 2.05, 0.3);
    return root;
  },
};
