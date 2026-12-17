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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p325-well-chain',
  name: 'Well chain',
  place: 'Venice',
  footprint: { w: 2.5, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#f3efe6', { roughness: 0.82 });
    const stoneShade = lib.color('#d9d3c6', { roughness: 0.9 });
    const groove = lib.color('#6a6458', { roughness: 0.22, metalness: 0.08 });
    const hollow = lib.color('#1a1814', { roughness: 0.95 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.72 });
    const wood = lib.track(
      new THREE.MeshStandardMaterial({ color: '#7a5a3c', roughness: 0.84, side: THREE.DoubleSide }),
    );
    const band = lib.color('#3a3e44', { roughness: 0.45, metalness: 0.55 });

    box(lib, group, stoneShade, 1.55, 0.1, 1.55, 0.38, 0, 0.38, 0.45);
    const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.54, 0.7, 16)), stone);
    body.position.set(1.15, 0.45, 1.15);
    group.add(body);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.48, 0.07, 8, 18)), stone);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(1.15, 0.8, 1.15);
    group.add(rim);
    const mouth = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.66, 14)), hollow);
    mouth.position.set(1.15, 0.46, 1.15);
    group.add(mouth);

    box(lib, group, stone, 0.42, 0.11, 0.06, 1.28, 0.78, 1.0, 0.15);
    box(lib, group, stone, 0.42, 0.11, 0.06, 1.28, 0.78, 1.24, 0.15);
    box(lib, group, groove, 0.62, 0.035, 0.1, 1.18, 0.755, 1.1, 0.1);
    box(lib, group, groove, 0.08, 0.02, 0.1, 1.55, 0.74, 1.1, 0.08);

    const points: Array<[number, number, number]> = [
      [1.22, 0.64, 1.15],
      [1.4, 0.785, 1.15],
      [1.58, 0.775, 1.15],
      [1.74, 0.62, 1.15],
      [1.9, 0.4, 1.15],
      [2.0, 0.28, 1.15],
    ];
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.034, 0.01, 5, 8)), iron);
      link.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx / len, dy / len, dz / len));
      if (i % 2 === 1) link.rotateZ(Math.PI / 2);
      group.add(link);
    }
    const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.05, 0.011, 6, 10, Math.PI * 1.15)), iron);
    hook.rotation.y = Math.PI / 2;
    hook.position.set(2.02, 0.22, 1.15);
    group.add(hook);

    const bucket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 10, 1, true)), wood);
    bucket.position.set(2.05, 0.12, 1.15);
    group.add(bucket);
    box(lib, group, wood, 0.18, 0.02, 0.18, 1.96, 0.02, 1.06, 0.1);
    const handle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.008, 5, 10, Math.PI)), band);
    handle.position.set(2.05, 0.22, 1.15);
    group.add(handle);
    return group;
  },
};
