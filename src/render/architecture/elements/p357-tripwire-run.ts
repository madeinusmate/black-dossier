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
  tile = 0.3,
): void => {
  if (w < 0.004 || h < 0.004 || d < 0.004) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p357-tripwire-run',
  name: 'Tripwire run',
  place: 'Bornholmer',
  footprint: { w: 9.6, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#6a583f', roughness: 0.98 });
    const grit = lib.standard('dirt', { tint: '#85745a', roughness: 0.96 });
    const post = lib.color('#c5c8cc', { roughness: 0.38, metalness: 0.72 });
    const foot = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const wire = lib.color('#2c2e30', { roughness: 0.45, metalness: 0.35 });
    const tin = lib.color('#d5d8dc', { roughness: 0.28, metalness: 0.78 });
    const label = lib.color('#efe6d4', { roughness: 0.7 });
    const shadow = lib.color('#3a342c', { roughness: 0.95 });

    addBox(lib, group, earth, 0, 0, 0, 9.6, 0.04, 3.4, 0.7);
    addBox(lib, group, grit, 0.25, 0.035, 0.85, 9.1, 0.02, 1.35, 0.4);
    addBox(lib, group, shadow, 0.4, 0.05, 1.35, 8.7, 0.008, 0.28, 0.35);

    const posts = [0.55, 2.15, 3.75, 5.35, 6.95, 8.55];
    for (const x of posts) {
      addBox(lib, group, foot, x - 0.02, 0.03, 1.38, 0.12, 0.05, 0.16, 0.15);
      addBox(lib, group, post, x, 0.08, 1.42, 0.07, 0.46, 0.07, 0.15);
      addBox(lib, group, post, x - 0.01, 0.5, 1.4, 0.09, 0.025, 0.09, 0.1);
    }

    addBox(lib, group, wire, 0.58, 0.2, 1.5, 8.05, 0.01, 0.01, 0.15);
    addBox(lib, group, wire, 8.55, 0.14, 1.5, 0.01, 0.14, 0.01, 0.1);
    addBox(lib, group, wire, 8.55, 0.12, 1.5, 0.22, 0.01, 0.01, 0.1);

    const can = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 12)), tin);
    can.position.set(8.78, 0.11, 1.78);
    group.add(can);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.052, 0.008, 6, 12)), tin);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(8.78, 0.175, 1.78);
    group.add(rim);
    addBox(lib, group, label, 8.74, 0.09, 1.73, 0.01, 0.06, 0.045, 0.08);
    addBox(lib, group, shadow, 8.68, 0.05, 1.68, 0.2, 0.008, 0.2, 0.15);

    return group;
  },
};
