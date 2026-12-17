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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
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
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.1)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  mesh.castShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p550-wire-spool',
  name: 'Wire spool',
  place: 'Panmunjom',
  footprint: { w: 3.8, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6e5238', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#8a6844', roughness: 0.88 });
    const timberDark = lib.standard('planks', { tint: '#5a4030', roughness: 0.9 });
    const stakeMat = lib.standard('planks', { tint: '#3e3228', roughness: 0.93 });
    const wire = lib.color('#121212', { roughness: 0.4, metalness: 0.42 });

    addBox(lib, group, dirt, 0, 0, 0, 3.8, 0.03, 2.8, 0.7);

    const cx = 1.22;
    const cz = 1.15;
    const flangeGeo = lib.track(new THREE.CylinderGeometry(0.5, 0.5, 0.055, 20));
    for (const y of [0.048, 0.4]) {
      const flange = new THREE.Mesh(flangeGeo, timber);
      flange.position.set(cx, y, cz);
      flange.castShadow = true;
      flange.receiveShadow = true;
      group.add(flange);
    }

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 16)), timberDark);
    drum.position.set(cx, 0.22, cz);
    drum.castShadow = true;
    group.add(drum);

    addBox(lib, group, timberDark, cx - 0.46, 0.07, cz - 0.03, 0.92, 0.012, 0.06, 0.15);
    addBox(lib, group, timberDark, cx - 0.03, 0.07, cz - 0.46, 0.06, 0.012, 0.92, 0.15);
    addBox(lib, group, timberDark, cx - 0.42, 0.42, cz - 0.025, 0.84, 0.012, 0.05, 0.12);

    const stake = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.026, 0.034, 0.78, 6)), stakeMat);
    stake.position.set(cx, 0.39, cz);
    stake.castShadow = true;
    group.add(stake);
    const hole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 10)), dirt);
    hole.position.set(cx, 0.434, cz);
    group.add(hole);

    for (const y of [0.14, 0.205, 0.27]) {
      const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.33, 0.016, 6, 18)), wire);
      coil.position.set(cx, y, cz);
      coil.rotation.x = Math.PI / 2;
      coil.castShadow = true;
      group.add(coil);
    }

    addSpan(lib, group, wire, cx + 0.34, 0.21, cz, 1.95, 0.07, 1.55, 0.014);
    addSpan(lib, group, wire, 1.95, 0.07, 1.55, 3.45, 0.042, 2.35, 0.014);
    const loose = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.012, 6, 14)), wire);
    loose.position.set(2.55, 0.05, 1.9);
    loose.rotation.x = Math.PI / 2;
    loose.receiveShadow = true;
    group.add(loose);

    return group;
  },
};
