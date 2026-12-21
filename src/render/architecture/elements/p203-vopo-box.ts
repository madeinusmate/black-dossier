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
  id: 'p203-vopo-box',
  name: 'VoPo box',
  place: 'East Berlin',
  front: '-z',
  footprint: { w: 3.4, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8f8b84', roughness: 0.97 });
    const paint = lib.color('#5d6a74', { roughness: 0.55, metalness: 0.12 });
    const paintDark = lib.color('#3e4850', { roughness: 0.6, metalness: 0.1 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c5d5d8',
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.32,
    }));
    const shelf = lib.standard('planks', { tint: '#6a5844', roughness: 0.86 });
    const phone = lib.color('#1c1e20', { roughness: 0.45, metalness: 0.4 });
    const pipe = lib.color('#4a4038', { roughness: 0.7, metalness: 0.25 });
    const soot = lib.color('#2a2622', { roughness: 0.98 });

    addBox(lib, group, sett, 0.08, 0, 0.08, 3.2, 0.06, 3.2, 0.8);
    addBox(lib, group, paintDark, 0.7, 0.06, 0.7, 2.0, 0.08, 2.0, 0.4);
    addBox(lib, group, paint, 0.78, 0.14, 0.78, 0.08, 2.05, 1.84, 0.4);
    addBox(lib, group, paint, 2.54, 0.14, 0.78, 0.08, 2.05, 1.84, 0.4);
    addBox(lib, group, paint, 0.86, 0.14, 2.54, 1.68, 2.05, 0.08, 0.4);
    addBox(lib, group, paint, 0.86, 1.55, 0.7, 0.55, 0.64, 0.06, 0.3);
    addBox(lib, group, paint, 1.95, 1.55, 0.7, 0.55, 0.64, 0.06, 0.3);
    addBox(lib, group, paintDark, 1.4, 0.14, 0.66, 0.55, 1.85, 0.05, 0.3);
    addBox(lib, group, paint, 0.74, 2.16, 0.74, 1.92, 0.08, 1.92, 0.4);

    addBox(lib, group, glass, 0.74, 0.7, 0.95, 0.025, 0.85, 1.4, 0.3);
    addBox(lib, group, glass, 2.62, 0.7, 0.95, 0.025, 0.85, 1.4, 0.3);
    addBox(lib, group, glass, 0.95, 0.7, 2.58, 1.45, 0.85, 0.025, 0.3);
    addBox(lib, group, glass, 0.95, 0.55, 0.68, 0.45, 0.7, 0.02, 0.2);
    addBox(lib, group, glass, 2.0, 0.55, 0.68, 0.4, 0.7, 0.02, 0.2);

    addBox(lib, group, shelf, 0.95, 1.05, 2.15, 1.35, 0.04, 0.28, 0.25);
    addBox(lib, group, phone, 1.15, 1.09, 2.22, 0.12, 0.08, 0.16, 0.15);
    addBox(lib, group, phone, 1.18, 1.17, 2.28, 0.04, 0.16, 0.04, 0.1);
    addBox(lib, group, pipe, 2.2, 2.22, 1.7, 0.08, 0.55, 0.08, 0.15);
    addBox(lib, group, soot, 2.15, 2.7, 1.64, 0.18, 0.06, 0.18, 0.1);
    const elbow = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 6)), pipe);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(2.1, 2.7, 1.74);
    group.add(elbow);

    return group;
  },
};
