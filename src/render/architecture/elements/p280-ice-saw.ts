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
  tile = 1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const span = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  r: number,
  a: [number, number, number],
  b: [number, number, number],
): void => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
  mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p280-ice-saw',
  name: 'Ice saw',
  place: 'Arctic station',
  footprint: { w: 6.6, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const snow = lib.standard('snow', { roughness: 0.92 });
    const shade = lib.standard('snow', { tint: '#c3d3e3', roughness: 0.95 });
    const hard = lib.standard('snow', { tint: '#f4f7fb', roughness: 0.78 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.86, color: '#0c141c', roughness: 0.18, metalness: 0.2 }));
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.48, color: '#b7d8ee', roughness: 0.12 }));
    const iceDeep = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.62, color: '#6e9cbc', roughness: 0.18 }));
    const pale = lib.color('#d5d8dc', { roughness: 0.45, metalness: 0.35 });
    const handle = lib.standard('planks', { tint: '#6b4a30', roughness: 0.9 });
    const rope = lib.color('#1c1814', { roughness: 0.6 });

    for (let i = 0; i < 14; i++) {
      const x = 0.25 + (i % 7) * 0.9;
      const z = i < 7 ? 0.2 : 4.15;
      const bh = 0.16 + n01(i, 1) * 0.28;
      box(lib, group, i % 2 === 0 ? snow : shade, 0.7 + n01(i, 2) * 0.25, bh, 0.55, x, 0, z, 0.8);
      if (n01(i, 3) > 0.4) box(lib, group, hard, 0.35, bh * 0.4, 0.22, x + 0.1, bh * 0.85, z + 0.2, 0.4);
    }
    box(lib, group, snow, 1.5, 0.22, 0.7, 0.3, 0, 1.55, 0.8);
    box(lib, group, shade, 0.8, 0.14, 0.5, 0.45, 0.16, 1.85, 0.5);
    box(lib, group, snow, 1.2, 0.2, 0.55, 4.9, 0, 1.4, 0.7);
    box(lib, group, shade, 0.55, 0.12, 0.4, 5.5, 0.12, 1.7, 0.4);
    box(lib, group, snow, 1.6, 0.18, 0.45, 4.6, 0, 3.5, 0.7);

    const hx = 2.55;
    const hz = 1.85;
    box(lib, group, iceDeep, 1.15, 0.16, 2.15, hx, 0, hz, 0.6);
    box(lib, group, water, 0.95, 0.06, 1.9, hx + 0.1, 0.02, hz + 0.12, 0.5);
    box(lib, group, ice, 0.12, 0.1, 2.05, hx - 0.02, 0.08, hz + 0.05, 0.3);
    box(lib, group, ice, 0.12, 0.08, 1.7, hx + 1.05, 0.1, hz + 0.2, 0.3);

    const stack: Array<[number, number, number]> = [
      [4.15, 0, 2.05],
      [4.62, 0, 2.12],
      [4.35, 0.38, 2.55],
      [4.2, 0, 2.7],
      [4.7, 0.36, 2.15],
      [4.4, 0.72, 2.28],
    ];
    for (let i = 0; i < stack.length; i++) {
      const s = stack[i];
      if (!s) continue;
      const w = 0.42 + n01(i, 4) * 0.08;
      const h = 0.32 + n01(i, 5) * 0.08;
      const d = 0.38 + n01(i, 6) * 0.1;
      box(lib, group, i % 2 === 0 ? ice : iceDeep, w, h, d, s[0], s[1], s[2], 0.4);
    }

    const saw = new THREE.Group();
    saw.position.set(1.55, 0.95, 2.55);
    saw.rotation.z = -0.42;
    saw.rotation.y = 0.25;
    saw.add(new THREE.Mesh(lib.track(worldUvBox(0.045, 1.55, 0.012, 0.3)), pale));
    const teeth = new THREE.Mesh(lib.track(worldUvBox(0.02, 1.25, 0.02, 0.2)), pale);
    teeth.position.set(0.03, -0.05, 0);
    saw.add(teeth);
    const grip = new THREE.Mesh(lib.track(worldUvBox(0.08, 0.28, 0.04, 0.2)), handle);
    grip.position.set(0, 0.78, 0);
    saw.add(grip);
    group.add(saw);

    span(lib, group, rope, 0.012, [1.7, 0.35, 2.2], [1.15, 0.22, 1.15]);
    box(lib, group, handle, 0.08, 0.28, 0.08, 1.05, 0.12, 1.05, 0.3);
    box(lib, group, snow, 0.4, 0.18, 0.3, 1.35, 0, 2.15, 0.5);

    return group;
  },
};
