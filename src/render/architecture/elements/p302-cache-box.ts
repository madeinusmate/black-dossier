import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p302-cache-box',
  name: 'Cache box',
  place: 'Arctic station',
  footprint: { w: 4.4, d: 3.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const timber = lib.color('#8a847c', { roughness: 0.9 });
    const timberDark = lib.color('#6e6862', { roughness: 0.94 });
    const postMat = lib.color('#5c534c', { roughness: 0.92 });
    const tin = lib.color('#d2d8dc', { roughness: 0.34, metalness: 0.78 });
    const tinDark = lib.color('#a8b0b6', { roughness: 0.42, metalness: 0.7 });
    const iron = lib.color('#2c3136', { roughness: 0.45, metalness: 0.72 });
    const red = lib.color('#c51616', { roughness: 0.62 });
    const redFold = lib.color('#8e1212', { roughness: 0.7 });
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c5d0dc', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.9 });
    const rime = lib.color('#e7f2f8', { roughness: 0.18, metalness: 0.04 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const rod = (mat: THREE.Material, r: number, h: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };
    const dome = (mat: THREE.Material, r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 8, 6)), mat);
      mesh.scale.set(sx, sy, sz);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };

    const posts: Array<[number, number]> = [
      [1.42, 1.12],
      [2.98, 1.12],
      [1.42, 2.38],
      [2.98, 2.38],
    ];
    for (const [x, z] of posts) {
      rod(postMat, 0.045, 0.68, x, 0, z);
      rod(rime, 0.05, 0.04, x, 0.64, z);
    }
    put(timberDark, 1.5, 0.06, 0.08, 1.45, 0.28, 1.08);
    put(timberDark, 1.5, 0.06, 0.08, 1.45, 0.28, 2.3);
    put(timberDark, 0.08, 0.06, 1.15, 1.38, 0.32, 1.16);
    put(timberDark, 0.08, 0.06, 1.15, 2.94, 0.32, 1.16);

    put(timberDark, 1.68, 0.045, 1.38, 1.36, 0.68, 1.06);
    put(timber, 0.045, 0.44, 1.46, 1.34, 0.72, 1.02);
    put(timber, 0.045, 0.44, 1.46, 3.015, 0.72, 1.02);
    put(timberDark, 1.62, 0.44, 0.04, 1.385, 0.72, 1.02);
    put(timber, 1.62, 0.44, 0.04, 1.385, 0.72, 2.44);
    put(timberDark, 1.55, 0.035, 0.03, 1.42, 0.86, 1.055);
    put(timber, 1.55, 0.035, 0.03, 1.42, 1.02, 1.055);
    put(shade, 0.03, 0.4, 1.3, 1.36, 0.74, 1.1);

    put(tin, 1.96, 0.032, 1.66, 1.22, 1.16, 0.92);
    put(tinDark, 1.96, 0.028, 0.03, 1.22, 1.192, 0.92);
    put(tinDark, 1.96, 0.028, 0.03, 1.22, 1.192, 2.55);
    put(tinDark, 0.03, 0.028, 1.66, 1.22, 1.192, 0.92);
    put(tinDark, 0.03, 0.028, 1.66, 3.15, 1.192, 0.92);
    put(tin, 1.7, 0.018, 0.045, 1.35, 1.192, 1.72);
    put(iron, 0.08, 0.03, 0.05, 2.05, 1.192, 1.55);

    put(iron, 0.16, 0.09, 0.055, 2.02, 0.86, 0.965);
    put(iron, 0.045, 0.055, 0.03, 2.075, 0.9, 0.94);
    rod(iron, 0.012, 0.07, 2.1, 0.88, 0.95);
    put(rime, 0.05, 0.02, 0.02, 2.06, 0.95, 0.95);

    const hoist = new THREE.Group();
    hoist.position.set(2.9, 1.78, 2.18);
    const fly = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.28, 0.15, 0.01)), red);
    fly.position.set(0.14, 0, 0);
    fly.rotation.y = 0.45;
    hoist.add(fly);
    const fold = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.16, 0.14, 0.01)), redFold);
    fold.position.set(0.2, -0.01, 0.02);
    fold.rotation.y = -0.35;
    hoist.add(fold);
    group.add(hoist);
    rod(postMat, 0.012, 0.64, 2.9, 1.192, 2.18);
    put(iron, 0.03, 0.02, 0.03, 2.885, 1.192, 2.165);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.2, 1.3, 0.85, 0.32],
      [2.9, 0.15, 1.25, 0.7, 0.22],
      [0.2, 2.55, 1.5, 0.85, 0.4],
      [2.7, 2.6, 1.4, 0.8, 0.28],
      [1.5, 2.55, 0.9, 0.55, 0.18],
      [0.1, 1.15, 0.7, 1.1, 0.16],
      [3.4, 1.2, 0.8, 1.15, 0.26],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 3 === 0 ? shade : snow, w, h, d, x, 0, z);
      put(bright, w * 0.4, h * 0.35, d * 0.35, x + w * 0.28, h * 0.62, z + d * 0.3);
    }
    put(snow, 0.7, 0.1, 0.45, 1.4, 1.192, 2.05);
    put(shade, 0.4, 0.06, 0.28, 1.55, 1.28, 2.12);
    dome(snow, 0.28, 1.3, 0.35, 0.8, 0.7, 0.16, 2.9);
    dome(bright, 0.22, 1.1, 0.3, 0.9, 3.5, 0.12, 0.7);
    put(snow, 1.1, 0.08, 0.16, 0.4, 0.12, 1.6);
    put(shade, 0.8, 0.05, 0.1, 0.55, 0.16, 1.85);
    put(rime, 0.35, 0.02, 0.2, 1.7, 1.192, 1.15);

    return group;
  },
};
