import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p354-mooring-palina-cluster',
  name: 'Mooring palina cluster',
  place: 'Venice',
  footprint: { w: 5.6, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#ebe6dc', { roughness: 0.86 });
    const white = lib.color('#f4f0e8', { roughness: 0.72 });
    const red = lib.color('#a33b34', { roughness: 0.7 });
    const bare = lib.color('#4a4038', { roughness: 0.9 });
    const iron = lib.color('#1a1c1e', { roughness: 0.4, metalness: 0.7 });
    const ropeMat = lib.color('#8a7048', { roughness: 0.92 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, stone, 0.15, 0, 0.08, 5.3, 0.46, 0.5, 0.5);
    addBox(lib, group, water, 0.12, 0.12, 0.55, 5.35, 0.05, 3.45, 1.2);

    const makePole = (
      x: number,
      z: number,
      height: number,
      leanZ: number,
      leanX: number,
    ): THREE.Group => {
      const pole = new THREE.Group();
      const bands = 8;
      const bh = height / bands;
      for (let i = 0; i < bands; i++) {
        const mat = i % 2 === 0 ? white : red;
        const rt = 0.13 + (0.05 * (bands - i)) / bands;
        const rb = 0.13 + (0.05 * (bands - i + 1)) / bands;
        const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rt, rb, bh * 0.98, 8)), mat);
        band.position.y = i * bh + bh / 2;
        pole.add(band);
      }
      const chipA = new THREE.Mesh(lib.track(worldUvBox(0.07, 0.1, 0.03, 0.08)), bare);
      chipA.position.set(0.15, height * 0.62, 0.02);
      pole.add(chipA);
      const chipB = new THREE.Mesh(lib.track(worldUvBox(0.05, 0.08, 0.04, 0.08)), bare);
      chipB.position.set(-0.08, height * 0.28, 0.14);
      pole.add(chipB);
      const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 8)), iron);
      collar.position.y = height * 0.42;
      pole.add(collar);
      pole.rotation.z = leanZ;
      pole.rotation.x = leanX;
      pole.position.set(x, 0.04, z);
      group.add(pole);
      return pole;
    };

    const p1 = { x: 1.25, z: 1.55, h: 2.25, leanZ: 0.12, leanX: 0 };
    const p2 = { x: 2.75, z: 1.15, h: 2.6, leanZ: -0.15, leanX: 0 };
    const p3 = { x: 4.2, z: 2.05, h: 1.95, leanZ: 0, leanX: 0.14 };
    makePole(p1.x, p1.z, p1.h, p1.leanZ, p1.leanX);
    makePole(p2.x, p2.z, p2.h, p2.leanZ, p2.leanX);
    makePole(p3.x, p3.z, p3.h, p3.leanZ, p3.leanX);

    const point = (
      spec: { x: number; z: number; h: number; leanZ: number; leanX: number },
      along: number,
    ): { x: number; y: number; z: number } => {
      const yLocal = spec.h * along;
      return {
        x: spec.x - Math.sin(spec.leanZ) * yLocal,
        y: 0.04 + Math.cos(spec.leanZ) * Math.cos(spec.leanX) * yLocal,
        z: spec.z + Math.sin(spec.leanX) * yLocal,
      };
    };

    const addRope = (
      a: { x: number; y: number; z: number },
      b: { x: number; y: number; z: number },
      sag: number,
    ): void => {
      const mid = {
        x: (a.x + b.x) / 2,
        y: Math.min(a.y, b.y) - sag,
        z: (a.z + b.z) / 2,
      };
      const seg = (p: { x: number; y: number; z: number }, q: { x: number; y: number; z: number }): void => {
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const dz = q.z - p.z;
        const len = Math.hypot(dx, dy, dz);
        const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.014, 0.014, len, 5)), ropeMat);
        mesh.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
        mesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(dx / len, dy / len, dz / len),
        );
        group.add(mesh);
      };
      seg(a, mid);
      seg(mid, b);
    };

    addRope(point(p1, 0.48), point(p2, 0.42), 0.16);
    addRope(point(p2, 0.5), point(p3, 0.55), 0.2);
    addRope(point(p1, 0.3), point(p3, 0.34), 0.32);

    return group;
  },
};
