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

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.1)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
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
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.06, 0.03, h * 0.6, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p448-brake-van',
  name: 'Brake van',
  place: 'Chop gauge yard',
  footprint: { w: 11.8, d: 5 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#6b4e38', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.93 });
    const roof = lib.standard('roof_slate', { tint: '#4a4038', roughness: 0.88 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.44, metalness: 0.58 });
    const pipe = lib.color('#7a4034', { roughness: 0.6, metalness: 0.4 });
    const soot = lib.color('#2a2622', { roughness: 0.9 });
    const lamp = lib.color('#ff2a1a', { roughness: 0.32, emissive: '#ff1a10', emissiveIntensity: 0.7 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#c5d0c8',
        roughness: 0.16,
        metalness: 0.04,
        transparent: true,
        opacity: 0.35,
      }),
    );

    const zL = 1.75;
    const zR = 3.15;
    addBox(lib, root, cinder, 0, 0, 0, 11.8, 0.05, 5, 1.5);
    addBox(lib, root, dust, 8.2, 0.05, 1.4, 1.3, 0.012, 2.1);
    for (let x = 0.45; x < 11.1; x += 0.68) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.55, 0.22, 0.1, zR - zL + 1.1, 0.9);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(10.7, 0.12, 0.07)), rail);
      mesh.position.set(5.8, 0.22, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    };
    addRail(zL);
    addRail(zR);

    const axle = (x: number): void => {
      addCyl(lib, root, steel, x, 0.74, zL, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zR, 0.46, 0.11, 14, 'z');
      addCyl(lib, root, steel, x, 0.74, zL + 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, zR - 0.07, 0.52, 0.03, 12, 'z');
      addCyl(lib, root, steel, x, 0.74, 2.45, 0.04, 1.25, 8, 'z');
      addBox(lib, root, steel, x - 0.12, 0.58, zL - 0.22, 0.24, 0.32, 0.14);
      addBox(lib, root, steel, x - 0.12, 0.58, zR + 0.08, 0.24, 0.32, 0.14);
    };
    axle(3.55);
    axle(6.85);

    addBox(lib, root, dark, 2.55, 0.96, 1.95, 5.5, 0.14, 0.12, 0.8);
    addBox(lib, root, dark, 2.55, 0.96, 2.85, 5.5, 0.14, 0.12, 0.8);
    addBox(lib, root, timber, 2.4, 0.82, 1.45, 0.16, 0.32, 2.0, 0.7);
    addBox(lib, root, timber, 8.05, 0.82, 1.45, 0.16, 0.32, 2.0, 0.7);
    addCyl(lib, root, steel, 2.28, 0.98, 1.9, 0.11, 0.26, 10, 'x');
    addCyl(lib, root, steel, 2.28, 0.98, 3.0, 0.11, 0.26, 10, 'x');

    addBox(lib, root, timber, 2.7, 1.12, 1.35, 5.15, 0.08, 2.25, 0.8);
    addBox(lib, root, timber, 2.7, 1.2, 1.35, 5.15, 1.45, 0.08, 0.7);
    addBox(lib, root, timber, 2.7, 1.2, 3.52, 1.5, 1.45, 0.08, 0.7);
    addBox(lib, root, timber, 5.55, 1.2, 3.52, 2.3, 1.45, 0.08, 0.7);
    addBox(lib, root, timber, 2.7, 2.35, 3.52, 5.15, 0.3, 0.08, 0.7);
    addBox(lib, root, timber, 2.7, 1.2, 1.35, 0.08, 1.45, 2.25, 0.7);
    addBox(lib, root, dark, 4.15, 1.48, 1.3, 0.08, 0.72, 0.06);
    addBox(lib, root, dark, 5.15, 1.48, 1.3, 0.08, 0.72, 0.06);
    addBox(lib, root, dark, 4.15, 1.4, 1.3, 1.08, 0.08, 0.06);
    addBox(lib, root, dark, 4.15, 2.2, 1.3, 1.08, 0.08, 0.06);
    addBox(lib, root, glass, 4.23, 1.48, 1.31, 0.92, 0.72, 0.02);
    addBox(lib, root, soot, 4.3, 1.22, 1.5, 0.8, 0.7, 0.9);
    for (let i = 0; i < 6; i += 1) {
      addBox(lib, root, dark, 2.95 + i * 0.78, 1.22, 1.28, 0.03, 1.4, 0.02);
    }

    const door = new THREE.Mesh(lib.track(worldUvBox(0.06, 1.5, 0.68, 0.55)), timber);
    door.position.set(6.55, 1.95, 3.62);
    door.rotation.y = -0.6;
    door.castShadow = true;
    door.receiveShadow = true;
    root.add(door);

    slopeZ(lib, root, roof, 2.5, 5.55, 0.06, 2.62, 1.15, 3.18, 2.48);
    slopeZ(lib, root, roof, 2.5, 5.55, 0.06, 3.18, 2.48, 2.62, 3.82);
    addBox(lib, root, dark, 2.5, 3.12, 2.4, 5.55, 0.08, 0.12);
    addCyl(lib, root, pipe, 6.4, 3.55, 2.46, 0.07, 0.7, 8, 'y');
    addCyl(lib, root, pipe, 6.4, 3.92, 2.46, 0.11, 0.06, 8, 'y');
    addBox(lib, root, soot, 6.15, 3.16, 2.28, 0.5, 0.04, 0.4);
    addCyl(lib, root, pipe, 6.4, 2.15, 2.15, 0.05, 0.85, 8, 'y');
    addBox(lib, root, steel, 6.15, 1.22, 1.85, 0.5, 0.55, 0.42);

    addBox(lib, root, timber, 7.85, 1.12, 1.4, 1.45, 0.08, 2.15, 0.7);
    addBox(lib, root, dark, 7.9, 1.2, 1.42, 0.06, 0.95, 0.06);
    addBox(lib, root, dark, 7.9, 1.2, 3.48, 0.06, 0.95, 0.06);
    addBox(lib, root, dark, 9.15, 1.2, 1.42, 0.06, 0.95, 0.06);
    addBox(lib, root, dark, 9.15, 1.2, 3.48, 0.06, 0.95, 0.06);
    addBox(lib, root, steel, 7.9, 2.02, 1.4, 1.32, 0.04, 0.05);
    addBox(lib, root, steel, 7.9, 2.02, 3.5, 1.32, 0.04, 0.05);
    addBox(lib, root, steel, 9.15, 1.2, 1.45, 0.05, 0.86, 2.05);
    addBox(lib, root, steel, 7.95, 1.55, 1.42, 1.2, 0.035, 0.04);
    addBox(lib, root, steel, 7.95, 1.55, 3.5, 1.2, 0.035, 0.04);
    addBox(lib, root, timber, 9.05, 0.82, 1.5, 0.18, 0.34, 1.95, 0.7);
    addCyl(lib, root, steel, 9.28, 0.98, 1.95, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 9.28, 0.98, 2.95, 0.1, 0.24, 10, 'x');
    addBox(lib, root, dark, 9.12, 1.55, 2.25, 0.12, 0.28, 0.16);
    const lens = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 12, 8)), lamp);
    lens.position.set(9.24, 1.7, 2.33);
    lens.castShadow = true;
    root.add(lens);

    addBox(lib, root, timber, 8.35, 0.08, 3.85, 0.55, 0.08, 0.4, 0.5);
    addBox(lib, root, timber, 8.4, 0.28, 3.9, 0.48, 0.08, 0.36, 0.5);
    addBox(lib, root, timber, 8.45, 0.52, 3.95, 0.4, 0.08, 0.32, 0.5);
    addBox(lib, root, timber, 8.5, 0.78, 4.0, 0.36, 0.08, 0.28, 0.5);

    clump(lib, root, weed, 0.4, 0.4, 0.3);
    clump(lib, root, weed, 10.8, 0.45, 0.38);
    clump(lib, root, weed, 1.1, 4.35, 0.26);
    clump(lib, root, weed, 10.4, 4.4, 0.34);
    return root;
  },
};
