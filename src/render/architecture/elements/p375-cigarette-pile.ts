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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p375-cigarette-pile',
  name: 'Cigarette pile',
  place: 'Bornholmer',
  footprint: { w: 4, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#b7b2a8', roughness: 0.9 });
    const clean = lib.color('#f4f1ea', { roughness: 0.55 });
    const red = lib.color('#b42322', { roughness: 0.48 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c5d0cc',
      roughness: 0.08,
      metalness: 0.04,
      transparent: true,
      opacity: 0.4,
    }));
    const earth = lib.standard('dirt', { tint: '#5a4634', roughness: 0.99 });
    const packed = lib.standard('dirt', { tint: '#3f3226', roughness: 1 });
    const paper = lib.color('#f7f4ee', { roughness: 0.7 });
    const filter = lib.color('#e6d2a4', { roughness: 0.65 });
    const ash = lib.color('#8a8680', { roughness: 0.95 });
    const rust = lib.color('#8a4630', { roughness: 0.84, metalness: 0.32 });
    const tinDark = lib.color('#4a3028', { roughness: 0.7, metalness: 0.25 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(3.7, 3.3, 1.2)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(2, 0.008, 1.8);
    group.add(pad);

    addBox(lib, group, concrete, 0.18, 0.01, 0.18, 1.55, 0.12, 1.45, 0.4);
    addBox(lib, group, clean, 0.28, 0.13, 0.28, 1.35, 1.9, 0.08, 0.35);
    addBox(lib, group, clean, 0.28, 0.13, 0.36, 0.08, 1.9, 1.2, 0.35);
    addBox(lib, group, red, 0.28, 0.95, 0.26, 1.35, 0.1, 0.04, 0.15);
    addBox(lib, group, red, 0.26, 0.95, 0.36, 0.04, 0.1, 1.2, 0.15);
    addBox(lib, group, glass, 0.55, 1.15, 0.24, 0.7, 0.55, 0.03, 0.2);
    addBox(lib, group, concrete, 0.18, 0.01, 1.63, 1.55, 0.08, 0.35, 0.3);
    addBox(lib, group, clean, 0.4, 0.09, 1.68, 1.15, 0.02, 0.22, 0.2);

    addBox(lib, group, earth, 1.55, 0.01, 1.55, 2.15, 0.04, 1.75, 0.45);
    addBox(lib, group, packed, 1.9, 0.045, 1.9, 1.35, 0.025, 1.05, 0.35);
    addBox(lib, group, ash, 2.15, 0.055, 2.15, 0.85, 0.02, 0.55, 0.2);

    const butts: Array<[number, number, number, number]> = [
      [1.85, 1.85, 0.07, 0.3],
      [2.05, 2.05, 0.055, 1.1],
      [2.28, 1.95, 0.06, 0.6],
      [2.45, 2.25, 0.05, 1.4],
      [2.15, 2.4, 0.065, 0.2],
      [2.6, 2.1, 0.05, 0.9],
      [1.95, 2.55, 0.06, 1.7],
      [2.7, 2.45, 0.045, 0.4],
      [2.35, 2.6, 0.055, 1.2],
      [3.05, 2.15, 0.06, 0.75],
      [2.9, 2.7, 0.05, 1.5],
      [1.7, 2.2, 0.07, 0.15],
      [3.2, 2.55, 0.04, 0.95],
      [2.5, 1.75, 0.06, 1.3],
      [3.35, 1.95, 0.05, 0.5],
    ];
    for (const [x, z, len, rot] of butts) {
      const butt = new THREE.Mesh(lib.track(worldUvBox(len, 0.02, 0.02, 0.05)), paper);
      butt.position.set(x, 0.065, z);
      butt.rotation.y = rot;
      group.add(butt);
      const tip = new THREE.Mesh(lib.track(worldUvBox(0.02, 0.02, 0.02, 0.05)), filter);
      tip.position.set(x + Math.cos(rot) * len * 0.45, 0.065, z + Math.sin(rot) * len * 0.45);
      tip.rotation.y = rot;
      group.add(tip);
    }

    const tin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 10)), rust);
    tin.rotation.z = Math.PI / 2;
    tin.rotation.y = 0.4;
    tin.position.set(2.55, 0.1, 2.35);
    group.add(tin);
    const mouthRing = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10)), tinDark);
    mouthRing.rotation.z = Math.PI / 2;
    mouthRing.position.set(2.64, 0.1, 2.38);
    group.add(mouthRing);

    addBox(lib, group, ash, 2.4, 0.07, 2.5, 0.35, 0.02, 0.22, 0.1);
    addBox(lib, group, paper, 3.05, 0.07, 2.95, 0.05, 0.02, 0.02, 0.05);

    return group;
  },
};
