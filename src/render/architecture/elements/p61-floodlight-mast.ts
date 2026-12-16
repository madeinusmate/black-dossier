import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addBar = (
  group: THREE.Group,
  lib: MaterialLibrary,
  geos: Map<string, THREE.BoxGeometry>,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
  material: THREE.Material,
  name: string,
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
  mesh.name = name;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p61-floodlight-mast',
  name: 'Floodlight mast',
  place: 'Bornholmer',
  footprint: { w: 18, d: 16 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p61-floodlight-mast';
    const geos = new Map<string, THREE.BoxGeometry>();

    const sandMat = lib.color('#e4d2a8', { roughness: 1, metalness: 0 });
    const concrete = lib.standard('concrete', { tint: '#b7b4ab', roughness: 0.94 });
    const steel = lib.color('#5e666c', { roughness: 0.45, metalness: 0.7 });
    const steelDark = lib.color('#3e454b', { roughness: 0.4, metalness: 0.75 });
    const housingMat = lib.color('#d9d4c8', { roughness: 0.55, metalness: 0.25 });
    const lens = lib.color('#fff6dd', { roughness: 0.22, metalness: 0.05, emissive: '#ffe7aa', emissiveIntensity: 2.2 });
    const beamMat = lib.color('#fff1c2', { roughness: 0.35, metalness: 0, emissive: '#ffd36a', emissiveIntensity: 1.45 });
    const poolMat = lib.color('#ffe6b0', { roughness: 0.5, metalness: 0, emissive: '#ffc85c', emissiveIntensity: 1.15 });
    const hotMat = lib.color('#fff6d4', { roughness: 0.4, metalness: 0, emissive: '#ffe9ae', emissiveIntensity: 1.85 });

    addBox(group, lib, 17.4, 0.1, 15.3, 0.3, 0, 0.35, sandMat).name = 'sand';

    const cx = 1.95;
    const cz = 7.45;
    addBox(group, lib, 1.85, 0.58, 1.85, cx - 0.925, 0.04, cz - 0.925, concrete).name = 'base';
    const baseUv = lib.track(worldUvBox(0.55, 0.42, 0.38, 0.8));
    const box = new THREE.Mesh(baseUv, steelDark);
    box.position.set(cx + 0.7, 0.45, cz - 0.15);
    box.name = 'base';
    group.add(box);

    const corner = (t: number, index: number): [number, number, number] => {
      const y = 0.58 + t * 13.75;
      const half = 0.64 - t * 0.3;
      const sx = index === 1 || index === 2 ? 1 : -1;
      const sz = index === 2 || index === 3 ? 1 : -1;
      return [cx + sx * half, y, cz + sz * half];
    };

    const bays = 8;
    for (let k = 0; k < 4; k += 1) {
      const a = corner(0, k);
      const b = corner(1, k);
      addBar(group, lib, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.07, steel, 'mast');
    }
    for (let i = 0; i <= bays; i += 1) {
      const t = i / bays;
      for (let k = 0; k < 4; k += 1) {
        const a = corner(t, k);
        const b = corner(t, (k + 1) % 4);
        addBar(group, lib, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.04, steel, 'mast');
      }
    }
    for (let i = 0; i < bays; i += 1) {
      const t0 = i / bays;
      const t1 = (i + 1) / bays;
      for (let k = 0; k < 4; k += 1) {
        const a0 = corner(t0, k);
        const b1 = corner(t1, (k + 1) % 4);
        const a1 = corner(t1, k);
        const b0 = corner(t0, (k + 1) % 4);
        if (i % 2 === 0) addBar(group, lib, geos, a0[0], a0[1], a0[2], b1[0], b1[1], b1[2], 0.032, steelDark, 'mast');
        else addBar(group, lib, geos, a1[0], a1[1], a1[2], b0[0], b0[1], b0[2], 0.032, steelDark, 'mast');
      }
    }

    const southRail = (t: number, index: number): [number, number, number] => {
      const p = corner(t, index);
      return [p[0], p[1], p[2] - 0.1];
    };
    const railA0 = southRail(0, 0);
    const railA1 = southRail(1, 0);
    const railB0 = southRail(0, 1);
    const railB1 = southRail(1, 1);
    addBar(group, lib, geos, railA0[0], railA0[1], railA0[2], railA1[0], railA1[1], railA1[2], 0.04, steel, 'ladder');
    addBar(group, lib, geos, railB0[0], railB0[1], railB0[2], railB1[0], railB1[1], railB1[2], 0.04, steel, 'ladder');
    for (let i = 1; i <= 32; i += 1) {
      const a = southRail(i / 34, 0);
      const b = southRail(i / 34, 1);
      addBar(group, lib, geos, a[0], a[1], a[2], b[0], b[1], b[2], 0.028, steel, 'ladder');
    }

    const headY = 13.72;
    addBox(group, lib, 1.85, 0.08, 0.08, cx + 0.15, 14.05, cz - 0.04, steel).name = 'lamp-head';
    addBox(group, lib, 0.08, 0.08, 2.05, 3.55, 14.02, cz - 1.02, steel).name = 'lamp-head';

    const housingGeo = lib.track(new THREE.BoxGeometry(0.42, 0.28, 0.48));
    const lensGeo = lib.track(new THREE.BoxGeometry(0.03, 0.2, 0.38));
    const headZs = [cz - 0.75, cz - 0.25, cz + 0.25, cz + 0.75];
    for (const hz of headZs) {
      const head = new THREE.Group();
      head.position.set(3.78, headY, hz);
      head.rotation.z = -0.66;
      const housing = new THREE.Mesh(housingGeo, housingMat);
      housing.name = 'lamp-head';
      const glass = new THREE.Mesh(lensGeo, lens);
      glass.position.set(0.22, -0.02, 0);
      glass.name = 'lamp-head';
      head.add(housing, glass);
      group.add(head);
    }

    const focal = { x: 4.15, y: 13.35, z: cz };
    const poolX = 11.35;
    const poolY = 0.16;
    const poolR = 2.7;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      addBar(
        group,
        lib,
        geos,
        focal.x,
        focal.y,
        focal.z,
        poolX + Math.cos(a) * poolR,
        poolY,
        cz + Math.sin(a) * poolR,
        i % 3 === 0 ? 0.09 : 0.055,
        beamMat,
        'light-beam',
      );
    }
    addBar(group, lib, geos, focal.x, focal.y, focal.z, poolX, poolY, cz, 0.11, beamMat, 'light-beam');

    const pool = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(3.15, 3.15, 0.03, 28)), poolMat);
    pool.position.set(poolX, 0.125, cz);
    pool.name = 'light-pool';
    group.add(pool);
    const hot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.35, 1.35, 0.03, 20)), hotMat);
    hot.position.set(poolX, 0.15, cz);
    hot.name = 'light-pool';
    group.add(hot);

    return group;
  },
};
