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

const span = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 6)), mat);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.05, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.05, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p457-shed-floodlight',
  name: 'Shed floodlight',
  place: 'Chop gauge yard',
  footprint: { w: 9.5, d: 6.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const beam = lib.standard('dirt', { tint: '#b7a078', roughness: 0.9 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const tin = lib.standard('corrugated', { tint: '#6a6560', roughness: 0.75, metalness: 0.35 });
    const darkTin = lib.standard('corrugated', { tint: '#3a3834', roughness: 0.8, metalness: 0.3 });
    const timber = lib.standard('planks', { tint: '#5a4636', roughness: 0.9 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.4, metalness: 0.6 });
    const cable = lib.color('#1c1c1c', { roughness: 0.7, metalness: 0.2 });
    const bulb = lib.color('#ffe6b8', { roughness: 0.25, emissive: '#ffb050', emissiveIntensity: 1.3 });
    const night = lib.color('#141210', { roughness: 0.95 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });
    const shadeMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#9a968c',
        roughness: 0.42,
        metalness: 0.58,
        side: THREE.DoubleSide,
      }),
    );

    addBox(lib, root, cinder, 0, 0, 0, 9.5, 0.05, 6.4, 1.5);
    addBox(lib, root, night, 0.4, 0.05, 0.7, 2.4, 2.5, 5.0);
    addBox(lib, root, tin, 0.2, 0.05, 0.35, 2.85, 3.4, 0.16, 0.8);
    addBox(lib, root, tin, 0.2, 0.05, 5.75, 2.85, 3.4, 0.18, 0.8);
    addBox(lib, root, darkTin, 0.2, 0.05, 0.35, 0.14, 3.25, 5.58, 0.8);
    addBox(lib, root, tin, 0.15, 3.38, 0.25, 3.05, 0.08, 5.9, 0.7);
    addBox(lib, root, timber, 2.9, 2.5, 0.5, 0.14, 0.9, 5.3, 0.6);
    addBox(lib, root, timber, 2.88, 0.05, 0.48, 0.16, 2.5, 0.14, 0.5);
    addBox(lib, root, timber, 2.88, 0.05, 5.68, 0.16, 2.5, 0.14, 0.5);

    const zL = 2.55;
    const zR = 3.95;
    for (let x = 0.55; x < 8.8; x += 0.68) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.5, 0.2, 0.1, zR - zL + 1.0, 0.8);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(8.4, 0.12, 0.07)), rail);
      mesh.position.set(4.75, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(zL);
    addRail(zR);
    addBox(lib, root, beam, 3.4, 0.06, 2.35, 4.2, 0.015, 1.85);

    addBox(lib, root, steel, 3.05, 0.05, 4.75, 0.1, 3.05, 0.1);
    addBox(lib, root, steel, 3.1, 2.7, 3.45, 0.08, 0.08, 1.4);
    span(lib, root, steel, 3.12, 1.4, 4.8, 3.15, 2.7, 4.2, 0.03);

    const aim = new THREE.Vector3(1, -0.38, 0).normalize();
    const shade = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.13, 0.48, 14, 1, true)), shadeMat);
    shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
    shade.position.set(3.55, 2.62, 3.25);
    shade.castShadow = true;
    root.add(shade);
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12)), tin);
    cap.quaternion.copy(shade.quaternion);
    cap.position.copy(shade.position).addScaledVector(aim, -0.24);
    cap.castShadow = true;
    root.add(cap);
    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.08, 10, 8)), bulb);
    lamp.position.copy(shade.position).addScaledVector(aim, -0.08);
    root.add(lamp);

    span(lib, root, cable, 3.4, 2.55, 3.25, 2.7, 2.9, 4.7, 0.018);
    span(lib, root, cable, 2.7, 2.9, 4.7, 2.55, 2.4, 5.7, 0.018);
    span(lib, root, cable, 2.55, 2.4, 5.7, 2.55, 1.3, 5.85, 0.018);
    addBox(lib, root, steel, 2.48, 1.15, 5.78, 0.14, 0.2, 0.1);

    addBox(lib, root, dust, 6.4, 0.07, 2.5, 1.6, 0.01, 1.4);
    clump(lib, root, weed, 8.7, 0.4, 0.3);
    clump(lib, root, weed, 8.8, 5.6, 0.26);
    clump(lib, root, weed, 0.15, 0.2, 0.22);
    return root;
  },
};
