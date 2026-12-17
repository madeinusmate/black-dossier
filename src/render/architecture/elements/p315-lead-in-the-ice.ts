import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p315-lead-in-the-ice',
  name: 'Lead in the ice',
  place: 'Arctic station',
  footprint: { w: 6.0, d: 4.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const ice = lib.color('#d5e4ee', { roughness: 0.18, metalness: 0.04 });
    const iceDeep = lib.color('#b7cddd', { roughness: 0.28, metalness: 0.05 });
    const rim = lib.color('#fbfdff', { roughness: 0.72 });
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c5d0dc', { roughness: 0.98 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.7, color: '#16324a' }));
    const mist = lib.track(
      new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0.22,
        color: '#e6eef2',
        roughness: 1,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const floe: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.15, 0.12, 2.2, 0.16, 1.45, ice],
      [2.2, 0.1, 1.8, 0.2, 1.4, iceDeep],
      [3.9, 0.15, 1.85, 0.14, 1.35, ice],
      [0.2, 0.9, 1.4, 0.1, 0.6, iceDeep],
      [4.3, 1.0, 1.4, 0.12, 0.55, ice],
      [0.15, 3.28, 2.4, 0.14, 0.75, ice],
      [2.5, 3.32, 1.7, 0.18, 0.7, iceDeep],
      [4.2, 3.25, 1.55, 0.12, 0.75, ice],
      [0.25, 1.78, 0.9, 0.1, 0.35, ice],
      [2.9, 2.2, 0.35, 0.08, 0.35, iceDeep],
      [3.95, 2.35, 0.4, 0.09, 0.28, ice],
      [5.15, 1.85, 0.55, 0.1, 0.45, ice],
    ];
    for (const [x, z, w, h, d, mat] of floe) put(mat, w, h, d, x, 0, z);

    const channel: Array<[number, number, number, number]> = [
      [0.4, 2.7, 1.2, 0.4],
      [1.2, 2.2, 0.55, 0.7],
      [1.45, 2.05, 1.15, 0.42],
      [2.3, 2.25, 0.5, 0.75],
      [2.55, 2.7, 1.05, 0.38],
      [3.3, 2.0, 0.5, 0.9],
      [3.5, 1.85, 1.2, 0.4],
      [4.45, 2.05, 0.45, 0.7],
      [4.6, 2.45, 1.05, 0.36],
    ];
    for (const [x, z, w, d] of channel) {
      put(water, w, 0.05, d, x, 0.025, z);
      put(mist, w * 0.82, 0.08, d * 0.7, x + w * 0.09, 0.12, z + d * 0.15);
      if (w >= d) {
        put(rim, w, 0.09, 0.1, x, 0.07, z - 0.06);
        put(rim, w, 0.09, 0.1, x, 0.07, z + d - 0.04);
      } else {
        put(rim, 0.1, 0.09, d, x - 0.06, 0.07, z);
        put(rim, 0.1, 0.09, d, x + w - 0.04, 0.07, z);
      }
    }
    put(rim, 0.12, 0.04, 0.08, 1.55, 0.06, 2.35);
    put(rim, 0.1, 0.035, 0.07, 3.7, 0.055, 2.05);
    put(snow, 0.08, 0.03, 0.06, 2.7, 0.05, 2.85);
    put(snow, 0.07, 0.025, 0.05, 4.85, 0.05, 2.55);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.2, 0.15, 1.8, 0.7, 0.32],
      [2.6, 0.12, 1.6, 0.55, 0.22],
      [4.4, 0.18, 1.35, 0.6, 0.28],
      [0.25, 3.45, 2.0, 0.55, 0.24],
      [3.3, 3.5, 2.2, 0.5, 0.16],
      [1.2, 0.55, 0.9, 0.18, 0.08],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(rim, w * 0.32, h * 0.28, d * 0.28, x + w * 0.3, h * 0.55, z + d * 0.22);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.32, 8, 6)), snow);
    nose.scale.set(1.5, 0.28, 0.7);
    nose.position.set(1.1, 0.12, 0.55);
    group.add(nose);
    const noseB = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.26, 8, 6)), ice);
    noseB.scale.set(1.2, 0.3, 0.8);
    noseB.position.set(4.8, 0.1, 3.7);
    group.add(noseB);
    put(shade, 1.4, 0.05, 0.1, 0.6, 0.18, 0.4);
    put(snow, 1.1, 0.04, 0.08, 3.2, 0.2, 3.55);

    return group;
  },
};
