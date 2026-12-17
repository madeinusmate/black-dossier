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

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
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
  addBox(lib, parent, mat, x + 0.06, 0.06, z + 0.04, 0.03, h * 0.55, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p442-fishplate-keg',
  name: 'Fishplate keg',
  place: 'Chop gauge yard',
  footprint: { w: 3.9, d: 3 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const wood = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const plate = lib.color('#1c1e22', { roughness: 0.48, metalness: 0.55 });
    const hoop = lib.color('#5c6166', { roughness: 0.42, metalness: 0.6 });
    const oil = lib.color('#14120e', { roughness: 0.32, metalness: 0.08 });
    const rag = lib.color('#b7b0a0', { roughness: 0.92 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 3.9, 0.06, 3, 1.2);
    addBox(lib, root, dust, 2.4, 0.06, 0.3, 0.9, 0.01, 0.45);
    addBox(lib, root, oil, 1.45, 0.065, 0.35, 0.55, 0.008, 0.38);

    addCyl(lib, root, wood, 1.15, 0.5, 1.25, 0.38, 0.78, 12, 'y');
    addCyl(lib, root, hoop, 1.15, 0.28, 1.25, 0.4, 0.04, 12, 'y');
    addCyl(lib, root, hoop, 1.15, 0.52, 1.25, 0.4, 0.035, 12, 'y');
    addCyl(lib, root, hoop, 1.15, 0.78, 1.25, 0.4, 0.04, 12, 'y');
    addBox(lib, root, wood, 1.05, 0.88, 1.15, 0.2, 0.04, 0.2);

    const plates: Array<[number, number, number]> = [
      [1.85, 0.55, 0.25],
      [2.3, 0.85, -0.45],
      [2.75, 0.48, 0.9],
      [2.05, 1.7, 0.15],
      [2.55, 1.95, -0.6],
      [3.05, 1.45, 0.35],
      [1.9, 2.25, 1.05],
    ];
    for (const [x, z, rot] of plates) {
      const body = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 0.02, 0.1)), plate);
      body.position.set(x, 0.08, z);
      body.rotation.y = rot;
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);
      addCyl(lib, root, hoop, x - 0.1, 0.1, z, 0.025, 0.03, 6, 'y');
      addCyl(lib, root, hoop, x + 0.1, 0.1, z, 0.025, 0.03, 6, 'y');
    }
    const lean = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.38, 0.02, 0.1)), plate);
    lean.position.set(1.55, 0.22, 1.7);
    lean.rotation.z = 1.05;
    lean.castShadow = true;
    root.add(lean);

    addBox(lib, root, hoop, 2.85, 0.07, 2.35, 0.46, 0.035, 0.06);
    addBox(lib, root, hoop, 3.22, 0.07, 2.28, 0.12, 0.04, 0.14);
    const cloth = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.28, 0.02, 0.16)), rag);
    cloth.position.set(3.15, 0.09, 0.85);
    cloth.rotation.y = 0.4;
    cloth.castShadow = true;
    root.add(cloth);
    const cloth2 = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.16, 0.025, 0.1)), rag);
    cloth2.position.set(3.28, 0.1, 0.95);
    cloth2.rotation.y = -0.6;
    cloth2.castShadow = true;
    root.add(cloth2);

    clump(lib, root, weed, 0.3, 0.35, 0.22);
    clump(lib, root, weed, 0.35, 2.45, 0.28);
    return root;
  },
};
