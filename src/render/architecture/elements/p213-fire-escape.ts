import * as THREE from 'three';
import { finishWall } from '../masonry';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p213-fire-escape',
  name: 'Fire escape',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.6, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#b7a894', roughness: 0.96 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.7 });
    const rust = lib.color('#8a4a32', { roughness: 0.86, metalness: 0.2 });
    const court = lib.standard('cobble', { tint: '#6a6660', roughness: 0.97 });
    const door = lib.color('#3a342c', { roughness: 0.8 });

    addBox(lib, group, court, 0.1, 0, 0.1, 4.35, 0.05, 1.15, 0.6);
    addBox(lib, group, plaster, 0.15, 0, 1.7, 4.25, 12.2, 0.42, 1.2);

    const flights = [
      { x: 0.45, y: 0.15, w: 1.7, rise: 3.7, z: 0.45 },
      { x: 2.35, y: 3.85, w: 1.7, rise: 3.7, z: 0.45 },
      { x: 0.45, y: 7.7, w: 1.7, rise: 3.7, z: 0.45 },
    ];
    for (const flight of flights) {
      const steps = 8;
      for (let i = 0; i < steps; i++) {
        const loose = flight.y < 1 && i === 3;
        const mat = loose ? rust : iron;
        const drop = loose ? 0.06 : 0;
        addBox(
          lib,
          group,
          mat,
          flight.x + (i * flight.w) / steps,
          flight.y + (i * flight.rise) / steps - drop,
          flight.z,
          flight.w / steps - 0.02,
          0.04,
          0.72,
          0.2,
        );
      }
      addBox(lib, group, iron, flight.x, flight.y, flight.z, 0.04, flight.rise, 0.04, 0.15);
      addBox(lib, group, iron, flight.x + flight.w - 0.04, flight.y, flight.z, 0.04, flight.rise, 0.04, 0.15);
      addBox(lib, group, iron, flight.x, flight.y, flight.z + 0.68, 0.04, flight.rise, 0.04, 0.15);
      addBox(lib, group, iron, flight.x, flight.y + flight.rise * 0.45, flight.z + 0.7, flight.w, 0.03, 0.03, 0.15);
    }

    addBox(lib, group, iron, 0.4, 3.8, 0.4, 3.7, 0.06, 0.85, 0.3);
    addBox(lib, group, iron, 0.4, 7.65, 0.4, 3.7, 0.06, 0.85, 0.3);
    addBox(lib, group, iron, 0.4, 11.45, 0.4, 3.7, 0.06, 0.9, 0.3);
    addBox(lib, group, iron, 0.4, 3.86, 0.28, 0.04, 0.9, 0.04, 0.1);
    addBox(lib, group, iron, 4.05, 7.7, 0.28, 0.04, 0.9, 0.04, 0.1);
    addBox(lib, group, rust, 2.1, 3.78, 0.48, 0.22, 0.03, 0.55, 0.15);

    for (const y of [0.15, 3.9, 7.75, 11.5]) {
      addBox(lib, group, door, 1.85, y, 1.68, 0.75, 1.7, 0.06, 0.3);
    }

    finishWall(group, lib, 'sandstone', 0.15, 1.7, 4.25, 12.2, 0.42);
    return group;
  },
};
