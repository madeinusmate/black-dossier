import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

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
  tile = 0,
): THREE.Mesh => {
  const geo = lib.track(tile > 0 ? worldUvBox(w, h, d, tile) : new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const hash = (x: number, y: number): number => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export const element: ArchitectureElement = {
  id: 'p83-granite-avenue',
  name: 'Granite avenue',
  place: 'Moscow parade',
  footprint: { w: 24, d: 22 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p83-granite-avenue';

    const slabMats = [
      lib.standard('rock', { tint: '#9a958c', roughness: 0.9 }),
      lib.standard('rock', { tint: '#8d8880', roughness: 0.92 }),
      lib.standard('rock', { tint: '#a39e94', roughness: 0.88 }),
    ];
    const mortarMat = lib.color('#5c5852', { roughness: 0.98 });
    const kerbMat = lib.standard('rock', { tint: '#c8c2b6', roughness: 0.78 });
    const asphaltMats = [
      lib.color('#2a2b28', { roughness: 0.96 }),
      lib.color('#343530', { roughness: 0.94 }),
      lib.color('#222320', { roughness: 0.98 }),
      lib.color('#3c3a34', { roughness: 0.9 }),
    ];
    const underMat = lib.color('#161714', { roughness: 1 });
    const patchMat = lib.color('#4a463c', { roughness: 0.88 });
    const crackMat = lib.color('#0e0e0c', { roughness: 1 });
    const markMat = lib.color('#f3f1ea', { roughness: 0.6 });
    const puddleMat = lib.color('#1a2c32', { roughness: 0.05, metalness: 0.7 });
    const glintMat = lib.color('#7aa0a4', { roughness: 0.08, metalness: 0.45 });

    const slabW = 1.86;
    const slabD = 1.42;
    const gap = 0.04;
    const slabH = 0.12;
    const slabY = 0.07;
    const avenueZ1 = 12.85;
    const cornerX = 13.55;

    const placeSlabs = (x0: number, z0: number, x1: number, z1: number, marks: boolean): void => {
      addBox(lib, group, mortarMat, x0, 0, z0, x1 - x0, 0.09, z1 - z0);
      const pitchX = slabW + gap;
      const pitchZ = slabD + gap;
      const cols = Math.max(1, Math.floor((x1 - x0 + gap) / pitchX));
      const rows = Math.max(1, Math.floor((z1 - z0 + gap) / pitchZ));
      const usedW = cols * slabW + (cols - 1) * gap;
      const usedD = rows * slabD + (rows - 1) * gap;
      const ox = x0 + (x1 - x0 - usedW) / 2;
      const oz = z0 + (z1 - z0 - usedD) / 2;
      const midRow = Math.floor(rows / 2);
      for (let iz = 0; iz < rows; iz++) {
        for (let ix = 0; ix < cols; ix++) {
          const mat = slabMats[(ix + iz * 2) % slabMats.length] ?? slabMats[0]!;
          const x = ox + ix * pitchX;
          const z = oz + iz * pitchZ;
          addBox(lib, group, mat, x, slabY, z, slabW, slabH, slabD, 1.8);
          if (marks && iz === midRow && ix % 2 === 0 && ix > 0 && ix < cols - 1) {
            addBox(
              lib,
              group,
              markMat,
              x + slabW / 2 - 0.62,
              slabY + slabH + 0.004,
              z + slabD / 2 - 0.08,
              1.24,
              0.012,
              0.16,
            );
          }
        }
      }
    };

    placeSlabs(0.2, 0.2, 23.8, avenueZ1, true);
    placeSlabs(0.2, avenueZ1 + 0.28, cornerX - 0.2, 21.75, false);

    addBox(lib, group, kerbMat, cornerX - 0.08, 0, avenueZ1 - 0.02, 23.8 - (cornerX - 0.08), 0.26, 0.22, 1.2);
    addBox(lib, group, kerbMat, cornerX - 0.06, 0, avenueZ1, 0.22, 0.26, 21.8 - avenueZ1, 1.2);

    addBox(
      lib,
      group,
      markMat,
      cornerX - 2.6,
      slabY + slabH + 0.006,
      avenueZ1 - 0.42,
      1.7,
      0.012,
      0.16,
    );

    const ax0 = 13.95;
    const az0 = 13.35;
    const ax1 = 23.7;
    const az1 = 21.7;
    addBox(lib, group, underMat, ax0, 0, az0, ax1 - ax0, 0.04, az1 - az0);
    const puddleX = 16.55;
    const puddleZ = 15.55;
    const cell = 1.48;
    for (let iz = 0; az0 + iz * cell < az1 - 0.3; iz++) {
      for (let ix = 0; ax0 + ix * cell < ax1 - 0.3; ix++) {
        const jx = hash(ix + 1, iz + 2);
        const jz = hash(ix + 4, iz + 7);
        const insetX = 0.06 + jx * 0.22;
        const insetZ = 0.06 + jz * 0.2;
        const x = ax0 + ix * cell + insetX * 0.4;
        const z = az0 + iz * cell + insetZ * 0.4;
        const w = cell - insetX - 0.05;
        const d = cell - insetZ - 0.08;
        if (w < 0.45 || d < 0.45 || x + w > ax1 || z + d > az1) continue;
        const cx = x + w / 2;
        const cz = z + d / 2;
        if (Math.hypot(cx - puddleX, cz - puddleZ) < 1.25) continue;
        const h = 0.055 + hash(ix + 8, iz + 1) * 0.04;
        const mat = asphaltMats[(ix + iz * 3) % asphaltMats.length] ?? asphaltMats[0]!;
        addBox(lib, group, mat, x, 0.03, z, w, h, d);
      }
    }
    addBox(lib, group, patchMat, 19.4, 0.035, 17.15, 1.7, 0.055, 1.15);
    addBox(lib, group, underMat, puddleX - 1.15, 0.012, puddleZ - 0.85, 2.3, 0.03, 1.7);

    const cracks: Array<[number, number, number, number, number]> = [
      [15.2, 14.4, 1.4, 0.045, 0.4],
      [18.1, 16.8, 1.8, 0.04, -0.55],
      [20.4, 15.2, 1.3, 0.05, 0.9],
      [17.2, 19.1, 1.6, 0.04, 0.25],
      [21.3, 18.6, 1.15, 0.045, -0.8],
      [14.6, 18.2, 1.05, 0.04, 1.15],
    ];
    for (const [cx, cz, len, width, rot] of cracks) {
      const crack = addBox(lib, group, crackMat, cx - len / 2, 0.085, cz - width / 2, len, 0.015, width);
      crack.rotation.y = rot;
    }

    const puddleGeo = lib.track(new THREE.CircleGeometry(1.05, 22));
    const puddle = new THREE.Mesh(puddleGeo, puddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.set(1.25, 0.86, 1);
    puddle.position.set(puddleX, 0.055, puddleZ);
    group.add(puddle);
    const glintGeo = lib.track(new THREE.CircleGeometry(0.38, 14));
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.rotation.x = -Math.PI / 2;
    glint.scale.set(1.5, 0.55, 1);
    glint.position.set(puddleX - 0.15, 0.062, puddleZ + 0.08);
    group.add(glint);

    return group;
  },
};
