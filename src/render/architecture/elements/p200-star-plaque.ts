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
  if (w <= 0 || h <= 0 || d <= 0) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p200-star-plaque',
  name: 'Star plaque',
  place: 'East Berlin',
  footprint: { w: 3.2, d: 0.48 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c8baa6', roughness: 0.96 });
    const repair = lib.standard('plaster', { tint: '#ddd4c4', roughness: 0.92 });
    const concrete = lib.color('#b7b4ae', { roughness: 0.9 });
    const red = lib.color('#a12622', { roughness: 0.55 });
    const crack = lib.color('#4a4642', { roughness: 0.95 });
    const tablet = lib.color('#8e8a84', { roughness: 0.7, metalness: 0.25 });
    const ink = lib.color('#1c1a18', { roughness: 0.75 });

    addBox(lib, group, plaster, 0.06, 0, 0.04, 3.05, 3.1, 0.26, 1);
    addBox(lib, group, repair, 0.85, 0.7, 0.28, 1.4, 1.6, 0.04, 0.5);

    const shape = new THREE.Shape();
    const points: Array<[number, number]> = [
      [0, 0.34],
      [0.1, 0.1],
      [0.36, 0.1],
      [0.15, -0.05],
      [0.22, -0.3],
      [0, -0.14],
      [-0.22, -0.3],
      [-0.15, -0.05],
      [-0.36, 0.1],
      [-0.1, 0.1],
    ];
    shape.moveTo(points[0]![0], points[0]![1]);
    for (let i = 1; i < points.length; i++) shape.lineTo(points[i]![0], points[i]![1]);
    shape.closePath();
    const star = new THREE.Mesh(lib.track(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false })), red);
    star.position.set(1.55, 1.62, 0.32);
    group.add(star);
    addBox(lib, group, crack, 1.68, 1.55, 0.36, 0.02, 0.38, 0.015, 0.1);
    addBox(lib, group, concrete, 1.28, 1.48, 0.31, 0.12, 0.12, 0.03, 0.1);

    addBox(lib, group, tablet, 1.22, 1.12, 0.32, 0.66, 0.22, 0.025, 0.2);
    addBox(lib, group, ink, 1.3, 1.2, 0.35, 0.4, 0.02, 0.008, 0.08);
    addBox(lib, group, ink, 1.34, 1.15, 0.35, 0.28, 0.015, 0.008, 0.08);

    finishWall(group, lib, 'sandstone', 0.06, 0.04, 3.05, 3.1, 0.26);
    return group;
  },
};
