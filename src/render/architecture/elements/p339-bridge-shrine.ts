import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p339-bridge-shrine',
  name: 'Bridge shrine',
  place: 'Venice',
  front: '-z',
  footprint: { w: 4.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p339-bridge-shrine';
    const stone = lib.standard('rock', { tint: '#e7e1d4', roughness: 0.78 });
    const stoneDim = lib.standard('rock', { tint: '#cfc6b6', roughness: 0.86 });
    const brick = lib.standard('brick', { tint: '#8d4034', roughness: 0.94 });
    const iron = lib.color('#1a1c1f', { roughness: 0.4, metalness: 0.72 });
    const rust = lib.color('#8a4a2e', { roughness: 0.86, metalness: 0.2 });
    const dark = lib.color('#16181c', { roughness: 0.92 });
    const glow = lib.color('#ffe0b0', { emissive: '#e8a050', emissiveIntensity: 0.85, roughness: 0.35 });
    const petal = lib.color('#a85058', { roughness: 0.75 });
    const leaf = lib.color('#3f6a38', { roughness: 0.85 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#e7f4ef',
      transparent: true,
      opacity: 0.38,
      roughness: 0.06,
    }));
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    put(group, lib, water, 0.35, 0, 0.45, 4.1, 0.12, 1.7, 0.7);
    put(group, lib, brick, 0.4, 0.08, 0.85, 0.55, 0.78, 0.85, 0.3);
    put(group, lib, brick, 3.85, 0.08, 0.85, 0.55, 0.78, 0.85, 0.3);
    put(group, lib, dark, 0.95, 0.1, 1.0, 2.9, 0.48, 0.55, 0.4);
    put(group, lib, stoneDim, 0.9, 0.52, 0.95, 0.35, 0.28, 0.65, 0.25);
    put(group, lib, stoneDim, 3.55, 0.52, 0.95, 0.35, 0.28, 0.65, 0.25);

    put(group, lib, stone, 0.3, 0.86, 0.55, 4.2, 0.16, 1.5, 0.4);
    put(group, lib, stone, 0.4, 1.02, 0.62, 4.0, 0.78, 0.32, 0.35);
    put(group, lib, stone, 0.32, 1.76, 0.55, 4.16, 0.08, 0.46, 0.3);
    put(group, lib, stoneDim, 0.55, 1.02, 1.55, 3.7, 0.35, 0.28, 0.3);

    put(group, lib, dark, 1.95, 1.18, 0.52, 0.5, 0.46, 0.28, 0.2);
    put(group, lib, stone, 1.86, 1.12, 0.48, 0.08, 0.58, 0.12, 0.15);
    put(group, lib, stone, 2.46, 1.12, 0.48, 0.08, 0.58, 0.12, 0.15);
    put(group, lib, stone, 1.9, 1.64, 0.48, 0.62, 0.08, 0.14, 0.15);
    put(group, lib, stoneDim, 1.98, 1.14, 0.58, 0.44, 0.05, 0.16, 0.12);

    const lamp = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 8)), glass);
    lamp.position.set(2.2, 1.42, 0.64);
    group.add(lamp);
    put(group, lib, glow, 2.15, 1.36, 0.6, 0.1, 0.1, 0.08, 0.08);
    put(group, lib, iron, 2.14, 1.52, 0.58, 0.12, 0.03, 0.12, 0.08);
    const hook = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 5)), iron);
    hook.position.set(2.2, 1.58, 0.66);
    group.add(hook);

    const tin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.055, 0.07, 8)), rust);
    tin.position.set(2.02, 1.2, 0.58);
    group.add(tin);
    put(group, lib, rust, 1.98, 1.23, 0.54, 0.08, 0.02, 0.08, 0.08);
    put(group, lib, leaf, 2.0, 1.26, 0.56, 0.05, 0.08, 0.02, 0.08);
    put(group, lib, petal, 1.99, 1.34, 0.55, 0.06, 0.05, 0.03, 0.08);
    put(group, lib, petal, 2.04, 1.33, 0.58, 0.04, 0.04, 0.03, 0.08);

    return group;
  },
};
