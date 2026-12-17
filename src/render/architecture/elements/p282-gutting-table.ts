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
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const post = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.05, h, 6)), mat);
  mesh.position.set(x, h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p282-gutting-table',
  name: 'Gutting table',
  place: 'Arctic station',
  footprint: { w: 5.2, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const scrub = lib.standard('planks', { tint: '#c8b89a', roughness: 0.82 });
    const wood = lib.standard('planks', { tint: '#6a4e34', roughness: 0.92 });
    const dark = lib.standard('planks', { tint: '#3a291c', roughness: 0.95 });
    const stain = lib.color('#6a2424', { roughness: 0.78 });
    const blood = lib.color('#7a1c22', { roughness: 0.7 });
    const tin = lib.color('#b7bcc0', { roughness: 0.32, metalness: 0.72 });
    const knife = lib.color('#c5c8cc', { roughness: 0.28, metalness: 0.8 });
    const scale = lib.color('#8d9390', { roughness: 0.55, metalness: 0.25 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c3d2e2', roughness: 0.96 });
    const rope = lib.color('#1c1814', { roughness: 0.6 });

    post(lib, group, dark, 0.7, 0.7, 2.05);
    post(lib, group, dark, 4.4, 0.75, 2.0);
    post(lib, group, dark, 0.75, 3.4, 1.95);
    post(lib, group, dark, 4.35, 3.35, 2.02);
    for (let i = 0; i < 6; i++) {
      const rail = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 3.7, 5)), wood);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(2.55, 1.72, 0.85 + i * 0.48);
      group.add(rail);
    }
    for (let i = 0; i < 5; i++) {
      box(lib, group, rope, 0.015, 0.35, 0.015, 1.2 + i * 0.65, 1.35, 1.3 + (i % 2) * 0.8, 0.2);
      box(lib, group, scale, 0.22, 0.04, 0.07, 1.15 + i * 0.65, 1.32, 1.28 + (i % 2) * 0.8, 0.2);
    }

    const tx = 1.15;
    const tz = 1.55;
    box(lib, group, scrub, 2.15, 0.06, 0.85, tx, 0.86, tz, 0.6);
    for (let i = 0; i < 5; i++) {
      box(lib, group, i % 2 === 0 ? scrub : wood, 2.1, 0.035, 0.12, tx + 0.02, 0.9, tz + 0.08 + i * 0.15, 0.4);
    }
    box(lib, group, wood, 0.08, 0.86, 0.08, tx + 0.06, 0, tz + 0.06, 0.3);
    box(lib, group, wood, 0.08, 0.86, 0.08, tx + 2.0, 0, tz + 0.06, 0.3);
    box(lib, group, wood, 0.08, 0.86, 0.08, tx + 0.06, 0, tz + 0.7, 0.3);
    box(lib, group, wood, 0.08, 0.86, 0.08, tx + 2.0, 0, tz + 0.7, 0.3);
    box(lib, group, stain, 0.55, 0.02, 0.28, tx + 0.7, 0.93, tz + 0.3, 0.3);
    box(lib, group, stain, 0.18, 0.015, 0.12, tx + 1.35, 0.94, tz + 0.22, 0.2);

    const blade = new THREE.Mesh(lib.track(worldUvBox(0.28, 0.012, 0.045, 0.15)), knife);
    blade.position.set(tx + 0.45, 0.96, tz + 0.28);
    blade.rotation.y = 0.4;
    group.add(blade);
    box(lib, group, wood, 0.09, 0.02, 0.035, tx + 0.28, 0.94, tz + 0.22, 0.2);

    box(lib, group, scale, 0.16, 0.035, 0.05, tx + 1.45, 0.94, tz + 0.48, 0.2);
    box(lib, group, scale, 0.12, 0.03, 0.04, tx + 1.62, 0.94, tz + 0.55, 0.2);
    box(lib, group, scale, 0.05, 0.02, 0.04, tx + 1.58, 0.96, tz + 0.62, 0.15);

    const bucket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.13, 0.28, 8)), tin);
    bucket.position.set(3.7, 0.16, 2.55);
    group.add(bucket);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.155, 0.012, 5, 10)), tin);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(3.7, 0.3, 2.55);
    group.add(rim);
    box(lib, group, stain, 0.08, 0.12, 0.02, 3.78, 0.08, 2.48, 0.2);

    box(lib, group, blood, 0.42, 0.025, 0.28, tx + 0.55, 0, tz + 1.05, 0.3);
    box(lib, group, blood, 0.16, 0.02, 0.35, tx + 0.95, 0, tz + 1.15, 0.3);
    box(lib, group, stain, 0.22, 0.015, 0.14, tx + 0.4, 0, tz + 1.4, 0.2);
    box(lib, group, snow, 1.3, 0.18, 0.45, 0.25, 0, 0.2, 0.7);
    box(lib, group, shade, 0.7, 0.1, 0.3, 0.5, 0.12, 0.45, 0.4);
    box(lib, group, snow, 1.1, 0.22, 0.5, 3.7, 0, 3.45, 0.7);
    box(lib, group, shade, 0.45, 0.12, 0.28, 4.3, 0.14, 3.6, 0.4);
    box(lib, group, snow, 0.8, 0.14, 0.35, 0.3, 0, 3.5, 0.6);
    box(lib, group, shade, 0.55, 0.08, 0.4, 2.2, 0, 3.55, 0.5);

    return group;
  },
};
