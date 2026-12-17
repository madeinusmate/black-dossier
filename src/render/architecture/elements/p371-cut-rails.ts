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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p371-cut-rails',
  name: 'Cut rails',
  place: 'Bornholmer',
  footprint: { w: 8.6, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const settA = lib.standard('cobble', { tint: '#9a958c', roughness: 0.96 });
    const settB = lib.standard('cobble', { tint: '#7d786f', roughness: 0.97 });
    const settC = lib.standard('rock', { tint: '#6e6a62', roughness: 0.95 });
    const rail = lib.color('#6e7378', { roughness: 0.34, metalness: 0.78 });
    const weld = lib.color('#fff1c8', { roughness: 0.28, metalness: 0.45, emissive: '#ffb45a', emissiveIntensity: 0.55 });
    const concrete = lib.standard('concrete', { tint: '#8d8982', roughness: 0.94 });
    const ghost = lib.color('#5c4034', { roughness: 0.88, metalness: 0.35 });
    const scar = lib.color('#3a3834', { roughness: 0.95 });

    const sett = lib.track(worldUvBox(0.3, 0.08, 0.2, 0.28));
    for (let x = 0.12; x <= 8.15; x += 0.34) {
      for (let z = 0.12; z <= 3.42; z += 0.24) {
        const pick = (x * 3 + z * 7) % 3;
        const mat = pick < 1 ? settA : pick < 2 ? settB : settC;
        const mesh = new THREE.Mesh(sett, mat);
        mesh.position.set(x + 0.15, 0.04, z + 0.1);
        group.add(mesh);
      }
    }

    const layRail = (z: number): void => {
      addBox(lib, group, rail, 0.18, 0.08, z, 4.72, 0.055, 0.028, 0.2);
      addBox(lib, group, rail, 0.18, 0.125, z - 0.026, 4.72, 0.038, 0.08, 0.2);
      addBox(lib, group, weld, 4.78, 0.09, z - 0.05, 0.26, 0.1, 0.16, 0.12);
      addBox(lib, group, weld, 4.86, 0.16, z - 0.02, 0.12, 0.05, 0.09, 0.1);
      addBox(lib, group, weld, 4.7, 0.1, z + 0.02, 0.1, 0.045, 0.06, 0.08);
    };
    layRail(1.22);
    layRail(2.52);

    addBox(lib, group, concrete, 5.22, 0.06, 0.48, 1.72, 0.46, 2.72, 0.55);
    addBox(lib, group, concrete, 5.35, 0.52, 0.7, 1.46, 0.08, 2.28, 0.4);
    addBox(lib, group, scar, 5.2, 0.14, 1.12, 0.06, 0.16, 0.22, 0.1);
    addBox(lib, group, scar, 5.2, 0.14, 2.4, 0.06, 0.16, 0.22, 0.1);
    addBox(lib, group, weld, 5.18, 0.18, 1.16, 0.05, 0.08, 0.14, 0.08);
    addBox(lib, group, weld, 5.18, 0.18, 2.44, 0.05, 0.08, 0.14, 0.08);

    const ghostRun = (z: number): void => {
      addBox(lib, group, ghost, 7.08, 0.08, z, 0.55, 0.025, 0.07, 0.15);
      addBox(lib, group, ghost, 7.78, 0.08, z + 0.02, 0.42, 0.025, 0.06, 0.12);
      addBox(lib, group, scar, 7.7, 0.078, z - 0.04, 0.7, 0.02, 0.16, 0.2);
    };
    ghostRun(1.2);
    ghostRun(2.5);

    addBox(lib, group, settB, 6.95, 0.1, 0.85, 0.28, 0.1, 0.18, 0.25);
    addBox(lib, group, settC, 7.55, 0.11, 2.95, 0.26, 0.11, 0.18, 0.25);
    addBox(lib, group, settA, 4.55, 0.1, 0.35, 0.24, 0.09, 0.16, 0.22);

    return group;
  },
};
