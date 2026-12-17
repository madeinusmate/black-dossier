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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSheet = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rx: number,
  rz: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, 0.012, 0.2)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rx;
  mesh.rotation.z = rz;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p347-parish-board',
  name: 'Parish board',
  place: 'Venice',
  footprint: { w: 5.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e6e1d4', { roughness: 0.92 });
    const brick = lib.color('#a44438', { roughness: 0.95 });
    const iron = lib.color('#1c1e20', { roughness: 0.4, metalness: 0.7 });
    const tin = lib.color('#9aa3a6', { roughness: 0.35, metalness: 0.62 });
    const cork = lib.color('#b58958', { roughness: 0.96 });
    const paper = lib.color('#efe6d4', { roughness: 0.9 });
    const paper2 = lib.color('#e2d3b4', { roughness: 0.92 });
    const paper3 = lib.color('#d7c7a4', { roughness: 0.94 });
    const ink = lib.color('#2a2c30', { roughness: 0.8 });
    const pin = lib.color('#c42318', { roughness: 0.45 });
    const stain = lib.color('#6d6248', { roughness: 0.96 });
    const glow = lib.color('#e7b15a', { roughness: 0.4, emissive: '#e09030', emissiveIntensity: 0.7 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c9c2a4',
      transparent: true,
      opacity: 0.45,
      roughness: 0.2,
    }));
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, brick, 0.12, 0, 0.1, 4.96, 0.06, 2.55, 0.3);
    addBox(lib, group, stone, 0.7, 0.06, 0.4, 0.16, 2.2, 0.16, 0.3);
    addBox(lib, group, stone, 3.95, 0.06, 0.4, 0.16, 2.2, 0.16, 0.3);
    addBox(lib, group, iron, 0.66, 2.16, 0.32, 3.5, 0.06, 0.08, 0.15);

    const roof = new THREE.Mesh(lib.track(worldUvBox(3.7, 0.045, 1.25, 0.4)), tin);
    roof.position.set(2.45, 2.28, 0.95);
    roof.rotation.x = 0.16;
    group.add(roof);
    addBox(lib, group, tin, 0.55, 2.08, 1.42, 3.75, 0.03, 0.1, 0.25);

    addBox(lib, group, water, 1.15, 1.72, 1.46, 0.035, 0.36, 0.035, 0.08);
    addBox(lib, group, water, 2.35, 1.88, 1.48, 0.03, 0.2, 0.03, 0.08);
    addBox(lib, group, water, 3.4, 1.64, 1.47, 0.04, 0.44, 0.04, 0.08);
    addBox(lib, group, stain, 1.7, 1.9, 0.64, 0.85, 0.12, 0.02, 0.1);

    addBox(lib, group, cork, 1.12, 0.82, 0.58, 2.55, 1.2, 0.07, 0.25);
    addBox(lib, group, iron, 1.06, 0.76, 0.56, 2.67, 0.05, 0.09, 0.12);
    addBox(lib, group, iron, 1.06, 1.98, 0.56, 2.67, 0.05, 0.09, 0.12);
    addBox(lib, group, iron, 1.06, 0.76, 0.56, 0.05, 1.27, 0.09, 0.12);
    addBox(lib, group, iron, 3.68, 0.76, 0.56, 0.05, 1.27, 0.09, 0.12);

    addSheet(lib, group, paper, 1.55, 1.45, 0.68, 0.62, 0.48, -0.04, 0.05);
    addSheet(lib, group, paper2, 2.15, 1.22, 0.7, 0.46, 0.36, -0.22, -0.1);
    addSheet(lib, group, paper, 2.55, 1.62, 0.69, 0.5, 0.34, 0.06, 0.12);
    addSheet(lib, group, paper3, 2.95, 1.18, 0.74, 0.38, 0.42, -0.48, 0.08);
    addSheet(lib, group, paper2, 1.72, 1.78, 0.7, 0.36, 0.24, -0.08, -0.16);
    addSheet(lib, group, paper3, 3.15, 1.7, 0.72, 0.28, 0.32, -0.3, 0.22);
    addBox(lib, group, ink, 1.38, 1.58, 0.69, 0.34, 0.045, 0.008, 0.1);
    addBox(lib, group, ink, 2.38, 1.72, 0.71, 0.22, 0.03, 0.008, 0.08);
    addBox(lib, group, ink, 2.0, 1.32, 0.72, 0.18, 0.025, 0.008, 0.08);

    addBox(lib, group, pin, 2.02, 1.66, 0.7, 0.045, 0.045, 0.03, 0.05);
    addBox(lib, group, pin, 2.032, 1.64, 0.69, 0.012, 0.05, 0.012, 0.04);

    addBox(lib, group, iron, 3.95, 1.72, 0.52, 0.08, 0.05, 0.55, 0.1);
    addBox(lib, group, iron, 4.05, 1.48, 0.95, 0.05, 0.28, 0.05, 0.08);
    addBox(lib, group, iron, 3.98, 1.42, 0.88, 0.2, 0.04, 0.2, 0.08);
    addBox(lib, group, glass, 4.02, 1.46, 0.92, 0.12, 0.16, 0.12, 0.1);
    addBox(lib, group, glow, 4.05, 1.5, 0.95, 0.06, 0.08, 0.06, 0.08);
    addBox(lib, group, iron, 4.01, 1.62, 0.9, 0.14, 0.03, 0.14, 0.08);

    return group;
  },
};
