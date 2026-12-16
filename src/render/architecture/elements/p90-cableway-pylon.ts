import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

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

const addBar = (
  lib: MaterialLibrary,
  group: THREE.Group,
  geos: Map<string, THREE.BoxGeometry>,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
  material: THREE.Material,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const key = `${len.toFixed(3)}|${thick.toFixed(3)}`;
  let geo = geos.get(key);
  if (!geo) {
    geo = lib.track(new THREE.BoxGeometry(thick, len, thick));
    geos.set(key, geo);
  }
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p90-cableway-pylon',
  name: 'Cableway pylon',
  place: 'Bratsk dam',
  footprint: { w: 24, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p90-cableway-pylon';

    const steel = lib.color('#7a624c', { roughness: 0.58, metalness: 0.62 });
    const steelDark = lib.color('#4a4038', { roughness: 0.55, metalness: 0.6 });
    const rust = lib.color('#8a4e32', { roughness: 0.7, metalness: 0.4 });
    const sheaveMat = lib.color('#8e948f', { roughness: 0.4, metalness: 0.72 });
    const concrete = lib.standard('concrete', { tint: '#9a978f', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const skipMat = lib.color('#6e5844', { roughness: 0.62, metalness: 0.55 });
    const mud = lib.standard('dirt', { tint: '#5a4634', roughness: 1 });

    const geos = new Map<string, THREE.BoxGeometry>();
    const cx = 5.3;
    const cz = 6.9;

    box(lib, group, mud, 23.2, 0.06, 13.2, 0.4, 0, 0.4, 1.6);
    box(lib, group, concrete, 4.5, 0.42, 4.5, cx - 2.25, 0, cz - 2.25);

    const corner = (t: number, index: number): [number, number, number] => {
      const y = 0.42 + t * 14.85;
      const half = 1.9 - t * 1.26;
      const sx = index === 1 || index === 2 ? 1 : -1;
      const sz = index === 2 || index === 3 ? 1 : -1;
      return [cx + sx * half, y, cz + sz * half];
    };

    const bays = 5;
    const faces: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ];
    for (let k = 0; k < 4; k += 1) {
      const a = corner(0, k);
      const b = corner(1, k);
      addBar(lib, group, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.18, steel);
    }
    for (let i = 0; i <= bays; i += 1) {
      const t = i / bays;
      for (const face of faces) {
        const a = corner(t, face[0]);
        const b = corner(t, face[1]);
        addBar(lib, group, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.09, i === 0 ? rust : steelDark);
      }
    }
    for (let i = 0; i < bays; i += 1) {
      const t0 = i / bays;
      const t1 = (i + 1) / bays;
      for (const face of faces) {
        const a0 = corner(t0, face[0]);
        const b0 = corner(t0, face[1]);
        const a1 = corner(t1, face[0]);
        const b1 = corner(t1, face[1]);
        const mat = i === 0 ? rust : steelDark;
        addBar(lib, group, geos, a0[0], a0[1], a0[2], b1[0], b1[1], b1[2], 0.07, mat);
        addBar(lib, group, geos, b0[0], b0[1], b0[2], a1[0], a1[1], a1[2], 0.07, mat);
      }
    }

    const headY = 15.95;
    addBar(lib, group, geos, cx - 0.38, 15.27, cz, cx - 0.38, 16.45, cz, 0.12, steel);
    addBar(lib, group, geos, cx + 0.38, 15.27, cz, cx + 0.38, 16.45, cz, 0.12, steel);
    addBar(lib, group, geos, cx - 0.38, headY, cz, cx + 0.38, headY, cz, 0.12, steel);

    const sheave = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 18)), sheaveMat);
    sheave.rotation.x = Math.PI / 2;
    sheave.position.set(cx, headY, cz);
    group.add(sheave);
    const groove = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 18)), steelDark);
    groove.rotation.x = Math.PI / 2;
    groove.position.set(cx, headY, cz);
    group.add(groove);
    box(lib, group, steel, 0.16, 1.25, 0.06, cx - 0.08, headY - 0.62, cz - 0.22, 0.4);
    box(lib, group, steel, 0.16, 1.25, 0.06, cx - 0.08, headY - 0.62, cz + 0.16, 0.4);

    const x0 = cx + 0.6;
    const y0 = headY;
    const z0 = cz;
    const x1 = 23.35;
    const y1 = 11.4;
    const sag = 2.65;
    const samples = 8;
    for (let i = 0; i < samples; i += 1) {
      const tA = i / samples;
      const tB = (i + 1) / samples;
      const at = (t: number): [number, number, number] => [
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * sag,
        z0,
      ];
      const a = at(tA);
      const b = at(tB);
      addBar(lib, group, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.1, steelDark);
    }

    const skipX = 8.7;
    const skipZ = 3.9;
    box(lib, group, skipMat, 1.5, 0.08, 1.15, skipX, 0.08, skipZ);
    box(lib, group, skipMat, 0.08, 0.95, 1.15, skipX, 0.16, skipZ);
    box(lib, group, skipMat, 0.08, 0.95, 1.15, skipX + 1.42, 0.16, skipZ);
    box(lib, group, skipMat, 1.5, 0.95, 0.08, skipX, 0.16, skipZ);
    box(lib, group, skipMat, 1.5, 0.95, 0.08, skipX, 0.16, skipZ + 1.07);
    addBar(lib, group, geos, skipX + 0.15, 1.1, skipZ + 0.15, skipX + 0.15, 1.85, skipZ + 0.55, 0.06, rust);
    addBar(lib, group, geos, skipX + 1.35, 1.1, skipZ + 0.15, skipX + 1.35, 1.85, skipZ + 0.55, 0.06, rust);
    addBar(lib, group, geos, skipX + 0.15, 1.85, skipZ + 0.55, skipX + 1.35, 1.85, skipZ + 0.55, 0.06, rust);

    box(lib, group, timber, 2.6, 0.22, 0.28, 7.5, 0.06, 5.15, 0.6);
    box(lib, group, timber, 2.5, 0.2, 0.24, 7.55, 0.28, 5.22, 0.6);

    return group;
  },
};
