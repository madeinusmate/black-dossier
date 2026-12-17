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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p373-cable-conduit',
  name: 'Cable conduit',
  place: 'Bornholmer',
  footprint: { w: 9.2, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const groundMat = lib.standard('concrete', { tint: '#9c978f', roughness: 0.96, grayscale: true });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const lidMat = lib.standard('concrete', { tint: '#a39e96', roughness: 0.9 });
    const dark = lib.color('#1c1e20', { roughness: 0.72, metalness: 0.15 });
    const galv = lib.color('#b7bcc0', { roughness: 0.38, metalness: 0.72 });
    const red = lib.color('#b42322', { roughness: 0.5 });
    const white = lib.color('#f3f0e8', { roughness: 0.52 });
    const rust = lib.color('#7a4632', { roughness: 0.86, metalness: 0.28 });

    const apron = new THREE.Mesh(lib.track(worldUvPlane(8.9, 2.5, 1.4)), groundMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(4.6, 0.008, 1.4);
    group.add(apron);

    addBox(lib, group, concrete, 0.35, 0.02, 1.02, 8.45, 0.3, 0.52, 0.45);
    addBox(lib, group, dark, 0.5, 0.16, 1.14, 8.15, 0.12, 0.28, 0.3);

    const lids = [0.48, 1.62, 2.76, 5.04, 6.18, 7.32];
    for (const x of lids) {
      addBox(lib, group, lidMat, x, 0.32, 1.05, 1.02, 0.05, 0.46, 0.35);
    }

    const broken = new THREE.Mesh(lib.track(worldUvBox(1.02, 0.05, 0.46, 0.35)), lidMat);
    broken.position.set(4.15, 0.5, 0.62);
    broken.rotation.z = 0.62;
    group.add(broken);
    addBox(lib, group, concrete, 4.55, 0.08, 0.42, 0.28, 0.06, 0.22, 0.2);

    addBox(lib, group, dark, 3.95, 0.2, 0.72, 0.9, 0.06, 0.08, 0.12);
    addBox(lib, group, dark, 4.15, 0.12, 0.48, 0.08, 0.08, 0.55, 0.1);
    addBox(lib, group, dark, 3.55, 0.04, 0.38, 0.7, 0.06, 0.08, 0.1);
    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.03, 6, 12)), dark);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(3.15, 0.08, 0.48);
    group.add(coil);
    const coil2 = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.03, 6, 12)), dark);
    coil2.rotation.x = Math.PI / 2;
    coil2.position.set(3.15, 0.13, 0.48);
    group.add(coil2);

    for (let x = 0.4; x < 8.7; x += 0.32) {
      addBox(lib, group, x % 0.64 < 0.32 ? red : white, x, 0.1, 0.98, 0.32, 0.1, 0.04, 0.15);
    }

    for (const x of [0.55, 2.55, 4.55, 6.55, 8.35]) {
      addBox(lib, group, galv, x, 0.02, 1.92, 0.08, 1.58, 0.08, 0.2);
      addBox(lib, group, concrete, x - 0.08, 0.02, 1.84, 0.24, 0.08, 0.24, 0.2);
    }
    addBox(lib, group, galv, 0.55, 0.4, 1.94, 7.85, 0.035, 0.035, 0.15);
    addBox(lib, group, galv, 0.55, 0.95, 1.94, 7.85, 0.035, 0.035, 0.15);
    addBox(lib, group, galv, 0.55, 1.4, 1.94, 7.85, 0.035, 0.035, 0.15);
    for (let x = 0.85; x < 8.3; x += 0.42) {
      addBox(lib, group, galv, x, 0.4, 1.95, 0.02, 1.05, 0.02, 0.1);
    }
    addBox(lib, group, rust, 6.55, 0.2, 1.9, 0.09, 0.55, 0.09, 0.15);

    return group;
  },
};
