import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox, worldUvPlane } from '../../materials';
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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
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
  id: 'p544-irrigation-gate',
  name: 'Irrigation gate',
  place: 'Panmunjom',
  footprint: { w: 4.6, d: 4 },
  build: (lib) => {
    const root = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#5c4632', roughness: 1 });
    const mudDark = lib.standard('dirt', { tint: '#3e3226', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.88 });
    const timberDark = lib.standard('planks', { tint: '#3e2e22', roughness: 0.92 });
    const waterMat = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.75, color: '#6a5436' }),
    );
    waterMat.side = THREE.DoubleSide;

    addBox(lib, root, mudDark, 0, 0, 0, 4.6, 0.06, 4, 0.5);
    addBox(lib, root, mud, 0, 0.06, 0, 1.35, 0.52, 4, 0.45);
    addBox(lib, root, mud, 3.2, 0.06, 0, 1.4, 0.52, 4, 0.45);

    addBox(lib, root, timber, 1.22, 0, 1.86, 2.1, 0.74, 0.12, 0.25);
    addBox(lib, root, timberDark, 1.22, 0.62, 1.84, 2.1, 0.06, 0.16, 0.15);
    addCyl(lib, root, timberDark, 1.32, 0.4, 1.92, 0.06, 0.8, 6, 'y');
    addCyl(lib, root, timberDark, 3.22, 0.4, 1.92, 0.06, 0.8, 6, 'y');

    const wedge = new THREE.Mesh(lib.track(worldUvBox(0.18, 0.14, 0.32, 0.12)), timber);
    wedge.position.set(2.25, 0.16, 1.66);
    wedge.rotation.x = 0.45;
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    root.add(wedge);
    const wedgeB = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.12, 0.26, 0.12)), timberDark);
    wedgeB.position.set(2.7, 0.14, 1.7);
    wedgeB.rotation.x = 0.4;
    wedgeB.castShadow = true;
    root.add(wedgeB);

    const high = new THREE.Mesh(lib.track(worldUvPlane(1.7, 1.72, 0.4)), waterMat);
    high.rotation.x = -Math.PI / 2;
    high.position.set(2.28, 0.4, 2.84);
    high.receiveShadow = true;
    root.add(high);

    const low = new THREE.Mesh(lib.track(worldUvPlane(1.7, 1.5, 0.4)), waterMat);
    low.rotation.x = -Math.PI / 2;
    low.position.set(2.28, 0.15, 1.11);
    low.receiveShadow = true;
    root.add(low);

    return root;
  },
};
