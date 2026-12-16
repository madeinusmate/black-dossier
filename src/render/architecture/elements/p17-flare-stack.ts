import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const W = 7;
const D = 7;
const CX = 3.5;
const CZ = 3.5;

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p17-flare-stack',
  name: 'Flare stack',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const steel = lib.color('#7a8082', { roughness: 0.42, metalness: 0.74 });
    const steelDark = lib.color('#3a3d40', { roughness: 0.55, metalness: 0.48 });
    const soot = lib.color('#1c1b19', { roughness: 0.72, metalness: 0.22 });
    const concrete = lib.standard('concrete', { tint: '#c9c3b6', roughness: 0.92 });
    const concreteDark = lib.standard('concrete', { tint: '#6f6b64', roughness: 0.95 });
    const railMat = lib.color('#5c6164', { roughness: 0.4, metalness: 0.7 });

    const addSpan = (
      mat: THREE.Material,
      radius: number,
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      segs = 6,
    ): void => {
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.015) return;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, segs)), mat);
      mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    addBox(group, lib, concreteDark, CX - 2.15, 0, CZ - 2.15, 4.3, 0.14, 4.3, 2);
    addBox(group, lib, concrete, CX - 1.25, 0.14, CZ - 1.25, 2.5, 0.42, 2.5, 1.6);
    addBox(group, lib, concrete, CX - 0.55, 0.56, CZ - 0.55, 1.1, 0.16, 1.1, 0.8);

    const stackH = 11.35;
    const stackBase = 0.72;
    const stack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.26, stackH, 12)), steel);
    stack.position.set(CX, stackBase + stackH / 2, CZ);
    group.add(stack);
    const baseFlange = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.42, 0.1, 12)), steelDark);
    baseFlange.position.set(CX, 0.73, CZ);
    group.add(baseFlange);

    const tipBase = stackBase + stackH - 0.08;
    const tip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.24, 0.22, 1.35, 12)), soot);
    tip.position.set(CX, tipBase + 0.62, CZ);
    group.add(tip);
    const lip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.24, 0.28, 12)), soot);
    lip.position.set(CX, tipBase + 1.28, CZ);
    group.add(lip);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.4, 0.038, 8, 20)), steelDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(CX, tipBase - 0.08, CZ);
    group.add(ring);

    const railX = CX + 0.4;
    const railOff = 0.15;
    addSpan(railMat, 0.016, railX, 0.55, CZ - railOff, railX, 11.15, CZ - railOff, 5);
    addSpan(railMat, 0.016, railX, 0.55, CZ + railOff, railX, 11.15, CZ + railOff, 5);
    const rungGeo = lib.track(new THREE.BoxGeometry(0.028, 0.016, railOff * 2));
    for (let y = 0.7; y <= 11.0; y += 0.3) {
      const rung = new THREE.Mesh(rungGeo, railMat);
      rung.position.set(railX, y, CZ);
      group.add(rung);
    }

    const hoopR = 0.4;
    const hoopCx = CX + 0.46;
    for (let y = 2.15; y <= 10.55; y += 0.85) {
      const seg = 7;
      const sweep = Math.PI * 1.05;
      const start = -sweep / 2;
      for (let i = 0; i < seg; i += 1) {
        const a0 = start + (sweep * i) / seg;
        const a1 = start + (sweep * (i + 1)) / seg;
        addSpan(
          steelDark,
          0.016,
          hoopCx + Math.cos(a0) * hoopR,
          y,
          CZ + Math.sin(a0) * hoopR,
          hoopCx + Math.cos(a1) * hoopR,
          y,
          CZ + Math.sin(a1) * hoopR,
          4,
        );
      }
    }
    for (const ang of [-0.72, 0, 0.72]) {
      const x = hoopCx + Math.cos(ang) * hoopR;
      const z = CZ + Math.sin(ang) * hoopR;
      addSpan(steel, 0.014, x, 2.15, z, x, 10.55, z, 4);
    }

    const posts: Array<[number, number]> = [
      [1.55, 1.7],
      [5.45, 1.7],
      [5.45, 3.5],
      [5.45, 5.3],
      [3.5, 5.3],
      [1.55, 5.3],
      [1.55, 3.5],
    ];
    for (const post of posts) {
      addSpan(railMat, 0.028, post[0], 0.14, post[1], post[0], 0.98, post[1], 6);
    }
    const railPairs: Array<[[number, number], [number, number]]> = [
      [[1.55, 1.7], [1.55, 5.3]],
      [[1.55, 5.3], [5.45, 5.3]],
      [[5.45, 5.3], [5.45, 1.7]],
    ];
    for (const pair of railPairs) {
      const a = pair[0];
      const b = pair[1];
      addSpan(railMat, 0.02, a[0], 0.58, a[1], b[0], 0.58, b[1], 5);
      addSpan(railMat, 0.02, a[0], 0.96, a[1], b[0], 0.96, b[1], 5);
    }

    const bolts: Array<[number, number]> = [
      [CX - 0.38, CZ - 0.38],
      [CX + 0.38, CZ - 0.38],
      [CX - 0.38, CZ + 0.38],
      [CX + 0.38, CZ + 0.38],
    ];
    for (const bolt of bolts) {
      addBox(group, lib, steelDark, bolt[0] - 0.06, 0.56, bolt[1] - 0.06, 0.12, 0.06, 0.12, 0.3);
    }

    return group;
  },
};
