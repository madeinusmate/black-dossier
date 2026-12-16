import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p56-acqua-alta',
  name: 'Acqua alta sheet',
  place: 'Venice',
  footprint: { w: 18, d: 16 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 1.6): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const mortar = lib.color('#7f7a72', { roughness: 0.98 });
    const paveA = lib.color('#d9d2c4', { roughness: 0.94 });
    const paveB = lib.color('#cfc6b6', { roughness: 0.95 });
    const paveC = lib.standard('cobble', { tint: '#e4ddd0', roughness: 0.96 });
    const dry = lib.color('#efe8da', { roughness: 0.9 });
    const stone = lib.color('#e5dfd2', { roughness: 0.84 });
    const stoneDark = lib.color('#c9c0b0', { roughness: 0.9 });
    const brick = lib.standard('brick', { tint: '#e8bba0', roughness: 0.9 });
    const leaf = lib.color('#3f6a34', { roughness: 0.7 });
    const leafBrown = lib.color('#6a5430', { roughness: 0.75 });
    const board = lib.standard('planks', { tint: '#8d7048', roughness: 0.86 });
    const scrap = lib.color('#d7d2c6', { roughness: 0.8 });

    const waterY = 0.4;
    box(mortar, 0.12, 0, 0.12, 17.76, 0.035, 15.76, 2.2);
    const slab = 1.42;
    const gap = 0.08;
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 10; j++) {
        const x = 0.22 + i * (slab + gap);
        const z = 0.22 + j * (slab + gap);
        if (x + slab > 17.85 || z + slab > 15.85) continue;
        const mat = (i + j) % 3 === 0 ? paveA : (i + j) % 3 === 1 ? paveB : paveC;
        const sink = ((i * 5 + j * 2) % 5) * 0.006;
        box(mat, x, 0.035, z, slab, 0.075 - sink, slab, 1.5);
      }
    }

    const stepX = 2.4;
    const stepZ = 11.35;
    const stepW = 13.2;
    const stepD = 3.85;
    box(stone, stepX, 0, stepZ, stepW, 0.62, stepD);
    box(dry, stepX + 0.12, 0.62, stepZ + 0.12, stepW - 0.24, 0.08, stepD - 0.24, 1.3);
    box(stone, stepX + 0.7, 0.7, stepZ + 0.85, stepW - 1.4, 0.22, stepD - 1.35);
    box(dry, stepX + 0.82, 0.92, stepZ + 0.97, stepW - 1.64, 0.06, stepD - 1.55, 1.2);
    box(stoneDark, stepX + 5.1, 0.98, stepZ + 1.7, 1.15, 2.15, 0.16);
    box(stoneDark, stepX + 6.55, 0.98, stepZ + 1.7, 1.15, 2.15, 0.16);
    box(stone, stepX + 5.1, 2.95, stepZ + 1.55, 2.6, 0.22, 0.42);

    const bridgeX = 7.55;
    const bridgeW = 1.85;
    const archZ = 8.05;
    const archSpan = 3.3;
    const spring = waterY;
    const rise = 0.36;
    const courses = 7;
    const R = (rise * rise + (archSpan / 2) * (archSpan / 2)) / (2 * rise);
    const cy = spring + rise - R;
    for (let i = 0; i < courses; i++) {
      const y0 = spring + (rise * i) / courses;
      const h = rise / courses + 0.025;
      const half = Math.sqrt(Math.max(0, R * R - (y0 - cy) ** 2));
      const stoneW = archSpan / 2 - half;
      if (stoneW > 0.03) {
        box(stone, bridgeX, y0, archZ, bridgeW, h, stoneW);
        box(stone, bridgeX, y0, archZ + archSpan - stoneW, bridgeW, h, stoneW);
      }
    }
    const deckY = spring + rise;
    box(stone, bridgeX - 0.08, deckY, archZ - 0.05, bridgeW + 0.16, 0.14, archSpan + 0.1);
    box(brick, bridgeX - 0.08, deckY + 0.14, archZ - 0.05, 0.16, 0.32, archSpan + 0.1, 1);
    box(brick, bridgeX + bridgeW - 0.08, deckY + 0.14, archZ - 0.05, 0.16, 0.32, archSpan + 0.1, 1);
    box(stone, bridgeX - 0.35, 0, archZ - 1.15, bridgeW + 0.7, deckY + 0.14, 1.15);
    box(dry, bridgeX - 0.2, deckY + 0.14, archZ - 1.05, bridgeW + 0.4, 0.05, 0.95, 1.1);

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(17.7, 15.7));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(9, waterY, 8);
    group.add(water);

    const floatBoard = lib.track(worldUvBox(1.55, 0.04, 0.28, 0.8));
    const boardMesh = new THREE.Mesh(floatBoard, board);
    boardMesh.position.set(3.4, waterY + 0.03, 4.2);
    boardMesh.rotation.y = 0.42;
    group.add(boardMesh);
    const leafA = lib.track(new THREE.BoxGeometry(0.22, 0.012, 0.1));
    const leafMesh = new THREE.Mesh(leafA, leaf);
    leafMesh.position.set(11.8, waterY + 0.02, 5.4);
    leafMesh.rotation.y = 0.8;
    group.add(leafMesh);
    const leafB = lib.track(new THREE.BoxGeometry(0.16, 0.01, 0.08));
    const leafMeshB = new THREE.Mesh(leafB, leafBrown);
    leafMeshB.position.set(5.6, waterY + 0.02, 7.1);
    leafMeshB.rotation.y = -0.4;
    group.add(leafMeshB);
    const paper = lib.track(new THREE.BoxGeometry(0.28, 0.008, 0.2));
    const paperMesh = new THREE.Mesh(paper, scrap);
    paperMesh.position.set(14.2, waterY + 0.018, 3.3);
    paperMesh.rotation.y = 0.25;
    group.add(paperMesh);

    return group;
  },
};
