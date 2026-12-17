import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p421-houseboat',
  name: 'Houseboat',
  place: 'Vienna canal',
  footprint: { w: 14.2, d: 6.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p421-houseboat';

    const quay = lib.color('#cfc6b6', { roughness: 0.9 });
    const hull = lib.color('#2f5c4a', { roughness: 0.72 });
    const hullDark = lib.color('#1e3d32', { roughness: 0.8 });
    const stripe = lib.color('#f2efe6', { roughness: 0.6 });
    const cabin = lib.color('#d7b56a', { roughness: 0.78 });
    const cabinTrim = lib.color('#f4f0e6', { roughness: 0.55 });
    const roof = lib.color('#8a4e3a', { roughness: 0.84 });
    const windowMat = lib.color('#1c2428', { roughness: 0.25, metalness: 0.15 });
    const curtain = lib.color('#e6d5c0', { roughness: 0.88 });
    const pot = lib.color('#a15a3c', { roughness: 0.8 });
    const soil = lib.color('#4a3828', { roughness: 0.95 });
    const leaf = lib.color('#3e6b3a', { roughness: 0.78 });
    const plank = lib.color('#b08960', { roughness: 0.86 });
    const hose = lib.color('#1c1c1c', { roughness: 0.7, metalness: 0.15 });
    const iron = lib.color('#3a3e42', { roughness: 0.45, metalness: 0.5 });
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

    box(water, 0.06, 0, 0.05, 14.08, 0.15, 4.7);
    box(quay, 0.1, 0, 4.85, 13.95, 0.68, 1.6);
    box(quay, 0.1, 0.68, 4.85, 13.95, 0.06, 0.1);

    box(hullDark, 1.2, 0.17, 0.75, 11.0, 0.22, 3.15);
    box(hull, 1.2, 0.39, 0.75, 11.0, 0.36, 3.15);
    box(stripe, 1.2, 0.58, 0.72, 11.0, 0.08, 0.08);
    box(stripe, 1.2, 0.58, 3.85, 11.0, 0.08, 0.08);
    box(plank, 1.45, 0.73, 1.05, 10.5, 0.04, 2.6);

    box(cabin, 3.4, 0.75, 1.15, 5.6, 1.55, 2.25);
    box(cabinTrim, 3.3, 0.75, 1.1, 0.08, 1.55, 2.35);
    box(cabinTrim, 8.95, 0.75, 1.1, 0.08, 1.55, 2.35);
    box(roof, 3.15, 2.3, 0.95, 6.15, 0.08, 2.7);
    box(windowMat, 3.75, 1.15, 1.02, 1.15, 0.7, 0.08);
    box(cabinTrim, 3.68, 1.08, 1.0, 1.28, 0.06, 0.04);
    box(cabinTrim, 3.68, 1.82, 1.0, 1.28, 0.06, 0.04);
    box(iron, 3.7, 1.88, 1.0, 1.22, 0.02, 0.03);
    box(curtain, 3.82, 1.42, 0.98, 0.36, 0.42, 0.03);
    box(windowMat, 6.45, 0.82, 3.38, 0.7, 1.22, 0.06);
    box(cabinTrim, 6.4, 0.78, 3.42, 0.8, 0.05, 0.04);

    upright(pot, 8.4, 2.38, 2.9, 0.15, 0.2);
    upright(soil, 8.4, 2.56, 2.9, 0.12, 0.045);
    const plant = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.13, 0.3, 7)), leaf);
    plant.position.set(8.4, 2.74, 2.9);
    group.add(plant);
    box(leaf, 8.22, 2.7, 2.78, 0.16, 0.05, 0.08);
    box(leaf, 8.38, 2.78, 2.95, 0.1, 0.06, 0.14);

    box(plank, 7.35, 0.7, 3.72, 0.4, 0.055, 1.48);
    box(hose, 1.8, 0.68, 5.4, 3.5, 0.045, 0.05);
    box(hose, 5.25, 0.68, 5.12, 0.05, 0.045, 0.38);
    box(hose, 5.24, 0.4, 4.55, 0.045, 0.3, 0.05);
    box(hose, 5.22, 0.74, 3.45, 0.04, 0.04, 1.15);

    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.026, 6, 12)), hose);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(2.55, 0.71, 5.55);
    group.add(coil);

    upright(iron, 9.4, 0.68, 5.55, 0.07, 0.42);
    upright(iron, 10.6, 0.74, 2.2, 0.1, 0.1);

    return group;
  },
};
