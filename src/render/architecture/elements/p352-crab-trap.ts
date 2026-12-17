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
  tile = 0.25,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p352-crab-trap',
  name: 'Crab trap',
  place: 'Venice',
  footprint: { w: 2.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e8e3d8', { roughness: 0.88 });
    const stoneDark = lib.color('#cfc8b8', { roughness: 0.92 });
    const iron = lib.color('#1c1e20', { roughness: 0.45, metalness: 0.66 });
    const cork = lib.color('#d2b07a', { roughness: 0.84 });
    const rope = lib.color('#8a7048', { roughness: 0.9 });
    const algae = lib.color('#245445', { roughness: 0.96 });
    const net = lib.track(new THREE.MeshStandardMaterial({
      color: '#6d7358',
      transparent: true,
      opacity: 0.38,
      roughness: 0.92,
      side: THREE.DoubleSide,
    }));
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, stone, 0.12, 0.18, 0.1, 2.55, 0.28, 0.92, 0.5);
    addBox(lib, group, stoneDark, 0.12, 0, 0.92, 2.55, 0.16, 1.15, 0.45);
    addBox(lib, group, water, 0.08, 0, 1.9, 2.64, 0.07, 0.6, 0.8);
    addBox(lib, group, algae, 0.4, 0.14, 0.98, 1.5, 0.03, 0.1, 0.15);
    addBox(lib, group, algae, 1.05, 0.16, 1.12, 0.45, 0.025, 0.2, 0.12);

    const x = 0.92;
    const y = 0.16;
    const z = 1.02;
    const w = 0.68;
    const h = 0.36;
    const d = 0.52;
    const t = 0.02;
    addBox(lib, group, iron, x, y, z, w, t, t, 0.08);
    addBox(lib, group, iron, x, y, z + d - t, w, t, t, 0.08);
    addBox(lib, group, iron, x, y, z, t, t, d, 0.08);
    addBox(lib, group, iron, x + w - t, y, z, t, t, d, 0.08);
    addBox(lib, group, iron, x, y + h - t, z, w, t, t, 0.08);
    addBox(lib, group, iron, x, y + h - t, z + d - t, w, t, t, 0.08);
    addBox(lib, group, iron, x, y + h - t, z, t, t, d, 0.08);
    addBox(lib, group, iron, x + w - t, y + h - t, z, t, t, d, 0.08);
    addBox(lib, group, iron, x, y, z, t, h, t, 0.08);
    addBox(lib, group, iron, x + w - t, y, z, t, h, t, 0.08);
    addBox(lib, group, iron, x, y, z + d - t, t, h, t, 0.08);
    addBox(lib, group, iron, x + w - t, y, z + d - t, t, h, t, 0.08);
    addBox(lib, group, iron, x + w * 0.5, y + h - t, z, t, t, d, 0.08);
    addBox(lib, group, iron, x, y + h - t, z + d * 0.5, w, t, t, 0.08);
    addBox(lib, group, iron, x, y + h * 0.45, z, w, t, t, 0.08);

    addBox(lib, group, net, x + 0.03, y + 0.03, z + 0.03, w - 0.06, h - 0.06, 0.012, 0.15);
    addBox(lib, group, net, x + 0.03, y + 0.03, z + d - 0.04, w - 0.06, h - 0.06, 0.012, 0.15);
    addBox(lib, group, net, x + 0.03, y + 0.03, z + 0.03, 0.012, h - 0.06, d - 0.06, 0.15);
    addBox(lib, group, net, x + w - 0.04, y + 0.03, z + 0.03, 0.012, h - 0.06, d - 0.06, 0.15);
    addBox(lib, group, algae, x + 0.08, y, z + 0.08, 0.4, 0.02, 0.22, 0.1);

    const float = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8)), cork);
    float.position.set(1.78, 0.16, 2.18);
    group.add(float);
    addBox(lib, group, rope, 1.42, 0.5, 1.28, 0.02, 0.02, 0.42, 0.08);
    addBox(lib, group, rope, 1.55, 0.32, 1.68, 0.02, 0.2, 0.02, 0.08);
    addBox(lib, group, rope, 1.55, 0.22, 1.68, 0.24, 0.02, 0.02, 0.08);

    return group;
  },
};
