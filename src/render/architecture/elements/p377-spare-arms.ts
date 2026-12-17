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
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p377-spare-arms',
  name: 'Spare arms',
  place: 'Bornholmer',
  footprint: { w: 7.6, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const groundMat = lib.standard('concrete', { tint: '#9a968e', roughness: 0.96, grayscale: true });
    const red = lib.color('#b42322', { roughness: 0.48 });
    const white = lib.color('#f3f0e8', { roughness: 0.5 });
    const galv = lib.color('#aeb4b8', { roughness: 0.38, metalness: 0.7 });
    const rawEnd = lib.color('#d5cfc2', { roughness: 0.8 });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(7.2, 2.25, 1.3)), groundMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(3.8, 0.008, 1.3);
    group.add(pad);

    const stripe = (x0: number, x1: number, y: number, z: number): void => {
      let i = 0;
      for (let x = x0; x < x1 - 0.02; x += 0.42) {
        const w = Math.min(0.42, x1 - x);
        addBox(lib, group, i % 2 === 0 ? red : white, x, y, z, w, 0.1, 0.12, 0.2);
        i += 1;
      }
    };

    stripe(0.4, 6.85, 0.4, 1.05);
    stripe(0.4, 6.85, 0.56, 1.05);
    stripe(0.4, 5.05, 0.72, 1.05);
    addBox(lib, group, rawEnd, 4.9, 0.72, 1.04, 0.16, 0.1, 0.13, 0.15);
    addBox(lib, group, white, 4.78, 0.78, 1.02, 0.1, 0.04, 0.08, 0.1);

    const splinter = new THREE.Mesh(lib.track(worldUvBox(0.72, 0.1, 0.12, 0.2)), red);
    splinter.position.set(5.85, 0.22, 1.72);
    splinter.rotation.y = 0.48;
    splinter.rotation.z = 0.22;
    group.add(splinter);
    const splinterTip = new THREE.Mesh(lib.track(worldUvBox(0.28, 0.08, 0.1, 0.15)), white);
    splinterTip.position.set(6.22, 0.16, 1.9);
    splinterTip.rotation.y = 0.7;
    splinterTip.rotation.z = 0.35;
    group.add(splinterTip);

    for (const x of [1.25, 5.55]) {
      addBox(lib, group, galv, x, 0.12, 0.72, 0.08, 0.78, 0.08, 0.15);
      addBox(lib, group, galv, x, 0.12, 1.42, 0.08, 0.78, 0.08, 0.15);
      addBox(lib, group, galv, x - 0.08, 0.36, 0.76, 0.24, 0.06, 0.74, 0.15);
      addBox(lib, group, concrete, x - 0.12, 0.02, 0.62, 0.32, 0.12, 0.28, 0.25);
      addBox(lib, group, concrete, x - 0.12, 0.02, 1.32, 0.32, 0.12, 0.32, 0.25);
    }

    return group;
  },
};
