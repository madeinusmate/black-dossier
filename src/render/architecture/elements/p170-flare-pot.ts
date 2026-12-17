import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p170-flare-pot',
  name: 'Flare pot',
  place: 'Syria pump station',
  footprint: { w: 1.7, d: 1.55 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2b0', roughness: 0.97 });
    const black = lib.color('#1a1816', { roughness: 0.72, metalness: 0.38 });
    const steel = lib.color('#3a3632', { roughness: 0.55, metalness: 0.5 });
    const wick = lib.color('#c2b49a', { roughness: 0.9 });
    const ember = lib.color('#c45a28', { roughness: 0.45, emissive: '#e07030', emissiveIntensity: 0.45 });
    const stain = lib.color('#141210', { roughness: 0.88 });
    const soot = lib.track(new THREE.MeshStandardMaterial({
      color: '#2a2724',
      roughness: 0.96,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(1.55, 1.4, 0.7)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0.85, 0.01, 0.75);
    group.add(ground);

    addBox(lib, group, stain, 0.35, 0.02, 0.32, 0.95, 0.02, 0.85, 0.4);
    addBox(lib, group, stain, 0.55, 0.035, 0.5, 0.5, 0.02, 0.45, 0.3);

    addBox(lib, group, steel, 0.58, 0, 0.52, 0.08, 0.07, 0.08, 0.08);
    addBox(lib, group, steel, 0.9, 0, 0.5, 0.07, 0.07, 0.07, 0.08);
    addBox(lib, group, steel, 0.74, 0, 0.9, 0.08, 0.07, 0.07, 0.08);

    const pot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.22, 0.32, 12)), black);
    pot.position.set(0.78, 0.24, 0.72);
    group.add(pot);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.26, 0.02, 6, 14)), steel);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.78, 0.4, 0.72);
    group.add(rim);

    addBox(lib, group, steel, 1.02, 0.16, 0.62, 0.04, 0.22, 0.04, 0.08);
    addBox(lib, group, steel, 1.02, 0.16, 0.8, 0.04, 0.22, 0.04, 0.08);
    addBox(lib, group, steel, 1.02, 0.36, 0.6, 0.04, 0.04, 0.24, 0.08);

    const wickMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6)), wick);
    wickMesh.position.set(0.78, 0.49, 0.72);
    group.add(wickMesh);
    addBox(lib, group, ember, 0.765, 0.55, 0.705, 0.03, 0.035, 0.03, 0.05);

    const cone = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.05, 0.52, 10)), soot);
    cone.position.set(0.78, 0.74, 0.72);
    group.add(cone);

    return group;
  },
};
