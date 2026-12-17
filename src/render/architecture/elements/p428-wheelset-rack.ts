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

export const element: ArchitectureElement = {
  id: 'p428-wheelset-rack',
  name: 'Wheelset rack',
  place: 'Chop gauge yard',
  footprint: { w: 9.2, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3a3834', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#3a3024', roughness: 0.92 });
    const steel = lib.color('#5c6166', { roughness: 0.44, metalness: 0.62 });
    const wheelMat = lib.color('#2c3034', { roughness: 0.36, metalness: 0.66 });
    const grease = lib.color('#16140f', { roughness: 0.28, metalness: 0.18 });
    const chalk = lib.color('#efe6d2', { roughness: 0.7 });
    const weed = lib.standard('foliage', { tint: '#666432', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8d7c64', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 9.2, 0.06, 4.8, 1.5);
    addBox(lib, root, dust, 1.2, 0.06, 0.4, 3.4, 0.012, 0.9);

    const posts: Array<[number, number]> = [
      [0.7, 0.7],
      [0.7, 3.55],
      [8.15, 0.7],
      [8.15, 3.55],
    ];
    for (const [x, z] of posts) addBox(lib, root, timber, x, 0.06, z, 0.18, 1.15, 0.18, 0.8);
    addBox(lib, root, timber, 0.75, 0.95, 0.95, 7.5, 0.16, 0.2, 1.1);
    addBox(lib, root, timber, 0.75, 0.95, 3.45, 7.5, 0.16, 0.2, 1.1);
    addBox(lib, root, timber, 0.55, 0.06, 1.7, 0.16, 2.85, 0.16, 0.8);
    addBox(lib, root, timber, 8.35, 0.06, 1.7, 0.16, 2.85, 0.16, 0.8);
    addBox(lib, root, timber, 0.6, 2.7, 1.85, 7.9, 0.14, 0.16, 1);

    const radius = 0.42;
    const wheelY = 1.53;
    for (const x of [2.15, 4.45, 6.75]) {
      addCyl(lib, root, wheelMat, x, wheelY, 1.15, radius, 0.1, 14, 'z');
      addCyl(lib, root, wheelMat, x, wheelY, 1.15 + 0.06, radius + 0.07, 0.032, 12, 'z');
      addCyl(lib, root, wheelMat, x, wheelY, 3.55, radius, 0.1, 14, 'z');
      addCyl(lib, root, wheelMat, x, wheelY, 3.55 - 0.06, radius + 0.07, 0.032, 12, 'z');
      addCyl(lib, root, steel, x, wheelY, 2.35, 0.05, 2.4, 8, 'z');
      addBox(lib, root, grease, x - 0.16, 1.08, 0.95, 0.32, 0.03, 0.28);
      addBox(lib, root, grease, x - 0.16, 1.08, 3.4, 0.32, 0.03, 0.28);
    }

    addCyl(lib, root, steel, 4.55, 2.55, 1.93, 0.025, 0.7, 6, 'y');
    const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.022, 6, 10)), steel);
    hook.rotation.y = Math.PI / 2;
    hook.position.set(4.55, 2.15, 1.93);
    hook.castShadow = true;
    root.add(hook);
    addBox(lib, root, steel, 4.5, 2.22, 1.9, 0.05, 0.16, 0.05);

    addBox(lib, root, chalk, 0.5, 1.55, 1.95, 0.02, 0.28, 0.08);
    addBox(lib, root, chalk, 0.5, 1.55, 2.08, 0.02, 0.08, 0.22);
    addBox(lib, root, chalk, 0.5, 1.75, 2.08, 0.02, 0.08, 0.22);
    addBox(lib, root, weed, 0.25, 0.06, 0.25, 0.04, 0.3, 0.04);
    addBox(lib, root, weed, 8.6, 0.06, 4.25, 0.04, 0.24, 0.035);
    return root;
  },
};
