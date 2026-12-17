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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p245-tram-island',
  name: 'Tram island',
  place: 'Hong Kong harbour',
  footprint: { w: 11.2, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const street = lib.standard('concrete', { tint: '#4a514e', roughness: 0.94 });
    const wet = lib.standard('concrete', { tint: '#353c3a', roughness: 0.62, metalness: 0.08 });
    const island = lib.standard('concrete', { tint: '#8a8e88', roughness: 0.88 });
    const paint = lib.color('#e6e2d6', { roughness: 0.7 });
    const iron = lib.color('#3e4244', { roughness: 0.4, metalness: 0.74 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.78, metalness: 0.34 });
    const wire = lib.color('#2a2c2e', { roughness: 0.35, metalness: 0.8 });
    const binMat = lib.color('#2f4a3c', { roughness: 0.7 });
    const zinc = lib.standard('corrugated', { tint: '#9aa19a', roughness: 0.5, metalness: 0.45 });

    const road = new THREE.Mesh(lib.track(worldUvPlane(10.9, 5.3, 1.3)), street);
    road.rotation.x = -Math.PI / 2;
    road.position.set(5.6, 0.01, 2.8);
    group.add(road);
    addBox(lib, group, wet, 0.4, 0.012, 0.35, 10.4, 0.012, 1.1, 0.6);
    addBox(lib, group, wet, 0.5, 0.012, 4.15, 10.2, 0.012, 1.05, 0.6);

    addBox(lib, group, iron, 0.25, 0.02, 1.2, 10.7, 0.03, 0.04, 0.2);
    addBox(lib, group, iron, 0.25, 0.02, 1.55, 10.7, 0.03, 0.04, 0.2);
    addBox(lib, group, iron, 0.25, 0.02, 3.9, 10.7, 0.03, 0.04, 0.2);
    addBox(lib, group, iron, 0.25, 0.02, 4.25, 10.7, 0.03, 0.04, 0.2);

    addBox(lib, group, island, 2.15, 0.02, 2.35, 6.7, 0.16, 0.78, 0.4);
    addBox(lib, group, paint, 2.2, 0.18, 2.38, 6.6, 0.015, 0.06, 0.15);
    addBox(lib, group, paint, 2.2, 0.18, 3.04, 6.6, 0.015, 0.06, 0.15);
    addBox(lib, group, paint, 2.15, 0.18, 2.4, 0.08, 0.015, 0.68, 0.1);
    addBox(lib, group, paint, 8.72, 0.18, 2.4, 0.08, 0.015, 0.68, 0.1);

    for (let i = 0; i < 5; i++) {
      const x = 2.5 + i * 1.35;
      addBox(lib, group, iron, x, 0.18, 2.4, 0.04, 0.85, 0.04, 0.1);
    }
    addBox(lib, group, iron, 2.45, 0.98, 2.38, 5.5, 0.035, 0.04, 0.15);
    addBox(lib, group, rust, 2.45, 0.55, 2.36, 0.08, 0.04, 0.08, 0.08);

    addBox(lib, group, rust, 2.7, 0.18, 2.62, 0.08, 4.35, 0.08, 0.15);
    addBox(lib, group, zinc, 2.55, 3.15, 2.55, 0.38, 0.28, 0.04, 0.15);
    addBox(lib, group, iron, 2.68, 4.45, 2.58, 0.12, 0.08, 0.16, 0.08);
    addBox(lib, group, wire, 0.3, 4.52, 2.58, 10.6, 0.025, 0.02, 0.1);
    addBox(lib, group, wire, 0.3, 4.48, 2.95, 10.6, 0.02, 0.018, 0.1);
    addBox(lib, group, wire, 2.72, 4.4, 2.66, 0.02, 0.14, 0.02, 0.08);

    addBox(lib, group, binMat, 8.15, 0.18, 2.48, 0.38, 0.55, 0.32, 0.2);
    addBox(lib, group, zinc, 8.13, 0.7, 2.46, 0.42, 0.04, 0.36, 0.12);
    addBox(lib, group, rust, 8.28, 0.62, 2.42, 0.06, 0.1, 0.04, 0.08);

    return group;
  },
};
