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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRibbed = (
  lib: MaterialLibrary,
  group: THREE.Group,
  bark: THREE.Material,
  rib: THREE.Material,
  x: number,
  z: number,
  segments: number,
  r0: number,
): void => {
  const seg = 0.32;
  for (let i = 0; i < segments; i += 1) {
    const r = i % 2 === 0 ? r0 : r0 * 1.32;
    const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 0.9, seg * 0.94, 7)), i % 2 ? rib : bark);
    mesh.position.set(x, i * seg + seg / 2, z);
    group.add(mesh);
  }
};

const addRope = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  len: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.026, 0.026, len, 6)), mat);
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(x + len / 2, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p185-date-stem-fence',
  name: 'Date-stem fence',
  place: 'Syria pump station',
  footprint: { w: 11.2, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const soil = lib.color('#c4a878', { roughness: 0.96 });
    const bark = lib.color('#6b442c', { roughness: 0.9 });
    const rib = lib.color('#4e301c', { roughness: 0.86 });
    const ropeMat = lib.color('#c8b48a', { roughness: 0.82 });
    const frond = lib.color('#6a7a48', { roughness: 0.9 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 10.85, 0.04, 4.45, 0.9);
    addBox(lib, group, soil, 7.4, 0.04, 2.6, 3.4, 0.05, 1.7, 0.6);

    const zLine = 1.62;
    for (let i = 0; i < 17; i += 1) {
      if (i === 8 || i === 9) continue;
      const x = 0.9 + i * 0.5;
      const tall = 5 + (i % 3);
      addRibbed(lib, group, bark, rib, x, zLine, tall, 0.065 + (i % 2) * 0.012);
    }

    addRope(lib, group, ropeMat, 0.85, 0.48, zLine, 3.7);
    addRope(lib, group, ropeMat, 0.85, 1.05, zLine, 3.7);
    addRope(lib, group, ropeMat, 0.85, 1.4, zLine, 3.55);
    addRope(lib, group, ropeMat, 5.75, 0.48, zLine, 3.2);
    addRope(lib, group, ropeMat, 5.75, 1.05, zLine, 3.2);
    addRope(lib, group, ropeMat, 5.75, 1.4, zLine, 3.2);

    [1.4, 3.4, 6.4, 7.9].forEach((x) => {
      const lash = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.018, 5, 8)), ropeMat);
      lash.rotation.x = Math.PI / 2;
      lash.position.set(x, 1.05, zLine);
      group.add(lash);
    });

    const gate = new THREE.Group();
    gate.position.set(4.7, 0, zLine);
    gate.rotation.y = -0.62;
    [0.18, 0.52, 0.86].forEach((x, i) => {
      addRibbed(lib, gate, bark, rib, x, 0, 5, 0.06 + i * 0.006);
    });
    addRope(lib, gate, ropeMat, 0.05, 0.5, 0, 0.95);
    addRope(lib, gate, ropeMat, 0.05, 1.05, 0, 0.95);
    const handle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.08, 0.015, 5, 8)), ropeMat);
    handle.position.set(0.9, 0.75, 0.02);
    gate.add(handle);
    group.add(gate);

    addRibbed(lib, group, bark, rib, 9.55, 3.35, 11, 0.14);
    addRibbed(lib, group, bark, rib, 8.15, 3.55, 8, 0.11);
    const fronds: Array<[number, number, number, number, number, number]> = [
      [9.9, 3.7, 3.2, 0.9, -0.9, 0.2],
      [9.35, 3.65, 3.55, 0.75, 0.8, -0.4],
      [9.7, 3.85, 3.7, 0.7, -0.3, 0.9],
      [8.45, 2.85, 3.4, 0.7, 0.7, 0.5],
      [7.9, 2.75, 3.75, 0.65, -0.6, -0.7],
    ];
    fronds.forEach(([x, y, z, len, rz, rx]) => {
      const leaf = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.015, 0.045, len, 5)), frond);
      leaf.position.set(x, y, z);
      leaf.rotation.z = rz;
      leaf.rotation.x = rx;
      group.add(leaf);
    });

    addBox(lib, group, soil, 4.3, 0.04, 1.35, 1.5, 0.03, 0.4, 0.3);

    return group;
  },
};
