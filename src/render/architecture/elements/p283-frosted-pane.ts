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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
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

export const element: ArchitectureElement = {
  id: 'p283-frosted-pane',
  name: 'Frosted pane',
  place: 'Arctic station',
  footprint: { w: 3.1, d: 1.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const logs = lib.standard('planks', { tint: '#3a291c', roughness: 0.95 });
    const dark = lib.standard('planks', { tint: '#24180f', roughness: 0.97 });
    const frame = lib.standard('planks', { tint: '#6d5436', roughness: 0.88 });
    const frost = lib.color('#f4f7fb', { roughness: 0.55 });
    const frostBlue = lib.color('#d5e3f0', { roughness: 0.48 });
    const room = lib.color('#2a241c', { roughness: 0.9, emissive: '#c47a3a', emissiveIntensity: 0.18 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#d7ecf8', roughness: 0.08 }));
    const clear = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.18, color: '#e7f3fb', roughness: 0.05 }));
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c9d6e4', roughness: 0.96 });

    for (let i = 0; i < 8; i++) {
      logX(lib, group, i % 2 === 0 ? logs : dark, 2.7, 0.08, 0.2, 0.16 + i * 0.18, 0.2);
    }

    const wx = 0.85;
    const wy = 0.72;
    const wz = 0.32;
    box(lib, group, room, 0.78, 0.92, 0.12, wx + 0.04, wy + 0.04, 0.16, 0.4);
    box(lib, group, frame, 0.92, 0.07, 0.08, wx, wy + 0.98, wz, 0.3);
    box(lib, group, frame, 0.92, 0.07, 0.08, wx, wy, wz, 0.3);
    box(lib, group, frame, 0.07, 1.05, 0.08, wx, wy, wz, 0.3);
    box(lib, group, frame, 0.07, 1.05, 0.08, wx + 0.85, wy, wz, 0.3);
    box(lib, group, frame, 0.04, 0.92, 0.05, wx + 0.44, wy + 0.07, wz + 0.02, 0.2);
    box(lib, group, frame, 0.78, 0.04, 0.05, wx + 0.07, wy + 0.5, wz + 0.02, 0.2);

    box(lib, group, frost, 0.36, 0.4, 0.025, wx + 0.08, wy + 0.56, wz + 0.04, 0.25);
    box(lib, group, frostBlue, 0.36, 0.4, 0.02, wx + 0.5, wy + 0.56, wz + 0.045, 0.25);
    box(lib, group, frost, 0.36, 0.38, 0.025, wx + 0.5, wy + 0.1, wz + 0.04, 0.25);

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.34, 0);
    shape.lineTo(0.34, 0.38);
    shape.lineTo(0, 0.38);
    shape.closePath();
    const hole = new THREE.Path();
    hole.absellipse(0.18, 0.2, 0.09, 0.13, 0, Math.PI * 2, true, 0);
    shape.holes.push(hole);
    const frostGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
    const frostMesh = new THREE.Mesh(lib.track(frostGeo), frost);
    frostMesh.position.set(wx + 0.09, wy + 0.1, wz + 0.045);
    group.add(frostMesh);
    const eye = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 10, 8)), clear);
    eye.scale.set(1, 1.35, 0.25);
    eye.position.set(wx + 0.27, wy + 0.3, wz + 0.06);
    group.add(eye);
    box(lib, group, ice, 0.02, 0.16, 0.02, wx + 0.24, wy - 0.02, wz + 0.05, 0.15);
    box(lib, group, ice, 0.015, 0.08, 0.015, wx + 0.28, wy + 0.02, wz + 0.07, 0.1);
    box(lib, group, ice, 0.04, 0.03, 0.03, wx + 0.22, wy - 0.01, wz + 0.04, 0.1);

    box(lib, group, snow, 0.9, 0.14, 0.32, 0.15, 0, 0.7, 0.6);
    box(lib, group, shade, 0.45, 0.08, 0.22, 0.4, 0.1, 0.82, 0.4);
    box(lib, group, snow, 0.7, 0.18, 0.28, 1.9, 0, 0.72, 0.5);
    box(lib, group, shade, 0.3, 0.1, 0.16, 2.35, 0.1, 0.85, 0.3);

    return group;
  },
};
