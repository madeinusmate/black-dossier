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
  id: 'p443-pole-lanterns',
  name: 'Pole lanterns',
  place: 'Chop gauge yard',
  footprint: { w: 13, d: 3.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#3a2e22', roughness: 0.92 });
    const tin = lib.color('#8a8e86', { roughness: 0.5, metalness: 0.48 });
    const tinDark = lib.color('#5c605c', { roughness: 0.55, metalness: 0.4 });
    const wire = lib.color('#2a2c30', { roughness: 0.45, metalness: 0.4 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#d5ddd6',
        roughness: 0.12,
        metalness: 0.04,
        transparent: true,
        opacity: 0.38,
      }),
    );
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    addBox(lib, root, cinder, 0, 0, 0, 13, 0.06, 3.6, 1.5);
    addBox(lib, root, dust, 4.2, 0.06, 2.4, 2.2, 0.012, 0.5);

    const xs = [1.15, 3.7, 6.25, 8.8, 11.35];
    xs.forEach((x, i) => {
      addBox(lib, root, timber, x - 0.05, 0.06, 1.5, 0.1, 2.7, 0.1, 0.6);
      const shade = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.32, 0.22, 8)), i === 2 ? tinDark : tin);
      shade.position.set(x, 2.9, 1.55);
      if (i === 2) shade.rotation.z = 0.38;
      shade.castShadow = true;
      shade.receiveShadow = true;
      root.add(shade);
      if (i === 2) {
        const stub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 8)), glass);
        stub.position.set(x + 0.04, 2.48, 1.58);
        stub.castShadow = true;
        root.add(stub);
      } else {
        const lamp = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.28, 8)), glass);
        lamp.position.set(x, 2.58, 1.55);
        lamp.castShadow = true;
        root.add(lamp);
      }
      addBox(lib, root, wire, x - 0.02, 2.78, 1.58, 0.02, 0.02, 0.42);
    });

    addBox(lib, root, wire, 1.15, 2.86, 1.96, 10.2, 0.018, 0.018);
    const shard = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.12, 0.015, 0.07)), glass);
    shard.position.set(6.55, 0.09, 2.15);
    shard.rotation.y = 0.5;
    shard.rotation.z = 0.25;
    shard.castShadow = true;
    root.add(shard);

    clump(lib, root, weed, 0.4, 0.45, 0.28);
    clump(lib, root, weed, 6.1, 2.85, 0.24);
    clump(lib, root, weed, 12.1, 0.5, 0.32);
    clump(lib, root, weed, 9.4, 3.05, 0.2);
    return root;
  },
};
