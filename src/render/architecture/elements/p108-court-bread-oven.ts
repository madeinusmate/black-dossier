import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p108-court-bread-oven',
  name: 'Court bread oven',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const clay = lib.color('#d8b48a', { roughness: 0.92, metalness: 0.02 });
    const clayDark = lib.color('#b88962', { roughness: 0.94, metalness: 0.02 });
    const soot = lib.color('#2c2926', { roughness: 0.98, metalness: 0.02 });
    const wood = lib.color('#a67c52', { roughness: 0.88, metalness: 0.04 });
    const mouth = lib.color('#1a1614', { roughness: 0.95, metalness: 0.02 });

    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)), clay);
    dome.position.set(1.25, 0.35, 1.15);
    group.add(dome);
    box(lib, group, clayDark, 0.45, 0, 0.45, 1.6, 0.38, 1.4);
    const opening = new THREE.Shape();
    opening.moveTo(-0.32, 0);
    opening.lineTo(-0.32, 0.16);
    opening.absarc(0, 0.16, 0.32, Math.PI, 0, true);
    opening.lineTo(0.32, 0);
    opening.closePath();
    const throat = new THREE.Mesh(lib.track(new THREE.ExtrudeGeometry(opening, {
      depth: 0.46, curveSegments: 8, bevelEnabled: false,
    })), mouth);
    throat.position.set(1.25, 0.38, 1.47);
    group.add(throat);
    for (let i = 0; i < 11; i++) {
      const a = (i + 0.5) * Math.PI / 11;
      const brick = box(lib, group, i === 5 ? soot : clayDark, 0, 0, 0, 0.105, 0.13, 0.3);
      brick.position.set(1.25 + Math.cos(a) * 0.37, 0.54 + Math.sin(a) * 0.37, 1.8);
      brick.rotation.z = a - Math.PI / 2;
    }
    for (const x of [0.82, 1.56]) box(lib, group, clayDark, x, 0.38, 1.57, 0.12, 0.16, 0.38);
    box(lib, group, clay, 0.77, 0.29, 1.82, 0.96, 0.09, 0.28);
    box(lib, group, wood, 1.85, 0, 0.35, 0.12, 0.12, 0.7);
    box(lib, group, wood, 2.05, 0, 0.4, 0.1, 0.1, 0.55);
    box(lib, group, wood, 1.95, 0.1, 0.5, 0.08, 0.08, 0.4);
    const peel = box(lib, group, wood, 0.2, 0.1, 1.7, 0.08, 1.15, 0.28);
    peel.rotation.z = -0.28;
    peel.position.set(0.48, 0.56, 1.82);
    return group;
  },
};
