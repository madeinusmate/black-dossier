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
  tile = 0.35,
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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(thick, len, thick, 0.22)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p363-loudspeaker-mast',
  name: 'Loudspeaker mast',
  place: 'Bornholmer',
  footprint: { w: 5.8, d: 8.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6a5840', roughness: 0.98 });
    const asphalt = lib.color('#323436', { roughness: 0.93 });
    const concrete = lib.standard('concrete', { tint: '#8f8b84', roughness: 0.94 });
    const steel = lib.color('#9aa0a4', { roughness: 0.4, metalness: 0.7 });
    const hornMat = lib.color('#8b9094', { roughness: 0.38, metalness: 0.55 });
    const cable = lib.color('#1c1e20', { roughness: 0.6, metalness: 0.25 });
    const white = lib.color('#f1efe8', { roughness: 0.6 });
    const worn = lib.color('#3a3c3a', { roughness: 0.95 });

    addBox(lib, group, dirt, 0, 0, 0, 5.8, 0.04, 8.8, 0.7);
    addBox(lib, group, concrete, 2.05, 0.03, 0.65, 1.15, 0.38, 1.05, 0.35);
    addBox(lib, group, asphalt, 0.45, 0.035, 4.55, 4.9, 0.03, 3.7, 0.8);
    addBox(lib, group, worn, 1.7, 0.068, 5.5, 2.3, 0.008, 1.6, 0.4);
    addBox(lib, group, white, 0.7, 0.07, 4.75, 4.4, 0.008, 0.08, 0.15);
    addBox(lib, group, white, 0.7, 0.07, 7.95, 4.4, 0.008, 0.08, 0.15);
    addBox(lib, group, white, 0.7, 0.07, 4.75, 0.08, 0.008, 3.28, 0.15);
    addBox(lib, group, white, 5.02, 0.07, 4.75, 0.08, 0.008, 3.28, 0.15);
    addBox(lib, group, white, 2.55, 0.072, 5.7, 0.55, 0.006, 0.16, 0.1);
    addBox(lib, group, white, 2.55, 0.072, 6.7, 0.55, 0.006, 0.16, 0.1);

    const corners: Array<[number, number, number, number]> = [
      [2.2, 0.78, 2.38, 1.18],
      [3.05, 0.78, 2.58, 1.18],
      [2.2, 1.52, 2.38, 1.42],
      [3.05, 1.52, 2.58, 1.42],
    ];
    for (const [x0, z0, x1, z1] of corners) {
      addBeam(lib, group, steel, x0, 0.4, z0, x1, 5.25, z1, 0.045);
    }
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const y = 0.4 + t * 4.85;
      const xL = 2.2 + t * (2.38 - 2.2);
      const xR = 3.05 + t * (2.58 - 3.05);
      const zS = 0.78 + t * (1.18 - 0.78);
      const zN = 1.52 + t * (1.42 - 1.52);
      addBeam(lib, group, steel, xL, y, zS, xR, y, zS, 0.026);
      addBeam(lib, group, steel, xL, y, zN, xR, y, zN, 0.026);
      addBeam(lib, group, steel, xL, y, zS, xL, y, zN, 0.026);
      addBeam(lib, group, steel, xR, y, zS, xR, y, zN, 0.026);
    }
    for (let i = 0; i < 4; i++) {
      const t0 = i / 6;
      const t1 = (i + 1) / 6;
      const y0 = 0.4 + t0 * 4.85;
      const y1 = 0.4 + t1 * 4.85;
      const xL0 = 2.2 + t0 * 0.18;
      const xL1 = 2.2 + t1 * 0.18;
      const z0 = 1.52 + t0 * (1.42 - 1.52);
      const z1 = 1.52 + t1 * (1.42 - 1.52);
      const xR0 = 3.05 + t0 * (2.58 - 3.05);
      const xR1 = 3.05 + t1 * (2.58 - 3.05);
      addBeam(lib, group, steel, xL0, y0, z0, xR1, y1, z1, 0.022);
      addBeam(lib, group, steel, xR0, y0, z0, xL1, y1, z1, 0.022);
    }

    addBeam(lib, group, steel, 2.15, 4.55, 1.45, 3.15, 4.55, 1.45, 0.04);
    const hornGeo = lib.track(new THREE.CylinderGeometry(0.2, 0.06, 0.55, 12));
    const lipGeo = lib.track(new THREE.CylinderGeometry(0.215, 0.19, 0.04, 12));
    for (const x of [2.35, 2.9]) {
      const horn = new THREE.Mesh(hornGeo, hornMat);
      horn.position.set(x, 4.55, 1.72);
      horn.rotation.x = Math.PI / 2 + 0.5;
      group.add(horn);
      const lip = new THREE.Mesh(lipGeo, hornMat);
      lip.position.set(x, 4.418, 1.96);
      lip.rotation.x = Math.PI / 2 + 0.5;
      group.add(lip);
    }

    const junction = lib.color('#3c4044', { roughness: 0.5, metalness: 0.45 });
    addBeam(lib, group, cable, 2.9, 4.4, 1.55, 3.22, 0.3, 1.22, 0.02);
    addBox(lib, group, cable, 2.7, 0.05, 1.18, 0.45, 0.02, 0.03, 0.1);
    addBox(lib, group, junction, 3.12, 0.04, 1.08, 0.32, 0.26, 0.24, 0.12);

    return group;
  },
};
