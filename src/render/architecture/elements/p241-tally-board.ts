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
  id: 'p241-tally-board',
  name: 'Tally board',
  place: 'Hong Kong harbour',
  footprint: { w: 2.6, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c6360', roughness: 0.96 });
    const wet = lib.standard('concrete', { tint: '#3c4542', roughness: 0.7, metalness: 0.05 });
    const timber = lib.standard('planks', { tint: '#a67c4a', roughness: 0.86 });
    const bamboo = lib.standard('planks', { tint: '#c4a15c', roughness: 0.84 });
    const board = lib.color('#16181a', { roughness: 0.55 });
    const chalk = lib.color('#f4f1ea', { roughness: 0.7 });
    const lamp = lib.color('#ffd2a6', { roughness: 0.3, emissive: '#ff9a3a', emissiveIntensity: 1.45 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.75, metalness: 0.35 });
    const iron = lib.color('#4a4e4c', { roughness: 0.4, metalness: 0.7 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(2.4, 2.0, 0.6)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.3, 0.01, 1.1);
    group.add(pad);
    addBox(lib, group, wet, 0.45, 0.012, 0.35, 1.5, 0.012, 0.9, 0.3);

    addBox(lib, group, board, 0.62, 0.82, 0.4, 1.28, 1.58, 0.045, 0.35);
    addBox(lib, group, timber, 0.56, 0.76, 0.38, 1.4, 0.06, 0.07, 0.15);
    addBox(lib, group, timber, 0.56, 2.34, 0.38, 1.4, 0.06, 0.06, 0.15);
    addBox(lib, group, timber, 0.62, 0, 0.38, 0.07, 0.82, 0.07, 0.12);
    addBox(lib, group, timber, 1.83, 0, 0.38, 0.07, 0.82, 0.07, 0.12);

    const propAt = (x: number): void => {
      const prop = new THREE.Group();
      prop.position.set(x, 0.84, 0.5);
      prop.rotation.x = -0.48;
      const stick = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.84, 0.06, 0.15)), timber);
      stick.position.set(0, -0.42, 0);
      prop.add(stick);
      group.add(prop);
    };
    propAt(0.72);
    propAt(1.78);
    addBox(lib, group, timber, 0.7, 0.4, 0.85, 1.1, 0.045, 0.05, 0.15);

    const cols = [0.88, 1.18, 1.52];
    for (const x of cols) {
      addBox(lib, group, chalk, x, 2.12, 0.445, 0.16, 0.012, 0.01, 0.05);
      for (let i = 0; i < 6; i++) addBox(lib, group, chalk, x, 1.05 + i * 0.16, 0.445, 0.12, 0.018, 0.01, 0.05);
    }

    addBox(lib, group, bamboo, 0.28, 0, 1.35, 0.05, 0.46, 0.05, 0.1);
    addBox(lib, group, bamboo, 0.62, 0, 1.35, 0.05, 0.46, 0.05, 0.1);
    addBox(lib, group, bamboo, 0.28, 0, 1.68, 0.05, 0.46, 0.05, 0.1);
    addBox(lib, group, bamboo, 0.62, 0, 1.68, 0.05, 0.46, 0.05, 0.1);
    const seat = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12)), bamboo);
    seat.position.set(0.48, 0.48, 1.52);
    group.add(seat);

    addBox(lib, group, iron, 2.05, 0, 1.05, 0.05, 1.35, 0.05, 0.1);
    addBox(lib, group, rust, 1.95, 1.28, 1.0, 0.22, 0.05, 0.16, 0.1);
    addBox(lib, group, lamp, 1.99, 1.22, 1.04, 0.12, 0.08, 0.1, 0.08);
    addBox(lib, group, rust, 2.02, 0, 0.95, 0.16, 0.04, 0.22, 0.1);

    return group;
  },
};
