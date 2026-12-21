import * as THREE from 'three';
import { finishWall } from '../masonry';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p425-copper-downpipe',
  name: 'Copper downpipe',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 3.8, d: 4.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p425-copper-downpipe';

    const plaster = lib.color('#e6dfd2', { roughness: 0.92 });
    const stain = lib.color('#c9c0ae', { roughness: 0.9 });
    const pave = lib.color('#c8bfb0', { roughness: 0.93 });
    const copper = lib.color('#6f947c', { roughness: 0.38, metalness: 0.55 });
    const copperDark = lib.color('#4f735c', { roughness: 0.45, metalness: 0.48 });
    const basin = lib.color('#f4f1ea', { roughness: 0.74 });
    const basinShade = lib.color('#e4ddd0', { roughness: 0.8 });
    const wet = lib.color('#1a2422', { roughness: 0.18, metalness: 0.06 });
    const wetMid = lib.color('#24302c', { roughness: 0.28 });
    const iron = lib.color('#3c4044', { roughness: 0.46, metalness: 0.5 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.75,color:'#6e5a3a'}));

    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const upright = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 10)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    const alongZ = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      len: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 8)), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z + len / 2);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 3.68, 0.1, 0.55);
    box(pave, 0.1, 0, 0.68, 3.55, 0.05, 2.48);
    box(plaster, 0.15, 0, 3.2, 3.45, 3.55, 0.36);
    box(stain, 1.45, 0.4, 3.16, 0.55, 1.6, 0.05);

    box(copperDark, 1.48, 2.72, 2.72, 0.52, 0.36, 0.52);
    upright(copper, 1.75, 0.42, 2.88, 0.055, 2.4);
    alongZ(copper, 1.75, 0.48, 2.18, 0.048, 0.74);
    upright(copperDark, 1.75, 0.28, 2.22, 0.04, 0.24);
    box(iron, 1.68, 1.7, 2.9, 0.14, 0.05, 0.34);
    box(iron, 1.68, 2.35, 2.9, 0.14, 0.05, 0.34);

    const collarA = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.018, 6, 12)), copperDark);
    collarA.rotation.x = Math.PI / 2;
    collarA.position.set(1.75, 1.15, 2.88);
    group.add(collarA);
    const collarB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.018, 6, 12)), copperDark);
    collarB.rotation.x = Math.PI / 2;
    collarB.position.set(1.75, 2.15, 2.88);
    group.add(collarB);

    box(basin, 1.15, 0.05, 1.82, 1.2, 0.08, 0.88);
    box(basinShade, 1.28, 0.13, 1.96, 0.94, 0.02, 0.58);
    box(basin, 1.15, 0.13, 2.58, 1.2, 0.16, 0.1);
    box(basin, 1.15, 0.13, 1.82, 1.2, 0.16, 0.1);
    box(basin, 1.15, 0.13, 1.82, 0.1, 0.16, 0.86);
    box(basin, 2.25, 0.13, 1.82, 0.1, 0.16, 0.86);
    box(wet, 1.4, 0.14, 2.05, 0.55, 0.015, 0.35);

    box(wet, 1.35, 0.05, 1.52, 0.8, 0.012, 0.28);
    box(wetMid, 1.1, 0.05, 1.22, 1.3, 0.01, 0.28);
    box(wet, 0.75, 0.05, 0.92, 1.9, 0.009, 0.28);
    box(wetMid, 0.4, 0.05, 0.68, 2.5, 0.008, 0.24);
    box(wet, 1.45, 0.055, 1.05, 0.45, 0.01, 0.75);

    finishWall(group, lib, 'istrian', 0.15, 3.2, 3.45, 3.55, 0.36);
    return group;
  },
};
