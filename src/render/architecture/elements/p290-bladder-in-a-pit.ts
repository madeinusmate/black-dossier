import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p290-bladder-in-a-pit',
  name: 'Bladder in a pit',
  place: 'Arctic station',
  footprint: { w: 7.6, d: 6.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const rubber = lib.color('#141416', { roughness: 0.74, metalness: 0.08 });
    const rubberFold = lib.color('#2a2a2c', { roughness: 0.68 });
    const hoseMat = lib.color('#1a1a18', { roughness: 0.7, metalness: 0.12 });
    const board = lib.color('#7a5a3a', { roughness: 0.9 });
    const boardDark = lib.color('#4e3824', { roughness: 0.92 });
    const snow = lib.color('#f3f6fa', { roughness: 0.94 });
    const shade = lib.color('#c9d6e6', { roughness: 0.96 });
    const pit = lib.color('#1a2228', { roughness: 0.97 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const span = (mat: THREE.Material, r: number, a: [number, number, number], b: [number, number, number]): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const cx = 3.65;
    const cz = 3.2;
    box(pit, 2.7, 0.05, 2.35, cx - 1.35, 0.02, cz - 1.15);

    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const rx = 0.42 + n01(i, 1) * 0.18;
      const ry = 0.2 + n01(i, 2) * 0.18;
      const rz = 0.38 + n01(i, 3) * 0.16;
      lump(i % 2 === 0 ? snow : shade, cx + Math.cos(a) * 1.72, 0, cz + Math.sin(a) * 1.42, rx, ry, rz);
      if (i % 3 === 0) {
        box(ice, 0.28, 0.05, 0.16, cx + Math.cos(a) * 1.35 - 0.14, 0.08, cz + Math.sin(a) * 1.1 - 0.08);
      }
    }

    lump(rubber, cx - 0.05, 0.06, cz, 1.05, 0.22, 0.72);
    lump(rubber, cx - 0.55, 0.08, cz + 0.12, 0.48, 0.16, 0.4);
    lump(rubber, cx + 0.5, 0.07, cz - 0.1, 0.42, 0.15, 0.36);
    lump(rubberFold, cx + 0.1, 0.28, cz + 0.05, 0.7, 0.06, 0.28);

    const seam = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.55, 0.025, 5, 14)), rubberFold);
    seam.rotation.x = Math.PI / 2;
    seam.position.set(cx, 0.3, cz);
    group.add(seam);

    box(board, 0.2, 0.06, 2.15, 2.55, 0.58, 2.15);
    box(boardDark, 0.18, 0.055, 2.05, 3.0, 0.6, 2.2);
    box(board, 0.22, 0.06, 1.7, 3.42, 0.66, 2.45);
    box(boardDark, 0.16, 0.05, 2.2, 4.05, 0.57, 2.05);
    box(board, 0.2, 0.06, 1.9, 4.55, 0.61, 2.3);
    box(boardDark, 0.12, 0.04, 0.55, 3.15, 0.64, 2.05);

    span(hoseMat, 0.035, [cx + 0.7, 0.4, cz + 0.15], [5.35, 0.64, cz + 0.35]);
    span(hoseMat, 0.032, [5.35, 0.64, cz + 0.35], [6.35, 0.14, 4.15]);
    const cuff = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 7)), hoseMat);
    cuff.position.set(cx + 0.72, 0.4, cz + 0.15);
    group.add(cuff);

    lump(snow, 0.7, 0, 0.7, 0.4, 0.16, 0.32);
    lump(shade, 6.7, 0, 0.85, 0.45, 0.2, 0.35);
    lump(snow, 0.85, 0, 6.0, 0.5, 0.18, 0.3);
    lump(shade, 6.5, 0, 5.9, 0.4, 0.15, 0.28);

    return group;
  },
};
