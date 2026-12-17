import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p422-laundry-boat',
  name: 'Laundry boat',
  place: 'Vienna canal',
  footprint: { w: 10.6, d: 5.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p422-laundry-boat';

    const quay = lib.color('#c8bfb0', { roughness: 0.92 });
    const hull = lib.color('#3f6e86', { roughness: 0.7 });
    const hullDark = lib.color('#2a4e62', { roughness: 0.78 });
    const stripe = lib.color('#f4f1ea', { roughness: 0.58 });
    const rub = lib.color('#8a3a32', { roughness: 0.62 });
    const deck = lib.color('#8d704c', { roughness: 0.88 });
    const pole = lib.color('#cbb892', { roughness: 0.84 });
    const line = lib.color('#d7d2c6', { roughness: 0.7 });
    const cloth = lib.color('#f7f4ee', { roughness: 0.9 });
    const clothWarm = lib.color('#e7e0d2', { roughness: 0.92 });
    const clothGrey = lib.color('#d5d8dc', { roughness: 0.88 });
    const peg = lib.color('#c45a4a', { roughness: 0.7 });
    const zinc = lib.color('#c5cbcf', { roughness: 0.32, metalness: 0.62 });
    const zincDark = lib.color('#8e969c', { roughness: 0.4, metalness: 0.55 });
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
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    box(water, 0.05, 0, 0.05, 10.5, 0.14, 3.7);
    box(quay, 0.08, 0, 3.85, 10.42, 0.52, 1.2);

    box(hullDark, 0.85, 0.16, 0.7, 8.7, 0.16, 2.4);
    box(hull, 0.85, 0.32, 0.7, 8.7, 0.26, 2.4);
    box(stripe, 0.85, 0.46, 0.66, 8.7, 0.07, 0.07);
    box(rub, 0.85, 0.52, 0.66, 8.7, 0.05, 0.05);
    box(deck, 1.05, 0.56, 0.9, 8.3, 0.035, 2.0);

    upright(pole, 2.15, 0.59, 1.85, 0.04, 1.65);
    upright(pole, 5.15, 0.59, 1.85, 0.04, 1.65);
    upright(pole, 8.25, 0.59, 1.85, 0.04, 1.65);
    box(line, 2.12, 2.16, 1.83, 6.18, 0.02, 0.02);

    box(cloth, 2.4, 1.15, 1.68, 0.72, 1.0, 0.02);
    box(clothWarm, 3.3, 1.02, 1.7, 0.88, 1.12, 0.02);
    box(cloth, 4.35, 1.22, 1.66, 0.55, 0.92, 0.022);
    box(clothGrey, 6.15, 1.08, 1.72, 0.95, 1.06, 0.02);
    box(cloth, 7.3, 1.28, 1.68, 0.62, 0.86, 0.02);
    box(clothWarm, 2.4, 1.15, 1.68, 0.72, 0.035, 0.028);
    box(cloth, 6.15, 1.08, 1.72, 0.95, 0.04, 0.03);
    box(peg, 2.55, 2.14, 1.8, 0.04, 0.05, 0.04);
    box(peg, 3.55, 2.14, 1.8, 0.04, 0.05, 0.04);
    box(peg, 6.4, 2.14, 1.8, 0.04, 0.05, 0.04);
    box(peg, 7.45, 2.14, 1.8, 0.04, 0.05, 0.04);

    upright(zinc, 6.55, 0.59, 2.45, 0.32, 0.26);
    upright(zincDark, 6.55, 0.84, 2.45, 0.33, 0.03);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.022, 6, 14)), zinc);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(6.55, 0.86, 2.45);
    group.add(rim);

    return group;
  },
};
