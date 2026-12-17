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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg = 16,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p232-steamers',
  name: 'Steamers',
  place: 'Hong Kong harbour',
  footprint: { w: 1.9, d: 1.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3a4441', roughness: 0.62, metalness: 0.06 });
    const bamboo = lib.standard('planks', { tint: '#d2b16a', roughness: 0.78 });
    const band = lib.standard('planks', { tint: '#8d6234', roughness: 0.84 });
    const cloth = lib.standard('plaster', { tint: '#e4d3b4', roughness: 0.92 });
    const rust = lib.standard('brick', { tint: '#8a4e34', roughness: 0.74, metalness: 0.34 });
    const zinc = lib.standard('corrugated', { tint: '#9aa09a', roughness: 0.5, metalness: 0.55 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(1.7, 1.7, 0.6)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0.95, 0.01, 0.95);
    group.add(pad);

    addBox(lib, group, rust, 0.48, 0.02, 0.48, 0.94, 0.06, 0.94, 0.25);
    addBox(lib, group, wet, 0.62, 0.07, 0.62, 0.66, 0.02, 0.66, 0.2);
    addBox(lib, group, bamboo, 0.5, 0.08, 0.5, 0.06, 0.5, 0.06, 0.15);
    addBox(lib, group, bamboo, 1.34, 0.08, 0.5, 0.06, 0.5, 0.06, 0.15);
    addBox(lib, group, bamboo, 0.5, 0.08, 1.34, 0.06, 0.5, 0.06, 0.15);
    addBox(lib, group, bamboo, 1.34, 0.08, 1.34, 0.06, 0.5, 0.06, 0.15);
    addBox(lib, group, bamboo, 0.46, 0.54, 0.46, 0.98, 0.05, 0.06, 0.15);
    addBox(lib, group, bamboo, 0.46, 0.54, 1.38, 0.98, 0.05, 0.06, 0.15);

    for (let i = 0; i < 7; i++) {
      const y = 0.6 + i * 0.155;
      addCyl(lib, group, bamboo, 0.95, y, 0.95, 0.33, 0.12, 18);
      addCyl(lib, group, band, 0.95, y + 0.1, 0.95, 0.36, 0.022, 18);
    }

    addCyl(lib, group, cloth, 0.95, 1.69, 0.95, 0.4, 0.03, 18);
    addBox(lib, group, cloth, 1.28, 1.15, 0.78, 0.045, 0.55, 0.38, 0.25);
    addBox(lib, group, cloth, 1.26, 1.08, 0.74, 0.07, 0.08, 0.46, 0.2);

    addCyl(lib, group, zinc, 1.22, 1.35, 0.95, 0.012, 0.08, 6);
    addCyl(lib, group, wet, 1.22, 1.18, 0.95, 0.018, 0.05, 6);
    addCyl(lib, group, wet, 1.2, 0.95, 0.98, 0.016, 0.04, 6);
    addBox(lib, group, wet, 0.78, 0.085, 0.8, 0.28, 0.012, 0.22, 0.15);

    return group;
  },
};
