import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p310-barometer-box',
  name: 'Barometer box',
  place: 'Arctic station',
  front: '-z',
  footprint: { w: 3.8, d: 3.0 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const timber = lib.color('#6e5844', { roughness: 0.9 });
    const timberDark = lib.color('#534233', { roughness: 0.94 });
    const white = lib.color('#f4f1ea', { roughness: 0.72 });
    const whiteShade = lib.color('#e4e0d6', { roughness: 0.8 });
    const paper = lib.color('#f3ecd4', { roughness: 0.84 });
    const ink = lib.color('#2c3544', { roughness: 0.7 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0.32,
        color: '#c5dae6',
        roughness: 0.06,
        metalness: 0.12,
        side: THREE.DoubleSide,
      }),
    );
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c9d3de', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });
    const rime = lib.color('#e7f3fa', { roughness: 0.16, metalness: 0.04 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    for (let i = 0; i < 8; i++) {
      put(i % 2 === 0 ? timber : timberDark, 0.36, 1.92, 0.16, 0.22 + i * 0.4, 0, 0.26);
    }
    put(timberDark, 3.2, 0.06, 0.2, 0.22, 0, 0.22);

    put(white, 0.58, 0.5, 0.2, 1.38, 1.08, 0.4);
    put(whiteShade, 0.5, 0.04, 0.02, 1.42, 1.08, 0.58);
    put(whiteShade, 0.04, 0.42, 0.02, 1.42, 1.12, 0.58);
    put(whiteShade, 0.04, 0.42, 0.02, 1.88, 1.12, 0.58);
    put(glass, 0.3, 0.14, 0.012, 1.52, 1.28, 0.595);

    const slatYs = [1.5, 1.45, 1.16, 1.11];
    for (const y of slatYs) {
      const slat = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.46, 0.012, 0.05)), white);
      slat.position.set(1.67, y, 0.64);
      slat.rotation.x = -0.48;
      group.add(slat);
    }

    const curl = (y: number, z: number, rx: number, depth: number, width: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(width, 0.007, depth)), paper);
      mesh.position.set(1.67, y, z);
      mesh.rotation.x = rx;
      const line = new THREE.Mesh(lib.track(new THREE.BoxGeometry(width * 0.62, 0.003, 0.004)), ink);
      line.position.set(0.01, 0.004, 0.01);
      mesh.add(line);
      group.add(mesh);
    };
    curl(1.07, 0.7, 0.22, 0.12, 0.3);
    curl(0.99, 0.84, 0.8, 0.1, 0.28);
    curl(0.9, 0.94, 1.35, 0.09, 0.26);
    curl(0.82, 0.88, 2.05, 0.08, 0.24);

    put(rime, 0.5, 0.02, 0.04, 1.42, 1.56, 0.58);
    const caps: Array<[number, number, number]> = [
      [0.3, 0.55, 0.1],
      [1.1, 0.7, 0.14],
      [2.0, 0.5, 0.08],
      [2.7, 0.6, 0.12],
    ];
    for (const [x, w, h] of caps) put(snow, w, h, 0.28, x, 1.92, 0.2);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.12, 0.7, 1.2, 0.7, 0.28],
      [1.8, 0.85, 1.5, 0.55, 0.16],
      [0.15, 1.8, 1.4, 0.85, 0.34],
      [2.2, 1.9, 1.35, 0.8, 0.22],
      [0.2, 2.45, 1.6, 0.4, 0.14],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.36, h * 0.3, d * 0.3, x + w * 0.28, h * 0.55, z + d * 0.22);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.24, 8, 6)), snow);
    nose.scale.set(1.4, 0.32, 0.7);
    nose.position.set(0.7, 0.1, 2.55);
    group.add(nose);

    return group;
  },
};
