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

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p430-scale-house',
  name: 'Scale house',
  place: 'Chop gauge yard',
  footprint: { w: 9.6, d: 8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#5a4634', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#2e261c', roughness: 0.94 });
    const roof = lib.standard('corrugated', { tint: '#4a463e', roughness: 0.82, metalness: 0.28 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const railMat = lib.color('#6a3c2c', { roughness: 0.7, metalness: 0.42 });
    const pit = lib.color('#100e0c', { roughness: 0.96 });
    const steel = lib.color('#5c6166', { roughness: 0.46, metalness: 0.58 });
    const paper = lib.color('#e6dcc4', { roughness: 0.85 });
    const stove = lib.color('#6e4034', { roughness: 0.62, metalness: 0.35 });
    const bulb = lib.color('#ffe2b0', { roughness: 0.3, emissive: '#ffb040', emissiveIntensity: 1.1 });
    const weed = lib.standard('foliage', { tint: '#686434', roughness: 0.97 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#c5d0c8',
        roughness: 0.14,
        metalness: 0.04,
        transparent: true,
        opacity: 0.32,
      }),
    );

    addBox(lib, root, cinder, 0, 0, 0, 9.6, 0.06, 8, 1.5);
    addBox(lib, root, dust, 4.3, 0.06, 4.15, 2.8, 0.012, 0.7);

    const x0 = 0.4;
    const z0 = 0.35;
    const w = 4.15;
    const d = 3.45;
    const eave = 2.45;
    addBox(lib, root, dark, x0, 0.06, z0, w, 0.12, d, 1);
    addBox(lib, root, timber, x0, 0.18, z0, 0.12, eave - 0.18, d, 1);
    addBox(lib, root, timber, x0 + w - 0.12, 0.18, z0, 0.12, eave - 0.18, d, 1);
    addBox(lib, root, timber, x0, 0.18, z0, 1.15, eave - 0.18, 0.12, 1);
    addBox(lib, root, timber, x0 + 2.15, 0.18, z0, w - 2.15, eave - 0.18, 0.12, 1);
    addBox(lib, root, timber, x0 + 1.15, 0.18, z0, 1.0, 0.85, 0.12, 1);
    addBox(lib, root, timber, x0 + 1.15, 1.85, z0, 1.0, eave - 1.85, 0.12, 1);
    const winX = x0 + 1.35;
    addBox(lib, root, timber, winX, 1.12, z0 + d - 0.12, 1.7, 0.08, 0.12);
    addBox(lib, root, timber, winX, 2.02, z0 + d - 0.12, 1.7, 0.1, 0.12);
    addBox(lib, root, timber, winX, 1.2, z0 + d - 0.12, 0.08, 0.82, 0.12);
    addBox(lib, root, timber, winX + 1.62, 1.2, z0 + d - 0.12, 0.08, 0.82, 0.12);
    addBox(lib, root, timber, x0, 1.2, z0 + d - 0.12, winX - x0, 0.9, 0.12, 1);
    addBox(lib, root, timber, winX + 1.7, 1.2, z0 + d - 0.12, x0 + w - (winX + 1.7), 0.9, 0.12, 1);
    addBox(lib, root, timber, x0, 0.18, z0 + d - 0.12, w, 1.02, 0.12, 1);
    addBox(lib, root, timber, x0, 2.1, z0 + d - 0.12, w, eave - 2.1, 0.12, 1);
    addBox(lib, root, glass, winX + 0.08, 1.22, z0 + d - 0.08, 1.52, 0.76, 0.02);

    const ridgeZ = z0 + d / 2;
    slopeZ(lib, root, roof, x0 - 0.08, w + 0.16, 0.06, eave, z0 - 0.06, 3.25, ridgeZ);
    slopeZ(lib, root, roof, x0 - 0.08, w + 0.16, 0.06, eave, z0 + d + 0.06, 3.25, ridgeZ);

    addBox(lib, root, dark, x0 + 0.35, 0.2, z0 + 2.35, 1.35, 0.08, 0.7, 0.8);
    addBox(lib, root, timber, x0 + 0.4, 0.28, z0 + 2.4, 0.08, 0.72, 0.08);
    addBox(lib, root, timber, x0 + 1.55, 0.28, z0 + 2.4, 0.08, 0.72, 0.08);
    addBox(lib, root, timber, x0 + 0.4, 0.28, z0 + 2.95, 0.08, 0.72, 0.08);
    addBox(lib, root, timber, x0 + 1.55, 0.28, z0 + 2.95, 0.08, 0.72, 0.08);
    addBox(lib, root, timber, x0 + 0.38, 1.0, z0 + 2.38, 1.28, 0.06, 0.68, 0.7);
    addBox(lib, root, paper, x0 + 0.55, 1.06, z0 + 2.55, 0.42, 0.02, 0.32);
    addBox(lib, root, paper, x0 + 0.98, 1.07, z0 + 2.52, 0.4, 0.025, 0.34);
    addBox(lib, root, steel, x0 + 1.35, 1.06, z0 + 2.85, 0.08, 0.22, 0.08);
    const glow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), bulb);
    glow.position.set(x0 + 1.39, 1.32, z0 + 2.89);
    root.add(glow);

    addBox(lib, root, stove, x0 + 0.35, 0.2, z0 + 0.4, 0.55, 0.62, 0.48);
    addBox(lib, root, steel, x0 + 0.48, 0.48, z0 + 0.38, 0.28, 0.22, 0.04);
    addCyl(lib, root, stove, x0 + 0.62, 1.55, z0 + 0.64, 0.06, 1.5, 8, 'y');
    addCyl(lib, root, stove, x0 + 0.62, 2.35, z0 + 0.64, 0.1, 0.08, 8, 'y');

    const zRailL = 5.55;
    const zRailR = 6.95;
    addBox(lib, root, pit, 1.3, 0.02, 5.15, 6.6, 0.08, 2.15);
    addBox(lib, root, cinder, 0.4, 0.08, 4.85, 8.8, 0.1, 0.35, 1.2);
    addBox(lib, root, cinder, 0.4, 0.08, 7.25, 8.8, 0.1, 0.55, 1.2);
    for (let x = 1.5; x < 7.5; x += 0.7) {
      addBox(lib, root, sleeperMat, x, 0.16, zRailL - 0.28, 0.18, 0.08, zRailR - zRailL + 0.56, 1);
    }
    const railA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(6.4, 0.1, 0.06)), railMat);
    railA.position.set(4.6, 0.3, zRailL);
    railA.castShadow = true;
    root.add(railA);
    const railB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(6.4, 0.1, 0.06)), railMat);
    railB.position.set(4.6, 0.3, zRailR);
    railB.castShadow = true;
    root.add(railB);

    addBox(lib, root, weed, 0.25, 0.06, 0.25, 0.04, 0.34, 0.04);
    addBox(lib, root, weed, 8.9, 0.06, 0.4, 0.04, 0.28, 0.035);
    addBox(lib, root, weed, 0.3, 0.06, 7.4, 0.035, 0.22, 0.04);
    return root;
  },
};
