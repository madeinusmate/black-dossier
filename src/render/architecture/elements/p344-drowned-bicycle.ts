import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p344-drowned-bicycle',
  name: 'Drowned bicycle',
  place: 'Venice',
  front: '-z',
  footprint: { w: 3.6, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p344-drowned-bicycle';
    const brick = lib.standard('brick', { tint: '#9a4034', roughness: 0.94 });
    const plaster = lib.standard('plaster', { tint: '#e4d9c6', roughness: 0.9 });
    const stone = lib.standard('cobble', { tint: '#8a8680', roughness: 0.95 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.72 });
    const rust = lib.color('#7a4030', { roughness: 0.84, metalness: 0.25 });
    const algae = lib.color('#2f6b48', { roughness: 0.95 });
    const seat = lib.color('#2a2420', { roughness: 0.8 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    put(group, lib, stone, 0.15, 0, 0.15, 3.3, 0.06, 1.55, 0.45);
    put(group, lib, water, 0.2, 0.04, 0.2, 3.15, 0.58, 1.4, 0.8);
    put(group, lib, brick, 0.2, 0, 1.7, 3.2, 2.15, 0.42, 0.32);
    put(group, lib, plaster, 0.35, 0.7, 1.58, 2.9, 1.3, 0.08, 0.4);
    put(group, lib, algae, 0.4, 0.08, 1.62, 1.4, 0.28, 0.06, 0.2);
    put(group, lib, algae, 2.0, 0.06, 1.62, 1.1, 0.22, 0.05, 0.18);

    const wheel = (x: number): void => {
      const tire = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.32, 0.025, 6, 16)), iron);
      tire.position.set(x, 0.4, 1.15);
      group.add(tire);
      const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8)), rust);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, 0.4, 1.15);
      group.add(hub);
      put(group, lib, iron, x - 0.32, 0.39, 1.13, 0.64, 0.015, 0.015, 0.08);
      put(group, lib, iron, x - 0.01, 0.08, 1.13, 0.015, 0.64, 0.015, 0.08);
      put(group, lib, algae, x - 0.22, 0.12, 1.12, 0.18, 0.03, 0.04, 0.1);
      put(group, lib, algae, x - 0.02, 0.1, 1.1, 0.04, 0.16, 0.04, 0.1);
      put(group, lib, algae, x + 0.08, 0.16, 1.12, 0.14, 0.025, 0.03, 0.08);
    };
    wheel(0.95);
    wheel(2.05);

    const tube = (x: number, y: number, z: number, len: number, rotZ: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, len, 6)), iron);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotZ;
      group.add(mesh);
    };
    tube(1.15, 0.72, 1.32, 0.7, -0.2);
    tube(1.55, 0.72, 1.4, 0.85, 0.55);
    tube(1.45, 0.98, 1.5, 0.95, 0.08);
    tube(2.0, 0.74, 1.48, 0.62, 0.15);

    put(group, lib, seat, 1.02, 1.05, 1.48, 0.28, 0.05, 0.1, 0.15);
    const bar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 6)), iron);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(1.95, 1.0, 1.55);
    group.add(bar);
    put(group, lib, iron, 1.9, 0.8, 1.5, 0.03, 0.22, 0.03, 0.08);

    const lock = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.012, 5, 10)), rust);
    lock.rotation.y = Math.PI / 2;
    lock.position.set(1.05, 0.55, 1.22);
    group.add(lock);
    put(group, lib, rust, 0.98, 0.48, 1.28, 0.1, 0.08, 0.06, 0.1);

    finishWall(group, lib, 'istrian', 0.2, 1.7, 3.2, 2.15, 0.42);
    return group;
  },
};
