import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 3.3;
const D = 2.5;

export const element: ArchitectureElement = {
  id: 'p129-roof-radio-aerial',
  name: 'Roof radio aerial',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const lime = lib.color('#f0e4c8', { roughness: 0.9 });
    const limeShade = lib.color('#d9cba8', { roughness: 0.93 });
    const roof = lib.color('#e7d7b4', { roughness: 0.95 });
    const roofDark = lib.color('#cbb892', { roughness: 0.96 });
    const mast = lib.color('#8d9296', { roughness: 0.4, metalness: 0.55 });
    const wireMat = lib.color('#2c3034', { roughness: 0.5, metalness: 0.45 });
    const ceramic = lib.color('#f7f7f4', { roughness: 0.35 });
    const ceramicShade = lib.color('#d5d2c8', { roughness: 0.4 });

    const roofH = 1.18;
    box(lime, 0.18, 0, 0.2, 2.94, roofH, 2.12);
    box(limeShade, 0.18, 0, 0.2, 2.94, roofH, 0.08);
    box(roof, 0.22, roofH, 0.36, 2.86, 0.05, 1.9);
    box(roofDark, 0.8, roofH + 0.05, 1.1, 0.9, 0.015, 0.55);
    box(roofDark, 1.9, roofH + 0.05, 0.7, 0.7, 0.012, 0.4);

    box(lime, 0.18, roofH, 0.2, 2.94, 0.5, 0.16);
    box(limeShade, 0.18, roofH + 0.42, 0.18, 2.94, 0.08, 0.2);

    const mastX = 0.62;
    const mastZ = 1.55;
    const mastBase = roofH + 0.05;
    box(mast, mastX - 0.06, mastBase, mastZ - 0.06, 0.16, 0.03, 0.16);
    box(mast, mastX - 0.02, mastBase, mastZ - 0.02, 0.04, 0.92, 0.04);
    box(mast, mastX - 0.28, mastBase + 0.88, mastZ - 0.015, 0.56, 0.02, 0.03);

    const ix = 2.28;
    const iz = 0.24;
    const iy = roofH + 0.5;
    box(ceramicShade, ix, iy, iz, 0.07, 0.03, 0.07);
    box(ceramic, ix - 0.015, iy + 0.03, iz - 0.015, 0.1, 0.022, 0.1);
    box(ceramicShade, ix, iy + 0.052, iz, 0.07, 0.028, 0.07);
    box(ceramic, ix - 0.015, iy + 0.08, iz - 0.015, 0.1, 0.02, 0.1);
    box(ceramic, ix + 0.015, iy + 0.1, iz + 0.015, 0.04, 0.04, 0.04);

    const x0 = mastX;
    const y0 = mastBase + 0.9;
    const z0 = mastZ;
    const x1 = ix + 0.035;
    const y1 = iy + 0.12;
    const z1 = iz + 0.035;
    const segments = 8;
    const dx = x1 - x0;
    const dz = z1 - z0;
    const span = Math.hypot(dx, dz);
    const segLen = span / segments;
    const yaw = Math.atan2(-dz, dx);
    for (let i = 0; i < segments; i += 1) {
      const t = (i + 0.5) / segments;
      const x = x0 + dx * t;
      const y = y0 + (y1 - y0) * t;
      const z = z0 + dz * t;
      const mesh = box(wireMat, x - segLen / 2, y, z - 0.008, segLen * 0.96, 0.012, 0.016);
      mesh.rotation.y = yaw;
    }

    box(wireMat, ix + 0.02, 0.28, 0.08, 0.016, iy + 0.08 - 0.28, 0.016);
    box(wireMat, ix - 0.02, 0.22, 0.06, 0.08, 0.016, 0.016);
    box(wireMat, ix + 0.04, 0.22, 0.1, 0.016, 0.08, 0.016);
    box(mast, ix + 0.01, 0.55, 0.055, 0.03, 0.04, 0.02);
    box(mast, ix + 0.01, 1.15, 0.055, 0.03, 0.04, 0.02);

    return group;
  },
};
