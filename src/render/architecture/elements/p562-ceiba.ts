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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p562-ceiba',
  name: 'Ceiba',
  place: 'Cuba cane',
  footprint: { w: 18, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const earthDark = lib.color('#6e3022', { roughness: 0.97 });
    const bark = lib.color('#8c8882', { roughness: 0.9 });
    const barkDark = lib.color('#5e5a56', { roughness: 0.94 });
    const canopy = lib.color('#14281c', { roughness: 0.9 });
    const canopyLift = lib.color('#1c3426', { roughness: 0.88 });
    const litter = lib.color('#243628', { roughness: 0.95 });

    const cx = 9;
    const cz = 9;
    addBox(lib, group, earth, 0.4, 0, 0.4, 17.2, 0.06, 17.2, 1.6);
    addBox(lib, group, earthDark, 4.2, 0.06, 4.4, 9.4, 0.03, 9.2, 1.2);

    const swell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.55, 2.05, 0.5, 12)), bark);
    swell.position.set(cx, 0.25, cz);
    group.add(swell);

    const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.95, 1.42, 7.6, 12)), bark);
    trunk.position.set(cx, 0.45 + 3.8, cz);
    group.add(trunk);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.15;
      const fissure = new THREE.Mesh(lib.track(worldUvBox(0.07, 4.4, 0.14, 0.45)), barkDark);
      fissure.position.set(cx + Math.sin(a) * 1.18, 3.5, cz + Math.cos(a) * 1.18);
      fissure.rotation.y = a;
      group.add(fissure);
    }

    for (let i = 0; i < 6; i++) {
      const fin = new THREE.Group();
      fin.position.set(cx, 0, cz);
      fin.rotation.y = (i / 6) * Math.PI * 2 + 0.35;
      const plate = new THREE.Mesh(lib.track(worldUvBox(2.25, 2.9, 0.32, 0.85)), bark);
      plate.position.set(1.25 + 1.12, 1.45, 0);
      fin.add(plate);
      const toe = new THREE.Mesh(lib.track(worldUvBox(0.95, 0.72, 0.4, 0.6)), barkDark);
      toe.position.set(1.25 + 1.95, 0.36, 0);
      fin.add(toe);
      group.add(fin);
    }

    const crown = new THREE.Mesh(lib.track(new THREE.SphereGeometry(5.05, 10, 8)), canopy);
    crown.position.set(cx, 11.15, cz);
    group.add(crown);
    const lumps: Array<[number, number, number, number, THREE.Material]> = [
      [1.7, 10.4, 1.1, 2.9, canopyLift],
      [-1.8, 10.6, 0.6, 2.7, canopy],
      [0.4, 12.3, -1.6, 2.5, canopyLift],
      [-0.6, 10.2, -1.5, 2.6, canopy],
      [1.2, 11.8, 1.8, 2.15, canopyLift],
    ];
    for (const [ox, oy, oz, r, mat] of lumps) {
      const lump = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 8, 6)), mat);
      lump.position.set(cx + ox, oy, cz + oz);
      group.add(lump);
    }

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const pad = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.34, 0.03, 6)), litter);
      pad.position.set(cx + Math.sin(a) * (2.4 + (i % 3) * 0.35), 0.1, cz + Math.cos(a) * (2.2 + (i % 2) * 0.4));
      group.add(pad);
    }

    return group;
  },
};
