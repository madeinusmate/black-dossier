import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.55,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p545-pine-wall',
  name: 'Pine wall',
  place: 'Panmunjom',
  footprint: { w: 14.2, d: 6.7 },
  build: (lib) => {
    const root = new THREE.Group();
    const field = lib.standard('grass', { tint: '#b2b072', roughness: 0.95 });
    const fieldDark = lib.standard('grass', { tint: '#8a8a58', roughness: 0.96 });
    const furrow = lib.standard('dirt', { tint: '#6a5438', roughness: 0.98 });
    const duff = lib.standard('dirt', { tint: '#4a3828', roughness: 1 });
    const trunk = lib.standard('planks', { tint: '#6a4a34', roughness: 0.92 });
    const trunkDark = lib.standard('planks', { tint: '#4e3424', roughness: 0.94 });
    const pine = lib.standard('foliage', { tint: '#1a2814', roughness: 0.9 });
    const pineDark = lib.standard('foliage', { tint: '#101c0c', roughness: 0.92 });

    addBox(lib, root, field, 0, 0, 0, 14.2, 0.07, 3.75, 0.8);
    addBox(lib, root, fieldDark, 0, 0.07, 0.4, 14.2, 0.015, 1.4, 0.7);
    addBox(lib, root, furrow, 0.4, 0.08, 1.15, 13.4, 0.02, 0.08, 0.4);
    addBox(lib, root, furrow, 0.2, 0.08, 2.15, 13.6, 0.02, 0.07, 0.4);
    addBox(lib, root, furrow, 0.5, 0.08, 3.05, 13.2, 0.02, 0.08, 0.4);
    addBox(lib, root, duff, 0.2, 0, 3.9, 13.8, 0.06, 2.7, 0.55);

    for (let i = 0; i < 12; i++) {
      const x = 1.28 + i * 1.02;
      const z = 5.22 + (i % 2 === 0 ? -0.1 : 0.12);
      const trunkH = 1.65 + (i % 4) * 0.16;
      const trunkR = 0.11 + (i % 3) * 0.015;
      addCyl(lib, root, i % 2 === 0 ? trunk : trunkDark, x, trunkH / 2, z, trunkR, trunkH, 6, 'y');
      const crown = i === 0 || i === 11 ? 0.68 : 0.9 - (i % 3) * 0.04;
      const layers: Array<{ r: number; h: number; mat: THREE.Material }> = [
        { r: crown, h: 1.9, mat: pine },
        { r: crown * 0.72, h: 1.5, mat: pineDark },
        { r: crown * 0.46, h: 1.15, mat: pine },
      ];
      let base = trunkH * 0.48;
      for (const layer of layers) {
        const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(layer.r, layer.h, 7)), layer.mat);
        mesh.position.set(x, base + layer.h / 2, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);
        base += layer.h * 0.42;
      }
    }

    return root;
  },
};
