import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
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
  return mesh;
};

const cyl = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 7,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p114-prickly-pear-ledge',
  name: 'Prickly pear ledge',
  place: 'Algiers casbah',
  footprint: { w: 3.5, d: 1.45 },
  build: (lib) => {
    const group = new THREE.Group();
    const white = lib.color('#f4f1ea', { roughness: 0.9, metalness: 0.02 });
    const whiteShade = lib.color('#e4ddd0', { roughness: 0.94, metalness: 0.02 });
    const kerb = lib.color('#b7b1a4', { roughness: 0.96, metalness: 0.04 });
    const kerbDark = lib.color('#8d877c', { roughness: 0.95, metalness: 0.05 });
    const pad = lib.color('#3d6a32', { roughness: 0.72, metalness: 0.03 });
    const padDark = lib.color('#2c4e28', { roughness: 0.78, metalness: 0.03 });
    const brown = lib.color('#8a5a32', { roughness: 0.86, metalness: 0.04 });
    const spine = lib.color('#efe8d4', { roughness: 0.6, metalness: 0.05 });

    box(lib, group, white, 0.12, 0, 0.32, 3.22, 0.5, 0.78);
    box(lib, group, whiteShade, 0.12, 0.5, 0.3, 3.22, 0.06, 0.82);
    box(lib, group, whiteShade, 0.18, 0.12, 0.28, 0.9, 0.22, 0.05);
    box(lib, group, kerb, 0.06, 0, 0.08, 3.32, 0.16, 0.22);
    box(lib, group, kerbDark, 0.06, 0.14, 0.08, 3.32, 0.025, 0.22);
    box(lib, group, kerbDark, 0.7, 0, 0.08, 0.03, 0.16, 0.22);
    box(lib, group, kerbDark, 1.55, 0, 0.08, 0.03, 0.16, 0.22);
    box(lib, group, kerbDark, 2.4, 0, 0.08, 0.03, 0.16, 0.22);

    const padMesh = (x: number, y: number, z: number, r: number, mat: THREE.Material, tilt = 0) => {
      const mesh = cyl(lib, group, mat, r, r * 0.92, 0.04, x, y, z, 7);
      mesh.rotation.x = Math.PI / 2;
      mesh.rotation.y = tilt;
      return mesh;
    };

    padMesh(0.48, 0.84, 0.68, 0.2, pad, 0.08);
    padMesh(0.66, 1.1, 0.72, 0.18, padDark, -0.12);
    padMesh(0.8, 1.34, 0.66, 0.15, pad, 0.05);
    padMesh(1.18, 0.8, 0.64, 0.22, pad, 0.15);
    padMesh(1.36, 1.08, 0.74, 0.16, brown, -0.2);
    padMesh(1.5, 1.32, 0.66, 0.14, padDark, 0.1);
    padMesh(1.95, 0.82, 0.7, 0.2, pad, -0.06);
    padMesh(2.12, 1.12, 0.76, 0.17, brown, 0.18);
    padMesh(2.28, 1.36, 0.68, 0.14, pad, -0.08);
    padMesh(2.62, 0.86, 0.66, 0.19, padDark, 0.12);
    padMesh(2.78, 1.14, 0.72, 0.15, pad, -0.1);
    padMesh(3.05, 0.8, 0.68, 0.16, brown, 0.16);

    const slumped = cyl(lib, group, brown, 0.15, 0.14, 0.035, 1.72, 0.6, 0.55, 7);
    slumped.rotation.x = 0.35;
    slumped.rotation.z = 0.4;

    const areole = (x: number, y: number, z: number) => {
      box(lib, group, spine, x, y, z, 0.012, 0.02, 0.012);
    };
    areole(0.42, 0.98, 0.7);
    areole(1.12, 0.95, 0.66);
    areole(1.9, 0.98, 0.72);
    areole(2.55, 1.0, 0.68);
    areole(0.72, 1.28, 0.68);
    areole(2.2, 1.28, 0.7);

    return group;
  },
};
