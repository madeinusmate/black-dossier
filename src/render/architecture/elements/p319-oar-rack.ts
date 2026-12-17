import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p319-oar-rack',
  name: 'Oar rack',
  place: 'Venice',
  footprint: { w: 5, d: 2.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const rack = lib.color('#4a3422', { roughness: 0.84 });
    const shaftMat = lib.color('#ead8bc', { roughness: 0.72 });
    const shaftAlt = lib.color('#f4e6cc', { roughness: 0.68 });
    const bladeMat = lib.color('#f7f1e4', { roughness: 0.6 });
    const bladeWorn = lib.color('#e4d2b4', { roughness: 0.75 });
    const strap = lib.color('#6e4a2c', { roughness: 0.8 });

    box(lib, group, rack, 0.62, 0.22, 1.45, 2.12, 0, 0.32, 0.3);
    box(lib, group, rack, 0.08, 0.48, 0.08, 2.14, 0.22, 0.36, 0.15);
    box(lib, group, rack, 0.08, 0.48, 0.08, 2.64, 0.22, 0.36, 0.15);
    box(lib, group, rack, 0.08, 0.48, 0.08, 2.14, 0.22, 1.62, 0.15);
    box(lib, group, rack, 0.08, 0.48, 0.08, 2.64, 0.22, 1.62, 0.15);
    box(lib, group, strap, 0.5, 0.03, 0.04, 2.18, 0.2, 0.55, 0.1);
    box(lib, group, strap, 0.5, 0.03, 0.04, 2.18, 0.2, 1.45, 0.1);

    const hx = 2.42;
    const hy = 0.2;
    const specs = [
      { ang: -0.5, len: 3.45, z: 0.5 },
      { ang: -0.33, len: 2.72, z: 0.68 },
      { ang: -0.16, len: 3.9, z: 0.86 },
      { ang: 0.02, len: 3.15, z: 1.04 },
      { ang: 0.18, len: 3.72, z: 1.2 },
      { ang: 0.34, len: 2.82, z: 1.36 },
      { ang: 0.5, len: 3.48, z: 1.52 },
    ];
    specs.forEach((spec, i) => {
      const tx = hx + Math.sin(spec.ang) * spec.len;
      const ty = hy + Math.cos(spec.ang) * spec.len;
      const tz = spec.z;
      const dx = tx - hx;
      const dy = ty - hy;
      const dz = tz - spec.z;
      const len = Math.hypot(dx, dy, dz);
      const shaft = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.016, 0.022, len, 6)),
        i % 2 === 0 ? shaftMat : shaftAlt,
      );
      shaft.position.set((hx + tx) / 2, (hy + ty) / 2, (spec.z + tz) / 2);
      shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(shaft);
      const bl = 0.42 + (i % 3) * 0.04;
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.012, bl, 0.14, 0.2)), i % 2 === 0 ? bladeMat : bladeWorn);
      blade.quaternion.copy(shaft.quaternion);
      blade.position.set(tx + (dx / len) * (bl / 2), ty + (dy / len) * (bl / 2), tz + (dz / len) * (bl / 2));
      group.add(blade);
    });
    return group;
  },
};
