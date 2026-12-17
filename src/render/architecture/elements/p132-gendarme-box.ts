import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 2.7;
const D = 2.45;

export const element: ArchitectureElement = {
  id: 'p132-gendarme-box',
  name: 'Gendarme box',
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

    const pave = lib.color('#d5cbb8', { roughness: 0.95 });
    const paveDark = lib.color('#b3a892', { roughness: 0.97 });
    const cream = lib.color('#f3ead4', { roughness: 0.88 });
    const creamShade = lib.color('#e0d3b6', { roughness: 0.9 });
    const blue = lib.color('#2a4d86', { roughness: 0.55 });
    const wood = lib.color('#8a623c', { roughness: 0.84 });
    const woodDark = lib.color('#5e4028', { roughness: 0.88 });
    const glass = lib.color('#b7c8c6', { roughness: 0.2, metalness: 0.08 });
    const frame = lib.color('#d9d4c8', { roughness: 0.6 });
    const interior = lib.color('#4a4034', { roughness: 0.9 });
    const phone = lib.color('#1a1c1e', { roughness: 0.5, metalness: 0.25 });
    const wireMat = lib.color('#2a2e32', { roughness: 0.55, metalness: 0.4 });
    const ceramic = lib.color('#f4f4f0', { roughness: 0.35 });

    box(pave, 0, 0, 0, W, 0.05, D);
    box(paveDark, 0.2, 0.05, 0.3, 0.8, 0.008, 0.5);

    const x0 = 0.5;
    const z0 = 0.55;
    const s = 1.5;
    const t = 0.08;
    const h = 2.28;

    box(interior, x0 + t, 0.05, z0 + t, s - t * 2, 0.04, s - t * 2);
    box(cream, x0, 0, z0 + s - t, s, h, t);
    box(cream, x0, 0, z0, t, h, s);
    box(cream, x0 + s - t, 0, z0, t, h, 0.32);
    box(cream, x0 + s - t, 0, z0 + s - 0.32, t, h, 0.32);
    box(creamShade, x0 + s - t, 1.72, z0 + 0.32, t, h - 1.72, s - 0.64);

    const winX = x0 + 0.28;
    const winY = 1.12;
    const winW = 0.94;
    const winH = 0.62;
    box(cream, x0, 0, z0, winX - x0, h, t);
    box(cream, winX + winW, 0, z0, x0 + s - (winX + winW), h, t);
    box(cream, winX, 0, z0, winW, winY, t);
    box(cream, winX, winY + winH, z0, winW, h - (winY + winH), t);
    box(interior, winX, winY, z0 + t, winW, winH, 0.04);

    box(frame, winX - 0.02, winY - 0.02, z0 - 0.015, winW + 0.04, 0.03, 0.03);
    box(frame, winX - 0.02, winY + winH, z0 - 0.015, winW + 0.04, 0.03, 0.03);
    box(glass, winX + 0.02, winY + 0.04, z0 - 0.01, 0.4, winH - 0.08, 0.015);
    box(glass, winX + winW - 0.12, winY + 0.04, z0 - 0.02, 0.38, winH - 0.08, 0.015);
    box(frame, winX + winW - 0.14, winY + 0.02, z0 - 0.025, 0.03, winH - 0.04, 0.02);

    box(blue, x0 - 0.02, 1.82, z0 - 0.02, s + 0.04, 0.14, 0.04);
    box(blue, x0 - 0.02, 1.82, z0 + s - 0.02, s + 0.04, 0.14, 0.04);
    box(blue, x0 - 0.02, 1.82, z0, 0.04, 0.14, s);
    box(blue, x0 + s - 0.02, 1.82, z0, 0.04, 0.14, s);

    box(creamShade, x0 - 0.06, h, z0 - 0.06, s + 0.12, 0.08, s + 0.12);
    box(cream, x0 + 0.12, h + 0.08, z0 + 0.12, s - 0.24, 0.06, s - 0.24);

    box(wood, x0 + 0.28, 0.09, z0 + 0.55, 0.05, 0.42, 0.05);
    box(wood, x0 + 0.52, 0.09, z0 + 0.55, 0.05, 0.42, 0.05);
    box(wood, x0 + 0.28, 0.09, z0 + 0.78, 0.05, 0.42, 0.05);
    box(wood, x0 + 0.52, 0.09, z0 + 0.78, 0.05, 0.42, 0.05);
    box(woodDark, x0 + 0.24, 0.51, z0 + 0.5, 0.36, 0.04, 0.36);

    box(woodDark, x0 + 0.22, 1.15, z0 + 0.2, 0.28, 0.03, 0.16);
    box(phone, x0 + 0.26, 1.18, z0 + 0.22, 0.16, 0.1, 0.1);
    box(phone, x0 + 0.3, 1.28, z0 + 0.24, 0.06, 0.04, 0.04);

    const wx0 = x0 + 0.36;
    const wy0 = h + 0.1;
    const wz0 = z0 + 0.28;
    const wx1 = 2.35;
    const wy1 = 1.55;
    const wz1 = 0.28;
    const dx = wx1 - wx0;
    const dz = wz1 - wz0;
    const span = Math.hypot(dx, dz);
    const n = 6;
    const seg = span / n;
    const yaw = Math.atan2(-dz, dx);
    for (let i = 0; i < n; i += 1) {
      const u = (i + 0.5) / n;
      const x = wx0 + dx * u;
      const y = wy0 + (wy1 - wy0) * u;
      const z = wz0 + dz * u;
      const mesh = box(wireMat, x - seg / 2, y, z - 0.008, seg * 0.96, 0.014, 0.016);
      mesh.rotation.y = yaw;
    }
    box(ceramic, wx0 - 0.03, wy0, wz0 - 0.03, 0.08, 0.05, 0.08);
    box(wireMat, 2.32, 0, 0.24, 0.06, 1.58, 0.06);
    box(wireMat, 2.28, 1.52, 0.22, 0.14, 0.03, 0.1);

    return group;
  },
};
