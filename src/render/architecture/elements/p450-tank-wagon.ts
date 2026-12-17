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

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.05, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.05, 0.03, h * 0.62, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p450-tank-wagon',
  name: 'Tank wagon',
  place: 'Chop gauge yard',
  footprint: { w: 14.5, d: 4.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const sleeper = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#5a4636', roughness: 0.9 });
    const rail = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.4, metalness: 0.62 });
    const tank = lib.color('#a7abb0', { roughness: 0.46, metalness: 0.55 });
    const band = lib.color('#6e7378', { roughness: 0.42, metalness: 0.6 });
    const rust = lib.color('#8a4030', { roughness: 0.72, metalness: 0.35 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    const zL = 1.6;
    const zR = 3.0;
    addBox(lib, root, cinder, 0, 0, 0, 14.5, 0.05, 4.6, 1.5);
    addBox(lib, root, dust, 6.2, 0.05, 0.4, 2.4, 0.012, 0.7);
    for (let x = 0.4; x < 13.8; x += 0.7) {
      addBox(lib, root, sleeper, x, 0.06, zL - 0.5, 0.22, 0.1, zR - zL + 1.0, 0.9);
    }
    const addRail = (z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(13.5, 0.12, 0.07)), rail);
      mesh.position.set(7.15, 0.22, z);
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
      addCyl(lib, root, steel, x, 0.74, 2.3, 0.04, 1.25, 8, 'z');
    };
    axle(3.3);
    axle(10.6);

    addBox(lib, root, steel, 2.1, 0.96, 1.85, 9.8, 0.16, 0.1);
    addBox(lib, root, steel, 2.1, 0.96, 2.65, 9.8, 0.16, 0.1);
    addBox(lib, root, timber, 1.95, 0.82, 1.35, 0.16, 0.32, 1.9, 0.7);
    addBox(lib, root, timber, 11.9, 0.82, 1.35, 0.16, 0.32, 1.9, 0.7);
    addCyl(lib, root, steel, 1.78, 0.98, 1.75, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 1.78, 0.98, 2.85, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 12.2, 0.98, 1.75, 0.1, 0.24, 10, 'x');
    addCyl(lib, root, steel, 12.2, 0.98, 2.85, 0.1, 0.24, 10, 'x');

    addBox(lib, root, timber, 3.4, 1.05, 1.7, 0.7, 0.18, 1.2, 0.6);
    addBox(lib, root, timber, 6.5, 1.05, 1.7, 0.8, 0.2, 1.2, 0.6);
    addBox(lib, root, timber, 9.6, 1.05, 1.7, 0.7, 0.18, 1.2, 0.6);

    addCyl(lib, root, tank, 7.05, 2.02, 2.3, 0.92, 8.6, 20, 'x');
    addCyl(lib, root, band, 3.4, 2.02, 2.3, 0.95, 0.08, 16, 'x');
    addCyl(lib, root, band, 5.5, 2.02, 2.3, 0.95, 0.08, 16, 'x');
    addCyl(lib, root, band, 8.6, 2.02, 2.3, 0.95, 0.08, 16, 'x');
    addCyl(lib, root, band, 10.6, 2.02, 2.3, 0.95, 0.08, 16, 'x');
    addCyl(lib, root, tank, 2.75, 2.02, 2.3, 0.9, 0.06, 16, 'x');
    addCyl(lib, root, tank, 11.35, 2.02, 2.3, 0.9, 0.06, 16, 'x');

    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.36, 14, 10)), rust);
    dome.position.set(7.05, 2.78, 2.3);
    dome.castShadow = true;
    root.add(dome);
    addCyl(lib, root, rust, 7.05, 3.05, 2.3, 0.16, 0.06, 10, 'y');
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.18, 0.025, 6, 12)), steel);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(7.05, 3.08, 2.3);
    ring.castShadow = true;
    root.add(ring);

    addBox(lib, root, steel, 11.42, 0.9, 2.14, 0.05, 2.15, 0.05);
    addBox(lib, root, steel, 11.42, 0.9, 2.46, 0.05, 2.15, 0.05);
    for (let i = 0; i < 8; i += 1) {
      addBox(lib, root, steel, 11.4, 1.05 + i * 0.24, 2.16, 0.05, 0.03, 0.28);
    }
    addBox(lib, root, rust, 11.38, 2.85, 2.1, 0.08, 0.08, 0.4);

    clump(lib, root, weed, 0.3, 0.35, 0.3);
    clump(lib, root, weed, 13.5, 0.4, 0.36);
    clump(lib, root, weed, 13.6, 3.9, 0.28);
    clump(lib, root, weed, 0.4, 3.95, 0.24);
    return root;
  },
};
