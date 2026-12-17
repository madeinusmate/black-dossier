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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p272-salt-iron',
  name: 'Salt iron',
  place: 'Hong Kong harbour',
  footprint: { w: 2.5, d: 1.95 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6e726e', roughness: 0.92 });
    const wet = lib.standard('concrete', { tint: '#4a524f', roughness: 0.75 });
    const iron = lib.color('#3a3e42', { roughness: 0.5, metalness: 0.55 });
    const rust = lib.color('#c45c2a', { roughness: 0.72, metalness: 0.4 });
    const rustDark = lib.color('#8a3e22', { roughness: 0.8, metalness: 0.32 });
    const salt = lib.color('#e8e4da', { roughness: 0.9 });
    const saltWet = lib.color('#f4f1e8', { roughness: 0.7 });
    const stain = lib.color('#2f6b5c', { roughness: 0.85 });
    const grip = lib.color('#6a5438', { roughness: 0.9 });

    addBox(lib, group, concrete, 0.28, 0, 0.32, 1.9, 0.14, 1.25, 0.5);
    addBox(lib, group, wet, 0.4, 0.14, 0.45, 1.55, 0.02, 0.95, 0.3);
    addBox(lib, group, stain, 0.55, 0.15, 0.5, 0.7, 0.025, 0.4, 0.2);
    addBox(lib, group, iron, 0.48, 0.14, 0.5, 1.35, 0.04, 0.85, 0.25);

    addBox(lib, group, iron, 0.58, 0.18, 0.55, 0.12, 0.7, 0.68, 0.25);
    addBox(lib, group, iron, 1.42, 0.18, 0.55, 0.12, 0.7, 0.68, 0.25);
    addBox(lib, group, rust, 0.56, 0.2, 0.58, 0.06, 0.4, 0.2, 0.15);
    addBox(lib, group, rustDark, 1.5, 0.35, 0.7, 0.05, 0.28, 0.25, 0.15);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.26, 0.9, 12)), iron);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(1.06, 0.52, 0.89);
    group.add(drum);
    const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12)), salt);
    band.rotation.z = Math.PI / 2;
    band.position.set(1.06, 0.52, 0.89);
    group.add(band);
    const endL = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10)), rust);
    endL.rotation.z = Math.PI / 2;
    endL.position.set(0.66, 0.52, 0.89);
    group.add(endL);
    const endR = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 10)), rustDark);
    endR.rotation.z = Math.PI / 2;
    endR.position.set(1.48, 0.52, 0.89);
    group.add(endR);

    const crustTop = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 8, 6)), saltWet);
    crustTop.position.set(1.06, 0.84, 0.89);
    group.add(crustTop);
    const crustSide = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 8, 6)), salt);
    crustSide.position.set(1.02, 0.58, 1.22);
    group.add(crustSide);
    addBox(lib, group, salt, 0.85, 0.7, 0.58, 0.18, 0.08, 0.1, 0.1);
    addBox(lib, group, saltWet, 1.2, 0.28, 0.7, 0.22, 0.06, 0.16, 0.1);

    addBox(lib, group, iron, 0.62, 0.16, 0.58, 0.06, 0.04, 0.06, 0.08);
    addBox(lib, group, iron, 1.46, 0.16, 0.58, 0.06, 0.04, 0.06, 0.08);
    addBox(lib, group, iron, 0.62, 0.16, 1.12, 0.06, 0.04, 0.06, 0.08);
    addBox(lib, group, iron, 1.46, 0.16, 1.12, 0.06, 0.04, 0.06, 0.08);

    addBox(lib, group, iron, 1.5, 0.82, 0.64, 0.28, 0.055, 0.055, 0.12);
    addBox(lib, group, rust, 1.7, 0.78, 0.62, 0.08, 0.06, 0.08, 0.1);
    addBox(lib, group, iron, 1.66, 0.48, 0.62, 0.06, 0.38, 0.06, 0.12);
    addBox(lib, group, grip, 1.62, 0.46, 0.52, 0.1, 0.08, 0.18, 0.15);
    addBox(lib, group, rustDark, 1.42, 0.6, 0.56, 0.32, 0.2, 0.16, 0.15);
    addBox(lib, group, salt, 1.55, 0.74, 0.58, 0.14, 0.08, 0.1, 0.1);

    return group;
  },
};
