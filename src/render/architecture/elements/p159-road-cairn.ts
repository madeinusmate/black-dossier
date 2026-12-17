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
  tile = 0.22,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p159-road-cairn',
  name: 'Road cairn',
  place: 'Syria pump station',
  footprint: { w: 2.3, d: 2.15 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const rock = lib.standard('rock', { tint: '#b7aa96', roughness: 0.96 });
    const rockMid = lib.color('#8a8074', { roughness: 0.95 });
    const rockDark = lib.color('#5e584e', { roughness: 0.97 });
    const rockPale = lib.color('#d2c6b0', { roughness: 0.94 });
    const rust = lib.color('#a85a32', { roughness: 0.78, metalness: 0.35 });
    const rustDark = lib.color('#6e3a24', { roughness: 0.84, metalness: 0.3 });

    addBox(lib, group, sand, 0.08, 0, 0.08, 2.12, 0.03, 1.95, 0.7);

    addBox(lib, group, rock, 0.55, 0.03, 0.55, 0.48, 0.22, 0.36, 0.18);
    addBox(lib, group, rockDark, 1.05, 0.03, 0.48, 0.42, 0.28, 0.4, 0.16);
    addBox(lib, group, rockMid, 0.72, 0.03, 0.95, 0.55, 0.18, 0.32, 0.16);
    addBox(lib, group, rockPale, 1.2, 0.03, 0.92, 0.38, 0.2, 0.42, 0.15);
    addBox(lib, group, rock, 0.85, 0.03, 1.25, 0.4, 0.16, 0.28, 0.14);

    addBox(lib, group, rockDark, 0.78, 0.24, 0.7, 0.46, 0.24, 0.34, 0.16);
    addBox(lib, group, rock, 1.15, 0.28, 0.62, 0.34, 0.2, 0.4, 0.14);
    addBox(lib, group, rockPale, 0.95, 0.22, 1.05, 0.4, 0.22, 0.3, 0.14);
    addBox(lib, group, rockMid, 0.7, 0.2, 0.95, 0.28, 0.26, 0.22, 0.12);

    addBox(lib, group, rock, 0.9, 0.46, 0.78, 0.36, 0.22, 0.32, 0.14);
    addBox(lib, group, rockDark, 1.12, 0.48, 0.95, 0.28, 0.24, 0.26, 0.12);
    addBox(lib, group, rockPale, 0.82, 0.5, 1.02, 0.26, 0.18, 0.24, 0.12);

    addBox(lib, group, rockMid, 0.98, 0.68, 0.86, 0.28, 0.2, 0.24, 0.12);
    addBox(lib, group, rock, 0.9, 0.86, 0.9, 0.24, 0.18, 0.22, 0.1);
    addBox(lib, group, rockDark, 1.05, 0.7, 1.02, 0.16, 0.32, 0.14, 0.1);
    addBox(lib, group, rockPale, 0.96, 1.02, 0.92, 0.18, 0.16, 0.16, 0.08);

    const tin = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.025, 0.28, 0.15)), rust);
    tin.position.set(1.08, 1.26, 1.0);
    tin.rotation.z = 0.42;
    tin.rotation.y = 0.3;
    group.add(tin);
    const can = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 8)), rustDark);
    can.scale.y = 0.55;
    can.position.set(1.18, 1.22, 0.92);
    can.rotation.z = 0.7;
    group.add(can);
    addBox(lib, group, rust, 0.98, 1.16, 0.96, 0.1, 0.08, 0.08, 0.08);

    return group;
  },
};
