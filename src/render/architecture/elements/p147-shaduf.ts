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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.05) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p147-shaduf',
  name: 'Shaduf',
  place: 'Syria pump station',
  footprint: { w: 9.2, d: 4.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const mud = lib.standard('dirt', { tint: '#8a6240', roughness: 0.97 });
    const timber = lib.standard('planks', { tint: '#6e4e32', roughness: 0.9 });
    const poleMat = lib.color('#7a5a38', { roughness: 0.88 });
    const rock = lib.standard('rock', { tint: '#8a8174', roughness: 0.96 });
    const rockDark = lib.color('#5c564e', { roughness: 0.95 });
    const skin = lib.color('#8a6844', { roughness: 0.94 });
    const rope = lib.color('#c4a56c', { roughness: 0.95 });
    const wet = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a1612',
      roughness: 0.18,
      metalness: 0.22,
    }));

    addBox(lib, group, sand, 0.15, 0, 0.2, 8.9, 0.04, 3.8, 1.4);
    addBox(lib, group, mud, 5.8, 0.04, 0.85, 2.7, 0.06, 2.4, 0.6);

    const pit = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.92, 0.98, 0.07, 16)), wet);
    pit.position.set(7.35, 0.08, 2.05);
    pit.scale.z = 0.72;
    group.add(pit);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.02, 0.09, 6, 16)), mud);
    rim.rotation.x = Math.PI / 2;
    rim.scale.z = 0.74;
    rim.position.set(7.35, 0.12, 2.05);
    group.add(rim);
    addBox(lib, group, mud, 6.15, 0.04, 1.15, 0.45, 0.08, 0.7, 0.3);
    addBox(lib, group, wet, 6.4, 0.05, 1.55, 0.7, 0.025, 0.35, 0.2);

    addSpan(lib, group, timber, 2.82, 0.06, 2.05, 2.82, 1.38, 2.05, 0.09);
    addSpan(lib, group, timber, 2.82, 1.32, 2.05, 2.82, 2.52, 1.68, 0.055);
    addSpan(lib, group, timber, 2.82, 1.32, 2.05, 2.82, 2.52, 2.42, 0.055);
    addSpan(lib, group, poleMat, 2.72, 2.22, 1.66, 2.92, 2.22, 2.44, 0.028);

    addSpan(lib, group, poleMat, 0.85, 2.95, 2.05, 7.72, 0.62, 2.05, 0.085);
    addSpan(lib, group, timber, 0.95, 2.88, 2.05, 7.55, 0.72, 2.05, 0.035);

    addBox(lib, group, rock, 0.42, 1.55, 1.72, 0.48, 0.42, 0.38, 0.25);
    addBox(lib, group, rockDark, 0.62, 1.85, 1.95, 0.36, 0.32, 0.34, 0.22);
    addBox(lib, group, rock, 0.38, 1.92, 2.05, 0.28, 0.36, 0.42, 0.2);
    addSpan(lib, group, rope, 0.85, 2.9, 2.05, 0.7, 2.25, 1.95, 0.012);
    addSpan(lib, group, rope, 0.95, 2.85, 2.12, 0.55, 1.95, 1.85, 0.01);
    addBox(lib, group, rope, 0.48, 2.15, 1.78, 0.55, 0.025, 0.025, 0.1);
    addBox(lib, group, rope, 0.5, 1.7, 1.85, 0.4, 0.025, 0.55, 0.1);

    const bucket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.09, 0.32, 8)), skin);
    bucket.position.set(7.5, 0.28, 2.08);
    group.add(bucket);
    addCylRing(lib, group, rope, 7.5, 0.42, 2.08);
    addSpan(lib, group, rope, 7.72, 0.62, 2.05, 7.5, 0.44, 1.96, 0.01);
    addSpan(lib, group, rope, 7.72, 0.62, 2.05, 7.5, 0.44, 2.2, 0.01);
    addBox(lib, group, skin, 7.38, 0.3, 2.02, 0.08, 0.16, 0.012, 0.1);

    return group;
  },
};

const addCylRing = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): void => {
  const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.15, 0.012, 5, 10)), mat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, y, z);
  group.add(ring);
};
