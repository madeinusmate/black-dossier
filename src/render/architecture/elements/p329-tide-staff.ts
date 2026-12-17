import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p329-tide-staff',
  name: 'Tide staff',
  place: 'Venice',
  footprint: { w: 2, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e8e2d4', { roughness: 0.88 });
    const cream = lib.color('#f4f1e6', { roughness: 0.6 });
    const black = lib.color('#1a1a1a', { roughness: 0.5 });
    const red = lib.color('#9a2a28', { roughness: 0.5 });
    const algae = lib.color('#1e4a34', { roughness: 0.92 });
    const algaeBright = lib.color('#2f6a48', { roughness: 0.88 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#1c6b62' }));

    box(lib, group, water, 2, 0.5, 2.5, 0, 0, 0, 0.7);
    box(lib, group, stone, 0.36, 0.16, 0.28, 0.62, 0.02, 1.02, 0.2);

    const algaeLine = 0.96;
    const faceX = 0.78;
    const faceZ = 1.12;
    for (let i = 0; i < 20; i += 1) {
      const y0 = 0.16 + i * 0.1;
      const bandH = 0.092;
      const below = y0 + bandH <= algaeLine;
      const above = y0 >= algaeLine;
      const painted = i % 2 === 0 ? cream : black;
      const stained = i % 2 === 0 ? algaeBright : algae;
      if (below || above) {
        box(lib, group, below ? stained : painted, 0.16, bandH, 0.04, faceX, y0, faceZ, 0.12);
      } else {
        const lowH = algaeLine - y0;
        box(lib, group, stained, 0.16, lowH, 0.04, faceX, y0, faceZ, 0.12);
        box(lib, group, painted, 0.16, y0 + bandH - algaeLine, 0.04, faceX, algaeLine, faceZ, 0.12);
      }
      const major = i % 5 === 0;
      const tickW = major ? 0.11 : 0.055;
      const tickMat = y0 < algaeLine ? algae : major ? red : black;
      box(lib, group, tickMat, tickW, 0.012, 0.012, faceX + 0.16, y0 + 0.04, faceZ + 0.012, 0.05);
    }
    box(lib, group, algae, 0.17, 0.02, 0.05, faceX - 0.005, algaeLine - 0.01, faceZ - 0.005, 0.08);
    return group;
  },
};
