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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p372-two-faces-of-the-wall',
  name: 'Two faces of the wall',
  place: 'Bornholmer',
  front: '-z',
  footprint: { w: 6.4, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const raw = lib.standard('concrete', { tint: '#6f6c66', roughness: 0.97 });
    const damp = lib.standard('concrete', { tint: '#5c5a56', roughness: 0.98 });
    const white = lib.color('#f3f0e8', { roughness: 0.62 });
    const red = lib.color('#b42322', { roughness: 0.5 });
    const plug = lib.color('#2e2c2a', { roughness: 0.8 });
    const ground = lib.standard('concrete', { tint: '#9a968e', roughness: 0.96, grayscale: true });

    const apron = new THREE.Mesh(lib.track(worldUvPlane(6.05, 3.45, 1.2)), ground);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(3.2, 0.008, 1.9);
    group.add(apron);

    addBox(lib, group, concrete, 0.55, 0.01, 1.56, 5.3, 0.1, 0.64, 0.5);
    addBox(lib, group, concrete, 0.75, 0.11, 1.72, 4.9, 1.84, 0.32, 0.6);

    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 4.9, 14)), concrete);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(3.2, 1.95, 1.88);
    group.add(cap);

    addBox(lib, group, white, 0.88, 0.22, 1.665, 2.2, 1.62, 0.07, 0.4);
    addBox(lib, group, white, 3.16, 0.22, 1.665, 2.32, 1.62, 0.07, 0.4);
    addBox(lib, group, raw, 3.08, 0.22, 1.655, 0.045, 1.62, 0.03, 0.15);
    addBox(lib, group, red, 0.88, 1.18, 1.64, 4.6, 0.16, 0.045, 0.2);
    addBox(lib, group, red, 0.88, 1.72, 1.65, 4.6, 0.06, 0.035, 0.15);

    addBox(lib, group, damp, 3.55, 0.35, 2.04, 0.42, 1.35, 0.025, 0.3);
    addBox(lib, group, raw, 1.05, 0.55, 2.04, 4.2, 0.02, 0.02, 0.2);
    addBox(lib, group, raw, 1.05, 1.05, 2.04, 4.2, 0.02, 0.02, 0.2);
    addBox(lib, group, raw, 1.05, 1.52, 2.04, 4.2, 0.02, 0.02, 0.2);

    const hole = lib.track(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 8));
    for (const x of [1.4, 2.45, 3.7, 4.85]) {
      const plugMesh = new THREE.Mesh(hole, plug);
      plugMesh.rotation.x = Math.PI / 2;
      plugMesh.position.set(x, 1.15, 2.055);
      group.add(plugMesh);
    }

    addBox(lib, group, concrete, 0.75, 0.11, 1.72, 0.08, 1.84, 0.32, 0.3);
    addBox(lib, group, concrete, 5.57, 0.11, 1.72, 0.08, 1.84, 0.32, 0.3);

    return group;
  },
};
