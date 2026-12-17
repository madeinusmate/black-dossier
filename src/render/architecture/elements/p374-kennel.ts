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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p374-kennel',
  name: 'Kennel',
  place: 'Bornholmer',
  footprint: { w: 4, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const yard = lib.standard('dirt', { tint: '#6a543c', roughness: 0.98 });
    const worn = lib.standard('dirt', { tint: '#4a3b2c', roughness: 0.99 });
    const packed = lib.standard('dirt', { tint: '#7a6850', roughness: 0.95 });
    const timber = lib.standard('planks', { tint: '#8a7048', roughness: 0.9 });
    const timberB = lib.standard('planks', { tint: '#6e5838', roughness: 0.92 });
    const tin = lib.standard('corrugated', { tint: '#c5cbc8', roughness: 0.42, metalness: 0.62 });
    const mouth = lib.color('#141210', { roughness: 0.95 });
    const chain = lib.color('#8a8e92', { roughness: 0.42, metalness: 0.7 });
    const peg = lib.color('#5c5348', { roughness: 0.7, metalness: 0.4 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(3.7, 2.9, 1.1)), yard);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(2, 0.008, 1.6);
    group.add(ground);

    addBox(lib, group, worn, 1.05, 0.01, 0.18, 1.85, 0.03, 0.95, 0.4);
    addBox(lib, group, packed, 1.4, 0.03, 0.38, 1.05, 0.02, 0.55, 0.3);

    for (let i = 0; i < 4; i += 1) {
      const mat = i % 2 === 0 ? timber : timberB;
      const y = 0.06 + i * 0.18;
      addBox(lib, group, mat, 1.4, y, 1.12, 0.06, 0.15, 1.42, 0.3);
      addBox(lib, group, mat, 2.72, y, 1.12, 0.06, 0.15, 1.42, 0.3);
      addBox(lib, group, mat, 1.46, y, 2.46, 1.26, 0.15, 0.06, 0.3);
      addBox(lib, group, mat, 1.46, y, 1.12, 0.28, 0.15, 0.06, 0.25);
      addBox(lib, group, mat, 2.44, y, 1.12, 0.28, 0.15, 0.06, 0.25);
    }
    addBox(lib, group, timber, 1.46, 0.05, 1.18, 1.26, 0.05, 1.28, 0.35);
    addBox(lib, group, mouth, 1.76, 0.1, 1.18, 0.66, 0.58, 0.35, 0.2);
    addBox(lib, group, mouth, 1.55, 0.1, 1.4, 1.08, 0.55, 0.9, 0.25);

    const roof = new THREE.Mesh(lib.track(worldUvBox(1.7, 0.04, 1.7, 0.25)), tin);
    roof.position.set(2.09, 0.84, 1.86);
    roof.rotation.x = -0.1;
    group.add(roof);
    addBox(lib, group, tin, 1.28, 0.86, 1.15, 1.62, 0.025, 0.16, 0.2);
    const flap = new THREE.Mesh(lib.track(worldUvBox(0.36, 0.02, 0.28, 0.15)), tin);
    flap.position.set(2.85, 0.9, 1.15);
    flap.rotation.z = -0.45;
    flap.rotation.x = 0.3;
    group.add(flap);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.012, 5, 8)), chain);
    ring.position.set(1.48, 0.42, 1.14);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);

    const links: Array<[number, number, number, number]> = [
      [1.4, 0.36, 1.02, 0.5],
      [1.28, 0.26, 0.86, 1.1],
      [1.18, 0.18, 0.7, 0.4],
      [1.1, 0.12, 0.55, 1.2],
      [1.04, 0.08, 0.42, 0.6],
      [1.02, 0.09, 0.32, 0.9],
    ];
    for (const [x, y, z, rot] of links) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.045, 0.012, 5, 8)), chain);
      link.position.set(x, y, z);
      link.rotation.y = rot;
      group.add(link);
    }
    addBox(lib, group, peg, 0.96, 0.02, 0.26, 0.06, 0.14, 0.06, 0.1);
    addBox(lib, group, chain, 0.94, 0.14, 0.24, 0.1, 0.02, 0.1, 0.08);

    return group;
  },
};
