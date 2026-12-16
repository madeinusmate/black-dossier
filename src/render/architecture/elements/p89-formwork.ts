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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p89-formwork',
  name: 'Leftover formwork',
  place: 'Bratsk dam',
  footprint: { w: 22, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p89-formwork';

    const fresh = lib.standard('concrete', { tint: '#3e4844', roughness: 0.86 });
    const wet = lib.standard('concrete', { tint: '#2a3330', roughness: 0.78 });
    const imprint = lib.standard('concrete', { tint: '#55605a', roughness: 0.9 });
    const imprintDark = lib.standard('concrete', { tint: '#2f3a36', roughness: 0.92 });
    const wood = lib.standard('planks', { tint: '#b7a078', roughness: 0.84 });
    const woodDark = lib.standard('planks', { tint: '#8a704c', roughness: 0.9 });
    const walerMat = lib.standard('planks', { tint: '#6b5038', roughness: 0.9 });
    const rodMat = lib.color('#8d9290', { roughness: 0.35, metalness: 0.78 });
    const chalk = lib.color('#e6e2d4', { roughness: 0.7, metalness: 0 });
    const ground = lib.standard('dirt', { tint: '#5a4a38', roughness: 1 });

    box(lib, group, ground, 21.2, 0.06, 13.2, 0.4, 0, 0.4, 1.6);
    box(lib, group, fresh, 17.2, 7.3, 1.55, 1.4, 0, 4);
    box(lib, group, wet, 17.2, 0.7, 0.06, 1.4, 0, 5.5, 1);

    const boardGeo = lib.track(worldUvBox(0.28, 6.45, 0.05, 0.7));
    const bayX = 1.55;
    const bayW = 6.6;
    const count = 20;
    for (let i = 0; i < count; i += 1) {
      if (i === 4 || i === 11 || i === 16) continue;
      const board = new THREE.Mesh(boardGeo, i % 4 === 0 ? woodDark : wood);
      const x = bayX + (i + 0.5) * (bayW / count);
      board.position.set(x, 3.55, 5.6);
      group.add(board);
    }

    for (const y of [1.35, 3.4, 5.5]) {
      box(lib, group, walerMat, bayW + 0.2, 0.2, 0.16, bayX - 0.1, y, 5.72, 0.8);
    }
    for (const x of [2.15, 3.9, 5.7, 7.45]) {
      box(lib, group, walerMat, 0.16, 5.7, 0.16, x, 0.45, 5.9, 0.6);
    }

    const rodGeo = lib.track(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8));
    const stubGeo = lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8));
    const washer = lib.track(new THREE.BoxGeometry(0.16, 0.16, 0.03));
    for (const x of [2.23, 3.98, 5.78, 7.53]) {
      for (const y of [1.45, 3.5, 5.6]) {
        const rod = new THREE.Mesh(rodGeo, rodMat);
        rod.rotation.x = Math.PI / 2;
        rod.position.set(x, y, 6.15);
        group.add(rod);
        const plate = new THREE.Mesh(washer, rodMat);
        plate.position.set(x, y, 6.52);
        group.add(plate);
      }
    }
    for (let i = 0; i < 8; i += 1) {
      const stub = new THREE.Mesh(stubGeo, rodMat);
      stub.rotation.x = Math.PI / 2;
      stub.position.set(9.4 + (i % 4) * 1.8, 1.6 + Math.floor(i / 4) * 2.4, 5.62);
      group.add(stub);
    }

    const stripe = lib.track(worldUvBox(9.3, 0.09, 0.025, 0.8));
    for (let i = 0; i < 32; i += 1) {
      const line = new THREE.Mesh(stripe, i % 2 === 0 ? imprint : imprintDark);
      line.position.set(13.15, 0.4 + i * 0.2, 5.57);
      group.add(line);
    }
    for (let i = 0; i < 6; i += 1) {
      box(lib, group, imprintDark, 0.035, 6.5, 0.03, 8.7 + i * 1.55, 0.3, 5.55, 0.5);
    }

    const lean = new THREE.Mesh(lib.track(worldUvBox(0.26, 2.7, 0.05, 0.6)), wood);
    lean.position.set(3.5, 1.32, 8.15);
    lean.rotation.x = -0.52;
    group.add(lean);
    const flatA = new THREE.Mesh(lib.track(worldUvBox(2.5, 0.05, 0.26, 0.6)), woodDark);
    flatA.position.set(6.8, 0.1, 9.1);
    flatA.rotation.y = 0.42;
    group.add(flatA);
    const flatB = new THREE.Mesh(lib.track(worldUvBox(2.2, 0.05, 0.26, 0.6)), wood);
    flatB.position.set(10.6, 0.1, 8.7);
    flatB.rotation.y = -0.25;
    group.add(flatB);
    const flatC = new THREE.Mesh(lib.track(worldUvBox(1.8, 0.05, 0.24, 0.6)), woodDark);
    flatC.position.set(13.4, 0.1, 10.3);
    flatC.rotation.y = 0.7;
    group.add(flatC);

    box(lib, group, chalk, 0.72, 0.045, 0.02, 11.7, 3.55, 5.58, 0.3);
    box(lib, group, chalk, 0.045, 0.48, 0.02, 11.72, 3.15, 5.58, 0.3);
    box(lib, group, chalk, 0.045, 0.48, 0.02, 12.35, 3.15, 5.58, 0.3);
    const slash = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.04, 0.55, 0.02)), chalk);
    slash.position.set(12.55, 3.4, 5.6);
    slash.rotation.z = -0.7;
    group.add(slash);

    box(lib, group, walerMat, 0.08, 5.6, 0.08, 16.15, 0.2, 5.72, 0.4);
    box(lib, group, walerMat, 0.08, 5.6, 0.08, 16.55, 0.2, 5.72, 0.4);
    const rungGeo = lib.track(new THREE.BoxGeometry(0.46, 0.04, 0.04));
    for (let i = 0; i < 14; i += 1) {
      const rung = new THREE.Mesh(rungGeo, wood);
      rung.position.set(16.35, 0.45 + i * 0.38, 5.76);
      group.add(rung);
    }

    return group;
  },
};
