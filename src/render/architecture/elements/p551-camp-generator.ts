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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  rotX = 0,
  rotZ = 0,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rotX;
  mesh.rotation.z = rotZ;
  mesh.castShadow = true;
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.1)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p551-camp-generator',
  name: 'Camp generator',
  place: 'Panmunjom',
  footprint: { w: 4.8, d: 2.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#6b4e36', roughness: 0.98 });
    const olive = lib.color('#5c6438', { roughness: 0.62, metalness: 0.18 });
    const oliveDark = lib.color('#3e4428', { roughness: 0.7, metalness: 0.14 });
    const steel = lib.color('#8a9094', { roughness: 0.38, metalness: 0.62 });
    const tire = lib.color('#1a1c1e', { roughness: 0.88 });
    const hub = lib.color('#c5c8cc', { roughness: 0.3, metalness: 0.72 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const wire = lib.color('#141414', { roughness: 0.45, metalness: 0.32 });
    const strap = lib.color('#6a7044', { roughness: 0.9 });

    addBox(lib, group, mud, 0, 0, 0, 4.8, 0.035, 2.9, 0.8);
    addBox(lib, group, oliveDark, 1.5, 0.32, 0.85, 2.2, 0.08, 1.15, 0.4);
    addBox(lib, group, olive, 1.58, 0.4, 0.92, 2.05, 0.72, 1.02, 0.45);
    addBox(lib, group, oliveDark, 1.64, 1.12, 0.98, 1.92, 0.05, 0.9, 0.3);
    addBox(lib, group, steel, 1.85, 1.17, 1.2, 0.48, 0.03, 0.28, 0.12);
    for (let i = 0; i < 6; i++) {
      addBox(lib, group, oliveDark, 1.82 + i * 0.16, 0.58, 1.93, 0.09, 0.32, 0.025, 0.1);
    }
    addBox(lib, group, steel, 3.62, 0.55, 1.18, 0.035, 0.34, 0.4, 0.12);
    addBox(lib, group, oliveDark, 3.65, 0.66, 1.28, 0.02, 0.07, 0.07, 0.06);
    addBox(lib, group, oliveDark, 3.65, 0.8, 1.4, 0.02, 0.05, 0.05, 0.05);
    addCyl(lib, group, steel, 2.35, 1.24, 1.25, 0.035, 0.16, 8);
    addCyl(lib, group, steel, 2.35, 1.33, 1.25, 0.05, 0.025, 8);

    addBox(lib, group, steel, 0.42, 0.34, 1.32, 1.12, 0.06, 0.08, 0.12);
    const hitch = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.065, 0.012, 6, 10)), steel);
    hitch.position.set(0.4, 0.37, 1.36);
    hitch.rotation.y = Math.PI / 2;
    hitch.castShadow = true;
    group.add(hitch);

    for (const z of [0.7, 2.12]) {
      addCyl(lib, group, tire, 3.05, 0.3, z, 0.27, 0.15, 12, Math.PI / 2);
      addCyl(lib, group, hub, 3.05, 0.3, z, 0.08, 0.16, 8, Math.PI / 2);
      addBox(lib, group, timber, 2.66, 0.035, z - 0.09, 0.18, 0.1, 0.18, 0.2);
    }

    addBox(lib, group, olive, 0.55, 0.035, 1.88, 0.2, 0.4, 0.32, 0.2);
    addBox(lib, group, oliveDark, 0.58, 0.42, 1.96, 0.14, 0.03, 0.05, 0.08);
    addBox(lib, group, oliveDark, 0.6, 0.37, 1.97, 0.02, 0.06, 0.02, 0.05);
    addBox(lib, group, oliveDark, 0.7, 0.37, 1.97, 0.02, 0.06, 0.02, 0.05);
    addBox(lib, group, steel, 0.62, 0.43, 2.06, 0.045, 0.028, 0.045, 0.06);
    addBox(lib, group, strap, 0.56, 0.2, 1.9, 0.03, 0.16, 0.28, 0.1);
    addBox(lib, group, oliveDark, 0.57, 0.14, 1.9, 0.16, 0.012, 0.28, 0.08);
    addBox(lib, group, oliveDark, 0.57, 0.24, 1.9, 0.16, 0.012, 0.28, 0.08);

    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.13, 0.012, 6, 14)), wire);
    coil.position.set(4.2, 0.055, 2.32);
    coil.rotation.x = Math.PI / 2;
    coil.receiveShadow = true;
    group.add(coil);
    addSpan(lib, group, wire, 3.65, 0.72, 1.4, 3.95, 0.08, 2.15, 0.014);
    addSpan(lib, group, wire, 3.95, 0.08, 2.15, 4.2, 0.06, 2.32, 0.014);
    addSpan(lib, group, wire, 4.32, 0.05, 2.32, 4.62, 0.045, 2.55, 0.012);

    return group;
  },
};
