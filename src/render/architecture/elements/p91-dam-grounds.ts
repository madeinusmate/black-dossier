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
  tile = 1.6,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p91-dam-grounds',
  name: 'Taiga, haul road, pour',
  place: 'Bratsk dam',
  footprint: { w: 24, d: 24 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p91-dam-grounds';

    const duff = lib.standard('dirt', { tint: '#3a3228', roughness: 1 });
    const needle = lib.standard('foliage', { tint: '#2a3824', roughness: 0.98 });
    const bark = lib.standard('planks', { tint: '#4a3424', roughness: 0.96 });
    const leaf = lib.standard('foliage', { tint: '#1d3a28', roughness: 0.95 });
    const birchBark = lib.color('#ddd6cc', { roughness: 0.82, metalness: 0 });
    const birchMark = lib.color('#2a241c', { roughness: 0.9, metalness: 0 });
    const birchLeaf = lib.standard('foliage', { tint: '#6a8a48', roughness: 0.94 });
    const cut = lib.color('#2c241c', { roughness: 1, metalness: 0 });
    const sawn = lib.color('#c2b49a', { roughness: 0.86, metalness: 0 });
    const mud = lib.standard('dirt', { tint: '#5c4632', roughness: 1 });
    const mudDry = lib.standard('dirt', { tint: '#7a6244', roughness: 0.98 });
    const mudWet = lib.standard('dirt', { tint: '#3a2e22', roughness: 0.94 });
    const apron = lib.standard('concrete', { tint: '#8a8c86', roughness: 0.96 });
    const dust = lib.color('#d9d4c8', { roughness: 1, metalness: 0 });
    const printMat = lib.color('#5e605a', { roughness: 1, metalness: 0 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3e4c48',
      roughness: 0.18,
      metalness: 0.06,
      transparent: true,
      opacity: 0.72,
    }));

    box(lib, group, duff, 24, 0.34, 8.15, 0, 0, 0);
    box(lib, group, needle, 15.5, 0.03, 6.4, 0.8, 0.34, 0.6, 1.8);
    box(lib, group, needle, 7.2, 0.03, 4.2, 16.2, 0.34, 2.4, 1.8);
    box(lib, group, cut, 24, 0.34, 0.12, 0, 0, 8.03, 0.8);

    box(lib, group, mud, 24, 0.1, 7.35, 0, 0, 8.15);
    box(lib, group, mudDry, 22.4, 0.14, 0.7, 0.8, 0.1, 9.05, 1.4);
    box(lib, group, mudDry, 10.4, 0.16, 0.85, 0.9, 0.1, 11.55, 1.4);
    box(lib, group, mudDry, 8.4, 0.16, 0.85, 14.7, 0.1, 11.55, 1.4);
    box(lib, group, mudDry, 22.4, 0.13, 0.7, 0.8, 0.1, 14.05, 1.4);
    box(lib, group, mudWet, 21.6, 0.04, 0.78, 1.2, 0.1, 10.4, 1.2);
    box(lib, group, mudWet, 21.6, 0.04, 0.78, 1.2, 0.1, 12.85, 1.2);
    box(lib, group, water, 21.2, 0.06, 0.5, 1.4, 0.14, 10.54, 2);
    box(lib, group, water, 21.2, 0.06, 0.5, 1.4, 0.14, 12.99, 2);
    box(lib, group, water, 2.8, 0.05, 2.35, 11.6, 0.12, 10.85, 2);

    const screed = lib.standard('planks', { tint: '#6a503c', roughness: 0.9 });
    box(lib, group, apron, 23.5, 0.28, 8.35, 0.25, 0.08, 15.45);
    box(lib, group, screed, 23.2, 0.12, 0.14, 0.4, 0.28, 15.4, 0.6);
    box(lib, group, dust, 3.4, 0.03, 2.2, 3.2, 0.36, 17.4, 0.8);
    box(lib, group, dust, 4.6, 0.025, 1.6, 11.4, 0.36, 20.2, 0.8);
    box(lib, group, dust, 2.8, 0.03, 2.8, 17.8, 0.36, 18.1, 0.8);
    box(lib, group, dust, 6.2, 0.02, 0.9, 8.5, 0.36, 16.3, 0.8);

    const trunkGeo = lib.track(new THREE.CylinderGeometry(1, 1.05, 1, 7));
    const coneGeo = lib.track(new THREE.ConeGeometry(1, 1, 8));
    const pine = (x: number, z: number, h: number, r: number): void => {
      const trunkH = h * 0.32;
      const trunk = new THREE.Mesh(trunkGeo, bark);
      trunk.scale.set(Math.max(0.08, r * 0.14), trunkH, Math.max(0.08, r * 0.14));
      trunk.position.set(x, trunkH / 2, z);
      group.add(trunk);
      const crown = new THREE.Mesh(coneGeo, leaf);
      const crownH = h * 0.74;
      crown.scale.set(r, crownH, r);
      crown.position.set(x, trunkH + crownH / 2, z);
      group.add(crown);
    };
    pine(2.6, 1.8, 3.4, 1.05);
    pine(6.2, 1.35, 4.8, 1.35);
    pine(10.4, 2.5, 3.1, 1);
    pine(14.7, 1.55, 5.1, 1.4);
    pine(19.4, 2.2, 3.7, 1.15);
    pine(4.4, 4.9, 2.6, 0.85);
    pine(8.6, 5.4, 4.1, 1.2);
    pine(16.2, 4.7, 2.9, 0.95);
    pine(12.1, 6.15, 3.3, 1.05);
    pine(21.2, 4.4, 2.4, 0.75);

    const birch = (x: number, z: number, h: number): void => {
      const trunk = new THREE.Mesh(trunkGeo, birchBark);
      trunk.scale.set(0.07, h, 0.07);
      trunk.position.set(x, h / 2, z);
      group.add(trunk);
      for (let i = 0; i < 4; i += 1) {
        const mark = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.09, 0.08, 0.02)), birchMark);
        mark.position.set(x + 0.06, h * (0.35 + i * 0.14), z);
        group.add(mark);
      }
      const clump = lib.track(new THREE.SphereGeometry(0.45, 7, 6));
      const a = new THREE.Mesh(clump, birchLeaf);
      a.position.set(x + 0.15, h * 0.82, z + 0.05);
      a.scale.set(1.1, 0.8, 1);
      group.add(a);
      const b = new THREE.Mesh(clump, birchLeaf);
      b.position.set(x - 0.2, h * 0.95, z - 0.1);
      b.scale.set(0.8, 0.7, 0.85);
      group.add(b);
    };
    birch(3.8, 3.5, 4.1);
    birch(17.6, 3.2, 3.6);

    const stumpGeo = lib.track(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 7));
    for (const x of [2.4, 5.8, 9.2, 13.6, 18.2, 21.5]) {
      const stump = new THREE.Mesh(stumpGeo, bark);
      stump.position.set(x, 0.48, 7.9);
      group.add(stump);
    }
    const freshCut = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8)), sawn);
    freshCut.position.set(9.2, 0.66, 7.9);
    group.add(freshCut);

    const felled = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.2, 5.1, 7)), bark);
    felled.position.set(10.4, 0.34, 8.15);
    felled.rotation.z = Math.PI / 2;
    felled.rotation.y = 0.28;
    group.add(felled);
    const logEnd = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 7)), sawn);
    logEnd.position.set(12.85, 0.42, 8.55);
    logEnd.rotation.z = Math.PI / 2;
    group.add(logEnd);

    const stick = lib.track(new THREE.BoxGeometry(0.7, 0.03, 0.05));
    for (let i = 0; i < 8; i += 1) {
      const twig = new THREE.Mesh(stick, bark);
      twig.position.set(2.2 + i * 2.4, 0.38, 1.4 + (i % 3) * 1.5);
      twig.rotation.y = i * 0.7;
      group.add(twig);
    }

    const printGeo = lib.track(new THREE.SphereGeometry(0.12, 7, 5));
    for (let i = 0; i < 8; i += 1) {
      const print = new THREE.Mesh(printGeo, printMat);
      const side = i % 2 === 0 ? 0.16 : -0.16;
      print.position.set(12.4 + i * 0.85, 0.4, 16.2 + i * 0.72 + side);
      print.scale.set(1.15, 0.22, 0.55);
      print.rotation.y = 0.55;
      group.add(print);
    }

    return group;
  },
};
