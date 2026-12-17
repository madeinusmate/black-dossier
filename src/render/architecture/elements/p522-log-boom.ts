import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p522-log-boom',
  name: 'Log boom',
  place: 'Bratsk dam',
  footprint: { w: 16.5, d: 7.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const shore = lib.color('#3f3228', { roughness: 0.98 });
    const mud = lib.color('#2a211a', { roughness: 0.96 });
    const water = lib.color('#5a4434', { roughness: 0.4, metalness: 0.06 });
    const streak = lib.color('#3e3024', { roughness: 0.55 });
    const timber = lib.color('#2c241c', { roughness: 0.9 });
    const cut = lib.color('#6a5340', { roughness: 0.86 });
    const postMat = lib.color('#4a3828', { roughness: 0.9 });
    const chain = lib.color('#6a6e72', { roughness: 0.42, metalness: 0.72 });
    const stone = lib.color('#6e6860', { roughness: 0.94 });
    const anchorMat = lib.color('#5c5a56', { roughness: 0.88 });

    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const cyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      seg: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    box(shore, 0, 0, 0, 16.5, 0.2, 2.25);
    box(mud, 0.4, 0.2, 0.3, 2.2, 0.04, 0.8);
    box(mud, 8.2, 0.2, 0.5, 3.4, 0.03, 0.6);
    box(water, 0, 0.02, 2.05, 16.5, 0.2, 5.35);
    box(streak, 1.2, 0.22, 2.8, 4.5, 0.012, 0.16);
    box(streak, 7.4, 0.22, 4.1, 3.2, 0.01, 0.14);
    box(streak, 12.2, 0.22, 5.6, 2.8, 0.01, 0.12);

    box(stone, 3.4, 0.2, 0.45, 0.35, 0.16, 0.28);
    box(stone, 3.7, 0.2, 0.7, 0.22, 0.1, 0.2);
    box(stone, 11.2, 0.2, 1.15, 0.4, 0.14, 0.26);

    box(postMat, 0.72, 0, 0.48, 0.32, 1.65, 0.32);
    const eye = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.016, 6, 12)), chain);
    eye.position.set(0.88, 1.12, 0.82);
    eye.castShadow = true;
    group.add(eye);

    const log = (x0: number, length: number, z: number) => {
      const y = 0.34;
      const r = 0.15;
      cyl(timber, x0 + length / 2, y, z, r, length - 0.06, 10);
      cyl(cut, x0 + 0.04, y, z, r * 0.9, 0.03, 10);
      cyl(cut, x0 + length - 0.04, y, z, r * 0.9, 0.03, 10);
    };

    const runs = [
      [0.65, 2.95],
      [3.85, 2.85],
      [8.5, 2.75],
      [11.5, 2.65],
      [14.4, 1.65],
    ];
    for (const run of runs) {
      const x0 = run[0] ?? 0;
      const length = run[1] ?? 0;
      log(x0, length, 3.7);
      log(x0, length, 4.7);
    }

    const knot = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.04, 6, 5)), cut);
    knot.position.set(2.1, 0.46, 3.7);
    group.add(knot);
    const knotB = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.035, 6, 5)), cut);
    knotB.position.set(12.4, 0.45, 4.7);
    group.add(knotB);

    const link = (x: number, y: number, z: number, along: 'x' | 'z') => {
      if (along === 'x') box(chain, x, y, z, 0.14, 0.035, 0.06);
      else box(chain, x, y, z, 0.06, 0.035, 0.14);
    };

    link(3.58, 0.46, 3.67, 'x');
    link(3.66, 0.5, 3.78, 'x');
    link(3.58, 0.46, 4.67, 'x');
    link(3.66, 0.5, 4.78, 'x');
    link(11.22, 0.46, 3.67, 'x');
    link(11.3, 0.5, 3.78, 'x');
    link(11.22, 0.46, 4.67, 'x');
    link(11.3, 0.5, 4.78, 'x');
    link(14.15, 0.46, 3.67, 'x');
    link(14.15, 0.46, 4.67, 'x');

    link(2.15, 0.28, 3.95, 'z');
    link(2.15, 0.24, 4.12, 'z');
    link(2.15, 0.28, 4.28, 'z');
    link(12.4, 0.28, 3.95, 'z');
    link(12.4, 0.24, 4.12, 'z');
    link(12.4, 0.28, 4.28, 'z');

    link(6.72, 0.42, 3.68, 'x');
    link(6.78, 0.32, 3.78, 'x');
    link(6.74, 0.22, 3.66, 'x');
    link(8.32, 0.4, 4.66, 'x');
    link(8.38, 0.28, 4.76, 'x');
    link(8.34, 0.18, 4.66, 'x');

    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = 0.95 + (0.8 - 0.95) * t;
      const y = 1.05 + (0.4 - 1.05) * t - Math.sin(t * Math.PI) * 0.16;
      const z = 0.9 + (3.45 - 0.9) * t;
      box(chain, x, y, z, 0.05, 0.03, 0.16);
    }

    box(anchorMat, 15.15, 0.04, 5.85, 0.6, 0.18, 0.42);
    link(15.35, 0.22, 5.15, 'z');
    link(15.35, 0.28, 4.95, 'z');
    link(15.4, 0.36, 4.75, 'z');

    return group;
  },
};
