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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p152-scraper-station',
  name: 'Scraper station',
  place: 'Syria pump station',
  footprint: { w: 8.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2ae', roughness: 0.98 });
    const pad = lib.standard('concrete', { tint: '#c4bfb4', roughness: 0.9 });
    const pipe = lib.color('#7a7670', { roughness: 0.62, metalness: 0.48 });
    const machine = lib.standard('corrugated', { tint: '#9a9488', roughness: 0.7, metalness: 0.4 });
    const steel = lib.color('#6a6660', { roughness: 0.5, metalness: 0.55 });
    const oil = lib.track(new THREE.MeshStandardMaterial({
      color: '#16130f',
      roughness: 0.2,
      metalness: 0.45,
    }));
    const rust = lib.color('#8a4a2e', { roughness: 0.82, metalness: 0.28 });

    addBox(lib, group, sand, 0.12, 0, 0.15, 8.5, 0.03, 3.3, 1.3);
    addBox(lib, group, pad, 0.35, 0.03, 0.45, 8.05, 0.1, 2.7, 0.7);

    const thin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.15, 2.55, 12)), pipe);
    thin.rotation.z = Math.PI / 2;
    thin.position.set(1.7, 1.02, 1.8);
    group.add(thin);
    const swell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.56, 0.9, 14)), machine);
    swell.rotation.z = Math.PI / 2;
    swell.position.set(3.42, 1.02, 1.8);
    group.add(swell);
    const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.56, 0.56, 2.15, 16)), machine);
    body.rotation.z = Math.PI / 2;
    body.position.set(4.95, 1.02, 1.8);
    group.add(body);

    const flange = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.6, 0.045, 6, 16)), steel);
    flange.rotation.y = Math.PI / 2;
    flange.position.set(6.05, 1.02, 1.8);
    group.add(flange);
    [0, 1, 2, 3, 4, 5].forEach((i) => {
      const a = (i / 6) * Math.PI * 2;
      addBox(
        lib,
        group,
        steel,
        6.0,
        1.02 + Math.sin(a) * 0.5 - 0.03,
        1.8 + Math.cos(a) * 0.5 - 0.03,
        0.07,
        0.06,
        0.06,
        0.08,
      );
    });

    const hinge = new THREE.Group();
    hinge.position.set(6.08, 1.58, 1.8);
    hinge.rotation.z = 1.05;
    group.add(hinge);
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.54, 0.54, 0.1, 16)), steel);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(0.08, -0.52, 0);
    hinge.add(cap);
    const handle = new THREE.Mesh(lib.track(worldUvBox(0.08, 0.22, 0.06, 0.1)), rust);
    handle.position.set(0.16, -0.52, 0);
    hinge.add(handle);

    addSpan(lib, group, steel, 7.2, 0.14, 0.78, 7.2, 2.4, 0.78, 0.045);
    addSpan(lib, group, steel, 7.2, 2.32, 0.78, 6.25, 2.22, 1.8, 0.035);
    addSpan(lib, group, steel, 7.2, 1.7, 0.78, 6.7, 2.25, 1.15, 0.028);
    addSpan(lib, group, rust, 6.25, 2.18, 1.8, 6.25, 1.7, 1.8, 0.018);
    const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.06, 0.012, 5, 8)), steel);
    hook.position.set(6.25, 1.64, 1.8);
    group.add(hook);

    addBox(lib, group, steel, 1.35, 0.13, 1.55, 0.16, 0.76, 0.5, 0.2);
    addBox(lib, group, steel, 1.15, 0.55, 1.68, 0.55, 0.08, 0.22, 0.15);
    addBox(lib, group, steel, 4.4, 0.13, 1.35, 0.2, 0.36, 0.9, 0.25);
    addBox(lib, group, steel, 5.5, 0.13, 1.4, 0.18, 0.36, 0.8, 0.25);
    addBox(lib, group, rust, 4.7, 0.95, 2.32, 0.35, 0.16, 0.06, 0.12);

    addBox(lib, group, steel, 3.15, 0.13, 1.15, 3.05, 0.05, 1.3, 0.3);
    addBox(lib, group, oil, 3.35, 0.18, 1.32, 2.55, 0.025, 0.95, 0.25);
    addBox(lib, group, oil, 5.7, 0.13, 2.35, 0.4, 0.02, 0.28, 0.15);

    return group;
  },
};
