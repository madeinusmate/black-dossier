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

export const element: ArchitectureElement = {
  id: 'p75-point-lever',
  name: 'Point lever',
  place: 'Chop gauge yard',
  footprint: { w: 18, d: 10 },
  build: (lib) => {
    const root = new THREE.Group();
    const ballast = lib.standard('rock', { tint: '#9aa19a', roughness: 1 });
    const sleeperMat = lib.standard('planks', { tint: '#4a4034', roughness: 0.93 });
    const railMat = lib.color('#2c2e30', { roughness: 0.42, metalness: 0.66 });
    const frogMat = lib.color('#8d8680', { roughness: 0.38, metalness: 0.55 });
    const iron = lib.color('#2c3034', { roughness: 0.48, metalness: 0.55 });
    const leverRed = lib.color('#8a3d34', { roughness: 0.68 });
    const grip = lib.color('#141414', { roughness: 0.4, metalness: 0.3 });
    const rust = lib.color('#7a5340', { roughness: 0.62, metalness: 0.35 });
    const discWhite = lib.color('#e7e2d6', { roughness: 0.55 });

    const zL = 6.4;
    const zR = 7.9;
    const toe = 5.2;
    const x1 = 17.45;
    const zFarL = 2.2;
    const zFarR = 3.7;
    const x0 = 0.4;
    const slopeR = (zFarR - zR) / (x1 - toe);
    const frogX = toe + (zL - zR) / slopeR;
    const at = (zToe: number, zFar: number, x: number): number => {
      if (x <= toe) return zToe;
      const t = Math.min(1, (x - toe) / (x1 - toe));
      return zToe + (zFar - zToe) * t;
    };

    addBox(lib, root, ballast, 0.25, 0, 1.6, 17.5, 0.08, 7.15, 1.8);
    for (let x = 0.5; x < x1 - 0.2; x += 0.7) {
      const south = Math.min(zL, at(zL, zFarL, x + 0.2)) - 0.42;
      const north = zR + 0.42;
      addBox(lib, root, sleeperMat, x, 0.08, south, 0.22, 0.1, north - south, 1.15);
    }

    const railY = 0.25;
    addRail(lib, root, railMat, x0, zR, x1, zR, railY, 0.12, 0.07);
    addRail(lib, root, railMat, x0, zL, frogX - 0.42, zL, railY, 0.12, 0.07);
    addRail(lib, root, railMat, frogX + 0.5, zL, x1, zL, railY, 0.12, 0.07);
    addRail(lib, root, railMat, toe + 0.15, at(zL, zFarL, toe + 0.15), x1, zFarL, railY, 0.12, 0.07);
    addRail(
      lib,
      root,
      railMat,
      toe,
      zR,
      frogX - 0.42,
      at(zR, zFarR, frogX - 0.42),
      railY,
      0.12,
      0.07,
    );
    addRail(
      lib,
      root,
      railMat,
      frogX + 0.5,
      at(zR, zFarR, frogX + 0.5),
      x1,
      zFarR,
      railY,
      0.12,
      0.07,
    );
    addRail(lib, root, railMat, 3.35, zL + 0.14, toe, zL + 0.05, railY, 0.09, 0.045);
    addRail(lib, root, railMat, 3.35, zR - 0.14, toe, zR - 0.06, railY, 0.09, 0.045);

    addBox(lib, root, frogMat, frogX - 0.2, 0.16, zL - 0.16, 0.85, 0.08, 0.34);
    addRail(lib, root, frogMat, frogX - 0.55, zL + 0.18, frogX + 0.15, zL - 0.02, railY + 0.01, 0.08, 0.06);
    addRail(lib, root, frogMat, frogX - 0.15, zL + 0.16, frogX + 0.7, zL - 0.22, railY + 0.01, 0.08, 0.06);

    addBox(lib, root, iron, 0.78, 0, 0.55, 0.62, 0.06, 0.5);
    addBox(lib, root, iron, 0.84, 0.06, 0.62, 0.07, 0.92, 0.36);
    addBox(lib, root, iron, 1.28, 0.06, 0.62, 0.07, 0.92, 0.36);
    addBar(lib, root, leverRed, 0.58, 1.38, 0.8, 1.4, 0.58, 0.8, 0.07);
    const handle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 8)), grip);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0.58, 1.38, 0.8);
    handle.castShadow = true;
    root.add(handle);

    addBar(lib, root, rust, 1.15, 0.1, 0.8, 4.15, 0.1, 0.8, 0.04);
    addBar(lib, root, rust, 4.15, 0.1, 0.8, 4.15, 0.1, 6.5, 0.04);
    addBar(lib, root, rust, 4.15, 0.1, 6.5, 4.15, 0.22, 6.55, 0.04);
    addBox(lib, root, iron, 4.08, 0.18, 6.5, 0.08, 0.05, 1.25);

    addBox(lib, root, iron, 2.28, 0, 0.48, 0.08, 0.82, 0.08);
    const disc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16)), discWhite);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(2.32, 0.9, 0.52);
    disc.castShadow = true;
    root.add(disc);
    addBox(lib, root, grip, 2.3, 0.86, 0.38, 0.025, 0.08, 0.28);

    return root;
  },
};
