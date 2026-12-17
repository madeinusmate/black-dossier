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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p263-kerosene-tins',
  name: 'Kerosene tins',
  place: 'Hong Kong harbour',
  footprint: { w: 5.2, d: 1.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6e726e', roughness: 0.92 });
    const stain = lib.color('#3a2c22', { roughness: 0.96 });
    const rust = lib.color('#a84e28', { roughness: 0.74, metalness: 0.42 });
    const salt = lib.color('#e4e0d4', { roughness: 0.88 });
    const redFunnel = lib.color('#c4231a', { roughness: 0.46 });
    const dark = lib.color('#1a1c18', { roughness: 0.8 });
    const wire = lib.color('#8a9094', { roughness: 0.35, metalness: 0.7 });
    const bodies = [
      lib.color('#8d2e28', { roughness: 0.48, metalness: 0.35 }),
      lib.color('#1e4a38', { roughness: 0.5, metalness: 0.32 }),
      lib.color('#8a6828', { roughness: 0.52, metalness: 0.3 }),
      lib.color('#6e5438', { roughness: 0.62, metalness: 0.28 }),
      lib.color('#7a3030', { roughness: 0.55, metalness: 0.34 }),
    ];
    const labels = [
      lib.color('#e6c84a', { roughness: 0.62 }),
      lib.color('#efe6d2', { roughness: 0.7 }),
      lib.color('#c4493a', { roughness: 0.58 }),
      lib.color('#d7d2c6', { roughness: 0.66 }),
      lib.color('#f2efe6', { roughness: 0.64 }),
    ];

    addBox(lib, group, concrete, 0.1, 0, 0.15, 4.95, 0.045, 1.5, 0.7);
    addBox(lib, group, stain, 2.55, 0.04, 0.35, 0.85, 0.02, 0.7, 0.3);
    addBox(lib, group, stain, 3.15, 0.04, 1.05, 0.35, 0.025, 0.28, 0.2);

    const xs = [0.28, 1.02, 1.76, 2.5, 3.55];
    for (let i = 0; i < 5; i++) {
      const x = xs[i] ?? 0;
      const open = i === 3;
      const h = i === 4 ? 0.4 : 0.48;
      if (open) {
        addBox(lib, group, bodies[i] ?? dark, x, 0.05, 0.48, 0.48, 0.06, 0.48, 0.25);
        addBox(lib, group, bodies[i] ?? dark, x, 0.11, 0.48, 0.04, 0.36, 0.48, 0.25);
        addBox(lib, group, bodies[i] ?? dark, x + 0.44, 0.11, 0.48, 0.04, 0.36, 0.48, 0.25);
        addBox(lib, group, bodies[i] ?? dark, x, 0.11, 0.48, 0.48, 0.36, 0.04, 0.25);
        addBox(lib, group, bodies[i] ?? dark, x, 0.11, 0.92, 0.48, 0.36, 0.04, 0.25);
        addBox(lib, group, dark, x + 0.06, 0.11, 0.54, 0.36, 0.04, 0.36, 0.2);
        addBox(lib, group, rust, x + 0.04, 0.4, 0.5, 0.12, 0.06, 0.08, 0.15);
      } else {
        addBox(lib, group, bodies[i] ?? dark, x, 0.05, 0.48, 0.48, h, 0.48, 0.3);
        addBox(lib, group, labels[i] ?? salt, x + 0.06, 0.16, 0.45, 0.36, 0.16, 0.025, 0.15);
        addBox(lib, group, i === 2 ? salt : rust, x + 0.14, 0.2, 0.44, 0.12, 0.08, 0.02, 0.1);
        addBox(lib, group, wire, x + 0.16, 0.05 + h, 0.58, 0.16, 0.045, 0.28, 0.12);
      }
    }

    addBox(lib, group, salt, 3.62, 0.4, 0.5, 0.1, 0.05, 0.1, 0.1);

    const lid = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.03, 0.42, 0.2)), bodies[3] ?? dark);
    lid.position.set(3.15, 0.24, 0.78);
    lid.rotation.z = 0.7;
    lid.rotation.y = 0.25;
    group.add(lid);
    addBox(lib, group, labels[3] ?? salt, 3.02, 0.2, 0.62, 0.16, 0.02, 0.12, 0.1);

    const funnel = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.09, 0.24, 8)), redFunnel);
    funnel.rotation.x = Math.PI;
    funnel.position.set(2.74, 0.58, 0.72);
    group.add(funnel);
    addBox(lib, group, redFunnel, 2.7, 0.68, 0.68, 0.08, 0.06, 0.08, 0.1);

    return group;
  },
};
