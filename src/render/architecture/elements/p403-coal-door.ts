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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p403-coal-door',
  name: 'Coal door',
  place: 'Vienna canal',
  footprint: { w: 5.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p403-coal-door';
    const plaster = lib.standard('plaster', { tint: '#e7dfd2', roughness: 0.92 });
    const stone = lib.standard('rock', { tint: '#d8d2c6', roughness: 0.84 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.62 });
    const dust = lib.color('#1a1c1e', { roughness: 0.95 });
    const pave = lib.standard('rock', { tint: '#cfc8ba', roughness: 0.9 });
    const rust = lib.color('#6a4030', { roughness: 0.8 });

    put(group, lib, pave, 0.15, 0, 1.55, 5.1, 0.08, 0.9, 0.6);
    put(group, lib, stone, 0.25, 0, 0.35, 4.9, 0.85, 0.42, 0.6);
    put(group, lib, plaster, 0.3, 0.85, 0.4, 4.8, 2.15, 0.32, 1);
    put(group, lib, stone, 0.25, 0.78, 0.3, 4.9, 0.12, 0.5, 0.4);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.42, 0.07, 8, 20)), stone);
    ring.position.set(2.7, 0.48, 0.78);
    group.add(ring);
    const door = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 18)), iron);
    door.rotation.x = Math.PI / 2;
    door.position.set(2.7, 0.48, 0.84);
    group.add(door);
    const pull = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.06, 0.012, 6, 10)), rust);
    pull.position.set(2.7, 0.48, 0.9);
    group.add(pull);
    put(group, lib, dust, 2.15, 0.08, 0.7, 1.1, 0.04, 0.12, 0.2);
    put(group, lib, dust, 2.35, 0.08, 1.15, 0.7, 0.025, 0.35, 0.2);
    put(group, lib, dust, 0.4, 0.7, 0.62, 1.3, 0.03, 0.08, 0.15);
    put(group, lib, dust, 3.7, 0.55, 0.62, 1.2, 0.03, 0.08, 0.15);
    put(group, lib, iron, 2.55, 0.62, 0.86, 0.08, 0.04, 0.03, 0.1);

    return group;
  },
};
