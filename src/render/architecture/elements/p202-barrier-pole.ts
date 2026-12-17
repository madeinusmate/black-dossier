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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p202-barrier-pole',
  name: 'Barrier pole',
  place: 'East Berlin',
  footprint: { w: 6.2, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const settA = lib.standard('cobble', { tint: '#9a958c', roughness: 0.96 });
    const settB = lib.standard('rock', { tint: '#7a766e', roughness: 0.95 });
    const red = lib.color('#b42322', { roughness: 0.48, metalness: 0.08 });
    const white = lib.color('#f3f0e8', { roughness: 0.5 });
    const pipe = lib.color('#3a3e42', { roughness: 0.38, metalness: 0.7 });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const chain = lib.color('#6a6e72', { roughness: 0.4, metalness: 0.65 });
    const hook = lib.color('#2a2c2e', { roughness: 0.35, metalness: 0.75 });

    const geo = lib.track(worldUvBox(0.28, 0.06, 0.18, 0.3));
    for (let x = 0.15; x < 5.9; x += 0.32) {
      for (let z = 0.15; z < 2.95; z += 0.22) {
        const mesh = new THREE.Mesh(geo, (x + z) % 0.6 < 0.3 ? settA : settB);
        mesh.position.set(x + 0.14, 0.04, z + 0.09);
        group.add(mesh);
      }
    }

    addBox(lib, group, concrete, 0.45, 0.06, 1.25, 0.55, 0.22, 0.7, 0.35);
    addBox(lib, group, pipe, 0.62, 0.28, 1.48, 0.16, 0.55, 0.16, 0.2);
    const pivot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8)), pipe);
    pivot.rotation.x = Math.PI / 2;
    pivot.position.set(0.85, 0.82, 1.56);
    group.add(pivot);

    for (let i = 0; i < 9; i++) {
      addBox(lib, group, i % 2 === 0 ? red : white, 0.95 + i * 0.48, 0.74, 1.48, 0.48, 0.12, 0.12, 0.2);
    }
    addBox(lib, group, pipe, 0.35, 0.55, 1.5, 0.42, 0.08, 0.08, 0.15);
    addBox(lib, group, pipe, 0.22, 0.38, 1.42, 0.28, 0.22, 0.22, 0.2);
    addBox(lib, group, hook, 5.15, 0.7, 1.62, 0.08, 0.16, 0.06, 0.1);
    addBox(lib, group, hook, 5.18, 0.82, 1.6, 0.14, 0.04, 0.08, 0.1);
    addBox(lib, group, concrete, 4.95, 0.06, 1.7, 0.4, 0.16, 0.35, 0.25);

    for (let i = 0; i < 6; i++) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.012, 5, 8)), chain);
      link.position.set(0.55, 0.62 - i * 0.06, 1.85);
      link.rotation.y = i % 2 === 0 ? 0.4 : 1.2;
      group.add(link);
    }

    return group;
  },
};
