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

const span = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dy, dz), 6)), mat);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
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
  addBox(lib, parent, mat, x, 0.05, z, 0.04, h, 0.03);
  addBox(lib, parent, mat, x + 0.06, 0.05, z + 0.04, 0.03, h * 0.6, 0.025);
};

export const element: ArchitectureElement = {
  id: 'p460-coupling-rack',
  name: 'Coupling rack',
  place: 'Chop gauge yard',
  footprint: { w: 3.8, d: 1.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6a5140', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.93 });
    const iron = lib.color('#1a1c1e', { roughness: 0.38, metalness: 0.72 });
    const grease = lib.color('#2a2418', { roughness: 0.22, metalness: 0.18 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });

    addBox(lib, root, cinder, 0, 0, 0, 3.8, 0.05, 1.8, 1.2);
    addBox(lib, root, dust, 0.5, 0.05, 1.15, 2.4, 0.008, 0.4);

    addBox(lib, root, dark, 0.28, 0.05, 0.48, 0.12, 1.7, 0.12, 0.5);
    addBox(lib, root, dark, 3.35, 0.05, 0.48, 0.12, 1.7, 0.12, 0.5);
    addBox(lib, root, timber, 0.38, 0.85, 0.52, 2.95, 1.05, 0.08, 0.7);
    addBox(lib, root, dark, 0.36, 1.78, 0.48, 3.05, 0.1, 0.14, 0.5);
    addBox(lib, root, dark, 0.36, 0.78, 0.5, 3.05, 0.08, 0.1, 0.5);

    for (let i = 0; i < 5; i += 1) {
      const x = 0.72 + i * 0.5;
      addCyl(lib, root, iron, x, 1.72, 0.62, 0.028, 0.14, 8, 'z');
      addCyl(lib, root, iron, x, 1.52, 0.74, 0.04, 0.18, 8, 'y');
      addCyl(lib, root, iron, x, 1.32, 0.74, 0.025, 0.2, 8, 'y');
      addBox(lib, root, iron, x - 0.09, 1.28, 0.7, 0.18, 0.028, 0.03);
      addBox(lib, root, iron, x - 0.025, 1.05, 0.71, 0.05, 0.18, 0.04);
      span(lib, root, iron, x, 1.05, 0.74, x + 0.12, 0.9, 0.74, 0.018);
      addBox(lib, root, grease, x - 0.04, 1.18, 0.6, 0.08, 0.16, 0.012);
    }

    addCyl(lib, root, iron, 3.15, 1.7, 0.66, 0.03, 0.12, 8, 'z');
    for (let i = 0; i < 9; i += 1) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.05, 0.014, 6, 8)), iron);
      link.position.set(3.15, 1.52 - i * 0.085, 0.78);
      if (i % 2 === 0) link.rotation.y = Math.PI / 2;
      link.castShadow = true;
      link.receiveShadow = true;
      root.add(link);
    }

    addBox(lib, root, grease, 0.7, 0.05, 0.85, 0.35, 0.012, 0.2);
    addBox(lib, root, grease, 1.7, 0.05, 0.9, 0.5, 0.01, 0.28);
    addBox(lib, root, grease, 2.6, 0.05, 0.82, 0.4, 0.014, 0.22);
    addBox(lib, root, grease, 1.15, 1.4, 0.58, 0.12, 0.2, 0.01);
    addBox(lib, root, grease, 2.15, 1.35, 0.58, 0.1, 0.28, 0.01);

    clump(lib, root, weed, 0.15, 1.35, 0.22);
    clump(lib, root, weed, 3.45, 1.4, 0.26);
    return root;
  },
};
