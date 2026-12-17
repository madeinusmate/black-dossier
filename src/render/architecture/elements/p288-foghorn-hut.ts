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
  id: 'p288-foghorn-hut',
  name: 'Foghorn hut',
  place: 'Arctic station',
  footprint: { w: 7.4, d: 6.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#8a8a84', roughness: 0.94 });
    const stain = lib.standard('concrete', { tint: '#6e6c66', roughness: 0.96 });
    const rust = lib.color('#8a3d22', { roughness: 0.78, metalness: 0.48 });
    const rustDark = lib.color('#5c2a18', { roughness: 0.84, metalness: 0.4 });
    const door = lib.standard('planks', { tint: '#3a291c', roughness: 0.92 });
    const cable = lib.color('#2a2a28', { roughness: 0.55, metalness: 0.35 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c5d4e4', roughness: 0.96 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5, color: '#c5dff0', roughness: 0.14 }));
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.7, color: '#143044', roughness: 0.16, metalness: 0.12 }));

    const x = 2.1;
    const z = 1.35;
    const w = 3.1;
    const d = 2.55;
    const h = 2.15;
    box(lib, group, concrete, w, h, 0.16, x, 0, z, 0.9);
    box(lib, group, concrete, w, h, 0.16, x, 0, z + d - 0.16, 0.9);
    box(lib, group, concrete, 0.16, h, d, x, 0, z, 0.9);
    box(lib, group, stain, 0.16, h, 0.7, x + w - 0.16, 0, z, 0.7);
    box(lib, group, stain, 0.16, h, 0.85, x + w - 0.16, 0, z + 1.7, 0.7);
    box(lib, group, concrete, w + 0.2, 0.14, d + 0.16, x - 0.1, h, z - 0.08, 1);
    box(lib, group, door, 0.72, 1.55, 0.06, x + w - 0.12, 0.08, z + 0.85, 0.4);
    box(lib, group, rustDark, 0.08, 0.08, 0.04, x + w - 0.04, 0.85, z + 1.05, 0.2);

    const horn = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.1, 1.05, 10)), rust);
    horn.rotation.x = Math.PI / 2;
    horn.position.set(x + w / 2, 1.55, z + d + 0.35);
    group.add(horn);
    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.32, 0.04, 6, 12)), rustDark);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(x + w / 2, 1.55, z + d + 0.86);
    group.add(lip);
    box(lib, group, rust, 0.22, 0.22, 0.16, x + w / 2 - 0.11, 1.44, z + d - 0.2, 0.3);

    span(lib, group, cable, 0.018, [0.4, 0.08, 0.7], [x, 0.35, z + 0.4]);
    span(lib, group, cable, 0.016, [x, 0.35, z + 0.4], [x + 0.08, 1.1, z + 0.5]);
    box(lib, group, cable, 0.08, 0.08, 0.08, 0.3, 0.02, 0.55, 0.2);

    for (let i = 0; i < 6; i++) {
      const bw = 0.35 + n01(i, 1) * 0.25;
      const bh = 0.16 + n01(i, 2) * 0.28;
      box(lib, group, i % 2 === 0 ? ice : shade, bw, bh, 0.22, x + 0.2 + i * 0.42, 0.05, z - 0.05, 0.4);
      if (n01(i, 3) > 0.4) box(lib, group, ice, bw * 0.45, bh * 0.7, 0.12, x + 0.3 + i * 0.42, 0.02, z - 0.18, 0.3);
    }
    box(lib, group, snow, 1.1, 0.14, 0.4, 0.35, 0, 0.3, 0.6);
    box(lib, group, shade, 0.5, 0.1, 0.25, 0.55, 0.1, 0.45, 0.4);
    box(lib, group, snow, 1.4, 0.12, 0.45, x, h + 0.14, z + 0.4, 0.6);
    box(lib, group, shade, 0.6, 0.1, 0.3, x + 1.6, h + 0.2, z + 1.3, 0.4);
    box(lib, group, snow, 0.45, 0.16, 0.28, x + 2.2, h + 0.18, z + 0.3, 0.3);

    box(lib, group, water, 5.6, 0.07, 0.7, 0.8, 0, 5.75, 1);
    box(lib, group, ice, 1.4, 0.04, 0.12, 1.5, 0.05, 5.65, 0.3);

    return group;
  },
};
