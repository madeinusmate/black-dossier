import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../materials';

const stone = {
  limestone: ['#e1d2b5', '#b2a68f'],
  sandstone: ['#b3a18c', '#776f62'],
  istrian: ['#ded8c8', '#aba28f'],
} as const;

// Capstones shed rain over both faces. Short plinths stop at the ends,
// leaving thresholds and the waterline clear in the middle.
export function finishWall(
  group: THREE.Group,
  lib: MaterialLibrary,
  finish: keyof typeof stone,
  x: number,
  z: number,
  width: number,
  height: number,
  depth: number,
) {
  const [light, dark] = stone[finish];
  const cap = lib.standard('concrete', { tint: light });
  const base = lib.standard('rock', { tint: dark });
  const course = (mat: THREE.Material, left: number, y: number, w: number, h: number, lip: number) => {
    const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, depth + 2 * lip, 0.85)), mat);
    mesh.position.set(x + left + w / 2, y + h / 2, z + depth / 2);
    group.add(mesh);
  };
  const count = Math.ceil(width / 0.78);
  const span = width / count;
  course(base, 0, height, width, 0.045, 0.015);
  for (let i = 0; i < count; i++) {
    course(cap, i * span + 0.005, height + 0.045, span - 0.01, 0.105, Math.min(z, 0.065));
  }
  const pier = Math.min(0.31, width * 0.16);
  for (const left of [0, width - pier]) {
    course(base, left, 0, pier, 0.23, Math.min(z, 0.04));
    course(cap, left, 0.23, pier, 0.065, Math.min(z, 0.025));
  }
}
