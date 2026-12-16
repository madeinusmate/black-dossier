import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  segments = 10,
): void => {
  if (height < 0.02) return;
  const mesh = new THREE.Mesh(
    lib.track(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments)),
    mat,
  );
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p38-rope-fenders',
  name: 'Rope fenders',
  place: 'Hong Kong harbour',
  footprint: { w: 22, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p38-rope-fenders';

    const concrete = lib.standard('concrete', { tint: '#c5c0b6', roughness: 0.92 });
    const wetWall = lib.color('#5e6662', { roughness: 0.95 });
    const tide = lib.color('#1c2822', { roughness: 0.84 });
    const salt = lib.color('#efe8da', { roughness: 0.58 });
    const dryWall = lib.standard('concrete', { tint: '#d4cfc4', roughness: 0.9 });
    const coir = lib.color('#7a5434', { roughness: 0.98 });
    const coirDark = lib.color('#5c3e26', { roughness: 0.98 });
    const tyre = lib.color('#1a1a1a', { roughness: 0.72 });
    const timberWet = lib.color('#3a3228', { roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#b88858', roughness: 0.88 });
    const iron = lib.color('#3c4044', { roughness: 0.48, metalness: 0.5 });
    const waterMat = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#3e6a72' }));

    const faceZ = 6.35;
    const waterY = 0.7;
    const copeY = 3.55;
    const hangY = 3.18;

    addBox(group, lib, 21.2, copeY, 5.15, 0.4, 0, 0.35, concrete, 2.2);
    addBox(group, lib, 21.2, waterY, 0.85, 0.4, 0, faceZ - 0.85, wetWall, 1.4);
    addBox(group, lib, 21.2, 0.9, 0.85, 0.4, waterY - 0.02, faceZ - 0.85, tide, 1.2);
    addBox(group, lib, 21.3, 0.08, 0.96, 0.35, waterY + 0.86, faceZ - 0.9, salt, 0.6);
    addBox(group, lib, 21.2, copeY - (waterY + 0.94), 0.85, 0.4, waterY + 0.92, faceZ - 0.85, dryWall, 1.6);
    addBox(group, lib, 21.4, 0.28, 0.55, 0.3, copeY - 0.06, faceZ - 0.2, dryWall, 1.2);

    const fenders: Array<{ x: number; len: number; r: number; tyre: boolean }> = [
      { x: 1.7, len: 2.15, r: 0.28, tyre: false },
      { x: 3.85, len: 1.42, r: 0.24, tyre: true },
      { x: 6.05, len: 2.55, r: 0.33, tyre: false },
      { x: 8.35, len: 1.7, r: 0.27, tyre: true },
      { x: 10.6, len: 2.28, r: 0.31, tyre: false },
      { x: 12.85, len: 1.22, r: 0.23, tyre: false },
      { x: 15.15, len: 2.72, r: 0.35, tyre: true },
      { x: 17.55, len: 1.88, r: 0.29, tyre: false },
      { x: 19.9, len: 2.35, r: 0.32, tyre: true },
    ];

    for (const fender of fenders) {
      const z = faceZ + 0.08 + fender.r;
      const mat = fender.len > 2 ? coir : coirDark;
      addCyl(group, lib, fender.r, fender.r * 0.92, fender.len, fender.x, hangY - fender.len, z, mat, 12);
      addCyl(group, lib, fender.r + 0.03, fender.r + 0.03, 0.08, fender.x, hangY - 0.16, z, coirDark, 12);
      addCyl(group, lib, 0.045, 0.045, 0.34, fender.x, hangY - 0.02, z - fender.r * 0.15, coirDark, 6);
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.028, 6, 10)), iron);
      ring.position.set(fender.x, hangY + 0.16, faceZ + 0.04);
      ring.rotation.y = Math.PI / 2;
      group.add(ring);
      if (fender.tyre) {
        addCyl(group, lib, fender.r + 0.07, fender.r + 0.07, 0.16, fender.x, hangY - fender.len * 0.42, z, tyre, 12);
        addCyl(group, lib, fender.r + 0.06, fender.r + 0.06, 0.12, fender.x, hangY - fender.len * 0.72, z, tyre, 12);
      }
    }

    const piles = [
      { x: 2.4, z: 9.15, h: 2.55 },
      { x: 5.1, z: 9.85, h: 2.15 },
      { x: 7.7, z: 9.35, h: 2.85 },
      { x: 10.4, z: 10.15, h: 2.35 },
      { x: 13.2, z: 9.55, h: 2.95 },
      { x: 16.0, z: 10.05, h: 2.25 },
      { x: 18.7, z: 9.4, h: 2.7 },
    ];
    for (const pile of piles) {
      addCyl(group, lib, 0.2, 0.22, waterY, pile.x, 0, pile.z, timberWet, 10);
      addCyl(group, lib, 0.2, 0.2, 0.82, pile.x, waterY - 0.01, pile.z, tide, 10);
      addCyl(group, lib, 0.23, 0.23, 0.07, pile.x, waterY + 0.78, pile.z, salt, 10);
      addCyl(group, lib, 0.19, 0.17, pile.h - (waterY + 0.86), pile.x, waterY + 0.84, pile.z, timber, 10);
    }

    addCyl(group, lib, 0.16, 0.16, 0.55, 4.2, copeY, 3.4, iron, 8);
    addCyl(group, lib, 0.22, 0.22, 0.1, 4.2, copeY + 0.5, 3.4, iron, 8);
    addCyl(group, lib, 0.16, 0.16, 0.55, 14.8, copeY, 2.6, iron, 8);
    addCyl(group, lib, 0.22, 0.22, 0.1, 14.8, copeY + 0.5, 2.6, iron, 8);

    const water = new THREE.Mesh(lib.track(worldUvPlane(21.4, 7.15, 2.2)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(11, waterY, 10.15);
    group.add(water);

    return group;
  },
};
