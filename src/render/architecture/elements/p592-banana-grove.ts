import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addLeaf = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  angle: number,
  droop: number,
): void => {
  const dx = Math.cos(angle);
  const dz = Math.sin(angle);
  const inner = new THREE.Mesh(lib.track(worldUvBox(0.9, 0.03, 0.5, 0.4)), mat);
  inner.position.set(x + dx * 0.5, y, z + dz * 0.5);
  inner.rotation.y = -angle;
  inner.castShadow = true;
  inner.receiveShadow = true;
  parent.add(inner);
  const outer = new THREE.Mesh(lib.track(worldUvBox(0.78, 0.02, 0.38, 0.4)), mat);
  outer.position.set(x + dx * 1.2, y - droop, z + dz * 1.2);
  outer.rotation.y = -angle;
  outer.castShadow = true;
  parent.add(outer);
};

const addPlant = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  stemMat: THREE.Material,
  leafMat: THREE.Material,
  lowLeaf: THREE.Material,
  x: number,
  z: number,
  turn: number,
  h: number,
): void => {
  const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.2, h, 7)), stemMat);
  stem.position.set(x, h / 2, z);
  stem.castShadow = true;
  parent.add(stem);
  const sheath = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.13, 0.16, 0.45, 7)), lowLeaf);
  sheath.position.set(x, h * 0.55, z);
  parent.add(sheath);
  for (let i = 0; i < 6; i++) {
    const low = i >= 4;
      addLeaf(
        lib,
        parent,
        low ? lowLeaf : leafMat,
        x,
        low ? h * 0.62 : h * 0.92,
        z,
        turn + i * 1.05,
        low ? 0.42 : 0.16,
      );
  }
};

export const element: ArchitectureElement = {
  id: 'p592-banana-grove',
  name: 'Banana grove',
  place: 'Cuba cane',
  footprint: { w: 16, d: 12.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.96 });
    const wet = lib.standard('dirt', { tint: '#5a2a22', roughness: 0.72 });
    const stemMat = lib.standard('foliage', { tint: '#1f6a32', roughness: 0.8 });
    const leafMat = lib.standard('foliage', { tint: '#3f8f3c', roughness: 0.78 });
    const lowLeaf = lib.standard('foliage', { tint: '#1e5c28', roughness: 0.88 });
    const mat = lib.standard('foliage', { tint: '#2a6b30', roughness: 0.92 });
    const purple = lib.color('#6d3a78', { roughness: 0.7 });
    const fruit = lib.color('#d1c15a', { roughness: 0.55 });
    const greenFruit = lib.color('#a8b04a', { roughness: 0.6 });
    const puddle = lib.track(new THREE.MeshStandardMaterial({
      color: '#3a2a22',
      roughness: 0.12,
      metalness: 0.04,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(15.6, 12.1, 1.5)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(8, 0.02, 6.25);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, wet, 4.6, 0.03, 6.2, 6.4, 0.05, 3.6, 1);
    addBox(lib, root, puddle, 6.1, 0.09, 7.3, 2.4, 0.03, 1.5, 0.6);
    addBox(lib, root, mat, 3.2, 0.04, 2.8, 2.4, 0.06, 1.8, 0.4);
    addBox(lib, root, mat, 10.4, 0.04, 3.2, 2.8, 0.05, 2.2, 0.4);
    addBox(lib, root, mat, 6.2, 0.04, 8.6, 3.2, 0.06, 2.4, 0.4);

    addPlant(lib, root, stemMat, leafMat, lowLeaf, 4, 3.8, 0.4, 2.15);
    addPlant(lib, root, stemMat, leafMat, lowLeaf, 12, 4.2, 1.7, 1.9);
    addPlant(lib, root, stemMat, leafMat, lowLeaf, 7.8, 8.8, 0.2, 2.05);

    const pup = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.09, 0.85, 6)), stemMat);
    pup.position.set(4.7, 0.42, 4.35);
    pup.castShadow = true;
    root.add(pup);
    addLeaf(lib, root, lowLeaf, 4.7, 0.78, 4.35, 1.1, 0.2);

    for (let i = 0; i < 6; i++) {
      const a = -0.45 + i * 0.16;
      const ban = new THREE.Mesh(
        lib.track(worldUvBox(0.07, 0.26, 0.065, 0.1)),
        i % 2 === 0 ? fruit : greenFruit,
      );
      ban.position.set(4.48 + Math.sin(a) * 0.1, 1.5 - (i % 3) * 0.04, 3.7 + i * 0.045);
      ban.rotation.z = a;
      ban.castShadow = true;
      root.add(ban);
    }

    const bloom = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.15, 0.46, 7)), purple);
    bloom.position.set(4.5, 1.12, 3.95);
    bloom.rotation.z = Math.PI;
    bloom.castShadow = true;
    root.add(bloom);
    addBox(lib, root, purple, 4.4, 1.28, 3.86, 0.2, 0.08, 0.16, 0.1);
    addBox(lib, root, purple, 4.42, 1.18, 3.88, 0.16, 0.07, 0.14, 0.1);

    return root;
  },
};
