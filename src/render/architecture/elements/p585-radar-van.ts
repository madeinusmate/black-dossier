import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.4,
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
  axis: 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p585-radar-van',
  name: 'Radar van',
  place: 'Cuba cane',
  footprint: { w: 7.8, d: 3.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 1 });
    const dust = lib.standard('dirt', { tint: '#c45a3c', roughness: 1 });
    const olive = lib.color('#4e562e', { roughness: 0.74, metalness: 0.16 });
    const oliveDark = lib.color('#3a4224', { roughness: 0.8, metalness: 0.14 });
    const pale = lib.color('#d9dde0', { roughness: 0.42, metalness: 0.48 });
    const steel = lib.color('#6a7074', { roughness: 0.4, metalness: 0.6 });
    const tire = lib.color('#1a1a1a', { roughness: 0.93 });
    const cable = lib.color('#141414', { roughness: 0.72 });
    const block = lib.standard('planks', { tint: '#6e5438', roughness: 0.92 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#b7c4bc',
        roughness: 0.14,
        metalness: 0.04,
        transparent: true,
        opacity: 0.38,
      }),
    );

    addBox(lib, root, earth, 0, 0, 0, 7.8, 0.04, 3.8, 0.9);
    addBox(lib, root, dust, 0.3, 0.04, 0.4, 2.2, 0.02, 3.0, 0.5);
    addBox(lib, root, dust, 4.6, 0.04, 0.35, 2.6, 0.02, 3.1, 0.5);

    addBox(lib, root, oliveDark, 0.45, 0.48, 1.05, 1.65, 0.7, 1.7, 0.4);
    addBox(lib, root, olive, 0.55, 1.1, 1.15, 1.35, 0.55, 1.5, 0.35);
    addBox(lib, root, glass, 0.5, 1.22, 1.28, 0.04, 0.32, 1.24, 0.15);
    addBox(lib, root, olive, 1.85, 0.52, 0.82, 4.75, 1.72, 2.16, 0.55);
    addBox(lib, root, oliveDark, 1.9, 0.52, 0.86, 0.06, 1.55, 2.08, 0.2);
    addBox(lib, root, dust, 1.9, 0.52, 0.82, 4.6, 0.28, 2.16, 0.4);
    addBox(lib, root, steel, 0.32, 0.42, 1.15, 0.12, 0.14, 1.5, 0.15);

    addCyl(lib, root, tire, 1.15, 0.38, 0.72, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 1.15, 0.38, 3.08, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 5.55, 0.38, 0.72, 0.36, 0.18, 12, 'z');
    addCyl(lib, root, tire, 5.55, 0.38, 3.08, 0.36, 0.18, 12, 'z');

    const chocks: ReadonlyArray<readonly [number, number]> = [
      [0.72, 0.55],
      [0.72, 2.95],
      [5.1, 0.55],
      [5.1, 2.95],
    ];
    for (const [x, z] of chocks) addBox(lib, root, block, x, 0.04, z, 0.22, 0.1, 0.28, 0.2);

    addBox(lib, root, steel, 5.05, 2.24, 1.78, 0.16, 0.5, 0.16, 0.15);
    const dish = new THREE.Group();
    dish.position.set(5.15, 3.02, 1.9);
    dish.rotation.z = -0.55;
    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.78, 0.26, 20)), pale);
    bowl.castShadow = true;
    bowl.receiveShadow = true;
    dish.add(bowl);
    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.76, 0.03, 8, 18)), pale);
    lip.rotation.x = Math.PI / 2;
    lip.castShadow = true;
    dish.add(lip);
    const feed = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8)), steel);
    feed.position.y = 0.26;
    feed.castShadow = true;
    dish.add(feed);
    root.add(dish);

    addBox(lib, root, cable, 6.35, 1.15, 2.7, 0.05, 1.15, 0.05, 0.1);
    addBox(lib, root, cable, 6.35, 1.1, 1.95, 0.05, 0.05, 0.8, 0.1);
    addBox(lib, root, cable, 6.55, 0.55, 1.7, 0.35, 0.22, 0.35, 0.15);
    addBox(lib, root, cable, 6.6, 0.7, 1.82, 0.18, 0.08, 0.18, 0.1);

    return root;
  },
};
