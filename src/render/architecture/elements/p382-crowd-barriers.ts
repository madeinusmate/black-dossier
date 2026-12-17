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
  id: 'p382-crowd-barriers',
  name: 'Crowd barriers',
  place: 'Bornholmer',
  footprint: { w: 3.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const groundMat = lib.standard('concrete', { tint: '#9a968e', roughness: 0.96, grayscale: true });
    const steel = lib.color('#9aa1a6', { roughness: 0.45, metalness: 0.62 });
    const steelDark = lib.color('#6a7074', { roughness: 0.5, metalness: 0.55 });
    const chain = lib.color('#5c6166', { roughness: 0.4, metalness: 0.7 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(3.45, 2.25, 1.1)), groundMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.9, 0.008, 1.3);
    group.add(pad);

    const addFrame = (x: number, y: number, z: number, bent: boolean): void => {
      addBox(lib, group, steel, x, y + 0.92, z, 2.2, 0.045, 0.04, 0.15);
      addBox(lib, group, steel, x, y + 0.08, z, 2.2, 0.04, 0.04, 0.15);
      for (let i = 0; i < 6; i += 1) {
        addBox(lib, group, steel, x + 0.06 + i * 0.4, y + 0.08, z, 0.035, 0.88, 0.035, 0.12);
      }
      addBox(lib, group, steelDark, x + 0.12, y, z - 0.16, 0.06, 0.05, 0.36, 0.12);
      if (bent) {
        addBox(lib, group, steelDark, x + 1.9, y, z - 0.02, 0.08, 0.05, 0.16, 0.1);
        const kink = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.04, 0.28, 0.12)), steelDark);
        kink.position.set(x + 2.05, y + 0.12, z + 0.22);
        kink.rotation.x = 0.85;
        group.add(kink);
      } else {
        addBox(lib, group, steelDark, x + 1.9, y, z - 0.16, 0.06, 0.05, 0.36, 0.12);
      }
      addBox(lib, group, steel, x - 0.02, y + 0.35, z - 0.02, 0.08, 0.16, 0.08, 0.1);
      addBox(lib, group, steel, x + 2.12, y + 0.35, z - 0.02, 0.08, 0.16, 0.08, 0.1);
    };

    addFrame(0.32, 0.02, 0.7, true);
    addFrame(0.4, 0.14, 0.92, false);
    addFrame(0.36, 0.26, 1.16, false);
    addFrame(0.46, 0.36, 1.4, false);

    const linkGeo = lib.track(new THREE.TorusGeometry(0.055, 0.014, 5, 8));
    for (let i = 0; i < 8; i += 1) {
      const link = new THREE.Mesh(linkGeo, chain);
      link.position.set(0.7 + i * 0.22, 1.22 - (i % 3) * 0.04, 1.15 + (i % 2) * 0.08);
      link.rotation.y = i % 2 === 0 ? 0.4 : 1.15;
      group.add(link);
    }

    return group;
  },
};
