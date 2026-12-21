import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p311-storm-shutter',
  name: 'Storm shutter',
  place: 'Arctic station',
  front: '-z',
  footprint: { w: 4.2, d: 3.0 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const wall = lib.color('#5e5348', { roughness: 0.92 });
    const wallDark = lib.color('#433c36', { roughness: 0.95 });
    const opening = lib.color('#14181c', { roughness: 0.9 });
    const shutter = lib.color('#8d8882', { roughness: 0.84 });
    const shutterDark = lib.color('#6f6b66', { roughness: 0.88 });
    const iron = lib.color('#2a2e32', { roughness: 0.42, metalness: 0.74 });
    const wedgeMat = lib.color('#6b5038', { roughness: 0.9 });
    const frost = lib.color('#e7f4fb', { roughness: 0.14, metalness: 0.05 });
    const snow = lib.color('#f3f6fa', { roughness: 0.96 });
    const shade = lib.color('#c7d2de', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    for (let i = 0; i < 4; i++) {
      put(i % 2 === 0 ? wall : wallDark, 0.22, 1.82, 0.16, 0.28 + i * 0.24, 0, 0.32);
    }
    for (let i = 0; i < 5; i++) {
      put(i % 2 === 0 ? wallDark : wall, 0.22, 1.82, 0.16, 2.37 + i * 0.24, 0, 0.32);
    }
    put(wall, 1.15, 0.32, 0.16, 1.22, 1.5, 0.32);
    put(wallDark, 1.15, 0.68, 0.16, 1.22, 0, 0.32);
    put(opening, 1.02, 0.74, 0.06, 1.3, 0.72, 0.36);

    for (let i = 0; i < 4; i++) {
      put(i % 2 === 0 ? shutter : shutterDark, 0.22, 0.78, 0.035, 1.36 + i * 0.24, 0.7, 0.5);
    }
    put(shutterDark, 0.96, 0.04, 0.04, 1.34, 0.68, 0.5);
    put(shutterDark, 0.96, 0.04, 0.04, 1.34, 1.46, 0.5);

    const bar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.016, 1.2, 7)), iron);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(1.86, 1.08, 0.58);
    group.add(bar);
    put(iron, 0.05, 0.05, 0.04, 1.28, 1.055, 0.54);
    put(iron, 0.05, 0.05, 0.04, 2.38, 1.055, 0.54);

    const wedgeA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.1, 0.045, 0.07)), wedgeMat);
    wedgeA.position.set(1.32, 1.05, 0.6);
    wedgeA.rotation.z = 0.65;
    group.add(wedgeA);
    const wedgeB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.1, 0.04, 0.065)), wedgeMat);
    wedgeB.position.set(2.42, 1.1, 0.6);
    wedgeB.rotation.z = -0.55;
    group.add(wedgeB);

    for (let i = 0; i < 8; i++) {
      const spike = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.007, 0.002, 0.045, 4)), frost);
      spike.position.set(2.36, 0.78 + i * 0.09, 0.58);
      spike.rotation.x = Math.PI / 2;
      group.add(spike);
      put(frost, 0.02, 0.035, 0.015, 2.32, 0.76 + i * 0.09, 0.54);
    }
    put(frost, 0.9, 0.02, 0.02, 1.38, 1.48, 0.52);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.12, 0.15, 1.3, 0.55, 0.32],
      [2.6, 0.12, 1.35, 0.5, 0.24],
      [0.15, 0.85, 0.9, 0.7, 0.18],
      [0.2, 1.7, 1.6, 0.85, 0.3],
      [2.4, 1.85, 1.55, 0.8, 0.2],
      [0.25, 2.4, 1.8, 0.45, 0.14],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.34, h * 0.28, d * 0.3, x + w * 0.28, h * 0.55, z + d * 0.2);
    }
    put(snow, 0.7, 0.06, 0.16, 1.4, 0.68, 0.4);
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.26, 8, 6)), snow);
    nose.scale.set(1.35, 0.3, 0.75);
    nose.position.set(3.3, 0.1, 2.5);
    group.add(nose);

    return group;
  },
};
