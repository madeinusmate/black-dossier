import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile = 1.6,
): void => {
  const geo = worldUvBox(w, h, d, tile);
  lib.track(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addHip = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  z: number,
  w: number,
  d: number,
  yEave: number,
  rise: number,
): void => {
  const yR = yEave + rise;
  const xL = x + Math.min(w, d) / 2;
  const xR = x + w - Math.min(w, d) / 2;
  const rz = z + d / 2;
  const positions = [
    x + w, yEave, z, x, yEave, z, xR, yR, rz,
    x, yEave, z, xL, yR, rz, xR, yR, rz,
    x, yEave, z + d, x + w, yEave, z + d, xL, yR, rz,
    x + w, yEave, z + d, xR, yR, rz, xL, yR, rz,
    x, yEave, z, x, yEave, z + d, xL, yR, rz,
    x + w, yEave, z + d, x + w, yEave, z, xR, yR, rz,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

const scroll = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  radius: number,
  tube: number,
  arc: number,
  x: number,
  y: number,
  z: number,
  rotZ: number,
): void => {
  const geo = new THREE.TorusGeometry(radius, tube, 6, 12, arc);
  lib.track(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.z = rotZ;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p67-iron-balcony',
  name: 'Iron balcony',
  place: 'Vienna canal',
  footprint: { w: 8, d: 6.8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p67-iron-balcony';
    const stucco = lib.standard('plaster', { tint: '#d5c9b2', roughness: 0.92 });
    const shadowMat = lib.color('#a89478', { roughness: 0.96 });
    const frame = lib.color('#f3efe6', { roughness: 0.58 });
    const glass = lib.color('#1c242c', { roughness: 0.18, metalness: 0.16 });
    const doorGlass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5e2e4',
      roughness: 0.08,
      metalness: 0.04,
      transparent: true,
      opacity: 0.3,
    }));
    const iron = lib.color('#1a211c', { roughness: 0.38, metalness: 0.7 });
    const wood = lib.standard('planks', { tint: '#4e382c', roughness: 0.75 });
    const roofMat = lib.track(lib.standard('roof_tiles', { tint: '#6a5348', roughness: 0.84 }).clone());
    roofMat.side = THREE.DoubleSide;

    const faceZ = 4.15;
    put(group, lib, stucco, 0.4, 0, 0.35, 7.2, 9.9, 3.8, 2.2);
    put(group, lib, shadowMat, 2.45, 1.85, faceZ, 2.9, 1.65, 0.025, 1);
    put(group, lib, stucco, 0.28, 9.9, 0.22, 7.44, 0.16, 4.1, 1.4);
    put(group, lib, stucco, 0.18, 10.06, 4.05, 7.64, 0.18, 0.22, 1);

    const opening = (x: number, y: number, w: number, h: number, glazing: THREE.Material): void => {
      const zf = faceZ + 0.012;
      put(group, lib, frame, x, y, zf, 0.055, h, 0.06, 0.4);
      put(group, lib, frame, x + w - 0.055, y, zf, 0.055, h, 0.06, 0.4);
      put(group, lib, frame, x, y + h - 0.055, zf, w, 0.055, 0.06, 0.4);
      put(group, lib, frame, x, y, zf, w, 0.055, 0.06, 0.4);
      put(group, lib, glazing, x + 0.08, y + 0.08, zf + 0.015, w - 0.16, h - 0.16, 0.025, 0.4);
    };
    opening(1.05, 0.85, 0.85, 1.55, glass);
    opening(3.55, 0.85, 0.85, 1.55, glass);
    opening(5.85, 0.85, 0.85, 1.55, glass);
    opening(1.05, 7.2, 0.85, 1.5, glass);
    opening(3.55, 7.2, 0.85, 1.5, glass);
    opening(5.85, 7.2, 0.85, 1.5, glass);
    opening(1.05, 3.75, 0.8, 1.7, glass);
    opening(5.9, 3.75, 0.8, 1.7, glass);

    const zd = faceZ + 0.012;
    put(group, lib, wood, 3.32, 3.58, zd, 0.08, 2.2, 0.07, 0.3);
    put(group, lib, wood, 4.45, 3.58, zd, 0.08, 2.2, 0.07, 0.3);
    put(group, lib, wood, 3.32, 5.7, zd, 1.21, 0.08, 0.07, 0.3);
    put(group, lib, doorGlass, 3.42, 4.55, zd + 0.02, 1.01, 1.1, 0.03, 0.3);
    put(group, lib, wood, 3.42, 3.66, zd + 0.015, 1.01, 0.82, 0.045, 0.3);
    put(group, lib, iron, 3.88, 4.55, zd + 0.07, 0.03, 0.1, 0.05, 0.2);
    put(group, lib, stucco, 3.25, 3.5, zd, 1.35, 0.08, 0.18, 0.4);

    const bx0 = 2.55;
    const bx1 = 5.25;
    const slabZ = faceZ - 0.02;
    put(group, lib, iron, bx0, 3.5, slabZ, bx1 - bx0, 0.06, 1.12, 0.4);
    put(group, lib, iron, bx0, 3.56, 5.12, 0.05, 1.28, 0.05, 0.2);
    put(group, lib, iron, bx1 - 0.05, 3.56, 5.12, 0.05, 1.28, 0.05, 0.2);
    put(group, lib, iron, bx0, 4.78, 5.08, bx1 - bx0, 0.045, 0.05, 0.2);
    put(group, lib, iron, bx0, 4.15, 5.1, bx1 - bx0, 0.03, 0.035, 0.2);
    put(group, lib, iron, bx0, 3.56, 5.1, bx1 - bx0, 0.035, 0.04, 0.2);
    for (let i = 0; i < 8; i++) {
      const x = bx0 + 0.18 + i * 0.3;
      put(group, lib, iron, x, 3.58, 5.11, 0.025, 1.2, 0.025, 0.2);
    }
    put(group, lib, iron, bx0, 3.56, slabZ, 0.04, 1.28, 0.04, 0.2);
    put(group, lib, iron, bx1 - 0.04, 3.56, slabZ, 0.04, 1.28, 0.04, 0.2);
    put(group, lib, iron, bx0, 3.56, slabZ, bx1 - bx0, 0.04, 0.9, 0.2);

    const frontZ = 5.16;
    scroll(group, lib, iron, 0.11, 0.018, Math.PI * 1.5, bx0 + 0.16, 4.7, frontZ, 0.4);
    scroll(group, lib, iron, 0.11, 0.018, Math.PI * 1.5, bx1 - 0.16, 4.7, frontZ, Math.PI - 0.4);
    scroll(group, lib, iron, 0.1, 0.016, Math.PI * 1.35, bx0 + 0.18, 3.72, frontZ, 2.4);
    scroll(group, lib, iron, 0.1, 0.016, Math.PI * 1.35, bx1 - 0.18, 3.72, frontZ, -2.4);
    scroll(group, lib, iron, 0.15, 0.018, Math.PI * 2, 3.9, 4.18, frontZ + 0.02, 0);
    scroll(group, lib, iron, 0.16, 0.016, Math.PI * 1.25, 3.15, 3.28, frontZ, Math.PI);
    scroll(group, lib, iron, 0.18, 0.016, Math.PI * 1.35, 3.9, 3.22, frontZ, Math.PI * 0.5);
    scroll(group, lib, iron, 0.16, 0.016, Math.PI * 1.25, 4.65, 3.28, frontZ, 0);
    scroll(group, lib, iron, 0.32, 0.02, Math.PI * 0.7, 2.95, 3.22, 4.55, 2.15);
    scroll(group, lib, iron, 0.32, 0.02, Math.PI * 0.7, 4.85, 3.22, 4.55, 0.95);

    addHip(group, lib, roofMat, 0.25, 0.2, 7.5, 4.15, 10.22, 0.85);

    return group;
  },
};
