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
  tile = 0.9,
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
  id: 'p286-mooring-ring',
  name: 'Mooring ring',
  place: 'Arctic station',
  footprint: { w: 4.4, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const pale = lib.standard('rock', { tint: '#c8c2b6', roughness: 0.94 });
    const rock = lib.standard('rock', { tint: '#9a948a', roughness: 0.97 });
    const polish = lib.color('#e4ded2', { roughness: 0.28, metalness: 0.08 });
    const iron = lib.color('#1a1816', { roughness: 0.55, metalness: 0.62 });
    const rope = lib.color('#1c1814', { roughness: 0.48, metalness: 0.06 });
    const fray = lib.color('#4a4034', { roughness: 0.9 });
    const snow = lib.standard('snow', { roughness: 0.93 });
    const shade = lib.standard('snow', { tint: '#c5d3e2', roughness: 0.96 });
    const water = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.75, color: '#143044', roughness: 0.14, metalness: 0.16 }));
    const ice = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.42, color: '#c5dff0', roughness: 0.12 }));

    const geo = worldUvBox(1.7, 1.05, 1.35, 1.1);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      if (py < -1.05 * 0.45) continue;
      pos.setXYZ(
        i,
        pos.getX(i) + (n01(i, 2) - 0.5) * 0.28,
        py + (n01(i, 3) - 0.45) * 0.12,
        pos.getZ(i) + (n01(i, 4) - 0.5) * 0.22,
      );
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const boulder = new THREE.Mesh(lib.track(geo), pale);
    boulder.position.set(1.55, 0.52, 1.15);
    group.add(boulder);
    box(lib, group, rock, 0.55, 0.32, 0.4, 0.85, 0, 0.7, 0.6);
    box(lib, group, rock, 0.4, 0.22, 0.35, 2.55, 0, 1.85, 0.5);
    box(lib, group, polish, 0.22, 0.16, 0.04, 2.15, 0.48, 1.72, 0.2);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.028, 6, 14)), iron);
    ring.position.set(2.28, 0.62, 1.78);
    ring.rotation.y = 0.5;
    group.add(ring);
    box(lib, group, iron, 0.06, 0.08, 0.1, 2.2, 0.48, 1.68, 0.2);

    span(lib, group, rope, 0.02, [2.4, 0.58, 1.9], [3.15, 0.22, 2.7]);
    span(lib, group, rope, 0.016, [3.15, 0.22, 2.7], [3.7, 0.08, 3.25]);
    for (let i = 0; i < 5; i++) {
      box(lib, group, fray, 0.015, 0.08 + n01(i, 8) * 0.06, 0.012, 3.62 + i * 0.03, 0.02, 3.2 + (i % 2) * 0.04, 0.15);
    }

    box(lib, group, water, 3.6, 0.06, 0.7, 0.4, 0, 3.05, 1);
    box(lib, group, ice, 1.2, 0.04, 0.12, 0.6, 0.05, 2.95, 0.3);
    box(lib, group, snow, 0.9, 0.16, 0.4, 0.25, 0, 0.25, 0.6);
    box(lib, group, shade, 0.4, 0.1, 0.25, 0.45, 0.1, 0.4, 0.4);
    box(lib, group, snow, 0.7, 0.2, 0.35, 3.3, 0, 0.4, 0.6);
    box(lib, group, shade, 0.3, 0.08, 0.2, 3.55, 0.14, 0.55, 0.3);
    box(lib, group, ice, 0.25, 0.06, 0.18, 1.2, 0.02, 2.2, 0.3);

    return group;
  },
};
