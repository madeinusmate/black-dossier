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
  tile = 0.55,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p158-desert-shrine',
  name: 'Desert shrine',
  place: 'Syria pump station',
  footprint: { w: 6.8, d: 6.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e8d6b2', roughness: 0.98 });
    const white = lib.standard('plaster', { tint: '#f4f1e8', roughness: 0.9 });
    const whiteWarm = lib.standard('plaster', { tint: '#e7dcc8', roughness: 0.92 });
    const domeMat = lib.color('#f7f4ee', { roughness: 0.82 });
    const shadow = lib.color('#2a241c', { roughness: 0.95 });
    const green = lib.color('#2c6b45', { roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#c4b8a2', roughness: 0.95 });
    const stoneDark = lib.color('#8a8074', { roughness: 0.96 });
    const cloth = lib.color('#efe8d8', { roughness: 0.92 });
    const pole = lib.color('#6a6248', { roughness: 0.6, metalness: 0.3 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 6.5, 0.04, 6.1, 1.6);
    addBox(lib, group, sand, 1.7, 0.04, 1.45, 3.4, 0.03, 3.5, 1.1);

    addBox(lib, group, white, 1.9, 0.07, 1.65, 3.0, 2.95, 3.0, 0.8);
    addBox(lib, group, whiteWarm, 1.9, 0.07, 1.65, 3.0, 0.35, 0.08, 0.4);
    addBox(lib, group, whiteWarm, 1.85, 2.85, 1.6, 3.1, 0.12, 3.1, 0.5);

    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1.22, 16, 10)), domeMat);
    dome.scale.y = 0.36;
    dome.position.set(3.4, 3.02, 3.15);
    group.add(dome);
    const domeRing = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.05, 0.04, 5, 16)), whiteWarm);
    domeRing.rotation.x = Math.PI / 2;
    domeRing.position.set(3.4, 3.04, 3.15);
    group.add(domeRing);

    addBox(lib, group, shadow, 2.95, 0.1, 1.58, 0.82, 1.85, 0.12, 0.25);
    addBox(lib, group, white, 2.82, 0.1, 1.52, 0.12, 2.0, 0.1, 0.2);
    addBox(lib, group, white, 3.78, 0.1, 1.52, 0.12, 2.0, 0.1, 0.2);
    addBox(lib, group, whiteWarm, 2.82, 1.92, 1.5, 1.08, 0.12, 0.14, 0.2);
    addBox(lib, group, sand, 2.85, 0.07, 1.28, 1.05, 0.06, 0.38, 0.25);

    addSpan(lib, group, pole, 4.02, 1.85, 1.42, 4.42, 1.85, 1.42, 0.015);
    addBox(lib, group, green, 4.08, 0.62, 1.38, 0.03, 1.18, 0.55, 0.2);
    addBox(lib, group, green, 4.12, 0.78, 1.48, 0.1, 0.72, 0.38, 0.15);

    const stones: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [1.55, 0.04, 1.35, 0.28, 0.16, 0.22, stone],
      [1.85, 0.04, 1.2, 0.22, 0.12, 0.18, stoneDark],
      [1.7, 0.18, 1.38, 0.16, 0.1, 0.14, stone],
      [2.15, 0.04, 1.15, 0.18, 0.14, 0.2, stoneDark],
      [4.55, 0.04, 1.25, 0.24, 0.12, 0.16, stone],
      [4.85, 0.04, 1.4, 0.2, 0.18, 0.18, stoneDark],
      [4.7, 0.16, 1.32, 0.14, 0.1, 0.12, stone],
      [3.55, 0.04, 1.18, 0.16, 0.08, 0.14, stone],
    ];
    stones.forEach(([x, y, z, w, h, d, mat]) => {
      addBox(lib, group, mat, x, y, z, w, h, d, 0.15);
    });

    addSpan(lib, group, pole, 4.55, 3.02, 4.35, 4.55, 4.15, 4.35, 0.018);
    addBox(lib, group, cloth, 4.56, 3.55, 4.35, 0.42, 0.28, 0.025, 0.15);
    addBox(lib, group, green, 4.56, 3.78, 4.35, 0.22, 0.1, 0.02, 0.1);

    return group;
  },
};
