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
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius * 0.82, radius, len, 7)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

const addSlab = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  w: number,
  d: number,
  rotZ: number,
): void => {
  const h = 0.08;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, 0.4)), mat);
  const lift = Math.abs(Math.sin(rotZ)) * w * 0.5 + Math.abs(Math.cos(rotZ)) * h * 0.5;
  mesh.position.set(x + w / 2, lift + 0.01, z + d / 2);
  mesh.rotation.z = rotZ;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p248-banyan-roots',
  name: 'Banyan roots',
  place: 'Hong Kong harbour',
  footprint: { w: 8.6, d: 7.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5a605c', roughness: 0.5, metalness: 0.07 });
    const wet = lib.standard('concrete', { tint: '#3e4542', roughness: 0.32, metalness: 0.12 });
    const stone = lib.standard('rock', { tint: '#a39c90', roughness: 0.94 });
    const stoneDark = lib.standard('rock', { tint: '#6e675e', roughness: 0.96 });
    const bark = lib.color('#5c4334', { roughness: 0.94 });
    const barkDark = lib.color('#3a2b22', { roughness: 0.96 });
    const canopy = lib.standard('foliage', { tint: '#1a281c', roughness: 0.92 });
    const moss = lib.color('#3d5234', { roughness: 0.9 });
    const gold = lib.color('#b8924a', { roughness: 0.5, metalness: 0.3 });

    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 5; j++) {
        addBox(lib, group, (i + j) % 3 === 0 ? wet : concrete, 0.3 + i * 1.3, 0, 0.25 + j * 1.05, 1.22, 0.05, 0.98, 0.55);
      }
    }
    addSlab(lib, group, concrete, 1.35, 0.85, 1.25, 0.9, -0.28);
    addSlab(lib, group, wet, 5.15, 1.15, 1.15, 0.85, 0.24);
    addSlab(lib, group, concrete, 3.4, 4.55, 1.3, 0.8, 0.18);

    addBox(lib, group, stone, 1.05, 0, 2.85, 6.3, 1.15, 0.5, 0.55);
    addBox(lib, group, stoneDark, 1.05, 1.15, 2.75, 6.3, 0.14, 0.7, 0.4);
    addBox(lib, group, stone, 2.4, 0.85, 2.78, 0.55, 0.4, 0.64, 0.3);
    addBox(lib, group, moss, 1.2, 0.02, 3.2, 2.4, 0.04, 0.18, 0.2);
    addBox(lib, group, gold, 6.55, 0.72, 2.95, 0.16, 0.22, 0.08, 0.1);

    const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.58, 3.4, 8)), bark);
    trunk.position.set(4.15, 2.15, 3.05);
    trunk.scale.set(1.25, 1, 0.9);
    group.add(trunk);
    addRod(lib, group, bark, 1.55, 0.26, 0.7, 2.7, 1.28, 2.9, 0.18);
    addRod(lib, group, barkDark, 2.7, 1.28, 2.9, 3.85, 1.35, 3.05, 0.2);
    addRod(lib, group, bark, 6.7, 0.24, 1.05, 5.15, 1.3, 2.95, 0.16);
    addRod(lib, group, barkDark, 5.15, 1.3, 2.95, 4.45, 1.45, 3.1, 0.18);
    addRod(lib, group, bark, 4.2, 0.24, 5.6, 4.15, 1.05, 3.4, 0.17);
    addRod(lib, group, bark, 3.3, 0.2, 1.55, 3.9, 0.85, 2.85, 0.12);
    addRod(lib, group, barkDark, 4.6, 3.5, 3.0, 4.35, 1.7, 3.15, 0.06);
    addRod(lib, group, barkDark, 3.4, 4.2, 2.6, 3.7, 1.25, 2.9, 0.045);
    addRod(lib, group, bark, 5.2, 4.0, 3.6, 5.0, 1.28, 3.2, 0.04);

    const masses: Array<[number, number, number, number]> = [
      [3.3, 4.7, 2.7, 1.25],
      [5.05, 4.9, 3.35, 1.2],
      [4.15, 5.55, 2.45, 1.05],
      [3.7, 4.35, 4.15, 0.95],
      [5.35, 4.45, 2.15, 0.85],
      [4.5, 5.15, 4.2, 0.9],
    ];
    masses.forEach(([x, y, z, r]) => {
      const leaf = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 10, 8)), canopy);
      leaf.position.set(x, y, z);
      group.add(leaf);
    });

    return group;
  },
};
