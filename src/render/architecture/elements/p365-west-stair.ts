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
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBeam = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02 || thick < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(thick, len, thick, 0.2)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p365-west-stair',
  name: 'West stair',
  place: 'Bornholmer',
  front: '-z',
  footprint: { w: 5.2, d: 8.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const ground = lib.standard('concrete', { tint: '#7a7670', roughness: 0.95 });
    const concrete = lib.standard('concrete', { tint: '#a39e96', roughness: 0.92 });
    const nosing = lib.color('#d9d4cc', { roughness: 0.55 });
    const steel = lib.color('#b7bcc2', { roughness: 0.3, metalness: 0.78 });
    const paper = lib.color('#efe6d2', { roughness: 0.8 });
    const ink = lib.color('#1a1a1a', { roughness: 0.7 });
    const red = lib.color('#b4332c', { roughness: 0.65 });
    const yellow = lib.color('#d2b15a', { roughness: 0.7 });
    const wet = lib.track(
      new THREE.MeshStandardMaterial({ color: '#3c4644', roughness: 0.14, metalness: 0.06 }),
    );
    const puddleMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#1a2428',
        roughness: 0.04,
        metalness: 0.12,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );

    addBox(lib, group, ground, 0, 0, 0, 5.2, 0.04, 8.6, 0.7);

    const rise = 0.16;
    const tread = 0.31;
    const z0 = 0.48;
    const x0 = 0.55;
    const width = 2.15;
    for (let i = 0; i < 10; i++) {
      const y = i * rise;
      const z = z0 + i * tread;
      addBox(lib, group, concrete, x0, y, z, width, rise, tread + 0.02, 0.4);
      addBox(lib, group, nosing, x0, y + rise - 0.018, z + tread - 0.02, width, 0.016, 0.045, 0.15);
    }

    const top = 10 * rise;
    addBox(lib, group, concrete, 0.4, top - 0.18, 3.5, 2.45, 0.18, 4.7, 0.45);
    addBox(lib, group, wet, 0.75, top + 0.002, 4.15, 1.7, 0.012, 2.4, 0.35);
    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.42, 0.48, 0.012, 14)), puddleMat);
    puddle.position.set(1.6, top + 0.016, 5.35);
    group.add(puddle);
    for (let i = 0; i < 5; i++) {
      addBox(lib, group, steel, 1.15 + i * 0.1, top + 0.02, 6.55, 0.025, 0.008, 0.28, 0.1);
    }

    const railY = (z: number): number => 1.02 + (z - 0.55) * 0.46;
    addBeam(lib, group, steel, 0.46, railY(0.55), 0.55, 0.46, railY(3.55), 3.55, 0.035);
    addBeam(lib, group, steel, 2.8, railY(0.55), 0.55, 2.8, railY(3.55), 3.55, 0.035);
    addBox(lib, group, steel, 0.44, top + 0.85, 3.5, 0.04, 0.04, 3.3, 0.15);
    addBox(lib, group, steel, 2.78, top + 0.85, 3.5, 0.04, 0.04, 3.3, 0.15);
    for (let i = 0; i < 10; i += 1) {
      const z = z0 + i * tread + 0.08;
      const y = (i + 1) * rise;
      addBox(lib, group, steel, 0.45, y, z, 0.03, 0.9, 0.03, 0.1);
      addBox(lib, group, steel, 2.78, y, z, 0.03, 0.9, 0.03, 0.1);
    }
    for (const x of [0.45, 2.78]) {
      addBox(lib, group, steel, x, top, 4.4, 0.03, 0.9, 0.03, 0.1);
      addBox(lib, group, steel, x, top, 6.2, 0.03, 0.9, 0.03, 0.1);
    }

    addBox(lib, group, concrete, 3.7, 0, 1.1, 0.16, 2.55, 5.4, 0.45);
    const poster = (z: number, h: number): void => {
      addBox(lib, group, paper, 3.682, 1.25, z, 0.012, 0.7, h, 0.15);
    };
    poster(1.45, 0.85);
    poster(2.5, 0.7);
    poster(3.4, 0.95);
    addBox(lib, group, red, 3.668, 1.7, 1.55, 0.012, 0.12, 0.4, 0.08);
    addBox(lib, group, ink, 3.668, 1.48, 1.58, 0.012, 0.06, 0.55, 0.08);
    addBox(lib, group, ink, 3.668, 1.35, 2.6, 0.012, 0.08, 0.35, 0.08);
    addBox(lib, group, yellow, 3.668, 1.62, 2.62, 0.012, 0.16, 0.22, 0.08);
    addBox(lib, group, ink, 3.668, 1.55, 3.55, 0.012, 0.05, 0.5, 0.08);
    addBox(lib, group, red, 3.668, 1.72, 3.7, 0.012, 0.1, 0.28, 0.08);
    const peel = new THREE.Mesh(lib.track(worldUvBox(0.012, 0.08, 0.1, 0.1)), paper);
    peel.position.set(3.66, 1.28, 4.25);
    peel.rotation.z = 0.6;
    group.add(peel);

    return group;
  },
};
