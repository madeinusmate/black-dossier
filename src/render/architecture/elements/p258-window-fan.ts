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
  if (w < 0.006 || h < 0.006 || d < 0.006) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p258-window-fan',
  name: 'Window fan',
  place: 'Hong Kong harbour',
  footprint: { w: 1.85, d: 0.95 },
  build: (lib) => {
    const group = new THREE.Group();
    const plaster = lib.standard('plaster', { tint: '#c8c0b0', roughness: 0.88 });
    const concrete = lib.standard('concrete', { tint: '#555c58', roughness: 0.48, metalness: 0.06 });
    const timber = lib.standard('planks', { tint: '#6d4c34', roughness: 0.84 });
    const zinc = lib.color('#c5ccc8', { roughness: 0.3, metalness: 0.74 });
    const guard = lib.color('#8a928e', { roughness: 0.35, metalness: 0.68 });
    const dark = lib.color('#242220', { roughness: 0.8 });
    const oil = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a140e',
      roughness: 0.16,
      metalness: 0.22,
    }));

    addBox(lib, group, concrete, 0, 0, 0.15, 1.85, 0.06, 0.75, 0.4);
    addBox(lib, group, plaster, 0, 0, 0, 0.32, 2.35, 0.22, 0.45);
    addBox(lib, group, plaster, 1.53, 0, 0, 0.32, 2.35, 0.22, 0.45);
    addBox(lib, group, plaster, 0.32, 1.95, 0, 1.21, 0.4, 0.22, 0.4);
    addBox(lib, group, plaster, 0.32, 0, 0, 1.21, 0.95, 0.22, 0.4);
    addBox(lib, group, timber, 0.28, 0.9, 0.16, 0.08, 1.1, 0.12, 0.2);
    addBox(lib, group, timber, 1.49, 0.9, 0.16, 0.08, 1.1, 0.12, 0.2);
    addBox(lib, group, timber, 0.28, 1.92, 0.16, 1.29, 0.08, 0.12, 0.2);
    addBox(lib, group, timber, 0.28, 0.9, 0.18, 1.29, 0.08, 0.16, 0.2);
    addBox(lib, group, dark, 0.38, 1.0, 0.08, 1.09, 0.9, 0.08, 0.25);

    addBox(lib, group, zinc, 0.5, 1.12, 0.18, 0.84, 0.72, 0.16, 0.2);
    addBox(lib, group, guard, 0.56, 1.18, 0.32, 0.72, 0.04, 0.04, 0.1);
    addBox(lib, group, guard, 0.56, 1.74, 0.32, 0.72, 0.04, 0.04, 0.1);
    addBox(lib, group, guard, 0.56, 1.18, 0.32, 0.04, 0.6, 0.04, 0.1);
    addBox(lib, group, guard, 1.24, 1.18, 0.32, 0.04, 0.6, 0.04, 0.1);

    const cx = 0.92;
    const cy = 1.48;
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.28, 0.012, 6, 18)), guard);
    ring.position.set(cx, cy, 0.4);
    group.add(ring);
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8)), zinc);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(cx, cy, 0.38);
    group.add(hub);
    for (let i = 0; i < 3; i++) {
      const holder = new THREE.Group();
      holder.position.set(cx, cy, 0.36);
      holder.rotation.z = (i * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.07, 0.22, 0.012, 0.08)), dark);
      blade.position.set(0, 0.13, 0);
      holder.add(blade);
      group.add(holder);
    }
    addBox(lib, group, guard, cx - 0.01, cy - 0.28, 0.36, 0.02, 0.56, 0.012, 0.08);
    addBox(lib, group, guard, cx - 0.28, cy - 0.01, 0.36, 0.56, 0.02, 0.012, 0.08);

    addBox(lib, group, oil, 0.7, 0.985, 0.28, 0.42, 0.012, 0.22, 0.1);
    addBox(lib, group, oil, 0.95, 0.7, 0.2, 0.06, 0.28, 0.015, 0.08);
    addBox(lib, group, concrete, 0.55, 0.9, 0.22, 0.75, 0.04, 0.28, 0.2);

    return group;
  },
};
