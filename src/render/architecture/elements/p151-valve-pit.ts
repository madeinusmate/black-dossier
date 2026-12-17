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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p151-valve-pit',
  name: 'Valve pit',
  place: 'Syria pump station',
  footprint: { w: 4.4, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const concrete = lib.standard('concrete', { tint: '#b7b2a6', roughness: 0.92 });
    const concreteDark = lib.standard('concrete', { tint: '#8a867e', roughness: 0.94 });
    const steel = lib.color('#9a968e', { roughness: 0.55, metalness: 0.55 });
    const steelDark = lib.color('#5e5a56', { roughness: 0.62, metalness: 0.4 });
    const oil = lib.track(new THREE.MeshStandardMaterial({
      color: '#12100e',
      roughness: 0.16,
      metalness: 0.55,
    }));
    const ladder = lib.color('#6a6660', { roughness: 0.6, metalness: 0.45 });

    addBox(lib, group, sand, 0.1, 0, 0.12, 4.15, 0.03, 3.25, 1.1);
    addBox(lib, group, concrete, 0.7, 0.03, 0.55, 2.55, 0.12, 2.45, 0.5);
    addBox(lib, group, concreteDark, 0.78, 0.15, 0.62, 2.4, 0.32, 0.16, 0.3);
    addBox(lib, group, concreteDark, 0.78, 0.15, 2.78, 2.4, 0.32, 0.16, 0.3);
    addBox(lib, group, concreteDark, 0.78, 0.15, 0.78, 0.16, 0.32, 2.0, 0.3);
    addBox(lib, group, concreteDark, 2.98, 0.15, 0.78, 0.16, 0.32, 2.0, 0.3);

    addBox(lib, group, oil, 0.96, 0.05, 0.8, 2.0, 0.05, 2.0, 0.4);
    addBox(lib, group, oil, 1.15, 0.1, 1.05, 1.15, 0.02, 1.35, 0.3);
    addBox(lib, group, concrete, 1.4, 0.08, 1.55, 0.55, 0.03, 0.4, 0.2);

    addBox(lib, group, steel, 1.95, 0.46, 0.95, 2.15, 0.06, 1.35, 0.3);
    addBox(lib, group, steelDark, 3.85, 0.52, 1.4, 0.16, 0.05, 0.28, 0.12);
    addBox(lib, group, rustStrip(lib), 2.3, 0.52, 1.15, 0.9, 0.015, 0.35, 0.15);
    addBox(lib, group, steelDark, 2.15, 0.5, 1.05, 0.08, 0.04, 0.9, 0.1);

    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.028, 7, 16)), steel);
    wheel.position.set(1.5, 0.36, 1.75);
    group.add(wheel);
    addBox(lib, group, steel, 1.46, 0.1, 1.72, 0.08, 0.52, 0.045, 0.1);
    addBox(lib, group, steel, 1.22, 0.32, 1.72, 0.56, 0.045, 0.045, 0.1);
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 8)), steel);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(1.5, 0.36, 1.75);
    group.add(hub);
    addBox(lib, group, steelDark, 1.42, 0.08, 1.68, 0.16, 0.16, 0.16, 0.12);

    addBox(lib, group, ladder, 2.55, 0.06, 2.45, 0.045, 0.42, 0.04, 0.1);
    addBox(lib, group, ladder, 2.85, 0.06, 2.45, 0.045, 0.42, 0.04, 0.1);
    [0.12, 0.24, 0.36].forEach((y) => {
      addBox(lib, group, ladder, 2.55, y, 2.44, 0.34, 0.03, 0.03, 0.08);
    });

    addBox(lib, group, oil, 3.55, 0.03, 2.15, 0.55, 0.02, 0.32, 0.15);
    addBox(lib, group, concreteDark, 0.55, 0.03, 0.4, 0.4, 0.08, 0.28, 0.2);

    return group;
  },
};

const rustStrip = (lib: MaterialLibrary): THREE.Material => lib.color('#8a4e32', { roughness: 0.84, metalness: 0.3 });
