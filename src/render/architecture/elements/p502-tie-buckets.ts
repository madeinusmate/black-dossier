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

const coneUp = (
  lib: Lib,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  baseY: number,
  z: number,
  r: number,
  h: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(r, h, 7)), mat);
  mesh.position.set(x, baseY + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p502-tie-buckets',
  name: 'Tie buckets',
  place: 'Bratsk dam',
  footprint: { w: 3.8, d: 2.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.color('#7a3424', { roughness: 0.98, metalness: 0.02 });
    const concrete = lib.color('#b5b1a5', { roughness: 0.92, metalness: 0.02 });
    const timber = lib.color('#8a6844', { roughness: 0.88, metalness: 0.03 });
    const steel = lib.color('#7a756c', { roughness: 0.48, metalness: 0.62 });
    const steelDark = lib.color('#4a463f', { roughness: 0.55, metalness: 0.5 });
    const rust = lib.color('#8a4528', { roughness: 0.72, metalness: 0.4 });
    const rustDark = lib.color('#5c301c', { roughness: 0.78, metalness: 0.34 });
    const rubber = lib.color('#6a3030', { roughness: 0.9, metalness: 0.02 });
    const rubberDark = lib.color('#241c1a', { roughness: 0.94, metalness: 0.02 });
    const wireMat = lib.color('#2c2926', { roughness: 0.62, metalness: 0.35 });

    box(lib, group, mud, 0, 0, 0, 3.8, 0.04, 2.9);
    box(lib, group, concrete, 2.7, 0.04, 0.25, 0.85, 0.08, 0.7);
    box(lib, group, timber, 0.35, 0.04, 0.4, 3.05, 0.07, 1.7);

    const bucket = (x: number, z: number, sx: number, sz: number) => {
      const body = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.3, 0.26, 0.4, 10)),
        steel,
      );
      body.scale.set(sx, 0.97, sz);
      body.position.set(x, 0.32, z);
      group.add(body);
      cyl(lib, group, steelDark, x, 0.5, z, 0.31, 0.035, 'y', 10);
      box(lib, group, steelDark, x - 0.3, 0.46, z - 0.02, 0.04, 0.2, 0.04);
      box(lib, group, steelDark, x + 0.26, 0.46, z - 0.02, 0.04, 0.2, 0.04);
      cyl(lib, group, steel, x, 0.66, z, 0.012, 0.56, 'x', 5);
      box(lib, group, steelDark, x - 0.08, 0.22, z + 0.22, 0.16, 0.18, 0.03);
    };

    bucket(1.05, 0.9, 1.06, 0.88);
    bucket(2.55, 1.15, 0.9, 1.05);

    const rods: Array<[number, number, number, number]> = [
      [0.95, 0.55, 0.82, 0.48],
      [1.12, 0.58, 0.98, 0.55],
      [1.02, 0.52, 0.9, 0.4],
      [1.18, 0.5, 0.84, 0.36],
      [0.9, 0.54, 0.95, 0.44],
      [2.45, 0.56, 1.08, 0.5],
      [2.62, 0.52, 1.2, 0.42],
      [2.5, 0.6, 1.12, 0.58],
    ];
    for (const [x, y, z, h] of rods) {
      const rod = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.008, 0.008, h, 5)), rust);
      rod.rotation.z = x < 2 ? 0.18 : -0.15;
      rod.position.set(x, y, z);
      group.add(rod);
    }
    cyl(lib, group, rustDark, 1.08, 0.48, 0.88, 0.007, 0.32, 'y', 5);
    cyl(lib, group, rust, 2.58, 0.46, 1.22, 0.007, 0.28, 'y', 5);

    coneUp(lib, group, rubber, 0.98, 0.2, 0.86, 0.045, 0.09);
    coneUp(lib, group, rubberDark, 1.14, 0.2, 0.94, 0.04, 0.08);
    coneUp(lib, group, rubber, 2.48, 0.2, 1.1, 0.05, 0.1);
    coneUp(lib, group, rubber, 2.62, 0.2, 1.22, 0.042, 0.085);
    coneUp(lib, group, rubberDark, 2.4, 0.2, 1.18, 0.038, 0.08);
    coneUp(lib, group, rubber, 3.15, 0.11, 1.85, 0.05, 0.1);
    coneUp(lib, group, rubberDark, 0.62, 0.11, 1.85, 0.046, 0.09);
    coneUp(lib, group, rubber, 2.95, 0.11, 0.55, 0.04, 0.08);

    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.28, 0.028, 6, 14)), wireMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(1.65, 0.16, 2.25);
    group.add(coil);
    const coilInner = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.18, 0.024, 6, 12)), wireMat);
    coilInner.rotation.x = Math.PI / 2;
    coilInner.rotation.z = 0.4;
    coilInner.position.set(1.68, 0.2, 2.22);
    group.add(coilInner);
    cyl(lib, group, wireMat, 1.95, 0.14, 2.05, 0.012, 0.35, 'x', 5);
    box(lib, group, mud, 0.4, 0.11, 0.45, 2.9, 0.02, 1.55);

    return group;
  },
};
