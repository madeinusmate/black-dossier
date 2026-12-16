import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 1.6,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.4)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  group.add(mesh);
};

const rock = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  seed: number,
  yaw = 0,
): void => {
  const geo = worldUvBox(w, h, d, 1.5);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (py < -h * 0.46) continue;
    pos.setXYZ(
      i,
      px + (n01(i, seed) - 0.5) * w * 0.18,
      py + (n01(i, seed + 2) - 0.35) * h * 0.14,
      pz + (n01(i, seed + 4) - 0.5) * d * 0.18,
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.rotation.y = yaw;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p42-rock-casemate',
  name: 'Rock casemate',
  place: 'Arctic station',
  footprint: { w: 22, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#8a8d86', roughness: 0.92 });
    const form = lib.standard('concrete', { tint: '#5e635e', roughness: 0.88 });
    const rockMat = lib.standard('rock', { tint: '#6e6a62', roughness: 0.97 });
    const rockDark = lib.standard('rock', { tint: '#3e4442', roughness: 0.95 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const snowBlue = lib.standard('snow', { tint: '#d5e0ea', roughness: 0.94 });
    const steel = lib.color('#5c656c', { roughness: 0.4, metalness: 0.7 });
    const steelDark = lib.color('#2a3034', { roughness: 0.5, metalness: 0.6 });
    const voidMat = lib.color('#0c0e10', { roughness: 0.95 });

    const masses: Array<[number, number, number, number, number, number, number, number]> = [
      [1.4, 0, 1.2, 6.5, 5.6, 4.2, 1, 0.08],
      [6.2, 0, 0.8, 5.4, 4.4, 3.6, 2, -0.12],
      [10.4, 0, 1.0, 6.8, 6.2, 4.8, 3, 0.15],
      [15.2, 0, 1.6, 4.6, 3.8, 3.4, 4, 0.2],
      [2.2, 0, 4.8, 4.2, 3.6, 3.8, 5, -0.2],
      [1.6, 0, 7.6, 3.8, 4.8, 3.2, 6, 0.1],
      [4.6, 0, 6.4, 3.2, 2.8, 2.6, 7, 0.3],
      [8.2, 2.45, 6.6, 3.4, 1.5, 2.8, 8, 0.18],
      [11.2, 2.45, 7.2, 2.8, 1.9, 3.2, 9, -0.22],
      [6.4, 2.45, 8.4, 2.6, 1.15, 2.2, 10, 0.05],
      [9.6, 2.45, 5.8, 3.6, 1.35, 2.4, 11, 0.25],
      [13.4, 0, 5.2, 3.4, 3.2, 2.8, 12, -0.08],
      [16.6, 0, 4.4, 3.2, 2.4, 2.2, 13, 0.16],
    ];
    for (const [x, y, z, w, h, d, seed, yaw] of masses) {
      rock(lib, group, seed % 4 === 0 ? rockDark : rockMat, w, h, d, x, y, z, seed, yaw);
    }

    const cx = 5.2;
    const cz = 7.4;
    const cw = 8.6;
    const cd = 5.4;
    const ch = 2.55;
    const frontZ = cz + cd;
    box(lib, group, concrete, cw, ch, cd - 0.4, cx, 0, cz, 1.8);
    const slitX = cx + 1.35;
    const slitW = 5.7;
    const slitY = 1.32;
    const slitH = 0.5;
    box(lib, group, concrete, cw, slitY, 0.42, cx, 0, frontZ - 0.42, 1.2);
    box(lib, group, concrete, cw, ch - (slitY + slitH), 0.42, cx, slitY + slitH, frontZ - 0.42, 1.2);
    box(lib, group, concrete, slitX - cx, slitH, 0.42, cx, slitY, frontZ - 0.42, 1);
    box(lib, group, concrete, cx + cw - (slitX + slitW), slitH, 0.42, slitX + slitW, slitY, frontZ - 0.42, 1);
    box(lib, group, voidMat, slitW - 0.08, slitH - 0.06, 1.4, slitX + 0.04, slitY + 0.03, frontZ - 1.7, 0.8);

    for (let i = 0; i < 5; i++) {
      box(lib, group, form, cw + 0.02, 0.035, 0.06, cx - 0.01, 0.28 + i * 0.42, frontZ - 0.02, 0.4);
    }

    slopeZ(lib, group, concrete, cx + 0.7, slitW + 1.3, 0.48, 2.48, frontZ - 0.2, 2.15, frontZ + 1.85);

    const doorZ = cz + 1.15;
    const doorH = 2.05;
    const doorW = 1.25;
    const eastX = cx + cw;
    box(lib, group, concrete, 0.28, ch, cd, eastX - 0.28, 0, cz, 1.2);
    box(lib, group, voidMat, 0.2, doorH, doorW, eastX - 0.18, 0.08, doorZ, 0.6);
    box(lib, group, steel, 0.08, doorH - 0.12, doorW - 0.1, eastX - 0.02, 0.14, doorZ + 0.05, 0.5);
    box(lib, group, steelDark, 0.03, doorH - 0.4, 0.08, eastX + 0.04, 0.28, doorZ + 0.18, 0.3);
    box(lib, group, steelDark, 0.03, doorH - 0.4, 0.08, eastX + 0.04, 0.28, doorZ + doorW - 0.28, 0.3);
    const hingeGeo = lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 6));
    for (const hy of [0.45, 1.15, 1.75]) {
      const mesh = new THREE.Mesh(hingeGeo, steelDark);
      mesh.position.set(eastX + 0.02, hy, doorZ + 0.08);
      group.add(mesh);
    }
    const wheel = lib.track(new THREE.TorusGeometry(0.11, 0.02, 6, 10));
    const wheelMesh = new THREE.Mesh(wheel, steel);
    wheelMesh.position.set(eastX + 0.08, 1.15, doorZ + doorW * 0.62);
    wheelMesh.rotation.y = Math.PI / 2;
    group.add(wheelMesh);
    box(lib, group, steelDark, 0.04, 0.04, 0.55, eastX + 0.07, 1.13, doorZ + 0.35, 0.3);

    const caps: Array<[number, number, number, number, number, number]> = [
      [7.4, 3.7, 6.9, 2.2, 0.28, 1.6],
      [10.6, 4.15, 7.5, 1.8, 0.36, 1.9],
      [8.8, 3.55, 8.8, 2.4, 0.22, 1.3],
      [12.4, 3.9, 6.4, 1.5, 0.2, 1.4],
      [2.2, 5.35, 1.6, 3.2, 0.32, 2.2],
      [11.2, 5.9, 1.4, 3.6, 0.4, 2.4],
      [15.6, 3.55, 2.0, 2.2, 0.24, 1.5],
      [4.8, 3.4, 5.2, 1.6, 0.18, 1.2],
    ];
    for (const [x, y, z, w, h, d] of caps) {
      box(lib, group, n01(x + z, 3) > 0.4 ? snow : snowBlue, w, h, d, x, y, z, 1.2);
    }

    return group;
  },
};
