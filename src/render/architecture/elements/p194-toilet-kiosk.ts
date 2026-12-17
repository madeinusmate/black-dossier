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
  id: 'p194-toilet-kiosk',
  name: 'Toilet kiosk',
  place: 'East Berlin',
  footprint: { w: 3.2, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8a8680', roughness: 0.97 });
    const iron = lib.color('#1c3328', { roughness: 0.4, metalness: 0.68 });
    const ironDark = lib.color('#122018', { roughness: 0.48, metalness: 0.6 });
    const stain = lib.color('#3a3428', { roughness: 0.95 });
    const porcelain = lib.color('#f2f4f2', { roughness: 0.28, metalness: 0.04 });
    const grate = lib.color('#2a2e30', { roughness: 0.45, metalness: 0.7 });
    const cowl = lib.color('#24382e', { roughness: 0.42, metalness: 0.62 });

    addBox(lib, group, sett, 0.1, 0, 0.1, 3.0, 0.07, 3.0, 0.8);
    addBox(lib, group, stain, 0.85, 0.07, 0.7, 1.5, 0.025, 0.4, 0.3);
    addBox(lib, group, stain, 1.15, 0.07, 2.15, 0.9, 0.02, 0.35, 0.25);

    const wall = lib.track(new THREE.CylinderGeometry(0.85, 0.9, 2.15, 12, 1, true));
    const shell = new THREE.Mesh(wall, iron);
    shell.position.set(1.6, 1.18, 1.6);
    group.add(shell);
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.92, 0.88, 0.08, 12)), ironDark);
    cap.position.set(1.6, 2.28, 1.6);
    group.add(cap);
    const roof = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.7, 0.28, 10)), cowl);
    roof.position.set(1.6, 2.44, 1.6);
    group.add(roof);
    const vent = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.22, 8)), cowl);
    vent.position.set(1.6, 2.66, 1.6);
    group.add(vent);

    addBox(lib, group, ironDark, 1.28, 0.12, 0.68, 0.64, 1.85, 0.05, 0.3);
    addBox(lib, group, iron, 1.34, 0.95, 0.64, 0.08, 0.16, 0.04, 0.1);
    addBox(lib, group, porcelain, 1.48, 0.55, 0.72, 0.22, 0.28, 0.03, 0.15);

    for (let i = 0; i < 5; i++) {
      addBox(lib, group, grate, 1.15 + i * 0.16, 0.08, 2.28, 0.04, 0.03, 0.35, 0.1);
    }
    addBox(lib, group, stain, 1.2, 0.09, 2.22, 0.7, 0.02, 0.18, 0.15);
    addBox(lib, group, ironDark, 0.85, 0.1, 1.35, 0.08, 0.55, 0.5, 0.2);

    return group;
  },
};
