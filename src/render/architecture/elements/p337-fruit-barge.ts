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
  id: 'p337-fruit-barge',
  name: 'Fruit barge',
  place: 'Venice',
  footprint: { w: 9.6, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p337-fruit-barge';
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));
    const hull = lib.color('#8e3a32', { roughness: 0.78 });
    const hullDark = lib.color('#5c2824', { roughness: 0.84 });
    const stripe = lib.color('#f3efe6', { roughness: 0.55 });
    const wood = lib.standard('planks', { tint: '#a07848', roughness: 0.88 });
    const woodDark = lib.standard('planks', { tint: '#6b4c30', roughness: 0.9 });
    const iron = lib.color('#1a1c1f', { roughness: 0.4, metalness: 0.7 });
    const canvas = lib.color('#e4d8c0', { roughness: 0.9 });
    const tomato = lib.color('#c44838', { roughness: 0.7 });
    const lemon = lib.color('#e2c15a', { roughness: 0.65 });
    const lime = lib.color('#6a8a3a', { roughness: 0.7 });

    put(group, lib, water, 0.2, 0, 0.25, 9.2, 0.24, 4.1, 0.9);

    put(group, lib, hullDark, 1.05, 0.04, 1.0, 7.3, 0.22, 2.55, 0.4);
    put(group, lib, hull, 1.15, 0.24, 1.08, 7.1, 0.28, 2.4, 0.4);
    put(group, lib, stripe, 1.15, 0.46, 1.02, 7.1, 0.06, 0.08, 0.15);
    put(group, lib, stripe, 1.15, 0.46, 3.42, 7.1, 0.06, 0.08, 0.15);
    put(group, lib, iron, 1.0, 0.2, 2.05, 0.12, 0.28, 0.4, 0.15);
    put(group, lib, iron, 8.3, 0.2, 2.05, 0.12, 0.28, 0.4, 0.15);
    put(group, lib, wood, 1.35, 0.5, 1.28, 6.7, 0.06, 2.05, 0.45);
    put(group, lib, woodDark, 1.3, 0.42, 1.15, 0.12, 0.2, 2.25, 0.2);
    put(group, lib, woodDark, 7.95, 0.42, 1.15, 0.12, 0.2, 2.25, 0.2);

    const crate = (x: number, y: number, z: number): void => {
      put(group, lib, wood, x, y, z, 0.55, 0.32, 0.42, 0.25);
      put(group, lib, woodDark, x, y + 0.32, z, 0.55, 0.03, 0.04, 0.1);
    };
    crate(1.7, 0.56, 1.45);
    crate(2.35, 0.56, 1.5);
    crate(1.75, 0.88, 1.5);
    crate(3.15, 0.56, 2.15);
    crate(3.8, 0.56, 1.45);
    crate(4.45, 0.56, 1.55);
    crate(5.1, 0.56, 2.2);

    const berry = (x: number, y: number, z: number, mat: THREE.Material): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 7, 6)), mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    berry(1.85, 0.96, 1.62, tomato);
    berry(2.0, 0.98, 1.74, tomato);
    berry(1.95, 1.05, 1.66, tomato);
    berry(2.5, 0.96, 1.66, lemon);
    berry(2.62, 1.02, 1.78, lemon);
    berry(2.45, 1.0, 1.55, lime);
    berry(3.35, 0.96, 2.28, lime);
    berry(3.5, 1.02, 2.38, tomato);
    berry(4.0, 0.95, 1.62, lemon);
    berry(4.15, 1.02, 1.74, lemon);
    berry(4.65, 0.96, 1.7, tomato);
    berry(4.8, 1.01, 1.58, lime);

    put(group, lib, woodDark, 6.15, 0.56, 1.7, 0.46, 0.1, 0.36, 0.2);
    const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 6)), iron);
    post.position.set(6.38, 0.95, 1.88);
    group.add(post);
    put(group, lib, iron, 6.05, 1.2, 1.84, 0.66, 0.03, 0.04, 0.08);
    const panL = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.08, 0.03, 10)), iron);
    panL.position.set(6.12, 1.12, 1.86);
    group.add(panL);
    const panR = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.08, 0.03, 10)), iron);
    panR.position.set(6.64, 1.12, 1.86);
    group.add(panR);
    put(group, lib, iron, 6.1, 1.08, 1.84, 0.02, 0.12, 0.02, 0.05);
    put(group, lib, iron, 6.62, 1.08, 1.84, 0.02, 0.12, 0.02, 0.05);
    berry(6.12, 1.18, 1.86, tomato);
    berry(6.64, 1.16, 1.86, lemon);

    put(group, lib, wood, 5.55, 0.56, 2.35, 0.06, 0.85, 0.06, 0.15);
    put(group, lib, wood, 7.35, 0.56, 2.35, 0.06, 0.85, 0.06, 0.15);
    put(group, lib, canvas, 5.4, 1.38, 1.85, 2.15, 0.04, 1.15, 0.4);
    const flap = new THREE.Mesh(lib.track(worldUvBox(0.9, 0.55, 0.02, 0.3)), canvas);
    flap.position.set(6.3, 1.1, 1.82);
    flap.rotation.x = 0.35;
    group.add(flap);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.04, 2.55, 6)), woodDark);
    pole.position.set(8.05, 1.45, 3.15);
    pole.rotation.z = 0.18;
    pole.rotation.x = -0.12;
    group.add(pole);
    put(group, lib, iron, 7.85, 0.5, 2.95, 0.16, 0.1, 0.16, 0.1);

    return group;
  },
};
