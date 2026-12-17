import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

type Lib = Parameters<ArchitectureElement['build']>[0];

const box = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const cyl = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis: 'x' | 'y' | 'z',
  seg = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

const link = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  a: [number, number, number],
  b: [number, number, number],
  r: number,
) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p503-vibrator-cable',
  name: 'Vibrator cable',
  place: 'Bratsk dam',
  footprint: { w: 4.6, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const concrete = lib.color('#b7b3a7', { roughness: 0.92, metalness: 0.02 });
    const steel = lib.color('#6e7270', { roughness: 0.4, metalness: 0.72 });
    const steelDark = lib.color('#3e4442', { roughness: 0.48, metalness: 0.6 });
    const cable = lib.color('#141414', { roughness: 0.78, metalness: 0.06 });
    const engine = lib.color('#3a4038', { roughness: 0.7, metalness: 0.2 });
    const poker = lib.color('#c5c8c4', { roughness: 0.28, metalness: 0.82 });

    box(lib, group, mud, 0, 0, 0, 4.6, 0.04, 3.2);
    box(lib, group, concrete, 0.25, 0.04, 0.32, 1.35, 0.08, 1.2);
    box(lib, group, mud, 0.3, 0.12, 0.38, 1.2, 0.02, 1.05);

    cyl(lib, group, steel, 0.95, 0.16, 0.48, 0.035, 1.15, 'x', 7);
    cyl(lib, group, steel, 0.95, 0.16, 1.18, 0.035, 1.15, 'x', 7);
    box(lib, group, engine, 0.48, 0.2, 0.52, 0.9, 0.32, 0.58);
    for (let i = 0; i < 6; i += 1) {
      box(lib, group, steelDark, 0.58 + i * 0.12, 0.52, 0.58, 0.04, 0.06, 0.46);
    }
    cyl(lib, group, steel, 0.55, 0.4, 0.81, 0.16, 0.22, 'x', 10);
    box(lib, group, steel, 0.4, 0.18, 0.42, 0.06, 0.48, 0.06);
    box(lib, group, steel, 1.28, 0.18, 0.42, 0.06, 0.48, 0.06);
    box(lib, group, steel, 0.4, 0.18, 1.18, 0.06, 0.48, 0.06);
    box(lib, group, steel, 1.28, 0.18, 1.18, 0.06, 0.48, 0.06);
    box(lib, group, steelDark, 0.4, 0.64, 0.42, 0.94, 0.04, 0.06);
    box(lib, group, steel, 1.28, 0.32, 0.7, 0.1, 0.12, 0.16);

    for (let i = 0; i < 3; i += 1) {
      const turn = new THREE.Mesh(
        lib.track(new THREE.TorusGeometry(0.5 - i * 0.04, 0.04, 6, 16)),
        cable,
      );
      turn.rotation.x = Math.PI / 2;
      turn.rotation.z = i * 0.55;
      turn.position.set(2.2, 0.12 + i * 0.035, 1.8);
      group.add(turn);
    }

    link(lib, group, cable, [1.34, 0.38, 0.78], [1.7, 0.22, 1.35], 0.028);
    link(lib, group, cable, [1.7, 0.22, 1.35], [1.85, 0.16, 1.8], 0.028);
    link(lib, group, cable, [2.55, 0.16, 1.8], [3.05, 0.1, 1.75], 0.026);
    link(lib, group, cable, [3.05, 0.1, 1.75], [3.35, 0.09, 1.72], 0.024);

    cyl(lib, group, poker, 3.85, 0.09, 1.72, 0.02, 1.0, 'x', 8);
    cyl(lib, group, poker, 4.28, 0.09, 1.72, 0.048, 0.16, 'x', 10);
    const head = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.052, 8, 6)), poker);
    head.position.set(4.38, 0.09, 1.72);
    group.add(head);
    box(lib, group, concrete, 3.2, 0.04, 1.35, 1.2, 0.05, 0.7);

    return group;
  },
};
