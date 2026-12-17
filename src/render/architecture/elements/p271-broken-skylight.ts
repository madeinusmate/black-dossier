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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p271-broken-skylight',
  name: 'Broken skylight',
  place: 'Hong Kong harbour',
  footprint: { w: 6.6, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const wall = lib.standard('concrete', { tint: '#7a756e', roughness: 0.92 });
    const roof = lib.standard('concrete', { tint: '#8a8680', roughness: 0.88 });
    const timber = lib.standard('planks', { tint: '#7a6244', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#5c4632', roughness: 0.94 });
    const lime = lib.color('#f4f1e6', { roughness: 0.92 });
    const limeGrey = lib.color('#d5d2c6', { roughness: 0.9 });
    const rust = lib.color('#b85a2e', { roughness: 0.75, metalness: 0.35 });
    const bucketMat = lib.color('#aeb4b0', { roughness: 0.42, metalness: 0.45 });
    const dark = lib.color('#1c1e1c', { roughness: 0.9 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c5d0cc',
      transparent: true,
      opacity: 0.38,
      roughness: 0.12,
    }));
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.15,
    }));

    addBox(lib, group, wall, 0.35, 0, 0.3, 5.9, 2.15, 0.16, 0.8);
    addBox(lib, group, wall, 0.35, 0, 4.3, 5.9, 2.15, 0.16, 0.8);
    addBox(lib, group, wall, 0.3, 0, 0.3, 0.16, 2.15, 4.16, 0.8);
    addBox(lib, group, wall, 6.1, 0, 0.3, 0.16, 2.15, 4.16, 0.8);
    addBox(lib, group, roof, 0.22, 2.15, 0.22, 6.15, 0.1, 4.35, 0.9);
    addBox(lib, group, limeGrey, 1.4, 2.25, 0.5, 0.35, 0.02, 0.9, 0.2);
    addBox(lib, group, lime, 2.6, 2.25, 0.7, 0.18, 0.025, 0.7, 0.15);
    addBox(lib, group, lime, 4.2, 2.25, 1.05, 0.5, 0.02, 0.4, 0.2);

    addBox(lib, group, timber, 0.95, 2.25, 1.58, 4.45, 0.08, 0.08, 0.3);
    addBox(lib, group, timber, 0.95, 2.25, 2.95, 4.45, 0.08, 0.08, 0.3);
    addBox(lib, group, timberDark, 0.95, 2.25, 1.66, 0.08, 0.72, 1.32, 0.25);
    addBox(lib, group, timberDark, 5.32, 2.25, 1.66, 0.08, 0.72, 1.32, 0.25);
    addBox(lib, group, timber, 0.95, 2.92, 1.58, 4.45, 0.07, 1.45, 0.35);
    addBox(lib, group, lime, 1.6, 2.99, 1.9, 0.7, 0.03, 0.35, 0.15);
    addBox(lib, group, lime, 3.4, 2.99, 2.3, 0.9, 0.035, 0.4, 0.15);
    addBox(lib, group, limeGrey, 4.6, 2.99, 1.7, 0.4, 0.025, 0.55, 0.15);

    const mullions = [1.02, 1.7, 2.38, 3.06, 3.74, 4.42, 5.1];
    for (const x of mullions) {
      addBox(lib, group, timber, x, 2.33, 1.58, 0.05, 0.6, 0.06, 0.15);
      addBox(lib, group, timber, x, 2.33, 2.96, 0.05, 0.6, 0.06, 0.15);
      addBox(lib, group, timberDark, x, 2.88, 1.64, 0.05, 0.05, 1.32, 0.15);
    }
    addBox(lib, group, lime, 1.7, 2.7, 1.56, 0.08, 0.22, 0.03, 0.1);
    addBox(lib, group, lime, 3.06, 2.45, 1.56, 0.06, 0.35, 0.025, 0.1);
    addBox(lib, group, lime, 4.42, 2.55, 2.98, 0.07, 0.28, 0.03, 0.1);

    const bayX = [1.1, 1.78, 2.46, 3.14, 3.82, 4.5];
    const southGlass = [true, false, true, true, false, false];
    const northGlass = [true, true, false, false, true, true];
    for (let i = 0; i < bayX.length; i++) {
      const x = bayX[i] ?? 0;
      if (southGlass[i]) {
        addBox(lib, group, glass, x, 2.4, 1.57, 0.5, 0.48, 0.02, 0.25);
      } else if (i === 4) {
        addBox(lib, group, dark, x, 2.4, 2.4, 0.5, 0.42, 0.4, 0.2);
      } else {
        addBox(lib, group, dark, x, 2.4, 1.7, 0.5, 0.42, 0.35, 0.2);
      }
      if (northGlass[i]) {
        addBox(lib, group, glass, x, 2.4, 3.02, 0.5, 0.48, 0.02, 0.25);
      } else {
        addBox(lib, group, dark, x, 2.4, 2.55, 0.5, 0.42, 0.4, 0.2);
      }
    }

    const shard = new THREE.Mesh(lib.track(worldUvBox(0.28, 0.015, 0.14, 0.15)), glass);
    shard.position.set(2.15, 2.3, 1.15);
    shard.rotation.z = 0.35;
    shard.rotation.y = 0.2;
    group.add(shard);

    const bucket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 10)), bucketMat);
    bucket.position.set(4.05, 2.38, 2.15);
    group.add(bucket);
    addBox(lib, group, rust, 3.96, 2.48, 2.08, 0.18, 0.03, 0.08, 0.1);
    addBox(lib, group, bucketMat, 3.92, 2.5, 2.12, 0.05, 0.08, 0.02, 0.1);
    addBox(lib, group, bucketMat, 4.14, 2.5, 2.12, 0.05, 0.08, 0.02, 0.1);
    addBox(lib, group, bucketMat, 3.92, 2.56, 2.1, 0.27, 0.02, 0.02, 0.1);
    addBox(lib, group, water, 3.96, 2.28, 2.06, 0.18, 0.04, 0.16, 0.15);
    addBox(lib, group, lime, 4.1, 2.5, 2.18, 0.06, 0.04, 0.05, 0.08);

    return group;
  },
};
