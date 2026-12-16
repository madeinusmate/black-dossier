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
  z0: number,
  x1: number,
  z1: number,
  y: number,
  height: number,
  width: number,
): void => {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(len, height, width)), mat);
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(dx / len, 0, dz / len));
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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.5)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p70-bogie-shed',
  name: 'Bogie-change shed',
  place: 'Chop gauge yard',
  footprint: { w: 22, d: 10.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const L = 22;
    const D = 10.4;
    const wallT = 0.28;
    const eave = 5.1;
    const ridgeY = 6.75;
    const ridgeZ = D / 2;
    const pitX0 = 7.15;
    const pitX1 = 14.55;
    const pitZ0 = 4.4;
    const pitZ1 = 5.4;
    const lip = 0.1;
    const floorY = lip - 1.2;

    const brick = lib.standard('brick', { tint: '#6a3c30', roughness: 0.94 });
    const sheet = lib.standard('corrugated', { tint: '#5c584e', roughness: 0.78, metalness: 0.28 });
    const roof = lib.standard('corrugated', { tint: '#3a3834', roughness: 0.84, metalness: 0.32 });
    const concrete = lib.standard('concrete', { tint: '#6e6a60', roughness: 0.94 });
    const steel = lib.color('#3c4248', { roughness: 0.46, metalness: 0.62 });
    const railMat = lib.color('#2a2c2e', { roughness: 0.4, metalness: 0.68 });
    const sleeperMat = lib.standard('planks', { tint: '#4a4034', roughness: 0.92 });
    const pitDark = lib.color('#100e0c', { roughness: 0.96 });
    const oil = lib.color('#1c1a16', { roughness: 0.32, metalness: 0.16 });
    const lampMat = lib.color('#ffe2b0', { roughness: 0.35, emissive: '#ffb040', emissiveIntensity: 1.5 });

    addBox(lib, root, brick, 0, 0, 0, L, 2.2, wallT, 2.2);
    addBox(lib, root, brick, 0, 0, D - wallT, L, 2.2, wallT, 2.2);
    addBox(lib, root, sheet, 0, 2.2, 0.04, L, eave - 2.2, 0.18, 1.35);
    addBox(lib, root, sheet, 0, 2.2, D - 0.22, L, eave - 2.2, 0.18, 1.35);
    slopeZ(lib, root, roof, 0.06, L - 0.12, 0.07, eave, 0.06, ridgeY, ridgeZ);
    slopeZ(lib, root, roof, 0.06, L - 0.12, 0.07, eave, D - 0.06, ridgeY, ridgeZ);
    addBox(lib, root, roof, 0.08, ridgeY - 0.02, ridgeZ - 0.08, L - 0.16, 0.1, 0.16, 1.2);

    const cols = [0.38, 3.88, 7.38, 10.88, 14.38, 17.88, 21.38];
    const zS = 0.52;
    const zN = D - 0.68;
    for (const x of cols) {
      addBox(lib, root, steel, x, 0, zS, 0.16, eave, 0.16);
      addBox(lib, root, steel, x, 0, zN, 0.16, eave, 0.16);
      addBar(lib, root, steel, x + 0.08, eave - 0.06, zS + 0.08, x + 0.08, eave - 0.06, zN + 0.08, 0.09);
      addBar(lib, root, steel, x + 0.08, eave - 0.02, zS + 0.08, x + 0.08, ridgeY - 0.06, ridgeZ, 0.07);
      addBar(lib, root, steel, x + 0.08, eave - 0.02, zN + 0.08, x + 0.08, ridgeY - 0.06, ridgeZ, 0.07);
    }
    for (let i = 0; i < cols.length - 1; i++) {
      const x0 = cols[i];
      const x1 = cols[i + 1];
      if (x0 === undefined || x1 === undefined) continue;
      addBar(lib, root, steel, x0 + 0.08, 2.45, zS + 0.08, x1 + 0.08, eave - 0.15, zS + 0.08, 0.045);
      addBar(lib, root, steel, x1 + 0.08, 2.45, zS + 0.08, x0 + 0.08, eave - 0.15, zS + 0.08, 0.045);
      addBar(lib, root, steel, x0 + 0.08, 2.45, zN + 0.08, x1 + 0.08, eave - 0.15, zN + 0.08, 0.045);
      addBar(lib, root, steel, x1 + 0.08, 2.45, zN + 0.08, x0 + 0.08, eave - 0.15, zN + 0.08, 0.045);
    }
    for (const t of [0.34, 0.68]) {
      const zSouth = 0.18 + (ridgeZ - 0.18) * t;
      const ySouth = eave + (ridgeY - eave) * t - 0.22;
      const zNorth = D - 0.18 - (D - 0.18 - ridgeZ) * t;
      const yNorth = eave + (ridgeY - eave) * t - 0.22;
      addBox(lib, root, steel, 0.4, ySouth, zSouth, L - 0.8, 0.07, 0.07);
      addBox(lib, root, steel, 0.4, yNorth, zNorth, L - 0.8, 0.07, 0.07);
    }

    addBox(lib, root, concrete, 0, 0, 0, L, lip, pitZ0, 2.5);
    addBox(lib, root, concrete, 0, 0, pitZ1, L, lip, D - pitZ1, 2.5);
    addBox(lib, root, concrete, 0, 0, pitZ0, pitX0, lip, pitZ1 - pitZ0, 2.5);
    addBox(lib, root, concrete, pitX1, 0, pitZ0, L - pitX1, lip, pitZ1 - pitZ0, 2.5);
    const pitW = pitX1 - pitX0;
    const pitD = pitZ1 - pitZ0;
    addBox(lib, root, pitDark, pitX0, floorY - 0.08, pitZ0, pitW, 0.08, pitD);
    addBox(lib, root, pitDark, pitX0, floorY, pitZ0 - 0.08, pitW, lip - floorY, 0.08);
    addBox(lib, root, pitDark, pitX0, floorY, pitZ1, pitW, lip - floorY, 0.08);
    addBox(lib, root, pitDark, pitX0 - 0.08, floorY, pitZ0, 0.08, lip - floorY, pitD);
    addBox(lib, root, pitDark, pitX1, floorY, pitZ0, 0.08, lip - floorY, pitD);
    addBox(lib, root, oil, pitX0 + 0.4, floorY + 0.002, pitZ0 + 0.15, 2.4, 0.012, 0.35);
    addBox(lib, root, oil, pitX0 + 3.2, floorY + 0.002, pitZ1 - 0.4, 1.6, 0.012, 0.28);

    const rails = [4.16, 5.64, 5.96];
    for (const z of rails) {
      addRail(lib, root, railMat, 0.3, z, L - 0.3, z, lip + 0.16, 0.12, 0.07);
      addBox(lib, root, sleeperMat, pitX0, lip, z - 0.09, pitW, 0.1, 0.18, 1.1);
    }
    for (let x = 0.42; x < L - 0.4; x += 0.84) {
      if (x + 0.22 > pitX0 && x < pitX1) continue;
      addBox(lib, root, sleeperMat, x, lip, 3.82, 0.22, 0.1, 2.46, 1.2);
    }

    const addJack = (x: number, z: number): void => {
      addBox(lib, root, steel, x, lip, z, 0.3, 0.045, 0.3);
      const screw = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.68, 8)), steel);
      screw.position.set(x + 0.15, lip + 0.4, z + 0.15);
      screw.castShadow = true;
      root.add(screw);
      addBox(lib, root, steel, x + 0.03, lip + 0.74, z + 0.03, 0.24, 0.05, 0.24);
    };
    for (const x of [8.3, 10.7, 13.1]) {
      addJack(x, 3.5);
      addJack(x, 6.42);
    }

    addBox(lib, root, steel, 10.78, 4.48, 0.75, 0.14, 0.16, D - 1.5);
    const pulley = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10)), steel);
    pulley.rotation.z = Math.PI / 2;
    pulley.position.set(10.85, 4.42, 4.9);
    pulley.castShadow = true;
    root.add(pulley);
    addBox(lib, root, steel, 10.82, 3.35, 4.88, 0.035, 1.05, 0.035);

    const addLamp = (x: number): void => {
      addBox(lib, root, steel, x - 0.02, 4.28, 4.88, 0.04, 0.72, 0.04);
      const shade = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.18, 0.14, 8)), steel);
      shade.position.set(x, 4.2, 4.9);
      shade.castShadow = true;
      root.add(shade);
      const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.065, 8, 6)), lampMat);
      bulb.position.set(x, 4.1, 4.9);
      root.add(bulb);
    };
    for (const x of [2.7, 6.3, 15.4, 18.7]) addLamp(x);

    return root;
  },
};
