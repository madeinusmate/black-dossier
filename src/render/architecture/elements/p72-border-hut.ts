import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.2)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p72-border-hut',
  name: 'Border hut',
  place: 'Chop gauge yard',
  front: '-z',
  footprint: { w: 5.6, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const x0 = 0.85;
    const z0 = 1.05;
    const rw = 4;
    const rd = 3;
    const t = 0.16;
    const eave = 2.48;
    const ridgeY = 3.4;
    const ridgeZ = z0 + rd / 2;

    const plaster = lib.standard('plaster', { tint: '#cbbfa8', roughness: 0.92 });
    const skirt = lib.standard('plaster', { tint: '#8d7d66', roughness: 0.96 });
    const tin = lib.standard('corrugated', { tint: '#4e4a44', roughness: 0.8, metalness: 0.3 });
    const wood = lib.standard('planks', { tint: '#6d533c', roughness: 0.9 });
    const floor = lib.standard('planks', { tint: '#7a6248', roughness: 0.88 });
    const iron = lib.color('#3a3e42', { roughness: 0.45, metalness: 0.55 });
    const soot = lib.color('#2a2724', { roughness: 0.7, metalness: 0.4 });
    const glass = lib.color('#1a2428', { roughness: 0.18, metalness: 0.2 });
    const signFace = lib.color('#e6dcc4', { roughness: 0.75 });
    const signBand = lib.color('#6e2e28', { roughness: 0.7 });

    addBox(lib, root, skirt, x0, 0, z0, rw, 0.38, t, 1.1);
    addBox(lib, root, skirt, x0, 0, z0 + rd - t, rw, 0.38, t, 1.1);
    addBox(lib, root, skirt, x0, 0, z0, t, 0.38, rd, 1.1);
    addBox(lib, root, skirt, x0 + rw - t, 0, z0, t, 0.38, rd, 1.1);

    const winX = x0 + 1.35;
    const winW = 1.15;
    const winY = 0.98;
    const winH = 0.88;
    addBox(lib, root, plaster, x0, 0.38, z0, rw, winY - 0.38, t, 1.4);
    addBox(lib, root, plaster, x0, winY + winH, z0, rw, eave - (winY + winH), t, 1.4);
    addBox(lib, root, plaster, x0, winY, z0, winX - x0, winH, t, 1.4);
    addBox(lib, root, plaster, winX + winW, winY, z0, x0 + rw - (winX + winW), winH, t, 1.4);
    addBox(lib, root, wood, winX - 0.04, winY - 0.04, z0 - 0.02, winW + 0.08, 0.06, 0.08, 0.5);
    addBox(lib, root, wood, winX - 0.04, winY + winH - 0.02, z0 - 0.02, winW + 0.08, 0.06, 0.08, 0.5);
    addBox(lib, root, wood, winX - 0.04, winY, z0 - 0.02, 0.06, winH, 0.08, 0.5);
    addBox(lib, root, wood, winX + winW - 0.02, winY, z0 - 0.02, 0.06, winH, 0.08, 0.5);
    addBox(lib, root, glass, winX + 0.05, winY + 0.05, z0 + 0.05, winW - 0.1, winH - 0.1, 0.02);

    addBox(lib, root, plaster, x0, 0.38, z0 + t, rw, eave - 0.38, t, 1.4);

    const doorZ = z0 + 0.85;
    const doorW = 0.9;
    const doorH = 2.02;
    addBox(lib, root, plaster, x0, 0.38, z0, t, eave - 0.38, doorZ - z0, 1.4);
    addBox(lib, root, plaster, x0, 0.38, doorZ + doorW, t, eave - 0.38, z0 + rd - (doorZ + doorW), 1.4);
    addBox(lib, root, plaster, x0, doorH, doorZ, t, eave - doorH, doorW, 1.4);
    addBox(lib, root, plaster, x0 + rw - t, 0.38, z0, t, eave - 0.38, rd, 1.4);

    addBox(lib, root, floor, x0 + t, 0.04, z0 + t, rw - t * 2, 0.06, rd - t * 2, 1.2);
    addBox(lib, root, soot, x0 + 2.85, 0.1, z0 + 1.15, 0.55, 0.62, 0.48);
    addBox(lib, root, iron, x0 + 2.95, 0.72, z0 + 1.28, 0.35, 0.08, 0.22);

    const door = new THREE.Mesh(lib.track(worldUvBox(0.05, doorH - 0.04, doorW - 0.06, 0.8)), wood);
    door.geometry.translate(-0.025, (doorH - 0.04) / 2, (doorW - 0.06) / 2);
    door.position.set(x0 + t * 0.4, 0.02, doorZ + 0.03);
    door.rotation.y = -0.7;
    door.castShadow = true;
    root.add(door);

    slopeZ(lib, root, tin, 0.62, 4.45, 0.055, eave, 0.9, ridgeY, ridgeZ);
    slopeZ(lib, root, tin, 0.62, 4.45, 0.055, eave, z0 + rd + 0.12, ridgeY, ridgeZ);

    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.065, 0.065, 1.15, 8)), iron);
    pipe.position.set(x0 + 3.15, ridgeY + 0.35, ridgeZ);
    pipe.castShadow = true;
    root.add(pipe);
    const cap = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.12, 0.1, 8)), soot);
    cap.position.set(x0 + 3.15, ridgeY + 0.95, ridgeZ);
    cap.castShadow = true;
    root.add(cap);

    addBox(lib, root, wood, 1.25, 0.38, 0.28, 1.65, 0.06, 0.34, 0.8);
    addBox(lib, root, wood, 1.38, 0, 0.36, 0.08, 0.38, 0.08, 0.4);
    addBox(lib, root, wood, 2.68, 0, 0.36, 0.08, 0.38, 0.08, 0.4);
    addBox(lib, root, wood, 1.38, 0, 0.5, 0.08, 0.38, 0.08, 0.4);
    addBox(lib, root, wood, 2.68, 0, 0.5, 0.08, 0.38, 0.08, 0.4);

    addBox(lib, root, wood, 0.16, 0, 2.05, 0.08, 1.55, 0.08, 0.4);
    addBox(lib, root, signFace, 0.12, 1.28, 1.82, 0.05, 0.42, 0.62);
    addBox(lib, root, signBand, 0.1, 1.42, 1.9, 0.02, 0.08, 0.46);

    return root;
  },
};
