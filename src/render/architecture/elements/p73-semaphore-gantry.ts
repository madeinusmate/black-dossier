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

const addBar = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  thick: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(thick, len, thick)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addRail = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  z: number,
  x1: number,
  y: number,
): void => {
  const len = x1 - x0;
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(len, 0.12, 0.07)), mat);
  mesh.position.set((x0 + x1) / 2, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p73-semaphore-gantry',
  name: 'Semaphore and gantry',
  place: 'Chop gauge yard',
  footprint: { w: 14, d: 7.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const steel = lib.color('#3a4046', { roughness: 0.48, metalness: 0.6 });
    const rust = lib.color('#6b4536', { roughness: 0.74, metalness: 0.32 });
    const armRed = lib.color('#8e342c', { roughness: 0.62 });
    const armWhite = lib.color('#e4dcc8', { roughness: 0.55 });
    const railMat = lib.color('#2c2e30', { roughness: 0.42, metalness: 0.66 });
    const sleeper = lib.standard('planks', { tint: '#4e4336', roughness: 0.92 });
    const concrete = lib.standard('concrete', { tint: '#6e6a62', roughness: 0.95 });
    const lamp = lib.color('#ffd7a4', { roughness: 0.3, emissive: '#ffaa40', emissiveIntensity: 1.4 });
    const redLens = lib.color('#c42820', { roughness: 0.25, emissive: '#ff3020', emissiveIntensity: 0.6 });
    const greenLens = lib.color('#1f6a38', { roughness: 0.3, emissive: '#1a8a40', emissiveIntensity: 0.25 });

    const railA = 3.2;
    const railB = 4.7;
    addBox(lib, root, concrete, 0.2, 0, 2.55, 13.6, 0.08, 2.7, 2.2);
    for (let x = 0.45; x < 13.5; x += 0.78) addBox(lib, root, sleeper, x, 0.08, 2.85, 0.22, 0.1, 2.15, 1.1);
    addRail(lib, root, railMat, 0.35, railA, 13.65, 0.24);
    addRail(lib, root, railMat, 0.35, railB, 13.65, 0.24);

    const gx = 9.05;
    const zSouth = 0.85;
    const zNorth = 6.35;
    const postW = 0.28;
    const chordBot = 5.6;
    const chordTop = 6.5;
    const addPost = (z: number): void => {
      addBox(lib, root, concrete, gx - 0.18, 0, z - 0.12, 0.64, 0.16, postW + 0.28, 1.2);
      addBox(lib, root, rust, gx, 0.16, z, postW, 0.5, postW);
      addBox(lib, root, steel, gx + 0.02, 0.6, z + 0.02, 0.06, chordTop - 0.6, postW - 0.04);
      addBox(lib, root, steel, gx + postW - 0.08, 0.6, z + 0.02, 0.06, chordTop - 0.6, postW - 0.04);
      addBox(lib, root, steel, gx + 0.06, 0.6, z + postW / 2 - 0.025, 0.16, chordTop - 0.6, 0.05);
    };
    addPost(zSouth);
    addPost(zNorth);
    addBox(lib, root, steel, gx - 0.02, chordTop, zSouth, postW + 0.04, 0.1, zNorth + postW - zSouth);
    addBox(lib, root, steel, gx - 0.02, chordBot, zSouth + 0.2, postW + 0.04, 0.08, zNorth - zSouth - 0.12);
    const bays = 5;
    const span = zNorth - zSouth - 0.3;
    for (let i = 0; i <= bays; i++) {
      const z = zSouth + 0.2 + (span * i) / bays;
      addBar(lib, root, steel, gx + postW / 2, chordBot + 0.04, z, gx + postW / 2, chordTop, z, 0.045);
    }
    for (let i = 0; i < bays; i++) {
      const z0 = zSouth + 0.2 + (span * i) / bays;
      const z1 = zSouth + 0.2 + (span * (i + 1)) / bays;
      addBar(lib, root, steel, gx + postW / 2, chordBot + 0.06, z0, gx + postW / 2, chordTop - 0.04, z1, 0.04);
    }
    addBar(lib, root, steel, gx + 0.06, chordBot - 0.7, zSouth + 0.1, gx + postW / 2, chordBot, zSouth + 0.85, 0.05);
    addBar(lib, root, steel, gx + 0.06, chordBot - 0.7, zNorth + 0.18, gx + postW / 2, chordBot, zNorth - 0.55, 0.05);

    const postX = 2.2;
    const postZ = 1.42;
    addBox(lib, root, concrete, postX - 0.16, 0, postZ - 0.16, 0.46, 0.14, 0.46, 0.8);
    addBox(lib, root, rust, postX - 0.02, 0.14, postZ - 0.02, 0.18, 0.45, 0.18);
    addBox(lib, root, steel, postX, 0.55, postZ, 0.14, 5.25, 0.14);
    const finial = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.09, 0.22, 6)), steel);
    finial.position.set(postX + 0.07, 5.9, postZ + 0.07);
    finial.castShadow = true;
    root.add(finial);
    for (let y = 0.4; y < 4.5; y += 0.32) addBox(lib, root, steel, postX - 0.12, y, postZ + 0.03, 0.1, 0.03, 0.08);

    const armY = 4.82;
    addBox(lib, root, armRed, postX + 0.05, armY, postZ + 0.14, 0.06, 0.2, 1.72);
    addBox(lib, root, armWhite, postX + 0.07, armY + 0.04, postZ + 1.35, 0.03, 0.12, 0.28);
    addBox(lib, root, steel, postX - 0.02, armY - 0.18, postZ + 0.02, 0.18, 0.55, 0.06);
    const red = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.055, 8, 6)), redLens);
    red.position.set(postX + 0.08, armY + 0.12, postZ + 0.05);
    root.add(red);
    const green = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.055, 8, 6)), greenLens);
    green.position.set(postX + 0.08, armY - 0.12, postZ + 0.05);
    root.add(green);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), lamp);
    bulb.position.set(postX + 0.16, armY + 0.02, postZ + 0.08);
    root.add(bulb);

    return root;
  },
};
