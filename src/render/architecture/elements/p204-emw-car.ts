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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  rx = 0,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 10)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rx;
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p204-emw-car',
  name: 'EMW car',
  place: 'East Berlin',
  footprint: { w: 6.6, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#7e8688', roughness: 0.42, metalness: 0.12 });
    const dry = lib.standard('cobble', { tint: '#9a958c', roughness: 0.96 });
    const curb = lib.standard('rock', { tint: '#c8c2b6', roughness: 0.88 });
    const cream = lib.color('#f0e6cf', { roughness: 0.48, metalness: 0.08 });
    const blue = lib.color('#8eb4c8', { roughness: 0.42, metalness: 0.1 });
    const chrome = lib.color('#d5d8dc', { roughness: 0.18, metalness: 0.9 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#b7c6c8',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.38,
    }));
    const tire = lib.color('#1a1c1e', { roughness: 0.85 });
    const plate = lib.color('#f4f1ea', { roughness: 0.6 });
    const ink = lib.color('#1c1a18', { roughness: 0.7 });

    addBox(lib, group, dry, 0.1, 0, 0.15, 6.35, 0.05, 1.15, 0.7);
    addBox(lib, group, sett, 0.1, 0, 1.3, 6.35, 0.05, 1.9, 0.7);
    addBox(lib, group, curb, 0.15, 0.05, 1.15, 6.2, 0.12, 0.16, 0.4);

    addBox(lib, group, cream, 1.15, 0.38, 1.55, 4.15, 0.42, 1.45, 0.6);
    addBox(lib, group, blue, 1.25, 0.78, 1.62, 3.95, 0.48, 1.3, 0.5);
    addCyl(lib, group, cream, 1.25, 0.62, 2.28, 0.55, 1.35, Math.PI / 2);
    addCyl(lib, group, cream, 5.2, 0.62, 2.28, 0.52, 1.3, Math.PI / 2);
    addBox(lib, group, blue, 2.05, 1.22, 1.75, 2.15, 0.42, 1.1, 0.4);
    addBox(lib, group, glass, 2.15, 1.28, 1.7, 0.7, 0.32, 0.04, 0.2);
    addBox(lib, group, glass, 3.35, 1.28, 1.7, 0.7, 0.32, 0.04, 0.2);
    addBox(lib, group, glass, 2.55, 1.3, 1.68, 0.55, 0.28, 0.03, 0.15);
    addBox(lib, group, chrome, 1.2, 0.78, 1.58, 4.05, 0.035, 0.04, 0.1);
    addBox(lib, group, chrome, 1.05, 0.55, 2.05, 0.08, 0.12, 0.45, 0.15);
    addBox(lib, group, plate, 1.08, 0.48, 2.12, 0.03, 0.14, 0.28, 0.1);
    addBox(lib, group, ink, 1.1, 0.52, 2.18, 0.012, 0.05, 0.16, 0.05);
    addBox(lib, group, chrome, 5.15, 0.58, 2.1, 0.06, 0.08, 0.32, 0.1);

    for (const [x, z] of [[1.7, 1.7], [1.7, 2.85], [4.55, 1.7], [4.55, 2.85]] as const) {
      addCyl(lib, group, tire, x, 0.32, z, 0.28, 0.16, Math.PI / 2);
      addCyl(lib, group, chrome, x, 0.32, z, 0.12, 0.17, Math.PI / 2);
    }

    return group;
  },
};
