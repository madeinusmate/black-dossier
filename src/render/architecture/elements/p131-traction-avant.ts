import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 5.5;
const D = 3.3;

export const element: ArchitectureElement = {
  id: 'p131-traction-avant',
  name: 'Traction Avant',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const ground = lib.color('#c2b49a', { roughness: 0.97 });
    const groundDark = lib.color('#9a8c74', { roughness: 0.98 });
    const lime = lib.color('#f3e7c8', { roughness: 0.9 });
    const limeShade = lib.color('#d9cbae', { roughness: 0.93 });
    const black = lib.color('#141414', { roughness: 0.42, metalness: 0.32 });
    const blackSoft = lib.color('#1c1c1c', { roughness: 0.55, metalness: 0.2 });
    const rubber = lib.color('#121212', { roughness: 0.92 });
    const hub = lib.color('#b7bcc0', { roughness: 0.35, metalness: 0.7 });
    const chrome = lib.color('#d5d8dc', { roughness: 0.28, metalness: 0.82 });
    const glass = lib.color('#1a2428', { roughness: 0.18, metalness: 0.15 });
    const dust = lib.color('#cbb892', { roughness: 0.98 });
    const wet = lib.color('#24302e', { roughness: 0.12, metalness: 0.08 });
    const lamp = lib.color('#efe6c8', { roughness: 0.3 });

    box(ground, 0, 0, 0, W, 0.04, D);
    box(groundDark, 0.4, 0.04, 0.35, 4.5, 0.008, 1.9);
    box(lime, 0.12, 0, 2.42, 5.2, 2.25, 0.62);
    box(limeShade, 0.12, 0, 2.42, 5.2, 0.18, 0.66);
    box(limeShade, 0.12, 1.7, 2.4, 5.2, 0.08, 0.08);

    const wheel = (cx: number, z0: number) => {
      const r = 0.28;
      const cy = 0.38;
      const chord = 0.22;
      const thick = 0.07;
      const wd = 0.11;
      for (let i = 0; i < 8; i += 1) {
        const phi = (i / 8) * Math.PI * 2;
        const fx = cx + Math.cos(phi) * r;
        const fy = cy + Math.sin(phi) * r;
        const mesh = box(rubber, fx - chord / 2, fy - thick / 2, z0, chord, thick, wd);
        mesh.rotation.z = phi + Math.PI / 2;
      }
      box(hub, cx - 0.045, cy - 0.045, z0 + 0.03, 0.09, 0.09, 0.055);
      box(blackSoft, cx - 0.02, cy - 0.02, z0 + 0.07, 0.04, 0.04, 0.02);
    };

    wheel(1.22, 0.52);
    wheel(1.22, 1.78);
    wheel(3.72, 0.52);
    wheel(3.72, 1.78);

    box(black, 0.55, 0.52, 0.78, 1.35, 0.18, 1.12);
    box(black, 0.42, 0.46, 0.96, 0.28, 0.2, 0.74);
    box(blackSoft, 0.62, 0.7, 0.84, 1.15, 0.06, 1.0);
    box(chrome, 0.36, 0.48, 1.08, 0.06, 0.28, 0.5);
    for (let i = 0; i < 5; i += 1) {
      box(chrome, 0.4, 0.52 + i * 0.045, 1.16, 0.02, 0.02, 0.34);
    }
    box(lamp, 0.4, 0.58, 0.82, 0.06, 0.1, 0.12);
    box(lamp, 0.4, 0.58, 1.72, 0.06, 0.1, 0.12);
    box(chrome, 0.34, 0.44, 0.78, 0.08, 0.06, 1.15);
    box(black, 0.48, 0.4, 0.58, 0.85, 0.16, 0.22);
    box(black, 0.48, 0.4, 1.88, 0.85, 0.16, 0.22);

    box(black, 1.7, 0.5, 0.74, 1.95, 0.42, 1.2);
    box(black, 1.82, 0.9, 0.82, 1.7, 0.46, 1.04);
    box(blackSoft, 1.9, 1.32, 0.9, 1.52, 0.08, 0.88);
    box(glass, 1.72, 0.98, 0.9, 0.04, 0.32, 0.84);
    box(glass, 2.05, 1.0, 0.72, 0.62, 0.28, 0.03);
    box(glass, 2.85, 1.0, 0.72, 0.55, 0.28, 0.03);
    box(glass, 2.05, 1.0, 1.93, 0.62, 0.28, 0.03);
    box(glass, 2.85, 1.0, 1.93, 0.55, 0.28, 0.03);
    box(glass, 3.5, 1.02, 0.95, 0.03, 0.26, 0.72);
    box(chrome, 2.55, 0.78, 0.7, 0.06, 0.03, 0.04);
    box(chrome, 2.55, 0.78, 1.94, 0.06, 0.03, 0.04);
    box(black, 1.68, 0.5, 0.76, 0.03, 0.4, 1.16);
    box(black, 2.7, 0.5, 0.76, 0.02, 0.4, 1.16);

    box(black, 3.22, 0.48, 0.56, 0.95, 0.22, 0.24);
    box(black, 3.22, 0.48, 1.88, 0.95, 0.22, 0.24);
    box(black, 3.55, 0.52, 0.8, 1.2, 0.28, 1.08);
    box(blackSoft, 3.7, 0.78, 0.9, 0.9, 0.12, 0.88);
    box(chrome, 4.7, 0.42, 0.9, 0.06, 0.06, 0.9);
    box(lamp, 4.62, 0.62, 0.88, 0.05, 0.06, 0.1);
    box(lamp, 4.62, 0.62, 1.7, 0.05, 0.06, 0.1);

    box(blackSoft, 1.15, 0.34, 0.7, 2.45, 0.05, 0.16);
    box(blackSoft, 1.15, 0.34, 1.82, 2.45, 0.05, 0.16);

    box(dust, 0.7, 0.38, 0.56, 0.55, 0.06, 0.2);
    box(dust, 1.55, 0.36, 0.68, 0.7, 0.05, 0.14);
    box(dust, 2.5, 0.36, 0.7, 0.85, 0.05, 0.12);
    box(dust, 3.4, 0.4, 0.56, 0.6, 0.06, 0.18);
    box(dust, 0.7, 0.38, 1.9, 0.5, 0.06, 0.18);
    box(dust, 1.6, 0.36, 1.84, 0.9, 0.05, 0.12);
    box(dust, 2.7, 0.36, 1.86, 0.6, 0.05, 0.1);
    box(dust, 3.45, 0.4, 1.9, 0.55, 0.06, 0.16);
    box(dust, 0.5, 0.46, 0.98, 0.35, 0.04, 0.55);

    box(wet, 0.82, 0.048, 1.05, 0.7, 0.012, 0.55);
    box(wet, 0.95, 0.055, 1.18, 0.38, 0.008, 0.28);
    box(wet, 1.35, 0.048, 1.28, 0.22, 0.008, 0.16);

    return group;
  },
};
