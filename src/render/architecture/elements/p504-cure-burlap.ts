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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p504-cure-burlap',
  name: 'Cure burlap',
  place: 'Bratsk dam',
  footprint: { w: 8.2, d: 6.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7c3826', { roughness: 0.98, metalness: 0.02 });
    const mudDark = lib.color('#542016', { roughness: 0.95, metalness: 0.02 });
    const fresh = lib.color('#b7b4aa', { roughness: 0.72, metalness: 0.02 });
    const wetSlab = lib.color('#7a807c', { roughness: 0.42, metalness: 0.03 });
    const dryEdge = lib.color('#e4ddd0', { roughness: 0.88, metalness: 0.02 });
    const timber = lib.color('#8a6840', { roughness: 0.88, metalness: 0.03 });
    const cloth = lib.color('#8d5a34', { roughness: 0.94, metalness: 0.02 });
    const clothDark = lib.color('#6e4428', { roughness: 0.92, metalness: 0.02 });
    const wetCloth = lib.color('#3f2a1c', { roughness: 0.7, metalness: 0.02 });
    const hose = lib.color('#1c1c1c', { roughness: 0.8, metalness: 0.05 });
    const brass = lib.color('#b5a06a', { roughness: 0.4, metalness: 0.55 });

    box(lib, group, mud, 0, 0, 0, 8.2, 0.05, 6.4);
    box(lib, group, mudDark, 0.15, 0.05, 0.2, 7.8, 0.02, 0.35);
    box(lib, group, timber, 0.7, 0.05, 0.55, 0.08, 0.28, 5.15);
    box(lib, group, timber, 7.42, 0.05, 0.55, 0.08, 0.28, 5.15);
    box(lib, group, timber, 0.7, 0.05, 0.55, 6.8, 0.28, 0.08);
    box(lib, group, timber, 0.7, 0.05, 5.62, 6.8, 0.28, 0.08);

    box(lib, group, fresh, 0.82, 0.05, 0.68, 6.55, 0.18, 4.88);
    box(lib, group, dryEdge, 6.15, 0.23, 0.78, 1.12, 0.02, 4.65);
    box(lib, group, wetSlab, 2.25, 0.23, 1.65, 1.85, 0.015, 1.55);

    box(lib, group, cloth, 1.05, 0.245, 0.9, 3.35, 0.02, 2.55);
    box(lib, group, clothDark, 1.05, 0.26, 0.9, 3.35, 0.012, 0.07);
    box(lib, group, clothDark, 2.1, 0.26, 1.5, 3.45, 0.016, 2.75);
    box(lib, group, cloth, 1.25, 0.275, 2.85, 2.7, 0.014, 1.85);
    box(lib, group, clothDark, 2.35, 0.285, 1.65, 0.1, 0.02, 2.15);
    box(lib, group, wetCloth, 2.4, 0.28, 1.8, 1.6, 0.02, 1.3);

    const run: Array<[number, number, number]> = [
      [0.28, 0.08, 2.55],
      [0.75, 0.12, 2.2],
      [1.25, 0.2, 1.95],
      [1.85, 0.28, 1.9],
      [2.4, 0.32, 2.15],
      [2.95, 0.34, 2.4],
    ];
    for (let i = 0; i < run.length - 1; i += 1) {
      const from = run[i];
      const to = run[i + 1];
      if (!from || !to) continue;
      link(lib, group, hose, from, to, 0.032);
    }
    const nozzle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.028, 0.22, 8)), brass);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.rotation.y = 0.35;
    nozzle.position.set(3.12, 0.35, 2.52);
    group.add(nozzle);

    return group;
  },
};
