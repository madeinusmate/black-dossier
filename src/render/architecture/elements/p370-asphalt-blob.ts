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

export const element: ArchitectureElement = {
  id: 'p370-asphalt-blob',
  name: 'Asphalt blob',
  place: 'Bornholmer',
  footprint: { w: 6.6, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const bed = lib.standard('dirt', { tint: '#5c5044', roughness: 0.98 });
    const settA = lib.standard('rock', { tint: '#8e8a82', roughness: 0.96 });
    const settB = lib.standard('cobble', { tint: '#6a6660', roughness: 0.97 });
    const settC = lib.standard('rock', { tint: '#a39e94', roughness: 0.95 });
    const tar = lib.color('#1a1c1e', { roughness: 0.9 });
    const tarHot = lib.color('#101214', { roughness: 0.84 });
    const tire = lib.color('#070808', { roughness: 0.72 });

    addBox(lib, group, bed, 0, 0, 0, 6.6, 0.03, 5.4, 0.6);

    const sw = 0.28;
    const sd = 0.16;
    const sh = 0.07;
    const settGeo = lib.track(worldUvBox(sw, sh, sd, 0.28));
    const mats = [settA, settB, settC];
    const inBlob = (cx: number, cz: number): boolean => {
      const nx = (cx - 3.3) / 1.15;
      const nz = (cz - 2.6) / 0.98;
      const wobble = Math.sin(cx * 2.6) * 0.16 + Math.cos(cz * 3.3) * 0.12;
      return nx * nx + nz * nz < 0.7 + wobble;
    };

    let iz = 0;
    for (let z = 0.1; z + sd < 5.3; z += 0.22) {
      const stagger = (iz % 2) * 0.13;
      let ix = 0;
      for (let x = 0.08 + stagger; x + sw < 6.5; x += 0.32) {
        const cx = x + sw / 2;
        const cz = z + sd / 2;
        if (inBlob(cx, cz)) {
          ix += 1;
          continue;
        }
        const stone = new THREE.Mesh(settGeo, mats[(ix + iz) % 3]!);
        const edge = inBlob(cx + 0.28, cz) || inBlob(cx - 0.28, cz) || inBlob(cx, cz + 0.22);
        stone.position.set(cx, edge ? 0.08 : sh / 2 + ((ix + iz) % 3) * 0.004, cz);
        if (edge) {
          stone.rotation.z = ((ix % 3) - 1) * 0.1;
          stone.rotation.x = iz % 2 === 0 ? 0.08 : -0.06;
        }
        group.add(stone);
        ix += 1;
      }
      iz += 1;
    }

    const blobs: Array<[number, number, number, number]> = [
      [2.05, 1.6, 2.45, 1.55],
      [3.3, 1.5, 1.9, 1.95],
      [2.35, 2.5, 2.4, 1.25],
      [3.85, 2.65, 1.25, 1.2],
      [2.1, 2.3, 0.9, 0.95],
      [4.5, 2.1, 0.75, 0.85],
    ];
    blobs.forEach(([x, z, w, d], i) => {
      addBox(lib, group, i % 2 === 0 ? tar : tarHot, x, 0.034 + (i % 3) * 0.006, z, w, 0.065, d, 0.35);
    });

    const mark = new THREE.Group();
    addBox(lib, mark, tire, 0, 0, 0, 2.3, 0.01, 0.1, 0.15);
    addBox(lib, mark, tire, 0.05, 0, 0.2, 2.15, 0.01, 0.09, 0.15);
    mark.position.set(2.45, 0.12, 2.05);
    mark.rotation.y = -0.4;
    group.add(mark);

    const chip = new THREE.Mesh(settGeo, settB);
    chip.position.set(4.35, 0.11, 3.15);
    chip.rotation.z = 0.35;
    chip.rotation.y = 0.5;
    chip.scale.set(0.55, 0.65, 0.6);
    group.add(chip);

    return group;
  },
};
