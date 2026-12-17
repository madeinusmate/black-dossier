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
  id: 'p392-crowned-lamp',
  name: 'Crowned lamp',
  place: 'Vienna canal',
  footprint: { w: 2.6, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p392-crowned-lamp';
    const pave = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.9 });
    const iron = lib.color('#1c1e22', { roughness: 0.38, metalness: 0.7 });
    const gold = lib.color('#d4b15a', { roughness: 0.32, metalness: 0.66 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#e8f4f2',
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.04,
    }));
    const glow = lib.color('#ffe0a8', { emissive: '#e8a050', emissiveIntensity: 0.4, roughness: 0.5 });

    put(group, lib, pave, 0.15, 0, 0.15, 2.3, 0.08, 2.3, 0.6);
    put(group, lib, iron, 1.02, 0.08, 1.02, 0.56, 0.1, 0.56, 0.3);
    put(group, lib, iron, 1.14, 0.18, 1.14, 0.32, 0.08, 0.32, 0.2);
    const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.07, 3.35, 10)), iron);
    post.position.set(1.3, 1.9, 1.3);
    group.add(post);
    put(group, lib, iron, 1.12, 3.55, 1.12, 0.36, 0.06, 0.36, 0.2);

    const lantern = 3.62;
    put(group, lib, iron, 1.02, lantern, 1.02, 0.56, 0.04, 0.04, 0.15);
    put(group, lib, iron, 1.02, lantern, 1.54, 0.56, 0.04, 0.04, 0.15);
    put(group, lib, iron, 1.02, lantern, 1.02, 0.04, 0.04, 0.56, 0.15);
    put(group, lib, iron, 1.54, lantern, 1.02, 0.04, 0.04, 0.56, 0.15);
    put(group, lib, glass, 1.08, lantern + 0.04, 1.08, 0.44, 0.55, 0.04, 0.3);
    put(group, lib, glass, 1.08, lantern + 0.04, 1.48, 0.44, 0.55, 0.04, 0.3);
    put(group, lib, glass, 1.08, lantern + 0.04, 1.08, 0.04, 0.55, 0.44, 0.3);
    put(group, lib, glass, 1.48, lantern + 0.04, 1.08, 0.04, 0.55, 0.44, 0.3);
    put(group, lib, iron, 1.06, lantern + 0.59, 1.06, 0.48, 0.04, 0.48, 0.2);
    put(group, lib, glow, 1.2, lantern + 0.12, 1.2, 0.2, 0.28, 0.2, 0.2);
    put(group, lib, iron, 1.02, lantern, 1.02, 0.04, 0.62, 0.04, 0.15);
    put(group, lib, iron, 1.54, lantern, 1.02, 0.04, 0.62, 0.04, 0.15);
    put(group, lib, iron, 1.02, lantern, 1.54, 0.04, 0.62, 0.04, 0.15);
    put(group, lib, iron, 1.54, lantern, 1.54, 0.04, 0.62, 0.04, 0.15);

    const crownY = lantern + 0.66;
    put(group, lib, gold, 1.08, crownY, 1.08, 0.44, 0.05, 0.44, 0.2);
    const points: Array<[number, number]> = [
      [1.08, 1.08],
      [1.4, 1.0],
      [1.52, 1.08],
      [1.0, 1.4],
      [1.52, 1.4],
      [1.08, 1.52],
      [1.4, 1.52],
      [1.52, 1.22],
    ];
    points.forEach(([x, z]) => {
      put(group, lib, gold, x, crownY + 0.05, z, 0.06, 0.16, 0.06, 0.15);
      put(group, lib, gold, x - 0.01, crownY + 0.2, z - 0.01, 0.08, 0.04, 0.08, 0.1);
    });
    const finial = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), gold);
    finial.position.set(1.3, crownY + 0.28, 1.3);
    group.add(finial);

    return group;
  },
};
