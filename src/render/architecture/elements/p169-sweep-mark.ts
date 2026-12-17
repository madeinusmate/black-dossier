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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p169-sweep-mark',
  name: 'Sweep mark',
  place: 'Syria pump station',
  footprint: { w: 7.6, d: 7.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#d9c6a4', roughness: 0.97 });
    const ridge = lib.color('#f0e6d2', { roughness: 0.86 });
    const ridgePale = lib.color('#f7f1e4', { roughness: 0.8 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(7.3, 7.3, 1.6)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(3.8, 0.01, 3.8);
    group.add(ground);

    const ridgeGeo = lib.track(worldUvBox(0.32, 0.03, 0.065, 0.15));
    const steps = 96;
    const turns = 3.15;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const ang = t * turns * Math.PI * 2;
      const grow = Math.min(1, t / 0.68);
      const rad = 0.4 + grow * 2.6;
      const mesh = new THREE.Mesh(ridgeGeo, i % 6 === 0 ? ridgePale : ridge);
      mesh.position.set(3.8 + Math.cos(ang) * rad, 0.028, 3.8 + Math.sin(ang) * rad);
      mesh.rotation.y = -ang - Math.PI / 2;
      group.add(mesh);
    }

    addBox(lib, group, ridgePale, 3.62, 0.02, 3.62, 0.36, 0.02, 0.08, 0.15);
    addBox(lib, group, ridge, 3.7, 0.02, 3.55, 0.08, 0.02, 0.4, 0.15);

    return group;
  },
};
