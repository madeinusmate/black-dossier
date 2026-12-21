import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p140-charcoal-sacks',
  name: 'Charcoal sacks',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: 2.9, d: 2.3 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const earth = lib.color('#cbb89a', { roughness: 0.97 });
    const wall = lib.color('#f6f3ee', { roughness: 0.9 });
    const wallStain = lib.color('#e4d9c8', { roughness: 0.92 });
    const jute = lib.color('#2a241c', { roughness: 0.94 });
    const juteDark = lib.color('#14110e', { roughness: 0.96 });
    const juteMid = lib.color('#3a3228', { roughness: 0.92 });
    const rope = lib.color('#6a5a40', { roughness: 0.9 });
    const coal = lib.color('#121212', { roughness: 0.88 });
    const coalGlint = lib.color('#2a2a2a', { roughness: 0.7, metalness: 0.15 });
    const dust = lib.color('#1a1a1a', { roughness: 0.95 });
    const dustMid = lib.color('#2c2c2c', { roughness: 0.94 });
    const dustHigh = lib.color('#3e3e3e', { roughness: 0.93 });
    const steel = lib.color('#8a9094', { roughness: 0.38, metalness: 0.62 });
    const steelDark = lib.color('#3a3e42', { roughness: 0.5, metalness: 0.45 });

    box(earth, 0, 0, 0, 2.9, 0.05, 2.3);
    box(wall, 0.12, 0.05, 1.82, 2.66, 2.15, 0.32);
    box(wallStain, 0.12, 0.05, 1.78, 2.66, 0.38, 0.08);

    box(jute, 0.22, 0.05, 0.32, 0.62, 0.78, 0.48);
    box(juteMid, 0.16, 0.22, 0.38, 0.72, 0.4, 0.38);
    box(juteDark, 0.3, 0.78, 0.42, 0.42, 0.14, 0.28);
    box(rope, 0.28, 0.74, 0.4, 0.46, 0.045, 0.32);
    const neck = box(juteDark, 0.36, 0.88, 0.48, 0.28, 0.1, 0.18);
    neck.rotation.z = 0.35;

    box(juteDark, 0.88, 0.05, 0.82, 0.58, 0.62, 0.44);
    box(jute, 0.82, 0.18, 0.9, 0.66, 0.32, 0.32);
    box(juteMid, 0.98, 0.55, 0.92, 0.36, 0.16, 0.26);
    box(rope, 0.94, 0.64, 0.9, 0.4, 0.04, 0.28);
    const lean = box(jute, 0.92, 0.28, 0.78, 0.5, 0.36, 0.2);
    lean.rotation.z = 0.18;

    box(juteDark, 1.48, 0.05, 0.55, 0.28, 0.48, 0.46);
    box(jute, 1.9, 0.05, 0.5, 0.26, 0.42, 0.42);
    box(coal, 1.74, 0.05, 0.58, 0.18, 0.22, 0.32);
    const flap = box(juteMid, 1.7, 0.2, 0.28, 0.32, 0.28, 0.06);
    flap.rotation.x = -0.7;
    box(rope, 1.55, 0.48, 0.62, 0.18, 0.04, 0.3);
    const lumps: Array<[number, number, number, number, number, number]> = [
      [1.62, 0.05, 0.22, 0.1, 0.08, 0.08],
      [1.74, 0.05, 0.16, 0.08, 0.07, 0.1],
      [1.84, 0.05, 0.28, 0.12, 0.06, 0.07],
      [1.7, 0.05, 0.34, 0.07, 0.09, 0.08],
      [1.56, 0.05, 0.3, 0.09, 0.05, 0.09],
      [1.8, 0.1, 0.22, 0.06, 0.06, 0.06],
      [1.66, 0.08, 0.18, 0.05, 0.05, 0.07],
      [1.88, 0.05, 0.18, 0.07, 0.04, 0.06],
    ];
    lumps.forEach(([x, y, z, w, h, d], i) => {
      const lump = box(i % 3 === 0 ? coalGlint : coal, x, y, z, w, h, d);
      lump.rotation.y = i * 0.4;
    });

    box(jute, 2.05, 0.05, 0.72, 0.68, 0.36, 0.55);
    box(juteMid, 2.12, 0.32, 0.8, 0.52, 0.22, 0.4);
    box(juteDark, 2.22, 0.48, 0.9, 0.36, 0.12, 0.28);
    box(rope, 2.18, 0.46, 0.86, 0.4, 0.035, 0.32);
    box(coal, 2.3, 0.05, 0.68, 0.1, 0.06, 0.08);

    box(dust, 1.15, 0.05, 0.4, 0.85, 0.02, 0.55);
    const fan: Array<[number, number, number, number, THREE.Material]> = [
      [1.45, 0.4, 0.55, 0.42, dust],
      [1.28, 0.72, 0.85, 0.36, dust],
      [1.62, 0.78, 0.42, 0.4, dust],
      [1.15, 1.05, 0.38, 0.32, dustMid],
      [1.72, 1.1, 0.32, 0.36, dustMid],
      [1.4, 1.32, 0.55, 0.22, dust],
      [1.05, 1.28, 0.22, 0.28, dustMid],
      [1.95, 1.22, 0.18, 0.32, dustHigh],
      [1.25, 1.55, 0.28, 0.24, dustMid],
      [1.7, 1.58, 0.24, 0.26, dustHigh],
      [1.48, 1.78, 0.2, 0.16, dustHigh],
      [1.08, 1.62, 0.14, 0.18, dustHigh],
      [2.02, 1.5, 0.12, 0.2, dustHigh],
      [1.55, 1.95, 0.16, 0.12, dustHigh],
    ];
    fan.forEach(([x, y, w, h, mat]) => {
      box(mat, x, y, 1.8, w, h, 0.03);
    });

    const blade = box(steel, 0.95, 0.05, 0.18, 0.26, 0.035, 0.16);
    blade.rotation.y = -0.3;
    box(steelDark, 1.0, 0.07, 0.22, 0.16, 0.02, 0.1);
    box(coal, 1.02, 0.085, 0.24, 0.1, 0.012, 0.06);
    const handle = box(steel, 1.12, 0.08, 0.32, 0.5, 0.03, 0.03);
    handle.rotation.y = -0.35;
    handle.rotation.z = 0.08;
    box(juteDark, 1.52, 0.1, 0.48, 0.08, 0.025, 0.04);

    return group;
  },
};
