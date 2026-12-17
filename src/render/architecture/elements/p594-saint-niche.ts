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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p594-saint-niche',
  name: 'Saint niche',
  place: 'Cuba cane',
  footprint: { w: 4.4, d: 2.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const plaster = lib.standard('plaster', { tint: '#efe4d2', roughness: 0.9 });
    const archMat = lib.standard('plaster', { tint: '#e2d3bc', roughness: 0.88 });
    const shade = lib.standard('plaster', { tint: '#6a6258', roughness: 0.95 });
    const robe = lib.color('#7a2e2e', { roughness: 0.8 });
    const mantle = lib.color('#d9d2c0', { roughness: 0.78 });
    const skin = lib.color('#e7c7a4', { roughness: 0.7 });
    const hair = lib.color('#3a2a22', { roughness: 0.8 });
    const halo = lib.color('#c6a25a', { roughness: 0.55, metalness: 0.2 });
    const tin = lib.color('#d5d9dd', { roughness: 0.32, metalness: 0.7 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(4.1, 2.5, 0.8)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(2.2, 0.02, 1.4);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, plaster, 0.35, 0, 0.4, 3.7, 0.34, 1.4, 0.5);
    addBox(lib, root, plaster, 0.4, 0.34, 0.58, 1.15, 2.02, 0.85, 0.5);
    addBox(lib, root, plaster, 2.85, 0.34, 0.58, 1.15, 2.02, 0.85, 0.5);
    addBox(lib, root, plaster, 0.4, 2.28, 0.7, 3.6, 0.48, 0.72, 0.5);
    addBox(lib, root, shade, 1.55, 0.62, 1.22, 1.3, 1.2, 0.1, 0.3);
    addBox(lib, root, plaster, 1.4, 0.42, 0.28, 1.6, 0.12, 0.72, 0.3);

    const archCx = 2.2;
    const archCy = 1.52;
    const archR = 0.72;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1 - i / 8);
      const cx = archCx + Math.cos(a) * archR;
      const cy = archCy + Math.sin(a) * archR;
      const voussoir = new THREE.Mesh(lib.track(worldUvBox(0.34, 0.26, 0.7, 0.25)), archMat);
      voussoir.position.set(cx, cy, 0.78);
      voussoir.rotation.z = a + Math.PI / 2;
      voussoir.castShadow = true;
      voussoir.receiveShadow = true;
      root.add(voussoir);
    }

    addBox(lib, root, robe, 1.92, 0.72, 1.16, 0.46, 0.78, 0.02, 0.1);
    addBox(lib, root, mantle, 2.08, 0.78, 1.175, 0.14, 0.66, 0.012, 0.1);
    const head = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 10)), skin);
    head.rotation.x = Math.PI / 2;
    head.position.set(2.15, 1.6, 1.175);
    root.add(head);
    addBox(lib, root, hair, 2.04, 1.66, 1.18, 0.22, 0.08, 0.012, 0.1);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.012, 4, 12)), halo);
    ring.position.set(2.15, 1.6, 1.15);
    root.add(ring);

    const stem = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 5)), tin);
    stem.position.set(2.62, 0.64, 0.52);
    root.add(stem);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(lib.track(worldUvBox(0.09, 0.012, 0.045, 0.08)), tin);
      petal.position.set(2.62 + Math.cos(a) * 0.05, 0.75, 0.52 + Math.sin(a) * 0.05);
      petal.rotation.y = -a;
      root.add(petal);
    }
    const heart = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6)), tin);
    heart.position.set(2.62, 0.75, 0.52);
    root.add(heart);

    return root;
  },
};
