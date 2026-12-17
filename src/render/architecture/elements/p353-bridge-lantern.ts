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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p353-bridge-lantern',
  name: 'Bridge lantern',
  place: 'Venice',
  footprint: { w: 4.2, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#f1ece4', { roughness: 0.84 });
    const brick = lib.color('#a44438', { roughness: 0.94 });
    const iron = lib.color('#141618', { roughness: 0.36, metalness: 0.76 });
    const glow = lib.color('#e7b15a', { roughness: 0.35, emissive: '#e09030', emissiveIntensity: 1.1 });
    const smoke = lib.track(new THREE.MeshStandardMaterial({
      color: '#2a2e2c',
      transparent: true,
      opacity: 0.58,
      roughness: 0.22,
      metalness: 0.06,
      side: THREE.DoubleSide,
    }));
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, brick, 0.12, 0, 0.1, 3.96, 0.2, 1.15, 0.35);
    addBox(lib, group, stone, 0.18, 0.2, 1.05, 0.32, 0.96, 0.55, 0.4);
    addBox(lib, group, stone, 3.7, 0.2, 1.05, 0.32, 0.96, 0.55, 0.4);
    addBox(lib, group, stone, 0.42, 0.2, 1.14, 3.36, 0.78, 0.36, 0.55);
    addBox(lib, group, stone, 0.12, 0.98, 1.06, 3.96, 0.1, 0.52, 0.5);
    addBox(lib, group, water, 0.1, 0.02, 1.64, 4.0, 0.05, 0.46, 0.8);

    addBox(lib, group, iron, 1.96, 1.08, 1.26, 0.28, 0.04, 0.22, 0.1);
    addBox(lib, group, iron, 2.06, 1.12, 1.33, 0.08, 0.46, 0.08, 0.1);

    const cageX = 1.9;
    const cageY = 1.56;
    const cageZ = 1.16;
    const cage = 0.4;
    const ch = 0.4;
    const bar = 0.025;
    addBox(lib, group, iron, cageX, cageY, cageZ, cage, bar, bar, 0.08);
    addBox(lib, group, iron, cageX, cageY, cageZ + cage - bar, cage, bar, bar, 0.08);
    addBox(lib, group, iron, cageX, cageY, cageZ, bar, bar, cage, 0.08);
    addBox(lib, group, iron, cageX + cage - bar, cageY, cageZ, bar, bar, cage, 0.08);
    addBox(lib, group, iron, cageX, cageY + ch - bar, cageZ, cage, bar, bar, 0.08);
    addBox(lib, group, iron, cageX, cageY + ch - bar, cageZ + cage - bar, cage, bar, bar, 0.08);
    addBox(lib, group, iron, cageX, cageY + ch - bar, cageZ, bar, bar, cage, 0.08);
    addBox(lib, group, iron, cageX + cage - bar, cageY + ch - bar, cageZ, bar, bar, cage, 0.08);
    addBox(lib, group, iron, cageX, cageY, cageZ, bar, ch, bar, 0.08);
    addBox(lib, group, iron, cageX + cage - bar, cageY, cageZ, bar, ch, bar, 0.08);
    addBox(lib, group, iron, cageX, cageY, cageZ + cage - bar, bar, ch, bar, 0.08);
    addBox(lib, group, iron, cageX + cage - bar, cageY, cageZ + cage - bar, bar, ch, bar, 0.08);

    addBox(lib, group, smoke, cageX + 0.03, cageY + 0.04, cageZ + 0.03, cage - 0.06, ch - 0.08, 0.012, 0.1);
    addBox(lib, group, smoke, cageX + 0.03, cageY + 0.04, cageZ + cage - 0.042, cage - 0.06, ch - 0.08, 0.012, 0.1);
    addBox(lib, group, smoke, cageX + 0.03, cageY + 0.04, cageZ + 0.03, 0.012, ch - 0.08, cage - 0.06, 0.1);
    addBox(lib, group, smoke, cageX + cage - 0.042, cageY + 0.04, cageZ + 0.03, 0.012, ch - 0.08, cage - 0.06, 0.1);
    addBox(lib, group, glow, 2.04, 1.68, 1.3, 0.12, 0.16, 0.12, 0.08);

    addBox(lib, group, iron, 1.86, 1.96, 1.12, 0.48, 0.05, 0.48, 0.12);
    addBox(lib, group, iron, 1.96, 2.01, 1.22, 0.28, 0.05, 0.28, 0.1);
    addBox(lib, group, iron, 2.06, 2.06, 1.32, 0.08, 0.12, 0.08, 0.08);

    return group;
  },
};
