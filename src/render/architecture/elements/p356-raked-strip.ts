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
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p356-raked-strip',
  name: 'Raked strip',
  place: 'Bornholmer',
  footprint: { w: 9.4, d: 7.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const soil = lib.standard('dirt', { tint: '#5a4834', roughness: 0.98 });
    const grit = lib.standard('dirt', { tint: '#7d6a50', roughness: 0.97 });
    const curb = lib.standard('concrete', { tint: '#8e8a82', roughness: 0.94 });
    const sand = lib.color('#e4d5ae', { roughness: 0.95 });
    const ridge = lib.color('#f4ead0', { roughness: 0.9 });
    const press = lib.color('#b49a72', { roughness: 1 });

    addBox(lib, group, soil, 0, 0, 0, 9.4, 0.035, 7.5, 0.8);
    addBox(lib, group, grit, 0.2, 0.03, 0.15, 9.0, 0.025, 0.55, 0.45);
    addBox(lib, group, grit, 0.2, 0.03, 6.85, 9.0, 0.025, 0.5, 0.45);
    addBox(lib, group, curb, 0.35, 0.03, 0.72, 8.7, 0.08, 0.1, 0.4);
    addBox(lib, group, curb, 0.35, 0.03, 6.72, 8.7, 0.08, 0.1, 0.4);
    addBox(lib, group, sand, 0.5, 0.04, 0.85, 8.4, 0.035, 6.0, 0.55);

    const gapX0 = 4.3;
    const gapX1 = 5.25;
    const gapZ0 = 3.2;
    const gapZ1 = 4.15;
    for (let z = 1.02; z < 6.7; z += 0.145) {
      const crosses = z + 0.04 > gapZ0 && z < gapZ1;
      if (!crosses) {
        addBox(lib, group, ridge, 0.65, 0.075, z, 8.05, 0.014, 0.04, 0.3);
      } else {
        addBox(lib, group, ridge, 0.65, 0.075, z, gapX0 - 0.65, 0.014, 0.04, 0.3);
        addBox(lib, group, ridge, gapX1, 0.075, z, 8.7 - gapX1, 0.014, 0.04, 0.3);
      }
    }

    const boot = new THREE.Group();
    addBox(lib, boot, press, 0, 0, 0, 0.085, 0.012, 0.075, 0.1);
    addBox(lib, boot, press, 0.015, 0, 0.065, 0.1, 0.01, 0.2, 0.1);
    addBox(lib, boot, press, 0.025, 0, 0.255, 0.026, 0.01, 0.032, 0.08);
    addBox(lib, boot, press, 0.058, 0, 0.26, 0.024, 0.01, 0.03, 0.08);
    addBox(lib, boot, press, 0.088, 0, 0.25, 0.02, 0.01, 0.026, 0.08);
    boot.position.set(4.48, 0.073, 3.32);
    boot.rotation.y = 0.38;
    group.add(boot);

    return group;
  },
};
