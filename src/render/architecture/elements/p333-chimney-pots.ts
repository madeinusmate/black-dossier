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
  id: 'p333-chimney-pots',
  name: 'Chimney pots',
  place: 'Venice',
  footprint: { w: 5.4, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p333-chimney-pots';
    const tile = lib.standard('roof_tiles', { tint: '#a24c38', roughness: 0.9 });
    const tileDark = lib.standard('roof_tiles', { tint: '#6e382c', roughness: 0.94 });
    const plaster = lib.standard('plaster', { tint: '#e8e0d2', roughness: 0.86 });
    const soot = lib.color('#2a2724', { roughness: 0.78 });
    const crack = lib.color('#3a241c', { roughness: 0.9 });
    const brick = lib.standard('brick', { tint: '#8d4034', roughness: 0.95 });

    put(group, lib, brick, 0.35, 0, 0.4, 4.7, 0.35, 2.4, 0.35);
    put(group, lib, tile, 0.45, 0.35, 0.5, 4.5, 0.32, 2.2, 0.4);
    put(group, lib, tile, 0.6, 0.67, 0.75, 4.2, 0.22, 1.7, 0.35);
    put(group, lib, tileDark, 0.5, 0.89, 1.22, 4.4, 0.14, 0.46, 0.3);
    put(group, lib, tile, 0.55, 0.35, 0.55, 4.3, 0.04, 0.1, 0.2);
    put(group, lib, tile, 0.55, 0.35, 2.45, 4.3, 0.04, 0.1, 0.2);
    put(group, lib, tileDark, 0.7, 0.67, 0.85, 4.0, 0.03, 0.08, 0.15);

    const pot = (x: number, withCrack: boolean): void => {
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.08, 0.56, 10)), plaster);
      body.position.set(x, 1.31, 1.45);
      group.add(body);
      const flare = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.17, 0.14, 10)), plaster);
      flare.position.set(x, 1.64, 1.45);
      group.add(flare);
      const lip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 12)), soot);
      lip.position.set(x, 1.71, 1.45);
      group.add(lip);
      const throat = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 8)), soot);
      throat.position.set(x, 1.73, 1.45);
      group.add(throat);
      if (withCrack) {
        put(group, lib, crack, x - 0.02, 1.08, 1.28, 0.03, 0.38, 0.04, 0.08);
        put(group, lib, crack, x + 0.02, 1.22, 1.27, 0.025, 0.16, 0.03, 0.08);
      }
    };
    pot(1.45, false);
    pot(2.7, true);
    pot(3.95, false);

    put(group, lib, soot, 2.45, 1.0, 1.28, 0.5, 0.06, 0.28, 0.15);

    return group;
  },
};
