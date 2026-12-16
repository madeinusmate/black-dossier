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
): THREE.Mesh => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const addRuts = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  z: number,
  d: number,
  y: number,
): void => {
  const centers = [10.28, 11.72];
  centers.forEach((cx) => {
    addBox(lib, parent, mat, cx - 0.23, y, z, 0.46, 0.02, d);
  });
};

export const element: ArchitectureElement = {
  id: 'p100-red-earth-pad',
  name: 'Red earth and pad',
  place: 'Cuba cane',
  footprint: { w: 22, d: 18 },
  build: (lib) => {
    const root = new THREE.Group();
    const field = lib.color('#8e3b28', { roughness: 1, metalness: 0 });
    const fieldDark = lib.color('#732f22', { roughness: 1, metalness: 0 });
    const marginMat = lib.color('#c46848', { roughness: 0.96, metalness: 0 });
    const rutMat = lib.color('#e4c49a', { roughness: 0.9, metalness: 0 });
    const padSide = lib.color('#b58978', { roughness: 0.84, metalness: 0.02 });
    const padTop = lib.standard('concrete', { tint: '#e8e4d8', roughness: 0.9, metalness: 0.02 });
    const dust = lib.color('#c48b74', { roughness: 0.88, metalness: 0 });
    const paint = lib.color('#f6f3ea', { roughness: 0.55, metalness: 0.02 });
    const paintYellow = lib.color('#d6b44a', { roughness: 0.6, metalness: 0 });

    addBox(lib, root, field, 0, 0, 0, 22, 0.06, 18);
    addBox(lib, root, fieldDark, 0.35, 0.06, 0.35, 3.15, 0.012, 3.5);
    addBox(lib, root, fieldDark, 18.35, 0.06, 14.7, 3.2, 0.012, 2.85);

    const padX = 5.4;
    const padZ = 5.7;
    const padW = 11.2;
    const padD = 7.5;
    addBox(lib, root, marginMat, padX - 1.35, 0.06, padZ - 1.25, padW + 2.7, 0.018, padD + 2.5);

    const plinthH = 0.16;
    addBox(lib, root, padSide, padX, 0.04, padZ, padW, plinthH, padD);
    const capY = 0.04 + plinthH;
    addBox(lib, root, padTop, padX, capY, padZ, padW, 0.028, padD, 1.6);
    const top = capY + 0.028;

    const band = 0.48;
    const dustH = 0.012;
    addBox(lib, root, dust, padX, top, padZ, padW, dustH, band);
    addBox(lib, root, dust, padX, top, padZ + padD - band, padW, dustH, band);
    addBox(lib, root, dust, padX, top, padZ + band, band, dustH, padD - band * 2);
    addBox(lib, root, dust, padX + padW - band, top, padZ + band, band, dustH, padD - band * 2);

    addRuts(lib, root, rutMat, 0.15, padZ - 0.15, 0.086);
    addRuts(lib, root, rutMat, padZ + padD, 18 - (padZ + padD) - 0.2, 0.086);
    addBox(lib, root, dust, 9.85, top, padZ, 2.3, dustH + 0.004, 1.35);
    addBox(lib, root, dust, 9.85, top, padZ + padD - 1.15, 2.3, dustH + 0.004, 1.15);

    const markY = top + 0.012;
    const cx = padX + padW / 2;
    const cz = padZ + padD / 2;
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.22, 0.022, 8, 32)), paint);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cx, markY + 0.02, cz);
    ring.castShadow = true;
    ring.receiveShadow = true;
    root.add(ring);
    addBox(lib, root, paint, cx - 0.03, markY, cz - 0.88, 0.06, 0.01, 1.76);
    addBox(lib, root, paintYellow, cx - 0.88, markY + 0.003, cz - 0.03, 1.76, 0.01, 0.06);

    const arm = 0.62;
    const t = 0.06;
    const inset = 0.85;
    const corners: Array<[number, number, number, number]> = [
      [padX + inset, padZ + inset, 1, 1],
      [padX + padW - inset, padZ + inset, -1, 1],
      [padX + inset, padZ + padD - inset, 1, -1],
      [padX + padW - inset, padZ + padD - inset, -1, -1],
    ];
    corners.forEach(([x, z, sx, sz]) => {
      const ax = sx > 0 ? x : x - arm;
      const az = sz > 0 ? z : z - arm;
      addBox(lib, root, paint, ax, markY, z - t / 2, arm, 0.01, t);
      addBox(lib, root, paint, x - t / 2, markY + 0.003, az, t, 0.01, arm);
    });
    return root;
  },
};
