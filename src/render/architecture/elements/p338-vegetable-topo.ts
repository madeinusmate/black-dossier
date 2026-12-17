import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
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
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p338-vegetable-topo',
  name: 'Vegetable topo',
  place: 'Venice',
  footprint: { w: 8.6, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p338-vegetable-topo';
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));
    const hull = lib.color('#3e4650', { roughness: 0.8 });
    const hullDark = lib.color('#2a3036', { roughness: 0.86 });
    const wood = lib.standard('planks', { tint: '#7d5c3e', roughness: 0.9 });
    const woodDark = lib.standard('planks', { tint: '#4e3828', roughness: 0.92 });
    const rope = lib.color('#c2a56a', { roughness: 0.95 });
    const iron = lib.color('#1a1c1f', { roughness: 0.42, metalness: 0.68 });
    const leaf = lib.color('#5a7a38', { roughness: 0.85 });
    const cabbage = lib.color('#6d8a48', { roughness: 0.8 });

    put(group, lib, water, 0.15, 0, 0.15, 8.3, 0.28, 3.5, 0.9);

    put(group, lib, hullDark, 0.85, 0.04, 0.7, 6.7, 0.24, 2.4, 0.4);
    put(group, lib, hull, 0.75, 0.26, 0.62, 1.15, 0.42, 2.55, 0.35);
    put(group, lib, hull, 1.7, 0.26, 0.55, 4.15, 0.46, 0.16, 0.3);
    put(group, lib, hull, 1.7, 0.26, 3.05, 4.15, 0.46, 0.16, 0.3);
    put(group, lib, hullDark, 5.7, 0.26, 0.62, 1.7, 0.5, 2.55, 0.35);
    put(group, lib, woodDark, 1.85, 0.22, 0.78, 3.7, 0.08, 2.2, 0.4);
    put(group, lib, iron, 0.7, 0.32, 1.55, 0.1, 0.55, 0.7, 0.2);
    put(group, lib, wood, 0.9, 0.68, 0.7, 0.85, 0.08, 2.4, 0.35);

    put(group, lib, wood, 2.05, 0.3, 0.85, 0.55, 0.22, 0.4, 0.25);
    put(group, lib, woodDark, 2.75, 0.3, 1.7, 0.7, 0.2, 0.5, 0.25);
    const veg = (x: number, z: number, mat: THREE.Material): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 7, 6)), mat);
      mesh.position.set(x, 0.48, z);
      group.add(mesh);
    };
    veg(2.2, 1.0, cabbage);
    veg(2.4, 1.15, leaf);
    veg(3.0, 1.9, cabbage);
    veg(3.2, 2.05, leaf);

    put(group, lib, wood, 4.55, 0.7, 0.78, 1.35, 0.85, 2.2, 0.4);
    put(group, lib, woodDark, 4.55, 1.55, 0.78, 1.35, 0.08, 2.2, 0.35);
    put(group, lib, hullDark, 4.7, 0.95, 0.7, 0.4, 0.32, 0.08, 0.15);
    put(group, lib, woodDark, 5.45, 0.95, 1.55, 0.28, 0.45, 0.08, 0.15);
    put(group, lib, iron, 5.15, 1.15, 0.68, 0.16, 0.16, 0.04, 0.08);

    const fender = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 4.4, 8)), rope);
    fender.rotation.z = Math.PI / 2;
    fender.position.set(3.7, 0.4, 0.5);
    group.add(fender);
    put(group, lib, rope, 1.55, 0.34, 0.46, 0.08, 0.08, 0.1, 0.1);
    put(group, lib, rope, 5.55, 0.34, 0.46, 0.08, 0.08, 0.1, 0.1);

    put(group, lib, wood, 6.55, 0.76, 1.7, 0.7, 0.06, 0.08, 0.15);
    put(group, lib, woodDark, 7.05, 0.7, 1.62, 0.12, 0.28, 0.22, 0.15);
    const tiller = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.035, 0.85, 6)), wood);
    tiller.position.set(6.85, 1.05, 1.75);
    tiller.rotation.z = -0.55;
    group.add(tiller);

    return group;
  },
};
