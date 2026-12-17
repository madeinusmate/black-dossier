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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p206-sidecar',
  name: 'Sidecar',
  place: 'East Berlin',
  footprint: { w: 3.3, d: 2.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const court = lib.standard('cobble', { tint: '#6e6a64', roughness: 0.96 });
    const black = lib.color('#16181a', { roughness: 0.4, metalness: 0.35 });
    const canvas = lib.color('#6a6458', { roughness: 0.92 });
    const spoke = lib.color('#c5c8cc', { roughness: 0.25, metalness: 0.8 });
    const oil = lib.color('#1a1612', { roughness: 0.12, metalness: 0.2 });
    const rubber = lib.color('#111111', { roughness: 0.9 });

    addBox(lib, group, court, 0.08, 0, 0.08, 3.1, 0.05, 1.95, 0.6);
    addBox(lib, group, oil, 0.7, 0.05, 0.85, 0.85, 0.015, 0.45, 0.2);

    addBox(lib, group, black, 0.85, 0.55, 0.95, 1.35, 0.28, 0.22, 0.25);
    addBox(lib, group, black, 1.15, 0.78, 0.9, 0.55, 0.32, 0.32, 0.2);
    addBox(lib, group, black, 1.85, 0.62, 0.92, 0.42, 0.28, 0.28, 0.2);
    addBox(lib, group, black, 0.55, 0.7, 0.98, 0.4, 0.12, 0.1, 0.15);
    addBox(lib, group, spoke, 1.25, 0.95, 0.88, 0.35, 0.04, 0.08, 0.1);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12));
    const hub = lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8));
    for (const x of [0.7, 2.15]) {
      const wheel = new THREE.Mesh(wheelGeo, rubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.36, 1.05);
      group.add(wheel);
      for (let s = 0; s < 6; s++) {
        const rod = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.012, 0.26, 0.012)), spoke);
        rod.position.set(x, 0.36, 1.05);
        rod.rotation.z = (s * Math.PI) / 6;
        group.add(rod);
      }
      const cap = new THREE.Mesh(hub, spoke);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(x, 0.36, 1.05);
      group.add(cap);
    }

    addBox(lib, group, black, 1.05, 0.32, 1.35, 1.15, 0.38, 0.55, 0.3);
    addBox(lib, group, canvas, 1.12, 0.68, 1.4, 1.0, 0.12, 0.45, 0.25);
    addBox(lib, group, canvas, 1.15, 0.78, 1.48, 0.7, 0.06, 0.28, 0.2);
    const sideWheel = new THREE.Mesh(wheelGeo, rubber);
    sideWheel.rotation.x = Math.PI / 2;
    sideWheel.position.set(1.6, 0.32, 1.72);
    group.add(sideWheel);
    addBox(lib, group, oil, 1.4, 0.055, 1.15, 0.35, 0.012, 0.22, 0.15);

    return group;
  },
};
