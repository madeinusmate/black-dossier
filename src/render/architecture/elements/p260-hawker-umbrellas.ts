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
  tile = 0.35,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p260-hawker-umbrellas',
  name: 'Hawker umbrellas',
  place: 'Hong Kong harbour',
  footprint: { w: 6.5, d: 5.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#555c58', roughness: 0.42, metalness: 0.08 });
    const wet = lib.standard('concrete', { tint: '#3a4240', roughness: 0.26, metalness: 0.12 });
    const bamboo = lib.standard('planks', { tint: '#d2a85c', roughness: 0.76 });
    const rib = lib.standard('planks', { tint: '#a88440', roughness: 0.8 });
    const basketMat = lib.standard('planks', { tint: '#b8894a', roughness: 0.88 });
    const indigo = lib.track(new THREE.MeshStandardMaterial({ color: '#3d4e66', roughness: 0.84, side: THREE.DoubleSide }));
    const cream = lib.track(new THREE.MeshStandardMaterial({ color: '#d9d0bc', roughness: 0.86, side: THREE.DoubleSide }));
    const canvasRed = lib.track(new THREE.MeshStandardMaterial({ color: '#8e2a2a', roughness: 0.8, side: THREE.DoubleSide }));
    const grey = lib.track(new THREE.MeshStandardMaterial({ color: '#8a8e86', roughness: 0.84, side: THREE.DoubleSide }));
    const produce = lib.color('#c45a28', { roughness: 0.6 });
    const leaf = lib.color('#3d6a32', { roughness: 0.75 });
    const gold = lib.color('#d4b15e', { roughness: 0.35, metalness: 0.5 });

    addBox(lib, group, concrete, 0.2, 0, 0.2, 6.1, 0.04, 5.4, 0.7);
    addBox(lib, group, wet, 1.1, 0.04, 1.0, 1.6, 0.012, 1.3, 0.3);
    addBox(lib, group, wet, 4.2, 0.04, 3.5, 1.4, 0.012, 1.2, 0.3);

    const addUmbrella = (
      ox: number,
      oz: number,
      tiltX: number,
      tiltZ: number,
      cloth: THREE.Material,
    ): void => {
      const pivot = new THREE.Group();
      pivot.position.set(ox, 0, oz);
      pivot.rotation.x = tiltX;
      pivot.rotation.z = tiltZ;
      group.add(pivot);
      const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.042, 2.02, 7)), bamboo);
      pole.position.set(0, 1.01, 0);
      pivot.add(pole);
      const canopy = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.8, 0.26, 12, 1, true)), cloth);
      canopy.position.set(0, 2.0, 0);
      pivot.add(canopy);
      const rimGeo = lib.track(new THREE.TorusGeometry(0.78, 0.012, 5, 16));
      rimGeo.rotateX(Math.PI / 2);
      const rimMesh = new THREE.Mesh(rimGeo, rib);
      rimMesh.position.set(0, 1.88, 0);
      pivot.add(rimMesh);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addRod(lib, pivot, rib, 0, 2.1, 0, Math.cos(a) * 0.76, 1.88, Math.sin(a) * 0.76, 0.01);
      }
      const finial = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.04, 6, 5)), gold);
      finial.position.set(0, 2.16, 0);
      pivot.add(finial);
    };

    addUmbrella(1.6, 1.5, 0, 0.2, indigo);
    addUmbrella(4.9, 1.45, -0.18, 0, cream);
    addUmbrella(1.55, 4.2, 0.16, 0.05, canvasRed);
    addUmbrella(4.85, 4.25, 0.04, -0.22, grey);

    const addBasket = (x: number, z: number, kind: 'fruit' | 'leaf'): void => {
      const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 8)), basketMat);
      bowl.position.set(x, 0.14, z);
      group.add(bowl);
      for (let i = 0; i < 4; i++) {
        const bit = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 6, 5)), kind === 'fruit' ? produce : leaf);
        const a = (i / 4) * Math.PI * 2;
        bit.position.set(x + Math.cos(a) * 0.08, 0.26, z + Math.sin(a) * 0.08);
        group.add(bit);
      }
    };
    addBasket(1.25, 1.85, 'fruit');
    addBasket(1.95, 1.2, 'leaf');
    addBasket(4.55, 1.8, 'leaf');
    addBasket(5.2, 1.15, 'fruit');
    addBasket(1.2, 3.85, 'fruit');
    addBasket(1.9, 4.55, 'leaf');
    addBasket(4.5, 4.6, 'fruit');
    addBasket(5.15, 3.9, 'leaf');

    return group;
  },
};
