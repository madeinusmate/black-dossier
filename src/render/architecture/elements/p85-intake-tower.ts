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
  tile = 1.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slot = (
  lib: MaterialLibrary,
  group: THREE.Group,
  dark: THREE.Material,
  barMat: THREE.Material,
  barGeo: THREE.BoxGeometry,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  face: 'x' | 'z',
): void => {
  if (face === 'z') {
    box(lib, group, dark, w, h, 0.36, x, y, z, 0.6);
    const bars = Math.max(4, Math.round(w / 0.16));
    for (let i = 0; i < bars; i += 1) {
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.scale.set(1, h * 0.96, 1);
      bar.position.set(x + 0.08 + i * ((w - 0.1) / bars), y + h / 2, z + 0.4);
      group.add(bar);
    }
    return;
  }
  box(lib, group, dark, 0.36, h, w, x, y, z, 0.6);
  const bars = Math.max(4, Math.round(w / 0.16));
  for (let i = 0; i < bars; i += 1) {
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.scale.set(1, h * 0.96, 1);
    bar.rotation.y = Math.PI / 2;
    bar.position.set(x + 0.4, y + h / 2, z + 0.08 + i * ((w - 0.1) / bars));
    group.add(bar);
  }
};

export const element: ArchitectureElement = {
  id: 'p85-intake-tower',
  name: 'Intake tower',
  place: 'Bratsk dam',
  footprint: { w: 24, d: 24 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p85-intake-tower';

    const shaftMat = lib.standard('concrete', { tint: '#8b8e86', roughness: 0.93 });
    const fresh = lib.standard('concrete', { tint: '#6a706a', roughness: 0.9 });
    const stain = lib.standard('concrete', { tint: '#2a3834', roughness: 1 });
    const dark = lib.color('#121614', { roughness: 0.9, metalness: 0 });
    const steel = lib.color('#5c6568', { roughness: 0.42, metalness: 0.72 });
    const cabinMat = lib.standard('concrete', { tint: '#9a9c94', roughness: 0.9 });
    const roofMat = lib.color('#3a3e3c', { roughness: 0.88, metalness: 0.08 });
    const glass = lib.color('#1a2428', { roughness: 0.18, metalness: 0.12 });
    const bankMat = lib.standard('concrete', { tint: '#7d827c', roughness: 0.94 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3d646c',
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.58,
    }));

    const sx = 9;
    const sz = 4;
    const sw = 4.2;
    const sd = 3.6;
    const shaftH = 14;

    box(lib, group, water, 23.2, 0.2, 14.5, 0.4, 3.82, 0.35, 4);

    box(lib, group, shaftMat, sw, shaftH, sd, sx, 0, sz);
    box(lib, group, fresh, sw + 0.04, 0.12, sd + 0.04, sx - 0.02, 6.4, sz - 0.02, 1);
    box(lib, group, fresh, sw + 0.04, 0.12, sd + 0.04, sx - 0.02, 10.6, sz - 0.02, 1);
    box(lib, group, stain, sw + 0.12, 0.7, 0.08, sx - 0.06, 3.55, sz + sd, 1);
    box(lib, group, stain, sw + 0.12, 0.7, 0.08, sx - 0.06, 3.55, sz - 0.08, 1);
    box(lib, group, stain, 0.08, 0.7, sd + 0.12, sx - 0.08, 3.55, sz - 0.06, 1);
    box(lib, group, stain, 0.08, 0.7, sd + 0.12, sx + sw, 3.55, sz - 0.06, 1);

    const barGeo = lib.track(new THREE.BoxGeometry(0.055, 1, 0.055));
    slot(lib, group, dark, steel, barGeo, sx + 0.45, 2.35, sz + sd - 0.12, 0.9, 2.9, 'z');
    slot(lib, group, dark, steel, barGeo, sx + 2.55, 2.35, sz + sd - 0.12, 0.9, 2.9, 'z');
    slot(lib, group, dark, steel, barGeo, sx + 0.7, 8.35, sz + sd - 0.1, 0.72, 2.15, 'z');
    slot(lib, group, dark, steel, barGeo, sx + 2.5, 8.35, sz + sd - 0.1, 0.72, 2.15, 'z');
    slot(lib, group, dark, steel, barGeo, sx + sw - 0.16, 5.4, sz + 0.55, 0.85, 2.4, 'x');
    slot(lib, group, dark, steel, barGeo, sx + sw - 0.16, 9.5, sz + 2.15, 0.7, 1.9, 'x');

    const railX = sx + sw + 0.02;
    const railZ0 = sz + 0.35;
    const railZ1 = sz + 0.72;
    box(lib, group, steel, 0.06, 10.3, 0.06, railX, 3.9, railZ0, 0.4);
    box(lib, group, steel, 0.06, 10.3, 0.06, railX, 3.9, railZ1, 0.4);
    const rungGeo = lib.track(new THREE.BoxGeometry(0.05, 0.04, 0.42));
    for (let i = 0; i < 26; i += 1) {
      const rung = new THREE.Mesh(rungGeo, steel);
      rung.position.set(railX + 0.03, 4.15 + i * 0.38, (railZ0 + railZ1) / 2 + 0.03);
      group.add(rung);
    }

    const cabinY = shaftH;
    box(lib, group, cabinMat, 4.7, 2.25, 4.15, sx - 0.25, cabinY, sz - 0.25);
    box(lib, group, roofMat, 5.15, 0.12, 4.6, sx - 0.48, cabinY + 2.25, sz - 0.5, 1);
    box(lib, group, glass, 0.7, 0.55, 0.06, sx + 0.4, cabinY + 1.15, sz - 0.28, 0.4);
    box(lib, group, glass, 0.7, 0.55, 0.06, sx + 2.7, cabinY + 1.15, sz - 0.28, 0.4);
    box(lib, group, glass, 0.06, 0.55, 0.7, sx + sw + 0.22, cabinY + 1.15, sz + 1.3, 0.4);
    box(lib, group, dark, 0.86, 1.9, 0.08, sx + 1.65, cabinY, sz + sd + 0.12, 0.5);
    box(lib, group, steel, 0.08, 0.7, 0.08, sx + 3.6, cabinY + 2.37, sz + 0.4, 0.3);

    const deckZ = sz + sd + 0.15;
    const bankZ = 18.6;
    const deckLen = bankZ + 0.7 - deckZ;
    const deckX = sx + sw / 2 - 0.58;
    box(lib, group, fresh, 1.16, 0.16, deckLen, deckX, cabinY, deckZ);
    box(lib, group, steel, 0.06, 0.78, deckLen, deckX - 0.02, cabinY + 0.16, deckZ, 0.5);
    box(lib, group, steel, 0.06, 0.78, deckLen, deckX + 1.12, cabinY + 0.16, deckZ, 0.5);
    box(lib, group, steel, 0.05, 0.04, deckLen, deckX - 0.01, cabinY + 0.48, deckZ, 0.4);
    box(lib, group, steel, 0.05, 0.04, deckLen, deckX + 1.12, cabinY + 0.48, deckZ, 0.4);
    const postGeo = lib.track(new THREE.BoxGeometry(0.06, 0.84, 0.06));
    const posts = Math.max(1, Math.floor((bankZ - deckZ) / 1.55));
    for (let i = 0; i <= posts; i += 1) {
      const z = deckZ + i * ((bankZ - deckZ) / posts);
      const left = new THREE.Mesh(postGeo, steel);
      left.position.set(deckX + 0.01, cabinY + 0.58, z);
      group.add(left);
      const right = new THREE.Mesh(postGeo, steel);
      right.position.set(deckX + 1.15, cabinY + 0.58, z);
      group.add(right);
    }

    const crest = lib.color('#3a3e42', { roughness: 0.96, metalness: 0.02 });
    box(lib, group, bankMat, 12.2, 4.7, 2.5, 5.9, 0, 14.2);
    box(lib, group, stain, 12.3, 0.55, 0.1, 5.85, 3.55, 14.16, 1);
    box(lib, group, bankMat, 10.8, 9.05, 2.3, 6.6, 0, 16.5);
    box(lib, group, bankMat, 9.6, 14, 4.6, 7.2, 0, bankZ);
    box(lib, group, crest, 8.4, 0.14, 4.05, 7.8, 14, 18.95, 1.2);

    return group;
  },
};
