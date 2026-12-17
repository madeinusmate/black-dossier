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
  tile = 0.45,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBar = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  len: number,
  axis: 'x' | 'y' | 'z',
  r = 0.014,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p174-rebar-footing',
  name: 'Rebar footing',
  place: 'Syria pump station',
  footprint: { w: 6.2, d: 6.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const damp = lib.color('#c4ae84', { roughness: 0.96 });
    const berm = lib.color('#d9c49a', { roughness: 0.97 });
    const rust = lib.color('#8a4528', { roughness: 0.72, metalness: 0.45 });
    const rustDark = lib.color('#5c3018', { roughness: 0.8, metalness: 0.35 });
    const ply = lib.color('#d2c09a', { roughness: 0.86 });
    const plyEdge = lib.color('#a89068', { roughness: 0.9 });
    const pegMat = lib.color('#c4a36a', { roughness: 0.84 });
    const stringMat = lib.color('#f3efe4', { roughness: 0.7 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 5.9, 0.05, 5.65, 0.8);
    addBox(lib, group, damp, 1.45, 0.02, 1.3, 3.05, 0.04, 3.0, 0.5);

    addBox(lib, group, berm, 1.15, 0.05, 0.75, 3.65, 0.38, 0.55, 0.5);
    addBox(lib, group, berm, 1.15, 0.05, 4.3, 3.65, 0.38, 0.55, 0.5);
    addBox(lib, group, berm, 0.85, 0.05, 1.3, 0.6, 0.38, 3.0, 0.5);
    addBox(lib, group, berm, 4.5, 0.05, 1.3, 0.6, 0.38, 3.0, 0.5);

    const xs = [1.75, 2.55, 3.35, 4.15];
    const zs = [1.6, 2.4, 3.2, 4.0];
    for (const x of xs) {
      for (const z of zs) {
        addBar(lib, group, rust, x, 0.66, z, 1.2, 'y', 0.015);
        addBar(lib, group, rustDark, x + 0.07, 1.22, z, 0.16, 'x', 0.012);
      }
    }
    for (const z of zs) {
      addBar(lib, group, rustDark, 2.95, 0.32, z, 2.55, 'x', 0.011);
      addBar(lib, group, rust, 2.95, 0.9, z, 2.55, 'x', 0.012);
    }
    for (const x of xs) {
      addBar(lib, group, rustDark, x, 0.32, 2.8, 2.55, 'z', 0.011);
      addBar(lib, group, rust, x, 0.9, 2.8, 2.55, 'z', 0.012);
    }

    const sheet = new THREE.Mesh(lib.track(worldUvBox(1.15, 1.55, 0.028, 0.35)), ply);
    sheet.position.set(2.7, 0.82, 5.05);
    sheet.rotation.x = -0.28;
    group.add(sheet);
    addBox(lib, group, plyEdge, 2.15, 0.12, 4.92, 1.12, 0.035, 0.02, 0.2);
    addBox(lib, group, pegMat, 4.55, 0.05, 4.55, 0.08, 0.7, 0.9, 0.2);

    const pegGeo = lib.track(new THREE.CylinderGeometry(0.025, 0.02, 0.95, 6));
    const pegA = new THREE.Mesh(pegGeo, pegMat);
    pegA.position.set(1.55, 0.5, 4.72);
    group.add(pegA);
    const pegB = new THREE.Mesh(pegGeo, pegMat);
    pegB.position.set(4.35, 0.5, 4.72);
    group.add(pegB);
    const line = new THREE.Mesh(lib.track(new THREE.BoxGeometry(2.8, 0.012, 0.012)), stringMat);
    line.position.set(2.95, 0.9, 4.72);
    group.add(line);

    const spareA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 1.15, 6)), rust);
    spareA.rotation.z = Math.PI / 2;
    spareA.rotation.y = 0.18;
    spareA.position.set(1.15, 0.09, 0.85);
    group.add(spareA);
    const spareB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 6)), rustDark);
    spareB.rotation.z = Math.PI / 2;
    spareB.rotation.y = -0.22;
    spareB.position.set(1.35, 0.12, 1.15);
    group.add(spareB);

    return group;
  },
};
