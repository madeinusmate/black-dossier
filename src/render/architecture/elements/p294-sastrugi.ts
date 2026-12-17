import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p294-sastrugi',
  name: 'Sastrugi',
  place: 'Arctic station',
  footprint: { w: 9.8, d: 7.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.color('#f7f9fc', { roughness: 0.9 });
    const crest = lib.color('#e4edf5', { roughness: 0.86 });
    const leeBlue = lib.color('#6f8eab', { roughness: 0.92 });
    const troughMat = lib.color('#8eabc4', { roughness: 0.94 });
    const lean = 0.42;
    const sin = Math.sin(lean);
    const cos = Math.cos(lean);

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const ridge = (cx: number, z0: number, d: number, h: number, body: THREE.Material): void => {
      const w = 0.22;
      const yHalf = (w / 2) * sin + (h / 2) * cos;
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), body);
      mesh.rotation.z = lean;
      mesh.position.set(cx, yHalf + 0.012, z0 + d / 2);
      group.add(mesh);
      const bw = 0.06;
      const bh = h * 0.82;
      const yb = (bw / 2) * sin + (bh / 2) * cos;
      const lee = new THREE.Mesh(lib.track(new THREE.BoxGeometry(bw, bh, d * 0.94)), leeBlue);
      lee.rotation.z = lean;
      lee.position.set(cx - 0.11, yb + 0.02, z0 + d / 2);
      group.add(lee);
    };

    const runs: Array<[number, number, number, number]> = [
      [0.75, 0.3, 6.7, 0.34],
      [1.9, 0.45, 3.1, 0.36],
      [1.9, 4.0, 2.9, 0.32],
      [3.05, 0.35, 6.55, 0.38],
      [4.2, 0.5, 2.6, 0.33],
      [4.2, 3.55, 3.35, 0.37],
      [5.35, 0.28, 6.75, 0.35],
      [6.5, 0.4, 4.0, 0.34],
      [6.5, 4.7, 2.2, 0.3],
      [7.65, 0.32, 6.6, 0.36],
      [8.8, 0.55, 3.4, 0.33],
      [8.8, 4.3, 2.55, 0.31],
    ];
    for (let i = 0; i < runs.length; i++) {
      const run = runs[i];
      if (!run) continue;
      ridge(run[0], run[1], run[2], run[3], i % 2 === 0 ? snow : crest);
    }

    const gaps = [1.32, 2.47, 3.62, 4.77, 5.92, 7.07, 8.22];
    for (let i = 0; i < gaps.length; i++) {
      const gx = gaps[i] ?? 1;
      box(troughMat, 0.26, 0.04, 2.2, gx - 0.13, 0.01, 0.4);
      box(troughMat, 0.24, 0.035, 1.8, gx - 0.12, 0.012, 2.9);
      box(troughMat, 0.22, 0.03, 1.9, gx - 0.11, 0.015, 5.0);
    }

    return group;
  },
};
