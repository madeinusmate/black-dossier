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
  tile = 0.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p533-document-case',
  name: 'Document case',
  place: 'Panmunjom',
  footprint: { w: 2.2, d: 1.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#cfc9bc', roughness: 0.96 });
    const leather = lib.color('#6b432c', { roughness: 0.72 });
    const leatherDark = lib.color('#4a2e1e', { roughness: 0.8 });
    const paper = lib.color('#efe4d0', { roughness: 0.9 });
    const paperEdge = lib.color('#e2d3b4', { roughness: 0.88 });
    const ribbon = lib.color('#7d3034', { roughness: 0.55 });

    addBox(lib, root, gravel, 0, 0, 0, 2.2, 0.03, 1.8, 0.55);

    const x = 0.55;
    const z = 0.42;
    const w = 1.05;
    const d = 0.72;
    addBox(lib, root, leatherDark, x, 0.03, z, w, 0.06, d, 0.18);
    addBox(lib, root, leather, x, 0.09, z, 0.045, 0.1, d, 0.12);
    addBox(lib, root, leather, x + w - 0.045, 0.09, z, 0.045, 0.1, d, 0.12);
    addBox(lib, root, leather, x, 0.09, z, w, 0.1, 0.04, 0.12);
    addBox(lib, root, leather, x, 0.09, z + d - 0.04, w, 0.1, 0.04, 0.12);

    const sheets: Array<[number, number, THREE.Material]> = [
      [0.08, 0.1, paperEdge],
      [0.1, 0.112, paper],
      [0.12, 0.124, paperEdge],
      [0.14, 0.136, paper],
    ];
    for (const [ox, y, mat] of sheets) {
      addBox(lib, root, mat, x + ox, y, z + 0.08 + ox * 0.15, 0.82, 0.008, 0.52, 0.12);
    }

    addBox(lib, root, ribbon, x + 0.28, 0.148, z + 0.1, 0.035, 0.012, 0.55, 0.08);
    addBox(lib, root, ribbon, x + 0.28, 0.08, z + 0.06, 0.035, 0.08, 0.02, 0.08);
    addBox(lib, root, ribbon, x + 0.46, 0.15, z + 0.22, 0.22, 0.008, 0.035, 0.08);

    const hinge = new THREE.Group();
    hinge.position.set(x + w / 2, 0.19, z + d);
    hinge.rotation.x = 0.72;
    const lid = new THREE.Mesh(lib.track(worldUvBox(w, 0.035, d * 0.96, 0.16)), leather);
    lid.position.set(0, 0.02, -d * 0.46);
    lid.castShadow = true;
    lid.receiveShadow = true;
    const handle = new THREE.Mesh(lib.track(worldUvBox(0.26, 0.028, 0.07, 0.08)), leatherDark);
    handle.position.set(0, 0.04, -0.22);
    handle.castShadow = true;
    lid.add(handle);
    const stitch = new THREE.Mesh(lib.track(worldUvBox(w * 0.86, 0.008, 0.012, 0.08)), leatherDark);
    stitch.position.set(0, 0.02, -0.08);
    lid.add(stitch);
    hinge.add(lid);
    root.add(hinge);

    return root;
  },
};
