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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p234-neon-character',
  name: 'Neon character',
  place: 'Hong Kong harbour',
  footprint: { w: 2.4, d: 1.35 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5b6260', roughness: 0.96 });
    const rust = lib.standard('brick', { tint: '#7d4630', roughness: 0.78, metalness: 0.38 });
    const deep = lib.standard('brick', { tint: '#4a2c22', roughness: 0.86, metalness: 0.22 });
    const plate = lib.color('#16181a', { roughness: 0.7, metalness: 0.15 });
    const glow = lib.color('#ff2a2a', { roughness: 0.18, metalness: 0.05, emissive: '#ff1a1a', emissiveIntensity: 2.6 });
    const zinc = lib.standard('corrugated', { tint: '#8a8f8c', roughness: 0.55, metalness: 0.45 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(2.2, 1.15, 0.6)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.2, 0.01, 0.62);
    group.add(pad);

    addBox(lib, group, rust, 0.28, 0, 0.32, 0.07, 2.35, 0.07, 0.16);
    addBox(lib, group, rust, 1.72, 0, 0.32, 0.07, 2.35, 0.07, 0.16);
    addBox(lib, group, rust, 0.28, 2.28, 0.32, 1.51, 0.07, 0.07, 0.16);
    addBox(lib, group, rust, 0.28, 0.42, 0.32, 1.51, 0.06, 0.07, 0.16);
    addBox(lib, group, deep, 0.22, 0.55, 0.3, 0.08, 0.35, 0.1, 0.12);
    addBox(lib, group, deep, 1.78, 1.4, 0.3, 0.1, 0.5, 0.1, 0.12);
    addBox(lib, group, plate, 0.48, 0.58, 0.26, 1.12, 1.58, 0.04, 0.3);

    const tubeY = (x: number, y: number, h: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, h, 8)), glow);
      mesh.position.set(x, y + h / 2, 0.4);
      group.add(mesh);
    };
    const tubeX = (x: number, y: number, w: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, w, 8)), glow);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x + w / 2, y, 0.4);
      group.add(mesh);
    };

    tubeY(0.78, 0.82, 1.12);
    tubeY(1.42, 0.82, 1.12);
    tubeX(0.78, 0.85, 0.64);
    tubeX(0.78, 1.91, 0.64);
    tubeY(1.1, 0.52, 1.7);

    addBox(lib, group, zinc, 1.88, 0.04, 0.48, 0.38, 0.26, 0.24, 0.15);
    addBox(lib, group, plate, 1.94, 0.12, 0.7, 0.26, 0.05, 0.015, 0.08);
    addBox(lib, group, plate, 2.0, 0.18, 0.7, 0.14, 0.04, 0.015, 0.08);
    addBox(lib, group, rust, 1.95, 0.3, 0.55, 0.04, 0.55, 0.04, 0.1);
    addBox(lib, group, rust, 1.95, 0.82, 0.38, 0.04, 0.04, 0.2, 0.1);
    addBox(lib, group, deep, 0.4, 0, 0.55, 0.55, 0.04, 0.35, 0.2);

    return group;
  },
};
