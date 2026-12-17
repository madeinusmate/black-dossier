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
): void => {
  const geo = worldUvBox(w, h, d, 1.1);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (py < -h * 0.45) continue;
    pos.setXYZ(
      i,
      px + (n01(i, seed) - 0.5) * w * 0.18,
      py + (n01(i, seed + 1) - 0.4) * h * 0.14,
      pz + (n01(i, seed + 2) - 0.5) * d * 0.18,
    );
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(lib.track(geo), mat));
  group.children[group.children.length - 1]?.position.set(x + w / 2, y + h / 2, z + d / 2);
};

export const element: ArchitectureElement = {
  id: 'p285-loose-rock-jetty',
  name: 'Loose-rock jetty',
  place: 'Arctic station',
  footprint: { w: 7.4, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.standard('rock', { tint: '#8a8680', roughness: 0.98 });
    const dark = lib.standard('rock', { tint: '#5e5a54', roughness: 0.98 });
    const wet = lib.standard('rock', { tint: '#3e4648', roughness: 0.9 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c5d4e4', roughness: 0.96 });
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.46, color: '#b9d7ec', roughness: 0.12 }));
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#163044', roughness: 0.16, metalness: 0.15 }));
    const iron = lib.color('#2a2724', { roughness: 0.7, metalness: 0.45 });
    const rust = lib.color('#8a3d22', { roughness: 0.84, metalness: 0.35 });

    box(lib, group, water, 2.15, 0.08, 11.2, 0.2, 0, 2.3, 1.4);
    box(lib, group, water, 2.05, 0.08, 11.2, 5.15, 0, 2.3, 1.4);
    box(lib, group, water, 3.4, 0.07, 1.5, 2.0, 0, 12.2, 1.2);
    box(lib, group, ice, 1.6, 0.04, 0.35, 0.4, 0.06, 2.4, 0.5);
    box(lib, group, ice, 0.4, 0.04, 2.2, 4.85, 0.05, 6.5, 0.5);

    for (let i = 0; i < 6; i++) {
      const h = 0.18 + n01(i, 1) * 0.2;
      box(lib, group, i % 2 === 0 ? snow : shade, 0.8, h, 0.5, 0.35 + i * 0.15, 0, 0.25 + (i % 2) * 0.35, 0.7);
      if (i % 2 === 0) box(lib, group, snow, 0.35, h * 0.4, 0.22, 0.5 + i * 0.12, h * 0.7, 0.4, 0.4);
    }

    for (let i = 0; i < 16; i++) {
      const z = 1.7 + i * 0.68;
      const side = i % 2 === 0 ? -1 : 1;
      const w = 0.7 + n01(i, 2) * 0.55;
      const d = 0.55 + n01(i, 3) * 0.4;
      const h = 0.38 + n01(i, 4) * 0.55;
      const x = 2.55 + side * (0.15 + n01(i, 5) * 0.55);
      const mat = i % 3 === 0 ? dark : i % 3 === 1 ? wet : stone;
      rock(lib, group, mat, w, h, d, x, 0, z, i + 3);
      if (n01(i, 6) > 0.42) {
        box(lib, group, ice, 0.16, 0.08 + n01(i, 7) * 0.1, 0.14, x + w * 0.3, h * 0.2, z + d * 0.4, 0.25);
      }
    }
    rock(lib, group, stone, 1.15, 0.72, 0.9, 2.7, 0.15, 11.3, 40);
    rock(lib, group, dark, 0.85, 0.48, 0.7, 3.5, 0, 11.6, 41);
    rock(lib, group, wet, 0.6, 0.4, 0.55, 2.35, 0.05, 12.05, 42);

    box(lib, group, iron, 0.08, 0.28, 0.08, 3.15, 0.62, 11.85, 0.2);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.018, 6, 10)), rust);
    ring.position.set(3.19, 0.92, 11.95);
    ring.rotation.y = 0.4;
    group.add(ring);

    return group;
  },
};
