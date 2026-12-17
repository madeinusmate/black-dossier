import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 3.4;
const D = 4.7;

export const element: ArchitectureElement = {
  id: 'p125-chalk-on-the-lane',
  name: 'Chalk on the lane',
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

    const stone = lib.color('#c4b8a4', { roughness: 0.96 });
    const stoneDark = lib.color('#8f8678', { roughness: 0.98 });
    const stonePale = lib.color('#ddd2c0', { roughness: 0.93 });
    const joint = lib.color('#6d675e', { roughness: 0.99 });
    const gutter = lib.color('#4e4b46', { roughness: 0.7 });
    const wet = lib.color('#3e4644', { roughness: 0.22, metalness: 0.06 });
    const curb = lib.color('#b7ab98', { roughness: 0.94 });
    const chalk = lib.color('#f6f3ea', { roughness: 0.9 });
    const chalkWash = lib.color('#cfc6b4', { roughness: 0.96 });

    box(gutter, 0, 0, 0, 0.22, 0.04, D);
    box(wet, 0.03, 0.04, 0.35, 0.14, 0.01, 1.7);
    box(wet, 0.04, 0.04, 2.5, 0.12, 0.008, 1.35);
    box(curb, 0.2, 0, 0, 0.08, 0.1, D);

    box(stone, 0.28, 0, 0, W - 0.28, 0.08, D);
    box(stoneDark, 0.4, 0.08, 0.15, 1.15, 0.012, 1.35);
    box(stonePale, 1.7, 0.08, 0.4, 1.4, 0.01, 1.1);
    box(stoneDark, 0.9, 0.08, 2.7, 1.55, 0.012, 1.45);
    box(stonePale, 2.2, 0.08, 3.3, 0.95, 0.01, 1.05);

    for (let i = 1; i <= 5; i += 1) {
      box(joint, 0.32, 0.08, 0.15 + i * 0.72, W - 0.48, 0.008, 0.016);
    }
    for (let i = 0; i < 4; i += 1) {
      box(joint, 0.7 + i * 0.65, 0.08, 0.08, 0.014, 0.008, D - 0.2);
    }

    const yLine = 0.094;
    const hLine = 0.012;
    const t = 0.026;
    const pitch = 0.4;
    const cellD = 0.32;
    const startZ = 0.58;
    const leftX = 0.82;
    const halfW = 0.56;
    const gap = 0.08;
    const rightX = leftX + halfW + gap;
    const singleW = halfW * 2 + gap;

    const solidOutline = (x: number, z: number, w: number, dth: number) => {
      box(chalk, x, yLine, z, w, hLine, t);
      box(chalk, x, yLine, z + dth - t, w, hLine, t);
      box(chalk, x, yLine, z, t, hLine, dth);
      box(chalk, x + w - t, yLine, z, t, hLine, dth);
    };

    const washedOutline = (x: number, z: number, w: number, dth: number) => {
      box(chalkWash, x + w * 0.38, yLine, z, w * 0.62, hLine, t);
      box(chalkWash, x + w * 0.22, yLine, z + dth - t, w * 0.4, hLine, t);
      box(chalk, x + w * 0.62, yLine, z + dth - t, w * 0.38, hLine, t);
      box(chalk, x + w - t, yLine, z + dth * 0.12, t, hLine, dth * 0.72);
      box(chalkWash, x, yLine, z + dth * 0.48, t, hLine, dth * 0.22);
    };

    const splitOutline = (x: number, z: number, w: number, dth: number) => {
      const mid = w * 0.46;
      box(chalkWash, x + w * 0.16, yLine, z, mid - w * 0.16, hLine, t);
      box(chalk, x + mid, yLine, z, w - mid, hLine, t);
      box(chalkWash, x, yLine, z + dth - t, mid, hLine, t);
      box(chalk, x + mid, yLine, z + dth - t, w - mid, hLine, t);
      box(chalkWash, x, yLine, z + dth * 0.42, t, hLine, dth * 0.28);
      box(chalk, x + w - t, yLine, z, t, hLine, dth);
    };

    const digit = (n: number, x: number, z: number, mat: THREE.Material, wash: boolean) => {
      const sw = 0.09;
      const sh = 0.14;
      const th = 0.018;
      const y = 0.108;
      const h = 0.01;
      const segs: Record<string, [number, number, number, number]> = {
        a: [0, sh - th, sw, th],
        g: [0, sh / 2 - th / 2, sw, th],
        d: [0, 0, sw, th],
        f: [0, sh / 2, th, sh / 2],
        b: [sw - th, sh / 2, th, sh / 2],
        e: [0, 0, th, sh / 2],
        c: [sw - th, 0, th, sh / 2],
      };
      const map: Record<number, string[]> = {
        0: ['a', 'b', 'c', 'd', 'e', 'f'],
        1: ['b', 'c'],
        2: ['a', 'b', 'g', 'e', 'd'],
        3: ['a', 'b', 'g', 'c', 'd'],
        4: ['f', 'g', 'b', 'c'],
        5: ['a', 'f', 'g', 'c', 'd'],
        6: ['a', 'f', 'g', 'e', 'c', 'd'],
        7: ['a', 'b', 'c'],
        8: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
        9: ['a', 'b', 'c', 'd', 'f', 'g'],
      };
      (map[n] ?? []).forEach((key) => {
        if (wash && (key === 'e' || key === 'f')) return;
        const seg = segs[key];
        if (!seg) return;
        const [ox, oz, w, dth] = seg;
        const drawW = wash && (key === 'a' || key === 'g' || key === 'd') ? w * 0.62 : w;
        const drawX = wash && (key === 'a' || key === 'g' || key === 'd') ? ox + w * 0.38 : ox;
        box(mat, x + drawX, y, z + oz, drawW, h, dth);
      });
    };

    const rows: Array<{ kind: 'single' | 'double'; n: number[] }> = [
      { kind: 'single', n: [1] },
      { kind: 'double', n: [2, 3] },
      { kind: 'single', n: [4] },
      { kind: 'double', n: [5, 6] },
      { kind: 'single', n: [7] },
      { kind: 'double', n: [8, 9] },
      { kind: 'single', n: [10] },
    ];

    rows.forEach((row, i) => {
      const z = startZ + i * pitch;
      if (row.kind === 'single') {
        splitOutline(leftX, z, singleW, cellD);
        const head = row.n[0] ?? 0;
        if (head === 10) {
          digit(1, leftX + singleW * 0.34, z + 0.08, chalk, false);
          digit(0, leftX + singleW * 0.56, z + 0.08, chalk, false);
        } else {
          digit(head, leftX + singleW * 0.46, z + 0.08, chalk, false);
        }
        return;
      }
      washedOutline(leftX, z, halfW, cellD);
      solidOutline(rightX, z, halfW, cellD);
      digit(row.n[0] ?? 0, leftX + 0.28, z + 0.08, chalkWash, true);
      digit(row.n[1] ?? 0, rightX + 0.22, z + 0.08, chalk, false);
    });

    const arrow = (cx: number, z: number, mat: THREE.Material, washed: boolean) => {
      const s = 0.04;
      const barbs: Array<[number, number]> = [
        [0, 0.26],
        [-0.07, 0.18],
        [0.07, 0.18],
        [-0.14, 0.1],
        [0.14, 0.1],
        [-0.21, 0.02],
        [0.21, 0.02],
      ];
      barbs.forEach(([dx, dz], index) => {
        if (washed && dx < 0) return;
        if (washed && index > 4) return;
        box(mat, cx + dx, yLine, z + dz, s, hLine, s * 0.75);
      });
      box(mat, cx + 0.005, yLine, z - 0.08, 0.028, hLine, washed ? 0.1 : 0.2);
    };

    arrow(2.72, 1.15, chalk, false);
    arrow(2.68, 3.55, chalk, false);
    arrow(0.52, 2.15, chalkWash, true);

    box(chalkWash, 0.06, 0.042, 1.15, 0.04, 0.008, 0.03);
    box(chalkWash, 0.1, 0.042, 1.28, 0.03, 0.008, 0.025);
    box(chalkWash, 0.05, 0.042, 2.85, 0.045, 0.008, 0.02);
    box(chalkWash, 0.12, 0.042, 3.4, 0.03, 0.008, 0.03);
    box(chalkWash, 0.4, 0.094, 3.15, 0.05, 0.008, 0.02);
    box(chalkWash, 0.62, 0.094, 0.85, 0.04, 0.008, 0.028);

    return group;
  },
};
