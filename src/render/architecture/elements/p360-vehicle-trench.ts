import * as THREE from 'three';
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
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p360-vehicle-trench',
  name: 'Vehicle trench',
  place: 'Bornholmer',
  footprint: { w: 13.4, d: 8.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const shoulder = lib.standard('dirt', { tint: '#6d5c44', roughness: 0.98 });
    const asphalt = lib.color('#2a2c2e', { roughness: 0.92 });
    const asphaltB = lib.color('#343638', { roughness: 0.9 });
    const concrete = lib.standard('concrete', { tint: '#9a968e', roughness: 0.93 });
    const pit = lib.color('#141618', { roughness: 0.96 });
    const steel = lib.color('#b4b8bc', { roughness: 0.32, metalness: 0.78 });
    const rust = lib.color('#7a4a32', { roughness: 0.72, metalness: 0.4 });
    const white = lib.color('#f4f2ec', { roughness: 0.55 });
    const red = lib.color('#c42525', { roughness: 0.48 });
    const dark = lib.color('#1a1c1e', { roughness: 0.6, metalness: 0.4 });

    addBox(lib, group, shoulder, 0, 0, 0, 13.4, 0.04, 8.6, 0.8);
    addBox(lib, group, asphalt, 0, 0.04, 2.15, 5.72, 0.12, 4.7, 0.9);
    addBox(lib, group, asphaltB, 7.72, 0.04, 2.15, 5.68, 0.12, 4.7, 0.9);
    addBox(lib, group, concrete, 0, 0.04, 2.05, 5.72, 0.1, 0.12, 0.3);
    addBox(lib, group, concrete, 0, 0.04, 6.83, 5.72, 0.1, 0.12, 0.3);
    addBox(lib, group, concrete, 7.72, 0.04, 2.05, 5.68, 0.1, 0.12, 0.3);
    addBox(lib, group, concrete, 7.72, 0.04, 6.83, 5.68, 0.1, 0.12, 0.3);

    addBox(lib, group, pit, 5.95, 0, 1.9, 1.55, 0.03, 5.15, 0.4);
    addBox(lib, group, concrete, 5.72, 0, 1.85, 0.24, 0.16, 5.25, 0.35);
    addBox(lib, group, concrete, 7.48, 0, 1.85, 0.24, 0.16, 5.25, 0.35);
    addBox(lib, group, concrete, 5.72, 0, 1.85, 2.0, 0.16, 0.18, 0.3);
    addBox(lib, group, concrete, 5.72, 0, 6.92, 2.0, 0.16, 0.18, 0.3);

    addBox(lib, group, white, 0.35, 0.162, 4.38, 5.25, 0.012, 0.12, 0.2);
    addBox(lib, group, white, 7.85, 0.162, 4.38, 5.15, 0.012, 0.12, 0.2);

    const stripe = (x: number, z: number): void => {
      for (let i = 0; i < 5; i++) {
        addBox(lib, group, i % 2 === 0 ? red : white, x, 0.16 + i * 0.12, z, 0.08, 0.12, 0.08, 0.1);
      }
    };
    stripe(5.85, 1.95);
    stripe(7.56, 1.95);
    stripe(5.85, 6.55);
    stripe(7.56, 6.55);

    const plate = new THREE.Group();
    plate.position.set(10.15, 0.09, 1.15);
    plate.rotation.y = 0.12;
    const slab = new THREE.Mesh(lib.track(worldUvBox(3.5, 0.05, 1.4, 0.35)), steel);
    plate.add(slab);
    group.add(plate);
    const holeGeo = lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10));
    const holeA = new THREE.Mesh(holeGeo, dark);
    holeA.position.set(1.15, 0, 0.28);
    plate.add(holeA);
    const holeB = new THREE.Mesh(holeGeo, dark);
    holeB.position.set(-1.15, 0, -0.22);
    plate.add(holeB);
    addBox(lib, plate, rust, -1.75, -0.01, -0.7, 0.08, 0.04, 1.4, 0.15);
    addBox(lib, group, shoulder, 8.3, 0.045, 0.35, 3.6, 0.02, 1.7, 0.4);

    return group;
  },
};
