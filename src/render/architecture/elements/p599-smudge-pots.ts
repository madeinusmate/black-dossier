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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p599-smudge-pots',
  name: 'Smudge pots',
  place: 'Cuba cane',
  footprint: { w: 16.5, d: 5.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const iron = lib.color('#161616', { roughness: 0.48, metalness: 0.42 });
    const mouth = lib.color('#0a0a0a', { roughness: 0.7, metalness: 0.2 });
    const soot = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a1a1a',
      roughness: 1,
      metalness: 0,
    }));
    const oil = lib.track(new THREE.MeshStandardMaterial({
      color: '#1c140e',
      roughness: 0.18,
      metalness: 0.08,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(16.1, 5.1, 1.4)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(8.25, 0.02, 2.75);
    ground.receiveShadow = true;
    root.add(ground);

    for (let i = 0; i < 7; i++) {
      const x = 1.35 + i * 2.2;
      const z = 2.45 + (i % 2) * 0.22;
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.14, 0.28, 8)), iron);
      body.position.set(x, 0.16, z);
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);
      const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.22, 0.045, 8)), iron);
      rim.position.set(x, 0.31, z);
      rim.castShadow = true;
      root.add(rim);
      const open = i !== 1 && i !== 5;
      if (open) {
        const hole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 8)), mouth);
        hole.position.set(x, 0.3, z);
        root.add(hole);
      } else {
        const lid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 8)), iron);
        lid.position.set(x, 0.35, z);
        lid.castShadow = true;
        root.add(lid);
        const knob = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.05, 0.05, 6)), iron);
        knob.position.set(x, 0.39, z);
        root.add(knob);
      }
      if (i === 3) {
        const cone = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.16, 0.95, 8)), soot);
        cone.position.set(x + 0.04, 0.8, z);
        cone.rotation.z = 0.08;
        cone.castShadow = true;
        root.add(cone);
        addBox(lib, root, soot, x - 0.08, 0.18, z + 0.12, 0.16, 0.16, 0.03, 0.1);
      }
    }

    addBox(lib, root, oil, 6.7, 0.03, 1.15, 2.1, 0.02, 1.35, 0.6);
    addBox(lib, root, oil, 7.35, 0.05, 1.55, 0.9, 0.015, 0.7, 0.4);

    return root;
  },
};
