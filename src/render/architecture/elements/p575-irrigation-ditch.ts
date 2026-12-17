import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, salt: number): number => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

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
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p575-irrigation-ditch',
  name: 'Irrigation ditch',
  place: 'Cuba cane',
  footprint: { w: 18, d: 10.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.97 });
    const cut = lib.color('#b24a32', { roughness: 0.96 });
    const cutDark = lib.color('#8a3828', { roughness: 0.97 });
    const cane = lib.color('#2f7a3c', { roughness: 0.72 });
    const caneDeep = lib.color('#246332', { roughness: 0.76 });
    const leaf = lib.color('#1a4a28', { roughness: 0.86 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.75,
      color: '#6a4a28',
    }));

    addBox(lib, group, earth, 0.2, 0, 0.2, 17.6, 0.05, 10.0, 1.6);
    addBox(lib, group, cut, 0.35, 0.05, 0.4, 17.3, 0.3, 2.65, 1.2);
    addBox(lib, group, cutDark, 0.4, 0.05, 2.85, 17.2, 0.16, 1.3, 0.9);
    addBox(lib, group, water, 0.45, 0.05, 4.25, 17.1, 0.1, 1.7, 0.8);
    addBox(lib, group, cutDark, 0.4, 0.05, 6.05, 17.2, 0.16, 1.3, 0.9);
    addBox(lib, group, cut, 0.35, 0.05, 7.15, 17.3, 0.3, 2.9, 1.2);

    const rows = [1.0, 1.85, 8.45, 9.25];
    let n = 0;
    for (const z of rows) {
      for (let x = 0.9; x <= 17.05; x += 0.62) {
        const h = 2.05 + n01(n, 2) * 0.65;
        const plant = new THREE.Group();
        plant.position.set(x, 0.35, z);
        plant.rotation.z = (n01(n, 4) - 0.5) * 0.07;
        plant.rotation.x = (n01(n, 6) - 0.5) * 0.05;
        const stalk = new THREE.Mesh(
          lib.track(new THREE.CylinderGeometry(0.028, 0.042, h, 5)),
          n01(n, 1) > 0.5 ? cane : caneDeep,
        );
        stalk.position.y = h / 2;
        plant.add(stalk);
        const crown = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.15, 0.42, 5)), leaf);
        crown.position.y = h + 0.08;
        plant.add(crown);
        group.add(plant);
        n += 1;
      }
    }

    return group;
  },
};
