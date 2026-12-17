import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p292-snowcat',
  name: 'Snowcat',
  place: 'Arctic station',
  footprint: { w: 8.8, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const yellow = lib.color('#e0b02a', { roughness: 0.48, metalness: 0.18 });
    const yellowDark = lib.color('#b88820', { roughness: 0.55, metalness: 0.14 });
    const track = lib.color('#141414', { roughness: 0.72, metalness: 0.28 });
    const trackEdge = lib.color('#2a2a2a', { roughness: 0.66, metalness: 0.32 });
    const steel = lib.color('#c5c8cc', { roughness: 0.34, metalness: 0.7 });
    const glass = lib.color('#8eafc0', { roughness: 0.14, metalness: 0.22 });
    const cabDark = lib.color('#1a242c', { roughness: 0.5 });
    const snow = lib.color('#e7eef4', { roughness: 0.9 });
    const packed = lib.color('#d5dee8', { roughness: 0.88 });
    const groove = lib.color('#7f9cb4', { roughness: 0.84 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const layTrack = (z: number): void => {
      for (let i = 0; i < 12; i++) {
        const x = 2.2 + i * 0.34;
        box(track, 0.28, 0.16, 0.7, x, 0.03, z);
        box(trackEdge, 0.07, 0.1, 0.7, x + 0.02, 0.05, z);
      }
      box(track, 3.95, 0.1, 0.58, 2.25, 0.5, z + 0.06);
      box(track, 0.16, 0.52, 0.58, 2.1, 0.08, z + 0.06);
      box(track, 0.16, 0.52, 0.58, 6.12, 0.08, z + 0.06);
      box(trackEdge, 3.7, 0.08, 0.06, 2.35, 0.28, z);
      box(trackEdge, 3.7, 0.08, 0.06, 2.35, 0.28, z + 0.64);
    };
    layTrack(1.28);
    layTrack(3.48);

    box(yellow, 3.55, 0.46, 1.9, 2.5, 0.58, 1.82);
    box(yellowDark, 0.95, 0.38, 1.55, 2.55, 0.95, 2.0);
    box(yellow, 1.75, 1.02, 1.45, 3.45, 1.0, 2.05);
    box(yellowDark, 1.95, 0.1, 1.62, 3.35, 2.02, 1.96);
    box(cabDark, 0.06, 0.4, 1.1, 3.42, 1.32, 2.22);
    box(glass, 0.05, 0.36, 1.02, 3.4, 1.34, 2.26);
    box(glass, 0.7, 0.32, 0.05, 3.85, 1.38, 2.02);
    box(glass, 0.7, 0.32, 0.05, 3.85, 1.38, 3.48);
    box(yellowDark, 0.08, 0.7, 0.5, 4.85, 1.15, 2.5);
    box(steel, 0.16, 0.08, 0.16, 5.15, 2.08, 2.35);

    const stack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.07, 0.32, 7)), track);
    stack.position.set(5.22, 2.28, 2.55);
    group.add(stack);

    box(yellow, 0.14, 0.78, 2.85, 0.62, 0.2, 1.32);
    box(steel, 0.06, 0.1, 2.7, 0.52, 0.16, 1.4);
    box(ice, 0.04, 0.08, 2.45, 0.5, 0.14, 1.52);
    box(yellowDark, 0.55, 0.1, 0.12, 1.15, 0.72, 1.7);
    box(yellowDark, 0.55, 0.1, 0.12, 1.15, 0.72, 3.55);
    box(steel, 0.4, 0.08, 0.1, 1.7, 0.78, 1.72);
    box(steel, 0.4, 0.08, 0.1, 1.7, 0.78, 3.56);

    for (let i = 0; i < 5; i++) {
      lump(snow, 0.85 + n01(i, 1) * 0.35, 0, 1.5 + i * 0.55, 0.32 + n01(i, 2) * 0.18, 0.16 + n01(i, 3) * 0.18, 0.28);
    }
    lump(packed, 1.15, 0, 2.7, 0.4, 0.22, 0.55);

    for (let i = 0; i < 6; i++) {
      const x = 6.35 + i * 0.35;
      box(groove, 0.28, 0.04, 0.22, x, 0.02, 1.5);
      box(groove, 0.28, 0.04, 0.22, x, 0.02, 3.7);
      box(packed, 0.3, 0.08 + n01(i, 4) * 0.08, 0.16, x, 0.02, 1.22);
      box(packed, 0.3, 0.07 + n01(i, 5) * 0.09, 0.16, x, 0.02, 4.05);
    }
    lump(snow, 7.6, 0, 2.6, 0.45, 0.14, 0.35);
    lump(packed, 8.15, 0, 4.55, 0.32, 0.12, 0.24);
    lump(snow, 8.2, 0, 1.15, 0.28, 0.1, 0.22);

    return group;
  },
};
