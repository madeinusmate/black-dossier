import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  segments = 10,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, height, segments)), mat);
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p32-tong-lau',
  name: 'Verandah tong lau',
  place: 'Hong Kong harbour',
  footprint: { w: 16, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p32-tong-lau';

    const plaster = lib.standard('plaster', { tint: '#e4d3bc', roughness: 0.94 });
    const plasterDark = lib.standard('plaster', { tint: '#b6a48c', roughness: 0.96 });
    const salt = lib.color('#8e978c', { roughness: 0.94 });
    const brick = lib.standard('brick', { tint: '#b85a42', roughness: 0.9 });
    const railMat = lib.color('#6d675c', { roughness: 0.82 });
    const timber = lib.standard('planks', { tint: '#a97848', roughness: 0.86 });
    const timberDark = lib.standard('planks', { tint: '#6a4a30', roughness: 0.9 });
    const shopDark = lib.color('#1a1612', { roughness: 0.95 });
    const glass = lib.color('#2a3338', { roughness: 0.32, metalness: 0.16 });
    const tiles = lib.standard('roof_tiles', { tint: '#c48a6a', roughness: 0.84 });
    const concrete = lib.standard('concrete', { tint: '#c8c2b4', roughness: 0.94 });
    const sign = lib.color('#7c342e', { roughness: 0.78 });
    const cloth = [
      lib.color('#e4ddd0', { roughness: 0.92 }),
      lib.color('#6d868c', { roughness: 0.9 }),
      lib.color('#8a3a34', { roughness: 0.9 }),
      lib.color('#d9d2c4', { roughness: 0.92 }),
      lib.color('#3d4c46', { roughness: 0.9 }),
    ];

    addBox(group, lib, 16, 0.08, 14, 0, 0, 0, concrete, 2.2);

    const wallX = 0.75;
    const wallW = 14.5;
    const wallZ0 = 0.55;
    const faceZ = 10.85;
    const slabs = [3.5, 6.42, 9.34];

    addBox(group, lib, wallW, 8.55, faceZ - wallZ0, wallX, 3.5, wallZ0, plaster, 1.7);
    addBox(group, lib, 0.42, 3.5, faceZ - wallZ0, wallX, 0, wallZ0, plasterDark, 1.6);
    addBox(group, lib, 0.42, 3.5, faceZ - wallZ0, wallX + wallW - 0.42, 0, wallZ0, plasterDark, 1.6);
    addBox(group, lib, wallW, 0.55, faceZ - wallZ0, wallX, 0, wallZ0, salt, 1.4);
    addBox(group, lib, wallW, 3.5, 0.5, wallX, 0, wallZ0, plasterDark, 1.6);
    addBox(group, lib, wallW - 0.84, 3.35, 0.28, wallX + 0.42, 0.08, 8.05, shopDark, 1.2);
    addBox(group, lib, 7.2, 0.92, 0.78, 4.4, 0.08, 9.15, timber, 1.1);
    addBox(group, lib, 0.12, 1.15, 0.42, 4.7, 1.0, 9.35, timberDark, 0.6);
    addBox(group, lib, 0.42, 0.32, 0.32, 5.3, 1.15, 9.4, lib.color('#8a7048', { roughness: 0.9 }));
    addBox(group, lib, 0.38, 0.28, 0.3, 6.0, 1.2, 9.42, lib.color('#6e5a3c', { roughness: 0.9 }));
    addBox(group, lib, 0.34, 0.4, 0.28, 9.6, 0.9, 9.3, lib.color('#b7a48a', { roughness: 0.88 }));
    addBox(group, lib, 0.3, 0.26, 0.26, 10.2, 1.05, 9.35, lib.color('#5c6a62', { roughness: 0.86 }));

    addBox(group, lib, 0.07, 1.55, 1.7, 15.28, 6.9, 4.4, brick, 0.7);
    addBox(group, lib, 0.05, 2.05, 0.62, 4.15, 6.85, 10.86, plasterDark, 0.8);
    addBox(group, lib, 0.08, 6.4, 0.1, 15.3, 0.4, 6.2, lib.color('#5e6568', { roughness: 0.7, metalness: 0.2 }));

    const columnX = [1.4, 4.55, 7.85, 11.15, 14.45];
    for (const x of columnX) {
      addCyl(group, lib, 0.28, 0.2, x, 0.08, 13.28, salt, 10);
      addCyl(group, lib, 0.2, 0.48, x, 0.28, 13.28, salt, 10);
      addCyl(group, lib, 0.17, 2.62, x, 0.76, 13.28, plaster, 10);
      addBox(group, lib, 0.5, 0.16, 0.5, x - 0.25, 3.34, 13.03, plaster, 0.6);
    }
    addBox(group, lib, 14.2, 0.28, 0.55, 0.9, 3.22, 13.15, plaster, 1.2);

    const hangLeaf = (hingeX: number, angle: number, w: number): void => {
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0, 10.58);
      pivot.rotation.y = angle;
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, 2.78, 0.05, 0.7)), timberDark);
      mesh.position.set(w / 2, 1.5, 0.03);
      pivot.add(mesh);
      group.add(pivot);
    };
    hangLeaf(1.55, 0.18, 0.46);
    hangLeaf(1.55, 0.62, 0.46);
    hangLeaf(1.55, 1.12, 0.46);
    addBox(group, lib, 0.5, 2.78, 0.06, 12.55, 0.1, 10.52, timberDark, 0.7);
    addBox(group, lib, 0.5, 2.78, 0.06, 13.15, 0.1, 10.52, timber, 0.7);
    addBox(group, lib, 2.6, 0.62, 0.08, 6.5, 2.48, 12.15, sign, 0.5);
    addBox(group, lib, 2.3, 0.08, 0.1, 6.65, 2.72, 12.2, lib.color('#e6d8b0', { roughness: 0.75 }));

    slabs.forEach((slabY, index) => {
      const top = slabY + 0.14;
      addBox(group, lib, 14.2, 0.14, 3.08, 0.9, slabY, 10.7, concrete, 1.3);
      addBox(group, lib, 14.05, 0.07, 0.07, 0.98, top + 0.9, 13.52, railMat, 0.4);
      addBox(group, lib, 14.05, 0.05, 0.05, 0.98, top + 0.46, 13.53, railMat, 0.4);
      addBox(group, lib, 14.05, 0.05, 0.05, 0.98, top + 0.1, 13.53, railMat, 0.4);
      for (let i = 0; i <= 15; i++) {
        const x = 1.05 + (i * 13.85) / 15;
        addBox(group, lib, 0.05, 0.9, 0.05, x, top, 13.52, railMat, 0.3);
      }
      for (const x of [0.95, 14.95]) {
        addBox(group, lib, 0.07, 0.07, 2.55, x, top + 0.9, 10.95, railMat, 0.4);
        addBox(group, lib, 0.05, 0.05, 2.55, x, top + 0.46, 10.95, railMat, 0.4);
        for (let i = 0; i <= 3; i++) {
          addBox(group, lib, 0.05, 0.9, 0.05, x, top, 11.05 + i * 0.75, railMat, 0.3);
        }
      }
      if (index === 1) {
        const shirts: Array<[number, number, number]> = [
          [3.15, 0.95, 0],
          [3.7, 0.7, 1],
          [6.35, 1.15, 2],
          [6.9, 0.62, 3],
          [10.4, 0.88, 4],
        ];
        for (const [x, len, ci] of shirts) {
          const mat = cloth[ci];
          if (!mat) continue;
          addBox(group, lib, 0.42, len, 0.05, x, 7.48 - len, 13.8, mat, 0.4);
        }
      }
    });

    const windowY = [4.05, 6.95, 9.85];
    const windowX = [2.35, 5.55, 8.85, 12.05];
    for (const y of windowY) {
      for (const x of windowX) {
        addBox(group, lib, 1.12, 1.28, 0.08, x, y, 10.86, timberDark, 0.5);
        addBox(group, lib, 0.9, 1.05, 0.06, x + 0.11, y + 0.12, 10.9, glass, 0.4);
      }
    }
    addBox(group, lib, 0.08, 1.22, 0.4, 8.72, 6.98, 11.0, timber, 0.4);
    addBox(group, lib, 0.08, 1.22, 0.4, 10.05, 6.98, 11.0, timber, 0.4);
    addBox(group, lib, 0.07, 1.15, 0.85, 15.28, 7.15, 6.4, timberDark, 0.5);
    addBox(group, lib, 0.05, 0.92, 0.62, 15.32, 7.26, 6.52, glass, 0.4);

    addBox(group, lib, 13.6, 0.72, 0.34, 1.2, 12.05, 10.51, plaster, 1.2);
    addBox(group, lib, 0.28, 0.7, 8.6, 0.85, 12.05, 1.3, plaster, 1.2);
    addBox(group, lib, 0.28, 0.7, 8.6, 14.87, 12.05, 1.3, plaster, 1.2);
    addBox(group, lib, 11.2, 0.22, 7.4, 2.4, 12.12, 1.6, tiles, 1.1);
    addBox(group, lib, 11.2, 0.16, 0.7, 2.4, 12.28, 4.6, tiles, 1.1);

    return group;
  },
};
