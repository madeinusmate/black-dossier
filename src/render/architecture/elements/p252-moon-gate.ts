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
  tile = 0.4,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p252-moon-gate',
  name: 'Moon gate',
  place: 'Hong Kong harbour',
  footprint: { w: 5.2, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#59605c', roughness: 0.48, metalness: 0.07 });
    const wet = lib.standard('concrete', { tint: '#3f4643', roughness: 0.32, metalness: 0.1 });
    const plaster = lib.track(new THREE.MeshStandardMaterial({
      color: '#f3eee6',
      roughness: 0.84,
      side: THREE.DoubleSide,
    }));
    const tile = lib.standard('roof_tiles', { tint: '#6e8a80', roughness: 0.8 });
    const bamboo = lib.standard('planks', { tint: '#c9a25a', roughness: 0.78 });
    const red = lib.color('#a42828', { roughness: 0.48 });
    const gold = lib.color('#d4b15e', { roughness: 0.32, metalness: 0.64 });
    const leaf = lib.standard('foliage', { tint: '#2a4630', roughness: 0.9 });

    addBox(lib, group, wet, 0.3, 0, 0.15, 4.6, 0.04, 1.05, 0.5);
    addBox(lib, group, concrete, 1.7, 0, 0.55, 1.7, 0.16, 0.7, 0.35);

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(5.2, 0);
    shape.lineTo(5.2, 3.45);
    shape.lineTo(0, 3.45);
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(2.6, 1.16, 1.0, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const wallGeo = lib.track(new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false, curveSegments: 40 }));
    const wall = new THREE.Mesh(wallGeo, plaster);
    wall.position.set(0, 0, 1.2);
    group.add(wall);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.0, 0.045, 8, 36)), plaster);
    ring.position.set(2.6, 1.16, 1.62);
    group.add(ring);

    for (let i = 0; i < 13; i++) {
      addBox(lib, group, tile, i * 0.4, 3.45, 1.02, 0.4, 0.1, 0.66, 0.25);
      addBox(lib, group, tile, i * 0.4 + 0.06, 3.54, 1.1, 0.28, 0.06, 0.46, 0.2);
    }
    addBox(lib, group, gold, 2.4, 3.6, 1.2, 0.4, 0.12, 0.16, 0.12);

    addBox(lib, group, concrete, 1.15, 0, 1.65, 2.9, 0.05, 1.8, 0.45);
    addBox(lib, group, wet, 1.9, 0.05, 2.15, 1.4, 0.03, 0.9, 0.3);
    const pot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 8)), red);
    pot.position.set(2.6, 0.19, 2.55);
    group.add(pot);
    addBox(lib, group, gold, 2.48, 0.32, 2.48, 0.24, 0.04, 0.14, 0.1);
    for (let i = 0; i < 4; i++) {
      const culm = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.018, 0.024, 1.15, 5)), bamboo);
      culm.position.set(2.5 + i * 0.07, 0.85, 2.5 + (i % 2) * 0.06);
      culm.rotation.z = (i - 1.5) * 0.04;
      group.add(culm);
    }
    const spray = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.28, 8, 6)), leaf);
    spray.position.set(2.62, 1.55, 2.55);
    group.add(spray);

    return group;
  },
};
