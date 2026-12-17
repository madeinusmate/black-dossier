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
  addBox(lib, parent, mat, x, 0.05, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.05, z + 0.05, 0.035, h * 0.7, 0.03);
  addBox(lib, parent, mat, x - 0.02, 0.05, z + 0.08, 0.03, h * 0.45, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p446-seal-desk',
  name: 'Seal desk',
  place: 'Chop gauge yard',
  footprint: { w: 5, d: 3.9 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6a5140', roughness: 0.9 });
    const dark = lib.standard('planks', { tint: '#3a2c22', roughness: 0.94 });
    const roof = lib.standard('corrugated', { tint: '#6a6560', roughness: 0.78, metalness: 0.32 });
    const steel = lib.color('#5c6166', { roughness: 0.42, metalness: 0.62 });
    const lead = lib.color('#9aa0a4', { roughness: 0.38, metalness: 0.62 });
    const leadCore = lib.color('#6e7378', { roughness: 0.5, metalness: 0.5 });
    const hemp = lib.color('#c2b07a', { roughness: 0.9 });
    const bulb = lib.color('#ffe2b0', { roughness: 0.28, emissive: '#ffb040', emissiveIntensity: 1.15 });
    const weed = lib.standard('foliage', { tint: '#6a6834', roughness: 0.97 });
    const shadeMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#8a877e',
        roughness: 0.48,
        metalness: 0.5,
        side: THREE.DoubleSide,
      }),
    );

    addBox(lib, root, cinder, 0, 0, 0, 5, 0.05, 3.9, 1.4);
    addBox(lib, root, dust, 1.1, 0.05, 0.7, 2.4, 0.012, 1.5);
    addBox(lib, root, dust, 3.5, 0.05, 2.4, 1.1, 0.01, 0.9);

    addBox(lib, root, dark, 0.8, 0.05, 0.5, 2.85, 1.95, 0.08, 0.8);
    addBox(lib, root, timber, 0.8, 0.05, 0.5, 0.08, 1.95, 1.85, 0.8);
    addBox(lib, root, timber, 3.57, 0.05, 0.5, 0.08, 1.95, 1.85, 0.8);
    addBox(lib, root, dark, 0.8, 1.78, 2.27, 2.85, 0.22, 0.08, 0.7);
    addBox(lib, root, timber, 0.8, 0.05, 2.27, 0.1, 1.95, 0.1, 0.5);
    addBox(lib, root, timber, 3.55, 0.05, 2.27, 0.1, 1.95, 0.1, 0.5);
    addBox(lib, root, roof, 0.62, 2.02, 0.32, 3.2, 0.06, 2.15, 0.7);
    addBox(lib, root, dark, 0.62, 1.96, 0.32, 3.2, 0.06, 0.08);
    addBox(lib, root, dark, 0.62, 1.96, 2.39, 3.2, 0.06, 0.08);

    addBox(lib, root, timber, 1.15, 0.74, 0.78, 2.05, 0.06, 0.82, 0.7);
    addBox(lib, root, dark, 1.15, 0.62, 0.78, 2.05, 0.12, 0.06);
    addBox(lib, root, dark, 1.2, 0.05, 0.82, 0.07, 0.69, 0.07);
    addBox(lib, root, dark, 3.08, 0.05, 0.82, 0.07, 0.69, 0.07);
    addBox(lib, root, dark, 1.2, 0.05, 1.48, 0.07, 0.69, 0.07);
    addBox(lib, root, dark, 3.08, 0.05, 1.48, 0.07, 0.69, 0.07);

    addBox(lib, root, dark, 1.85, 0.05, 2.45, 0.08, 0.46, 0.08);
    addBox(lib, root, dark, 2.45, 0.05, 2.45, 0.08, 0.46, 0.08);
    addBox(lib, root, dark, 1.85, 0.05, 2.85, 0.08, 0.46, 0.08);
    addBox(lib, root, dark, 2.45, 0.05, 2.85, 0.08, 0.46, 0.08);
    addBox(lib, root, timber, 1.78, 0.51, 2.38, 0.82, 0.05, 0.55, 0.6);

    addCyl(lib, root, steel, 2.2, 1.84, 1.22, 0.012, 0.36, 6, 'y');
    const shade = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.16, 0.14, 12, 1, true)), shadeMat);
    shade.position.set(2.2, 1.52, 1.22);
    shade.castShadow = true;
    root.add(shade);
    addCyl(lib, root, roof, 2.2, 1.6, 1.22, 0.065, 0.012, 10, 'y');
    const bulbMesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.045, 10, 8)), bulb);
    bulbMesh.position.set(2.2, 1.48, 1.22);
    root.add(bulbMesh);

    addBox(lib, root, dark, 1.95, 0.8, 1.05, 0.28, 0.008, 0.22);
    addCyl(lib, root, lead, 2.09, 0.818, 1.16, 0.09, 0.016, 16, 'y');
    addCyl(lib, root, leadCore, 2.09, 0.828, 1.16, 0.045, 0.012, 12, 'y');
    addCyl(lib, root, hemp, 1.72, 0.82, 1.28, 0.035, 0.028, 10, 'y');
    span(lib, root, hemp, 1.72, 0.83, 1.28, 2.0, 0.84, 1.16, 0.008);
    span(lib, root, hemp, 2.0, 0.84, 1.16, 2.28, 0.825, 1.16, 0.008);
    span(lib, root, steel, 2.55, 0.81, 1.02, 2.18, 0.83, 1.14, 0.012);
    span(lib, root, steel, 2.62, 0.81, 1.32, 2.2, 0.83, 1.18, 0.012);
    addCyl(lib, root, steel, 2.36, 0.84, 1.16, 0.018, 0.04, 6, 'y');

    clump(lib, root, weed, 0.25, 0.25, 0.32);
    clump(lib, root, weed, 4.4, 0.3, 0.4);
    clump(lib, root, weed, 4.5, 3.3, 0.28);
    clump(lib, root, weed, 0.3, 3.25, 0.36);
    return root;
  },
};
