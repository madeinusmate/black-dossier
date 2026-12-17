import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p145-wash-pole',
  name: 'Wash pole',
  place: 'Algiers casbah',
  footprint: { w: 3.4, d: 2.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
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
      group.add(mesh);
      return mesh;
    };
    const cyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      rt: number,
      rb: number,
      h: number,
      seg = 8,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rt, rb, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };
    const segment = (
      mat: THREE.Material,
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      r: number,
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      const dir = new THREE.Vector3(dx, dy, dz).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(mesh);
      return mesh;
    };

    const floor = lib.color('#e7dfd2', { roughness: 0.92 });
    const floorWorn = lib.color('#d5cbb8', { roughness: 0.94 });
    const parapet = lib.color('#f3efe8', { roughness: 0.9 });
    const parapetStain = lib.color('#e0d6c6', { roughness: 0.93 });
    const coping = lib.color('#f7f4ee', { roughness: 0.86 });
    const socket = lib.color('#3a3834', { roughness: 0.9 });
    const timber = lib.color('#8d8a84', { roughness: 0.88 });
    const timberDark = lib.color('#6f6c66', { roughness: 0.9 });
    const grain = lib.color('#a39e96', { roughness: 0.84 });
    const rope = lib.color('#cbb892', { roughness: 0.92 });
    const ropeDark = lib.color('#a89470', { roughness: 0.94 });
    const fray = lib.color('#e5d7bc', { roughness: 0.96 });

    box(floor, 0, 0, 0, 3.4, 0.08, 2.8);
    box(floorWorn, 1.4, 0.08, 1.1, 0.9, 0.012, 1.2);
    box(floorWorn, 0.4, 0.08, 0.5, 0.7, 0.01, 0.35);

    box(parapet, 0.12, 0.08, 0.12, 3.1, 0.36, 0.16);
    box(coping, 0.1, 0.44, 0.1, 3.14, 0.05, 0.2);
    box(parapet, 0.12, 0.08, 0.28, 0.18, 0.82, 2.05);
    box(coping, 0.1, 0.9, 0.26, 0.22, 0.05, 2.1);
    box(parapetStain, 0.12, 0.08, 0.28, 0.18, 0.22, 2.05);
    box(parapet, 3.08, 0.08, 0.28, 0.18, 0.7, 2.05);
    box(coping, 3.06, 0.78, 0.26, 0.22, 0.05, 2.1);

    box(parapet, 0.28, 0.08, 2.32, 1.55, 0.86, 0.32);
    box(parapet, 2.18, 0.08, 2.32, 0.95, 0.86, 0.32);
    box(coping, 0.26, 0.94, 2.28, 1.58, 0.05, 0.38);
    box(coping, 2.16, 0.94, 2.28, 0.98, 0.05, 0.38);
    box(parapetStain, 0.28, 0.08, 2.3, 2.85, 0.2, 0.08);
    box(parapet, 1.82, 0.08, 2.18, 0.38, 0.52, 0.14);
    box(parapet, 1.82, 0.08, 2.62, 0.38, 0.52, 0.16);
    box(socket, 1.9, 0.45, 2.32, 0.22, 0.28, 0.3);
    box(socket, 1.86, 0.08, 2.36, 0.08, 0.4, 0.22);
    box(socket, 2.08, 0.08, 2.36, 0.08, 0.4, 0.22);

    cyl(timber, 2.01, 0.42, 2.48, 0.042, 0.058, 3.02, 8);
    cyl(timberDark, 2.01, 0.5, 2.48, 0.02, 0.03, 1.4, 6);
    box(grain, 1.97, 1.2, 2.45, 0.015, 0.9, 0.02);
    box(timberDark, 2.03, 2.2, 2.44, 0.012, 0.55, 0.018);
    cyl(ropeDark, 2.01, 3.18, 2.48, 0.072, 0.072, 0.05, 8);
    box(ropeDark, 1.94, 3.2, 2.44, 0.08, 0.04, 0.06);

    const ropeA: Array<[number, number, number]> = [
      [2.04, 3.28, 2.42],
      [1.92, 3.05, 2.28],
      [1.78, 2.75, 2.16],
      [1.66, 2.4, 2.05],
      [1.55, 2.05, 1.96],
      [1.48, 1.7, 1.88],
      [1.46, 1.42, 1.82],
    ];
    ropeA.slice(0, -1).forEach((p, i) => {
      const n = ropeA[i + 1];
      if (!n) return;
      segment(i % 2 === 0 ? rope : ropeDark, p[0], p[1], p[2], n[0], n[1], n[2], 0.012);
    });
    const endA = ropeA[ropeA.length - 1];
    if (!endA) return group;
    [
      [0.35, 0.12],
      [-0.2, 0.4],
      [0.15, -0.35],
      [-0.45, 0.1],
      [0.05, 0.55],
    ].forEach(([rz, ry], i) => {
      const strand = box(fray, endA[0] - 0.01, endA[1] - 0.02, endA[2] - 0.01, 0.008, 0.12 + (i % 2) * 0.03, 0.008);
      strand.rotation.z = rz ?? 0;
      strand.rotation.y = ry ?? 0;
    });

    const ropeB: Array<[number, number, number]> = [
      [1.98, 3.22, 2.44],
      [2.12, 2.95, 2.22],
      [2.28, 2.62, 2.08],
      [2.42, 2.28, 1.98],
      [2.52, 1.98, 1.92],
    ];
    ropeB.slice(0, -1).forEach((p, i) => {
      const n = ropeB[i + 1];
      if (!n) return;
      segment(rope, p[0], p[1], p[2], n[0], n[1], n[2], 0.011);
    });
    const endB = ropeB[ropeB.length - 1];
    if (!endB) return group;
    [
      [0.4, -0.2],
      [-0.25, 0.35],
      [0.1, -0.5],
      [-0.5, 0.05],
    ].forEach(([rz, ry]) => {
      const strand = box(fray, endB[0], endB[1] - 0.01, endB[2], 0.008, 0.1, 0.008);
      strand.rotation.z = rz ?? 0;
      strand.rotation.y = ry ?? 0;
    });

    return group;
  },
};
