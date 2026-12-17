import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number): number => {
  const s = Math.sin(i * 127.1 + 4.2) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p305-block-wind-wall',
  name: 'Block wind wall',
  place: 'Arctic station',
  footprint: { w: 4.6, d: 3.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const snow = lib.color('#f7fbff', { roughness: 0.94 });
    const mid = lib.color('#e4edf5', { roughness: 0.96 });
    const shade = lib.color('#c5d2e0', { roughness: 0.98 });
    const joint = lib.color('#9aafc2', { roughness: 0.9 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });
    const hole = lib.color('#6e7d8c', { roughness: 0.95 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const bw = 0.4;
    const bd = 0.4;
    const pitch = 0.425;
    const step = 0.38;
    const tones = [snow, mid, shade];
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 === 0 ? 0 : 0.2;
      const count = row % 2 === 0 ? 8 : 7;
      for (let col = 0; col < count; col++) {
        if (row === 2 && col === 4) continue;
        const j = n01(row * 17 + col * 3);
        const h = 0.33 + j * 0.03;
        const x = 0.45 + offset + col * pitch + (j - 0.5) * 0.012;
        const z = 1.25 + (n01(col * 9 + row) - 0.5) * 0.01;
        const tone = tones[(row + col) % 3] ?? snow;
        put(tone, bw, h, bd, x, row * step, z);
        if ((row + col) % 4 === 0) {
          put(joint, 0.012, h * 0.8, 0.02, x - 0.01, row * step + 0.03, z + 0.02);
        }
      }
    }
    put(hole, 0.32, 0.28, 0.22, 2.18, 0.8, 1.34);

    const fallen = put(mid, 0.4, 0.34, 0.4, 2.05, 0.1, 0.55);
    fallen.rotation.z = 0.18;
    fallen.rotation.y = 0.2;

    const cornice: Array<[number, number, number, number]> = [
      [0.5, 1.1, 1.15, 0.55],
      [1.55, 1.05, 1.3, 0.7],
      [2.8, 1.12, 1.05, 0.5],
    ];
    for (const [x, z, w, d] of cornice) {
      put(bright, w, 0.12, d, x, 1.42, z);
      put(snow, w * 0.55, 0.06, d * 0.4, x + 0.15, 1.52, z + 0.12);
    }
    const lip = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.2, 8, 6)), snow);
    lip.scale.set(1.6, 0.28, 0.7);
    lip.position.set(1.9, 1.56, 1.15);
    group.add(lip);
    const lipB = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.16, 8, 6)), bright);
    lipB.scale.set(1.4, 0.3, 0.8);
    lipB.position.set(3.15, 1.54, 1.55);
    group.add(lipB);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.15, 1.5, 0.85, 0.48],
      [1.7, 0.12, 1.2, 0.55, 0.28],
      [3.15, 0.18, 1.2, 0.7, 0.4],
      [0.2, 1.85, 0.7, 1.3, 0.22],
      [3.55, 1.9, 0.85, 1.2, 0.18],
      [0.4, 2.7, 1.6, 0.7, 0.34],
      [2.3, 2.85, 1.7, 0.55, 0.2],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.4, h * 0.3, d * 0.32, x + w * 0.25, h * 0.6, z + d * 0.25);
    }
    put(mid, 1.6, 0.05, 0.12, 0.5, 0.22, 2.2);
    put(shade, 1.1, 0.04, 0.08, 0.8, 0.25, 2.45);

    return group;
  },
};
