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
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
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
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.12)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  mesh.castShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p560-duckboard-end',
  name: 'Duckboard end',
  place: 'Panmunjom',
  footprint: { w: 7, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#6b4a32', roughness: 0.99 });
    const wet = lib.standard('dirt', { tint: '#4a3218', roughness: 0.72, metalness: 0.04 });
    const pale = lib.standard('planks', { tint: '#e7dcc6', roughness: 0.86 });
    const paleDark = lib.standard('planks', { tint: '#cbbda6', roughness: 0.88 });
    const smear = lib.standard('dirt', { tint: '#5a4030', roughness: 0.96 });
    const rope = lib.color('#cbb892', { roughness: 0.86 });
    const post = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });

    addBox(lib, group, mud, 0, 0, 0, 7, 0.03, 2.8, 0.7);
    addBox(lib, group, wet, 4.55, 0.03, 0.25, 2.3, 0.012, 2.3, 0.55);
    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.36, 0.008, 16)), wet);
    puddle.position.set(5.7, 0.046, 1.45);
    puddle.receiveShadow = true;
    group.add(puddle);

    addBox(lib, group, paleDark, 0.28, 0.07, 0.58, 4.15, 0.06, 0.08, 0.3);
    addBox(lib, group, paleDark, 0.28, 0.07, 1.95, 4.15, 0.06, 0.08, 0.3);

    for (let i = 0; i < 14; i++) {
      addBox(lib, group, i % 2 === 0 ? pale : paleDark, 0.32 + i * 0.29, 0.13, 0.48, 0.2, 0.032, 1.62, 0.4);
    }
    addBox(lib, group, smear, 3.78, 0.162, 0.7, 0.18, 0.008, 0.7, 0.2);
    addBox(lib, group, smear, 4.08, 0.162, 1.15, 0.16, 0.008, 0.55, 0.2);
    addBox(lib, group, pale, 4.38, 0.055, 0.55, 0.28, 0.035, 1.5, 0.35);

    for (const x of [0.6, 2.15, 3.85]) {
      addBox(lib, group, post, x, 0.03, 0.26, 0.06, 0.82, 0.06, 0.2);
    }
    addSpan(lib, group, rope, 0.63, 0.84, 0.29, 1.35, 0.58, 0.32, 0.016);
    addSpan(lib, group, rope, 1.35, 0.58, 0.32, 2.18, 0.84, 0.29, 0.016);
    addSpan(lib, group, rope, 2.18, 0.84, 0.29, 3.0, 0.55, 0.34, 0.016);
    addSpan(lib, group, rope, 3.0, 0.55, 0.34, 3.88, 0.84, 0.29, 0.016);
    addSpan(lib, group, rope, 3.88, 0.82, 0.3, 4.2, 0.32, 0.48, 0.014);

    const print = lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 8));
    for (const [x, z] of [
      [4.85, 1.15],
      [4.95, 1.7],
      [5.35, 1.28],
    ] as const) {
      const foot = new THREE.Mesh(print, smear);
      foot.position.set(x, 0.048, z);
      foot.scale.set(1.4, 1, 0.75);
      foot.receiveShadow = true;
      group.add(foot);
    }

    return group;
  },
};
