import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 1.1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const post = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 7)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

const logX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  len: number,
  r: number,
  x: number,
  y: number,
  z: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(x + len / 2, y, z);
  group.add(mesh);
};

const ski = (
  lib: MaterialLibrary,
  group: THREE.Group,
  wood: THREE.Material,
  leather: THREE.Material,
  x: number,
  z: number,
  len: number,
  angle: number,
): void => {
  const cy = (len / 2) * Math.cos(angle) + 0.06 * Math.sin(Math.abs(angle)) + 0.04;
  const g = new THREE.Group();
  g.position.set(x, cy, z);
  g.rotation.z = angle;
  g.add(new THREE.Mesh(lib.track(worldUvBox(0.085, len, 0.016, 0.3)), wood));
  const tip = new THREE.Mesh(lib.track(worldUvBox(0.078, 0.16, 0.016, 0.2)), wood);
  tip.position.set(0, len / 2 - 0.02, 0);
  tip.rotation.x = -0.55;
  g.add(tip);
  const strap = new THREE.Mesh(lib.track(worldUvBox(0.1, 0.035, 0.028, 0.2)), leather);
  strap.position.set(0, -len * 0.08, 0.01);
  g.add(strap);
  const toe = new THREE.Mesh(lib.track(worldUvBox(0.055, 0.045, 0.03, 0.15)), leather);
  toe.position.set(0.012, -len * 0.18, 0.012);
  g.add(toe);
  group.add(g);
};

export const element: ArchitectureElement = {
  id: 'p276-ski-rack',
  name: 'Ski rack',
  place: 'Arctic station',
  footprint: { w: 3.8, d: 1.75 },
  build: (lib) => {
    const group = new THREE.Group();
    const timber = lib.standard('planks', { tint: '#3a291c', roughness: 0.95 });
    const dark = lib.standard('planks', { tint: '#24180f', roughness: 0.96 });
    const ash = lib.standard('planks', { tint: '#c2ad8e', roughness: 0.84 });
    const ashDark = lib.standard('planks', { tint: '#8d734f', roughness: 0.9 });
    const leather = lib.color('#6a432c', { roughness: 0.88 });
    const snow = lib.standard('snow', { roughness: 0.91 });
    const shade = lib.standard('snow', { tint: '#c5d3e2', roughness: 0.95 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.42, color: '#c5dff0', roughness: 0.16 }));
    const door = lib.standard('planks', { tint: '#4a3022', roughness: 0.9 });

    for (let i = 0; i < 8; i++) {
      logX(lib, group, i % 2 === 0 ? timber : dark, 3.35, 0.09, 0.22, 0.16 + i * 0.2, 0.28);
    }
    box(lib, group, dark, 0.12, 1.72, 0.16, 0.28, 0.08, 0.2, 0.4);
    box(lib, group, dark, 0.12, 1.72, 0.16, 1.02, 0.08, 0.2, 0.4);
    box(lib, group, door, 0.62, 1.58, 0.06, 0.4, 0.1, 0.34, 0.5);
    box(lib, group, lib.color('#1a120c', { roughness: 0.8 }), 0.08, 1.2, 0.04, 0.96, 0.28, 0.38, 0.3);

    box(lib, group, timber, 2.35, 0.06, 0.08, 1.2, 0.72, 0.4, 0.4);
    box(lib, group, timber, 2.35, 0.06, 0.08, 1.2, 1.35, 0.4, 0.4);
    post(lib, group, dark, 0.035, 1.55, 1.22, 0.12, 0.44);
    post(lib, group, dark, 0.035, 1.55, 3.48, 0.12, 0.44);

    const lengths = [1.7, 1.98, 2.02, 1.76, 1.64, 1.9, 1.84, 2.06];
    for (let i = 0; i < 8; i++) {
      const angle = -0.3 + i * 0.085;
      const len = lengths[i] ?? 1.8;
      ski(lib, group, i % 2 === 0 ? ash : ashDark, leather, 2.2 + angle * 1.35, 0.62 + (i % 2) * 0.045, len, angle);
    }

    post(lib, group, dark, 0.014, 1.55, 3.15, 0.08, 0.95);
    post(lib, group, ashDark, 0.014, 1.42, 3.28, 0.08, 1.05);
    box(lib, group, lib.color('#9aa3a8', { roughness: 0.35, metalness: 0.7 }), 0.05, 0.08, 0.05, 3.12, 1.58, 0.92, 0.2);
    box(lib, group, ice, 0.7, 0.04, 0.08, 1.5, 1.4, 0.46, 0.3);
    box(lib, group, ice, 0.04, 0.22, 0.04, 1.85, 1.28, 0.5, 0.2);

    box(lib, group, snow, 1.1, 0.14, 0.42, 0.2, 0, 1.15, 0.8);
    box(lib, group, shade, 0.7, 0.22, 0.28, 1.5, 0, 1.22, 0.7);
    box(lib, group, snow, 0.85, 0.1, 0.36, 2.55, 0, 1.05, 0.8);
    box(lib, group, shade, 0.4, 0.16, 0.22, 2.7, 0.08, 1.28, 0.5);
    box(lib, group, snow, 0.55, 0.08, 0.5, 0.35, 0, 0.95, 0.6);
    box(lib, group, shade, 0.28, 0.12, 0.18, 3.2, 0.06, 1.35, 0.4);

    return group;
  },
};
