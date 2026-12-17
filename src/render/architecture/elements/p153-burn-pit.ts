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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p153-burn-pit',
  name: 'Burn pit',
  place: 'Syria pump station',
  footprint: { w: 9.4, d: 7.1 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e8d6b2', roughness: 0.98 });
    const black = lib.color('#12100e', { roughness: 0.9 });
    const soot = lib.color('#2a241c', { roughness: 0.95 });
    const sootSoft = lib.color('#3a3428', { roughness: 0.96 });
    const orange = lib.color('#d2652e', { roughness: 0.78 });
    const orangeHot = lib.color('#e07a3a', { roughness: 0.7, emissive: '#a84818', emissiveIntensity: 0.25 });
    const ash = lib.color('#b7b3aa', { roughness: 0.96 });
    const ashDark = lib.color('#8e8a82', { roughness: 0.95 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 9.1, 0.04, 6.8, 1.6);

    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(2.35, 2.42, 0.07, 24)), black);
    bowl.position.set(3.35, 0.08, 3.45);
    group.add(bowl);
    const inner = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.7, 1.85, 0.045, 20)), soot);
    inner.position.set(3.35, 0.1, 3.45);
    group.add(inner);

    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(2.4, 0.09, 7, 28)), orange);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(3.35, 0.13, 3.45);
    group.add(rim);
    const rimHot = new THREE.Mesh(lib.track(new THREE.TorusGeometry(2.28, 0.03, 5, 24)), orangeHot);
    rimHot.rotation.x = Math.PI / 2;
    rimHot.position.set(3.35, 0.15, 3.45);
    group.add(rimHot);

    const stain = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.85, 1.05, 0.025, 14)), soot);
    stain.scale.set(2.15, 1, 0.7);
    stain.position.set(6.55, 0.055, 3.7);
    group.add(stain);
    const stainFar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.55, 0.7, 0.02, 12)), sootSoft);
    stainFar.scale.set(1.8, 1, 0.55);
    stainFar.position.set(7.85, 0.05, 3.95);
    group.add(stainFar);
    addBox(lib, group, soot, 5.4, 0.04, 3.15, 1.6, 0.02, 0.55, 0.3);
    addBox(lib, group, sootSoft, 6.9, 0.04, 4.15, 1.35, 0.018, 0.4, 0.25);
    addBox(lib, group, soot, 7.6, 0.04, 3.35, 1.15, 0.015, 0.32, 0.2);

    const ashBits: Array<[number, number, number, number]> = [
      [2.7, 3.2, 0.34, 0.08],
      [3.5, 3.9, 0.5, 0.06],
      [3.9, 2.9, 0.28, 0.1],
      [2.4, 3.9, 0.22, 0.07],
      [4.1, 3.55, 0.18, 0.12],
    ];
    ashBits.forEach(([x, z, r, h], i) => {
      const pile = new THREE.Mesh(lib.track(new THREE.ConeGeometry(r, h, 6)), i % 2 ? ash : ashDark);
      pile.position.set(x, 0.1 + h / 2, z);
      group.add(pile);
    });
    addBox(lib, group, ash, 3.05, 0.1, 3.25, 0.45, 0.04, 0.3, 0.15);
    addBox(lib, group, ashDark, 2.85, 0.1, 3.55, 0.2, 0.05, 0.16, 0.12);

    const crust = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.2, 0.04, 8)), orange);
    crust.position.set(3.85, 0.12, 3.15);
    group.add(crust);

    return group;
  },
};
