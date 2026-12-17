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
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBeam = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02 || thick < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(thick, len, thick, 0.25)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p359-fence-pair',
  name: 'Fence pair',
  place: 'Bornholmer',
  footprint: { w: 11.2, d: 7.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const grass = lib.standard('grass', { tint: '#4c6134', roughness: 0.98 });
    const strip = lib.standard('dirt', { tint: '#d2c29a', roughness: 0.96 });
    const concrete = lib.standard('concrete', { tint: '#8c8880', roughness: 0.94 });
    const mesh = lib.color('#8d9399', { roughness: 0.4, metalness: 0.64 });
    const steel = lib.color('#5e656b', { roughness: 0.36, metalness: 0.72 });
    const red = lib.color('#c42727', { roughness: 0.5 });
    const white = lib.color('#f3f1ea', { roughness: 0.48 });

    addBox(lib, group, grass, 0, 0, 0, 11.2, 0.04, 1.2, 0.7);
    addBox(lib, group, grass, 0, 0, 5.75, 11.2, 0.04, 1.45, 0.7);
    addBox(lib, group, strip, 0.2, 0.035, 1.4, 10.8, 0.03, 4.15, 0.6);

    const addPanel = (
      target: THREE.Group,
      x0: number,
      x1: number,
      z: number,
      y0: number,
      y1: number,
    ): void => {
      const height = y1 - y0;
      const rows = Math.max(2, Math.round(height / 0.32));
      for (let i = 0; i <= rows; i++) {
        const y = y0 + (i * height) / rows;
        addBox(lib, target, mesh, x0, y, z, x1 - x0, 0.012, 0.012, 0.25);
      }
      for (let x = x0 + 0.06; x < x1 - 0.02; x += 0.24) {
        addBox(lib, target, mesh, x, y0, z + 0.006, 0.012, height, 0.012, 0.25);
      }
    };

    const innerZ = 1.72;
    const outerZ = 4.82;
    addPanel(group, 0.45, 4.12, innerZ, 0.14, 1.7);
    addPanel(group, 6.58, 10.72, innerZ, 0.14, 1.7);
    addPanel(group, 0.45, 10.72, outerZ, 0.14, 2.46);

    const post = (x: number, z: number, h: number): void => {
      addBox(lib, group, concrete, x - 0.06, 0, z - 0.14, 0.28, 0.08, 0.28, 0.25);
      addBox(lib, group, concrete, x, 0.06, z - 0.08, 0.16, h, 0.16, 0.3);
    };
    for (const x of [0.32, 2.5, 4.02, 6.48, 8.5, 10.58]) post(x, innerZ, 1.88);
    for (const x of [0.32, 2.9, 5.45, 8.0, 10.58]) {
      post(x, outerZ, 2.62);
      addBeam(lib, group, mesh, x + 0.08, 2.6, outerZ, x + 0.08, 3.02, outerZ + 0.46, 0.03);
    }
    addBox(lib, group, mesh, 0.5, 2.98, outerZ + 0.44, 10.15, 0.012, 0.012, 0.2);
    for (let x = 0.7; x < 10.4; x += 0.48) {
      addBox(lib, group, mesh, x, 2.94, outerZ + 0.4, 0.07, 0.012, 0.012, 0.1);
    }

    const gate = new THREE.Group();
    gate.position.set(4.16, 0, innerZ);
    gate.rotation.y = -0.4;
    addBox(lib, gate, steel, 0, 0.12, -0.03, 0.05, 1.55, 0.05, 0.15);
    addBox(lib, gate, steel, 2.22, 0.12, -0.03, 0.05, 1.55, 0.05, 0.15);
    addBox(lib, gate, steel, 0, 1.6, -0.03, 2.27, 0.045, 0.045, 0.15);
    addBox(lib, gate, steel, 0, 0.12, -0.03, 2.27, 0.05, 0.05, 0.15);
    addPanel(gate, 0.08, 2.18, 0, 0.18, 1.55);
    for (let i = 0; i < 8; i++) {
      addBox(lib, gate, i % 2 === 0 ? red : white, 0.12 + i * 0.26, 0.13, -0.045, 0.22, 0.04, 0.012, 0.1);
    }
    group.add(gate);

    const hinge = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8)), steel);
    hinge.position.set(4.18, 0.95, innerZ + 0.02);
    group.add(hinge);
    addBox(lib, group, steel, 6.46, 0.85, innerZ - 0.16, 0.05, 0.18, 0.12, 0.1);

    return group;
  },
};
