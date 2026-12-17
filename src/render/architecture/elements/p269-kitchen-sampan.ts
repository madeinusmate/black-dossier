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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p269-kitchen-sampan',
  name: 'Kitchen sampan',
  place: 'Hong Kong harbour',
  footprint: { w: 7.6, d: 3.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6a6e6c', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#45504d', roughness: 0.72 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.14,
    }));
    const hull = lib.standard('planks', { tint: '#6e5638', roughness: 0.92 });
    const strake = lib.color('#7a3a32', { roughness: 0.78 });
    const tar = lib.color('#1a1814', { roughness: 0.82 });
    const brick = lib.standard('brick', { tint: '#8a4034', roughness: 0.92 });
    const soot = lib.color('#12110f', { roughness: 0.9 });
    const zinc = lib.standard('corrugated', { tint: '#2a2c2a', roughness: 0.62, metalness: 0.45 });
    const wok = lib.color('#1c1e20', { roughness: 0.4, metalness: 0.55 });
    const flueMat = lib.color('#3a342e', { roughness: 0.7, metalness: 0.35 });
    const hemp = lib.color('#b08958', { roughness: 0.95 });
    const rust = lib.color('#c45c2a', { roughness: 0.74, metalness: 0.4 });
    const iron = lib.color('#2a2c2e', { roughness: 0.45, metalness: 0.6 });

    addBox(lib, group, water, 1.35, 0, 0.15, 6.05, 0.1, 3.55, 1.2);
    addBox(lib, group, concrete, 0.12, 0, 0.18, 1.55, 0.56, 3.5, 0.7);
    addBox(lib, group, wet, 1.35, 0.5, 0.3, 0.28, 0.08, 3.2, 0.3);
    addBox(lib, group, iron, 1.15, 0.56, 1.65, 0.22, 0.08, 0.1, 0.15);
    addBox(lib, group, rust, 1.2, 0.64, 1.66, 0.12, 0.06, 0.08, 0.1);

    addBox(lib, group, tar, 2.25, 0.04, 1.18, 4.4, 0.16, 1.4, 0.4);
    addBox(lib, group, hull, 2.15, 0.16, 1.22, 4.55, 0.1, 1.28, 0.45);
    addBox(lib, group, hull, 2.1, 0.18, 1.08, 4.65, 0.28, 0.08, 0.35);
    addBox(lib, group, hull, 2.1, 0.18, 2.48, 4.65, 0.32, 0.08, 0.35);
    addBox(lib, group, strake, 2.1, 0.4, 1.06, 4.65, 0.06, 0.08, 0.3);
    addBox(lib, group, strake, 2.1, 0.42, 2.48, 4.65, 0.08, 0.08, 0.3);
    addBox(lib, group, hull, 2.05, 0.14, 1.28, 0.16, 0.28, 1.15, 0.3);
    addBox(lib, group, hull, 6.62, 0.16, 1.15, 0.12, 0.36, 1.42, 0.3);
    addBox(lib, group, tar, 2.0, 0.1, 1.4, 0.28, 0.16, 0.85, 0.25);
    addBox(lib, group, hull, 2.55, 0.24, 1.35, 0.08, 0.16, 1.05, 0.2);
    addBox(lib, group, hull, 4.3, 0.24, 1.35, 0.08, 0.14, 1.05, 0.2);
    addBox(lib, group, hull, 5.8, 0.24, 1.32, 0.7, 0.04, 0.28, 0.25);

    addBox(lib, group, brick, 3.85, 0.26, 1.48, 0.55, 0.38, 0.48, 0.25);
    addBox(lib, group, soot, 3.92, 0.4, 1.42, 0.22, 0.16, 0.04, 0.15);
    addBox(lib, group, rust, 4.2, 0.5, 1.5, 0.12, 0.06, 0.16, 0.1);

    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.12, 0.08, 10)), wok);
    bowl.position.set(4.12, 0.7, 1.72);
    group.add(bowl);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.17, 0.014, 6, 12)), wok);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(4.12, 0.74, 1.72);
    group.add(rim);
    addBox(lib, group, wok, 3.72, 0.68, 1.66, 0.16, 0.025, 0.06, 0.1);
    addBox(lib, group, wok, 4.36, 0.68, 1.66, 0.16, 0.025, 0.06, 0.1);

    addBox(lib, group, zinc, 4.55, 0.48, 1.38, 0.035, 0.82, 0.78, 0.25);
    addBox(lib, group, soot, 4.57, 0.5, 1.5, 0.02, 0.4, 0.45, 0.15);
    addBox(lib, group, rust, 4.54, 0.48, 1.4, 0.025, 0.12, 0.15, 0.1);

    const flue = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.05, 0.7, 8)), flueMat);
    flue.position.set(4.28, 1.05, 1.58);
    group.add(flue);
    const elbow = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8)), soot);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(4.4, 1.38, 1.58);
    group.add(elbow);
    addBox(lib, group, flueMat, 4.48, 1.32, 1.5, 0.12, 0.04, 0.16, 0.12);
    addBox(lib, group, soot, 4.22, 0.64, 1.52, 0.1, 0.12, 0.1, 0.1);

    addBox(lib, group, hemp, 1.28, 0.46, 1.7, 0.95, 0.055, 0.055, 0.15);
    addBox(lib, group, hemp, 1.18, 0.56, 1.68, 0.07, 0.14, 0.07, 0.1);
    addBox(lib, group, hemp, 2.12, 0.42, 1.7, 0.07, 0.18, 0.07, 0.1);
    addBox(lib, group, iron, 2.08, 0.48, 1.64, 0.08, 0.06, 0.12, 0.1);

    return group;
  },
};
