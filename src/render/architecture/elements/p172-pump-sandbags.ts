import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  id: 'p172-pump-sandbags',
  name: 'Pump sandbags',
  place: 'Syria pump station',
  footprint: { w: 5.5, d: 5.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e2d0ae', roughness: 0.97 });
    const bagPale = lib.color('#ddd4c2', { roughness: 0.92 });
    const bagWarm = lib.color('#d2c6b0', { roughness: 0.9 });
    const bagStain = lib.color('#b7a990', { roughness: 0.9 });
    const board = lib.standard('planks', { tint: '#c4b496', roughness: 0.88 });
    const oil = lib.color('#141210', { roughness: 0.55, metalness: 0.06 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(5.3, 5.3, 1.5)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(2.75, 0.01, 2.75);
    group.add(ground);

    const paints = [bagPale, bagWarm, bagStain];
    const bagGeo = lib.track(worldUvBox(0.52, 0.33, 0.28, 0.3));
    const cx = 2.75;
    const cz = 2.75;
    const radius = 1.95;
    const count = 14;
    const gapAt = (10 / count) * Math.PI * 2;
    for (let layer = 0; layer < 4; layer++) {
      const shift = (layer % 2) * 0.5;
      for (let i = 0; i < count; i++) {
        const ang = ((i + shift) / count) * Math.PI * 2;
        const delta = Math.atan2(Math.sin(ang - gapAt), Math.cos(ang - gapAt));
        if (Math.abs(delta) < 0.3) continue;
        const bag = new THREE.Mesh(bagGeo, paints[(i + layer) % paints.length]!);
        bag.position.set(
          cx + Math.cos(ang) * radius,
          layer * 0.33 + 0.165,
          cz + Math.sin(ang) * radius,
        );
        bag.rotation.y = -ang - Math.PI / 2;
        group.add(bag);
      }
    }

    addBox(lib, group, board, 1.96, 0, 0.58, 0.78, 1.12, 0.05, 0.45);
    addBox(lib, group, board, 2.05, 0.85, 0.56, 0.55, 0.04, 0.05, 0.15);
    addBox(lib, group, bagWarm, 1.55, 0, 0.22, 0.5, 0.18, 0.28, 0.25);
    addBox(lib, group, bagPale, 2.7, 0, 0.18, 0.48, 0.16, 0.26, 0.25);

    addBox(lib, group, oil, 2.35, 0.02, 2.4, 0.7, 0.02, 0.55, 0.3);
    addBox(lib, group, oil, 2.7, 0.035, 2.7, 0.4, 0.02, 0.32, 0.2);

    return group;
  },
};
