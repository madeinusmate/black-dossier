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
  id: 'p275-pier-crane-hook',
  name: 'Pier crane hook',
  place: 'Hong Kong harbour',
  footprint: { w: 3.0, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6a6e6c', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#4a524f', roughness: 0.74 });
    const pad = lib.standard('planks', { tint: '#8a7048', roughness: 0.9 });
    const padDark = lib.standard('planks', { tint: '#5e4a34', roughness: 0.94 });
    const iron = lib.color('#2a2e32', { roughness: 0.42, metalness: 0.68 });
    const rust = lib.color('#c45c2a', { roughness: 0.74, metalness: 0.4 });
    const salt = lib.color('#e7e3d8', { roughness: 0.9 });
    const cable = lib.color('#1c1e20', { roughness: 0.55, metalness: 0.5 });
    const fray = lib.color('#6a6560', { roughness: 0.85, metalness: 0.3 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.16,
    }));

    addBox(lib, group, concrete, 0.1, 0, 0.1, 2.75, 0.08, 2.05, 0.6);
    addBox(lib, group, wet, 0.2, 0.07, 0.3, 2.2, 0.02, 1.4, 0.4);
    addBox(lib, group, water, 0.15, 0, 2.15, 2.65, 0.06, 0.35, 0.8);
    for (let i = 0; i < 5; i++) {
      addBox(lib, group, i % 2 === 0 ? pad : padDark, 0.42, 0.08, 0.48 + i * 0.22, 1.65, 0.1, 0.18, 0.35);
    }
    addBox(lib, group, rust, 0.7, 0.18, 0.7, 0.45, 0.025, 0.35, 0.15);
    addBox(lib, group, salt, 1.35, 0.18, 0.85, 0.3, 0.025, 0.22, 0.1);

    addBox(lib, group, iron, 0.55, 0.18, 0.95, 0.07, 0.52, 0.36, 0.2);
    addBox(lib, group, iron, 0.95, 0.18, 0.95, 0.07, 0.52, 0.36, 0.2);
    addBox(lib, group, rust, 0.55, 0.18, 0.95, 0.07, 0.16, 0.12, 0.12);
    addBox(lib, group, iron, 0.6, 0.6, 0.98, 0.38, 0.06, 0.3, 0.15);
    addBox(lib, group, iron, 0.6, 0.2, 0.98, 0.38, 0.05, 0.3, 0.15);
    const sheave = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 10)), rust);
    sheave.rotation.x = Math.PI / 2;
    sheave.position.set(0.78, 0.44, 1.13);
    group.add(sheave);
    const pin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8)), iron);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0.78, 0.44, 1.13);
    group.add(pin);

    addBox(lib, group, iron, 0.98, 0.4, 1.08, 0.34, 0.12, 0.12, 0.15);
    addBox(lib, group, salt, 1.05, 0.48, 1.1, 0.14, 0.05, 0.08, 0.1);

    const bend = new THREE.Mesh(
      lib.track(new THREE.TorusGeometry(0.22, 0.055, 8, 14, Math.PI)),
      iron,
    );
    bend.rotation.z = Math.PI;
    bend.position.set(1.52, 0.455, 1.15);
    group.add(bend);
    addBox(lib, group, rust, 1.4, 0.22, 1.08, 0.16, 0.06, 0.12, 0.1);
    addBox(lib, group, salt, 1.58, 0.28, 1.12, 0.1, 0.05, 0.08, 0.1);
    addBox(lib, group, iron, 1.64, 0.48, 1.08, 0.1, 0.32, 0.1, 0.15);
    addBox(lib, group, rust, 1.66, 0.72, 1.08, 0.07, 0.08, 0.08, 0.1);

    const cableMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.022, 0.022, 1.85, 8)), cable);
    cableMesh.position.set(0.78, 1.62, 1.13);
    group.add(cableMesh);
    for (let i = 0; i < 5; i++) {
      const strand = new THREE.Mesh(lib.track(worldUvBox(0.02, 0.18, 0.02, 0.08)), i % 2 === 0 ? fray : cable);
      strand.position.set(0.74 + i * 0.02, 2.58, 1.13);
      strand.rotation.z = (i - 2) * 0.18;
      strand.rotation.x = (i - 2) * 0.12;
      group.add(strand);
    }

    return group;
  },
};
