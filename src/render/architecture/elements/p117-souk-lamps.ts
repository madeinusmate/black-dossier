import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const cyl = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  r0: number,
  r1: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 8,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r0, r1, h, n)), mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p117-souk-lamps',
  name: 'Souk lamps',
  place: 'Algiers casbah',
  footprint: { w: 2.6, d: 1.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const joist = lib.color('#e6d3b0', { roughness: 0.86, metalness: 0.04 });
    const cord = lib.color('#2c261e', { roughness: 0.8, metalness: 0.08 });
    const brass = lib.color('#b8924a', { roughness: 0.38, metalness: 0.74 });
    const brassDark = lib.color('#7a6236', { roughness: 0.5, metalness: 0.62 });
    const smoke = lib.color('#3a342c', { roughness: 0.72, metalness: 0.2 });
    const glow = lib.color('#e8a05a', { roughness: 0.28, metalness: 0.08, emissive: '#ff9a3c', emissiveIntensity: 0.85 });
    const glowHot = lib.color('#ffd2a8', { roughness: 0.2, metalness: 0.05, emissive: '#ffb15a', emissiveIntensity: 1.45 });
    const glowDim = lib.color('#a87848', { roughness: 0.4, metalness: 0.1, emissive: '#ff7a28', emissiveIntensity: 0.45 });

    box(lib, group, joist, 0.15, 2.28, 0.48, 2.3, 0.1, 0.14);
    box(lib, group, brassDark, 0.15, 2.22, 0.5, 2.3, 0.06, 0.04);

    const timber = lib.standard('planks', { tint: '#866546' });
    for (const x of [0.16, 2.31]) {
      box(lib, group, timber, x, 0, 0.48, 0.13, 2.28, 0.14);
      box(lib, group, brassDark, x - 0.03, 0, 0.43, 0.19, 0.22, 0.24);
      box(lib, group, brass, x - 0.01, 2.12, 0.47, 0.15, 0.055, 0.16);
    }
    const lamp = (
      x: number,
      glassY: number,
      cordH: number,
      glassMat: THREE.Material,
      tilt: number,
    ) => {
      box(lib, group, cord, x - 0.008, glassY + 0.12, 0.54, 0.016, cordH, 0.016);
      box(lib, group, brassDark, x - 0.03, glassY + 0.1 + cordH, 0.5, 0.06, 0.04, 0.08);
      const cap = cyl(lib, group, brass, 0.07, 0.045, 0.05, x, glassY + 0.1, 0.55, 8);
      cap.rotation.z = tilt;
      const glass = cyl(lib, group, glassMat, 0.055, 0.07, 0.14, x, glassY, 0.55, 8);
      glass.rotation.z = tilt;
      const band = cyl(lib, group, smoke, 0.074, 0.074, 0.04, x, glassY + 0.01, 0.55, 8);
      band.rotation.z = tilt;
      const core = cyl(lib, group, glowHot, 0.025, 0.025, 0.06, x, glassY, 0.55, 6);
      core.rotation.z = tilt;
      const cup = cyl(lib, group, brassDark, 0.05, 0.065, 0.04, x, glassY - 0.09, 0.55, 8);
      cup.rotation.z = tilt;
    };

    lamp(0.5, 1.55, 0.62, glow, 0.06);
    lamp(1.25, 0.85, 1.32, glowDim, -0.1);
    lamp(1.95, 1.22, 0.95, glow, 0.12);

    return group;
  },
};
