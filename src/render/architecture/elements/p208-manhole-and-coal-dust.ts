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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p208-manhole-and-coal-dust',
  name: 'Manhole and coal dust',
  place: 'East Berlin',
  footprint: { w: 4.2, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const settA = lib.standard('cobble', { tint: '#a39e94', roughness: 0.95 });
    const settB = lib.standard('rock', { tint: '#7e7a74', roughness: 0.96 });
    const dust = lib.color('#1a1816', { roughness: 1 });
    const iron = lib.color('#3a3e42', { roughness: 0.38, metalness: 0.72 });
    const pattern = lib.color('#2a2e32', { roughness: 0.42, metalness: 0.66 });

    const geo = lib.track(worldUvBox(0.3, 0.055, 0.18, 0.3));
    for (let x = 0.12; x < 3.95; x += 0.34) {
      for (let z = 0.12; z < 3.55; z += 0.22) {
        const cx = x + 0.15 - 1.7;
        const cz = z + 0.09 - 1.85;
        if (cx * cx + cz * cz < 0.42) continue;
        const missing = Math.abs(x - 2.85) < 0.05 && Math.abs(z - 2.4) < 0.05;
        if (missing) {
          addBox(lib, group, dust, x, 0.01, z, 0.26, 0.03, 0.16, 0.2);
          continue;
        }
        const mesh = new THREE.Mesh(geo, (x * 3 + z) % 0.7 < 0.34 ? settA : settB);
        mesh.position.set(x + 0.15, 0.04, z + 0.09);
        group.add(mesh);
      }
    }

    const cover = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 16)), iron);
    cover.position.set(1.7, 0.09, 1.85);
    group.add(cover);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.52, 0.035, 6, 16)), pattern);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.7, 0.12, 1.85);
    group.add(ring);
    addBox(lib, group, pattern, 1.22, 0.11, 1.82, 0.96, 0.02, 0.05, 0.1);
    addBox(lib, group, pattern, 1.67, 0.11, 1.38, 0.05, 0.02, 0.94, 0.1);
    addBox(lib, group, pattern, 1.4, 0.115, 1.55, 0.6, 0.015, 0.04, 0.08);

    const fan = [
      [2.15, 1.55, 0.35, 0.22],
      [2.4, 1.85, 0.4, 0.28],
      [2.55, 2.2, 0.32, 0.24],
      [2.2, 2.15, 0.28, 0.2],
      [2.7, 1.7, 0.22, 0.18],
      [1.95, 2.35, 0.3, 0.16],
    ] as const;
    for (const [x, z, w, d] of fan) addBox(lib, group, dust, x, 0.07, z, w, 0.02, d, 0.2);
    addBox(lib, group, dust, 2.35, 0.08, 1.95, 0.55, 0.015, 0.08, 0.1);

    return group;
  },
};
