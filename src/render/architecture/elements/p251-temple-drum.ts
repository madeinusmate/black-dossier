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
  tile = 0.35,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p251-temple-drum',
  name: 'Temple drum',
  place: 'Hong Kong harbour',
  footprint: { w: 3.8, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5a605c', roughness: 0.5, metalness: 0.06 });
    const tile = lib.standard('roof_tiles', { tint: '#7a4034', roughness: 0.84 });
    const wood = lib.standard('planks', { tint: '#6d4a30', roughness: 0.88 });
    const red = lib.color('#b01e22', { roughness: 0.38, metalness: 0.08 });
    const skin = lib.color('#e6d3a8', { roughness: 0.7 });
    const black = lib.color('#16171a', { roughness: 0.35, metalness: 0.55 });
    const gold = lib.color('#e0c36a', { roughness: 0.28, metalness: 0.72 });
    const bamboo = lib.standard('planks', { tint: '#c9a25c', roughness: 0.8 });

    addBox(lib, group, concrete, 0.15, 0, 0.2, 3.5, 0.06, 2.4, 0.5);
    addBox(lib, group, red, 0.28, 0.06, 0.32, 0.18, 2.45, 0.18, 0.25);
    addBox(lib, group, red, 0.28, 0.06, 2.2, 0.18, 2.45, 0.18, 0.25);
    addBox(lib, group, red, 3.28, 0.06, 0.32, 0.18, 2.45, 0.18, 0.25);
    addBox(lib, group, red, 3.28, 0.06, 2.2, 0.18, 2.45, 0.18, 0.25);
    addBox(lib, group, red, 0.2, 2.48, 0.28, 3.4, 0.16, 0.22, 0.25);
    addBox(lib, group, red, 0.2, 2.48, 2.22, 3.4, 0.16, 0.22, 0.25);
    addBox(lib, group, gold, 0.2, 2.42, 0.26, 3.4, 0.05, 0.06, 0.1);
    addBox(lib, group, tile, 0.05, 2.64, 0.12, 3.7, 0.1, 2.52, 0.4);
    addBox(lib, group, tile, 0.0, 2.74, 0.22, 3.8, 0.08, 2.28, 0.35);
    for (let i = 0; i < 8; i++) addBox(lib, group, tile, 0.15 + i * 0.45, 2.8, 0.18, 0.5, 0.08, 2.4, 0.3);

    addBox(lib, group, wood, 0.95, 0.2, 0.85, 0.12, 0.7, 0.9, 0.25);
    addBox(lib, group, wood, 2.05, 0.2, 0.85, 0.12, 0.7, 0.9, 0.25);
    addBox(lib, group, wood, 0.85, 0.82, 0.95, 1.4, 0.1, 0.12, 0.2);
    addBox(lib, group, wood, 0.85, 0.82, 1.55, 1.4, 0.1, 0.12, 0.2);
    addBox(lib, group, wood, 1.15, 0.55, 1.15, 0.08, 0.4, 0.08, 0.12);
    addBox(lib, group, wood, 1.9, 0.55, 1.15, 0.08, 0.4, 0.08, 0.12);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.4, 1.15, 16)), red);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(1.55, 1.22, 1.32);
    group.add(drum);
    const headL = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 16)), skin);
    headL.rotation.z = Math.PI / 2;
    headL.position.set(0.96, 1.22, 1.32);
    group.add(headL);
    const headR = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 16)), skin);
    headR.rotation.z = Math.PI / 2;
    headR.position.set(2.14, 1.22, 1.32);
    group.add(headR);
    for (let i = 0; i < 6; i++) {
      const stud = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.028, 6, 6)), gold);
      const a = (i / 6) * Math.PI * 2;
      stud.position.set(1.05, 1.22 + Math.sin(a) * 0.32, 1.32 + Math.cos(a) * 0.32);
      group.add(stud);
    }
    addBox(lib, group, bamboo, 2.2, 0.15, 1.7, 0.08, 0.7, 0.08, 0.12);

    addBox(lib, group, wood, 2.86, 2.02, 1.28, 0.08, 0.46, 0.08, 0.1);
    const bell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.24, 0.4, 10)), black);
    bell.position.set(2.9, 1.82, 1.32);
    group.add(bell);
    const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 10)), gold);
    band.position.set(2.9, 1.7, 1.32);
    group.add(band);
    const clapper = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.035, 8, 6)), gold);
    clapper.position.set(2.9, 1.58, 1.32);
    group.add(clapper);
    addBox(lib, group, red, 2.86, 1.48, 1.3, 0.08, 0.16, 0.03, 0.08);

    return group;
  },
};
