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
  id: 'p214-loading-beam',
  name: 'Loading beam',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 4.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c4b6a2', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#3a2c22', roughness: 0.9 });
    const door = lib.standard('planks', { tint: '#5a4636', roughness: 0.88 });
    const iron = lib.color('#2a2e32', { roughness: 0.38, metalness: 0.7 });
    const rope = lib.color('#8a7048', { roughness: 0.92 });
    const sett = lib.standard('cobble', { tint: '#8d8982', roughness: 0.97 });
    const dent = lib.standard('rock', { tint: '#6e6860', roughness: 0.95 });

    addBox(lib, group, sett, 0.1, 0, 0.1, 3.95, 0.06, 1.35, 0.7);
    addBox(lib, group, plaster, 0.15, 0, 1.7, 3.85, 4.4, 0.4, 1.1);
    addBox(lib, group, door, 1.35, 0.06, 1.62, 1.45, 2.35, 0.08, 0.4);
    addBox(lib, group, timber, 1.2, 2.4, 1.55, 1.75, 0.16, 0.22, 0.3);
    addBox(lib, group, timber, 1.85, 2.48, 0.35, 0.22, 0.28, 1.55, 0.35);
    addBox(lib, group, iron, 1.78, 2.35, 0.4, 0.08, 0.16, 0.08, 0.1);

    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.028, 6, 12)), iron);
    wheel.position.set(1.96, 2.35, 0.48);
    group.add(wheel);
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8)), iron);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(1.96, 2.35, 0.48);
    group.add(hub);
    addBox(lib, group, rope, 1.94, 1.15, 0.46, 0.04, 1.05, 0.04, 0.1);
    addBox(lib, group, rope, 1.7, 0.95, 0.5, 0.28, 0.04, 0.04, 0.1);
    addBox(lib, group, iron, 1.88, 2.15, 0.42, 0.06, 0.18, 0.04, 0.08);
    addBox(lib, group, dent, 1.4, 0.06, 1.35, 1.35, 0.03, 0.28, 0.25);
    addBox(lib, group, dent, 1.85, 0.04, 1.2, 0.4, 0.02, 0.18, 0.15);
    addBox(lib, group, timber, 2.55, 2.55, 1.62, 0.35, 0.55, 0.18, 0.25);

    finishWall(group, lib, 'sandstone', 0.15, 1.7, 3.85, 4.4, 0.4);
    return group;
  },
};
