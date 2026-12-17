import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p162-jerrycan-pyramid',
  name: 'Jerrycan pyramid',
  place: 'Syria pump station',
  footprint: { w: 2.8, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2b0', roughness: 0.97 });
    const green = lib.color('#3e4a32', { roughness: 0.72, metalness: 0.18 });
    const greenPale = lib.color('#5a6848', { roughness: 0.7, metalness: 0.16 });
    const canSand = lib.color('#d4c4a2', { roughness: 0.84 });
    const canSandDark = lib.color('#c0ae8c', { roughness: 0.86 });
    const steel = lib.color('#8a8680', { roughness: 0.45, metalness: 0.6 });
    const wet = lib.color('#141210', { roughness: 0.4, metalness: 0.12 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(2.6, 2.3, 1.1)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.4, 0.01, 1.2);
    group.add(ground);

    const canGeo = lib.track(worldUvBox(0.3, 0.375, 0.24, 0.2));
    const paints = [green, canSand, greenPale, canSandDark];
    const placeCan = (x: number, y: number, z: number, mat: THREE.Material): void => {
      const can = new THREE.Mesh(canGeo, mat);
      can.position.set(x + 0.15, y + 0.1875, z + 0.12);
      group.add(can);
      addBox(lib, group, steel, x + 0.08, y + 0.355, z + 0.07, 0.14, 0.025, 0.1, 0.1);
    };

    const layers: Array<{ n: number; m: number; ox: number; oz: number; y: number }> = [
      { n: 4, m: 3, ox: 0.18, oz: 0.28, y: 0 },
      { n: 3, m: 2, ox: 0.36, oz: 0.42, y: 0.375 },
      { n: 2, m: 2, ox: 0.54, oz: 0.5, y: 0.75 },
      { n: 1, m: 1, ox: 0.72, oz: 0.64, y: 1.125 },
    ];
    layers.forEach((layer, li) => {
      for (let ix = 0; ix < layer.n; ix++) {
        for (let iz = 0; iz < layer.m; iz++) {
          placeCan(
            layer.ox + ix * 0.33,
            layer.y,
            layer.oz + iz * 0.28,
            paints[(li + ix + iz) % paints.length]!,
          );
        }
      }
    });

    addBox(lib, group, sand, 0.22, 0, 0.32, 1.15, 0.06, 0.7, 0.4);

    placeCan(1.88, 0, 1.52, green);
    addBox(lib, group, steel, 1.96, 0.375, 1.6, 0.07, 0.07, 0.07, 0.08);
    addBox(lib, group, steel, 2.0, 0.42, 1.62, 0.05, 0.04, 0.05, 0.06);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.36, 0.02, 6, 18)), wet);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(2.03, 0.02, 1.64);
    group.add(ring);
    addBox(lib, group, wet, 1.82, 0.02, 1.46, 0.42, 0.02, 0.36, 0.25);

    return group;
  },
};
