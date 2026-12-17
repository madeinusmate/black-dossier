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
  id: 'p161-car-skeleton',
  name: 'Car skeleton',
  place: 'Syria pump station',
  footprint: { w: 6.6, d: 4.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2b0', roughness: 0.97 });
    const dune = lib.color('#d8c4a2', { roughness: 0.95 });
    const rust = lib.color('#7a4030', { roughness: 0.78, metalness: 0.35 });
    const rustDark = lib.color('#4a281c', { roughness: 0.86, metalness: 0.28 });
    const steel = lib.color('#6e6a64', { roughness: 0.62, metalness: 0.48 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(6.3, 4.2, 1.6)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(3.3, 0.012, 2.2);
    group.add(ground);

    addBox(lib, group, dune, 2.85, 0, 3.05, 2.15, 0.26, 1.15, 0.8);
    addBox(lib, group, dune, 3.25, 0.2, 3.28, 1.45, 0.28, 0.72, 0.6);
    addBox(lib, group, sand, 3.65, 0.4, 3.42, 0.75, 0.2, 0.42, 0.45);

    addBox(lib, group, steel, 0.85, 0.14, 1.32, 4.05, 0.08, 0.07, 0.3);
    addBox(lib, group, steel, 0.85, 0.14, 2.55, 4.05, 0.08, 0.07, 0.3);
    addBox(lib, group, rustDark, 0.95, 0.16, 1.32, 0.08, 0.07, 1.3, 0.25);
    addBox(lib, group, rustDark, 2.25, 0.16, 1.32, 0.08, 0.07, 1.3, 0.25);
    addBox(lib, group, rustDark, 3.45, 0.16, 1.32, 0.08, 0.07, 1.3, 0.25);
    addBox(lib, group, rustDark, 4.6, 0.16, 1.32, 0.08, 0.07, 1.3, 0.25);
    addBox(lib, group, steel, 1.62, 0.18, 1.08, 0.08, 0.08, 1.82, 0.25);
    addBox(lib, group, steel, 4.32, 0.18, 1.08, 0.08, 0.08, 1.82, 0.25);

    const hubGeo = lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10));
    const addHub = (x: number, z: number): void => {
      const hub = new THREE.Mesh(hubGeo, rust);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, 0.2, z);
      group.add(hub);
      const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8)), rustDark);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(x, 0.2, z);
      group.add(drum);
    };
    addHub(1.7, 1.05);
    addHub(1.7, 2.85);
    addHub(4.4, 1.05);
    addHub(4.4, 2.85);

    addBox(lib, group, sand, 1.85, 0.2, 1.4, 2.85, 0.26, 1.12, 0.5);
    addBox(lib, group, sand, 2.35, 0.4, 1.55, 1.35, 0.18, 0.82, 0.4);
    addBox(lib, group, sand, 2.15, 0.08, 0.48, 0.85, 0.16, 0.78, 0.4);
    addBox(lib, group, sand, 0.95, 0.16, 1.5, 0.95, 0.2, 0.95, 0.4);

    addBox(lib, group, rust, 0.9, 0.24, 1.2, 4.05, 0.12, 0.07, 0.35);
    addBox(lib, group, rust, 0.9, 0.24, 2.68, 4.05, 0.12, 0.07, 0.35);
    addBox(lib, group, rust, 4.18, 0.24, 1.18, 0.88, 0.72, 0.08, 0.35);
    addBox(lib, group, rust, 4.18, 0.24, 2.68, 0.88, 0.72, 0.08, 0.35);
    addBox(lib, group, rustDark, 4.98, 0.24, 1.26, 0.08, 0.68, 1.42, 0.35);
    addBox(lib, group, rust, 4.9, 0.24, 1.32, 0.14, 0.16, 1.32, 0.3);

    addBox(lib, group, steel, 2.02, 0.38, 1.2, 0.07, 0.86, 0.07, 0.15);
    addBox(lib, group, steel, 2.02, 0.38, 2.68, 0.07, 0.86, 0.07, 0.15);
    addBox(lib, group, steel, 3.15, 0.38, 1.2, 0.07, 0.86, 0.07, 0.15);
    addBox(lib, group, steel, 3.15, 0.38, 2.68, 0.07, 0.86, 0.07, 0.15);
    addBox(lib, group, steel, 4.15, 0.36, 1.2, 0.07, 0.84, 0.07, 0.15);
    addBox(lib, group, steel, 4.15, 0.36, 2.68, 0.07, 0.84, 0.07, 0.15);
    addBox(lib, group, rust, 2.02, 1.18, 1.2, 0.07, 0.08, 1.55, 0.2);
    addBox(lib, group, rust, 2.02, 0.7, 1.28, 0.06, 0.05, 1.4, 0.15);
    addBox(lib, group, rustDark, 4.12, 0.95, 1.28, 0.06, 0.05, 1.4, 0.15);

    addBox(lib, group, steel, 2.05, 1.22, 1.2, 2.15, 0.06, 0.06, 0.15);
    addBox(lib, group, steel, 2.05, 1.22, 2.7, 2.15, 0.06, 0.06, 0.15);
    addBox(lib, group, steel, 2.02, 1.22, 1.2, 0.06, 0.06, 1.56, 0.15);
    addBox(lib, group, steel, 4.14, 1.18, 1.2, 0.06, 0.06, 1.56, 0.15);
    addBox(lib, group, rust, 3.45, 1.24, 1.55, 0.65, 0.03, 0.82, 0.3);

    addBox(lib, group, rust, 0.72, 0.32, 1.52, 0.05, 0.52, 0.05, 0.15);
    addBox(lib, group, rust, 0.72, 0.32, 2.35, 0.05, 0.52, 0.05, 0.15);
    addBox(lib, group, rust, 0.72, 0.8, 1.52, 0.05, 0.05, 0.88, 0.15);
    addBox(lib, group, rust, 0.72, 0.3, 1.52, 0.05, 0.05, 0.88, 0.15);
    addBox(lib, group, rustDark, 0.85, 0.26, 1.12, 1.05, 0.07, 0.1, 0.25);
    addBox(lib, group, rustDark, 0.85, 0.26, 2.72, 1.05, 0.07, 0.1, 0.25);
    addBox(lib, group, rust, 1.15, 0.32, 1.18, 0.55, 0.06, 0.08, 0.2);

    addBox(lib, group, rust, 2.12, 0.36, 0.32, 0.05, 0.82, 0.08, 0.2);
    addBox(lib, group, rust, 2.12, 0.36, 1.02, 0.05, 0.82, 0.14, 0.2);
    addBox(lib, group, rust, 2.12, 0.36, 0.32, 0.05, 0.1, 0.84, 0.2);
    addBox(lib, group, rust, 2.12, 0.7, 0.4, 0.05, 0.05, 0.68, 0.15);
    addBox(lib, group, rust, 2.12, 1.1, 0.32, 0.05, 0.08, 0.84, 0.15);
    addBox(lib, group, steel, 2.06, 0.6, 0.68, 0.035, 0.05, 0.1, 0.1);

    addBox(lib, group, rustDark, 4.35, 0.55, 1.16, 0.35, 0.22, 0.04, 0.15);
    addBox(lib, group, rustDark, 3.2, 0.3, 2.66, 0.55, 0.08, 0.04, 0.15);
    addBox(lib, group, rust, 1.1, 0.2, 2.5, 0.4, 0.06, 0.08, 0.15);

    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.015, 6, 14)), rust);
    wheel.position.set(2.38, 0.64, 1.85);
    wheel.rotation.x = 1.15;
    group.add(wheel);

    return group;
  },
};
