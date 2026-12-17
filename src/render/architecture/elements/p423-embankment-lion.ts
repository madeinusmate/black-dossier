import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p423-embankment-lion',
  name: 'Embankment lion',
  place: 'Vienna canal',
  footprint: { w: 8.8, d: 4.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p423-embankment-lion';

    const quay = lib.color('#c8c0b2', { roughness: 0.92 });
    const stone = lib.color('#d9d3c4', { roughness: 0.84 });
    const stoneDark = lib.color('#c2b9a8', { roughness: 0.88 });
    const lion = lib.color('#e2d9c8', { roughness: 0.8 });
    const mane = lib.color('#d4c9b4', { roughness: 0.86 });
    const soot = lib.color('#2a2926', { roughness: 0.95 });
    const moss = lib.color('#4a6a3c', { roughness: 0.92 });
    const mossDark = lib.color('#3a5530', { roughness: 0.95 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.75,color:'#6e5a3a'}));

    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 8.68, 0.12, 0.78);
    box(quay, 0.1, 0, 0.9, 8.55, 0.38, 3.05);
    box(stoneDark, 0.18, 0.38, 1.02, 4.55, 0.72, 0.62);
    box(stone, 0.18, 1.1, 1.02, 4.55, 0.16, 0.66);
    box(soot, 0.4, 1.24, 1.18, 2.6, 0.03, 0.28);
    box(moss, 0.22, 0.38, 0.96, 4.3, 0.1, 0.14);
    box(mossDark, 1.4, 0.38, 0.98, 1.6, 0.06, 0.1);

    box(stone, 4.85, 0.38, 0.95, 2.75, 0.32, 1.55);
    box(lion, 5.1, 0.86, 1.28, 1.75, 0.52, 0.68);
    box(lion, 6.45, 0.92, 1.18, 0.7, 0.62, 0.86);
    box(mane, 6.75, 1.02, 1.08, 0.42, 0.68, 1.02);
    box(lion, 7.0, 1.15, 1.28, 0.58, 0.48, 0.66);
    box(lion, 7.48, 1.2, 1.42, 0.32, 0.22, 0.38);
    box(lion, 7.12, 1.6, 1.24, 0.12, 0.14, 0.14);
    box(lion, 7.12, 1.6, 1.82, 0.12, 0.14, 0.14);
    box(soot, 7.22, 1.32, 1.38, 0.06, 0.05, 0.08);
    box(soot, 7.22, 1.32, 1.74, 0.06, 0.05, 0.08);
    box(lion, 7.05, 0.7, 1.1, 0.38, 0.28, 0.26);
    box(lion, 7.05, 0.7, 1.9, 0.38, 0.28, 0.26);
    box(lion, 5.1, 0.7, 1.18, 0.34, 0.24, 0.26);
    box(lion, 5.1, 0.7, 1.78, 0.34, 0.24, 0.26);
    box(lion, 4.4, 1.12, 1.68, 0.9, 0.1, 0.12);
    box(lion, 4.38, 0.82, 1.68, 0.12, 0.32, 0.12);
    box(soot, 5.35, 1.35, 1.4, 1.15, 0.03, 0.32);
    box(soot, 6.6, 1.5, 1.35, 0.4, 0.03, 0.4);
    box(moss, 4.9, 0.38, 0.92, 2.55, 0.08, 0.16);
    box(mossDark, 6.9, 0.7, 1.05, 0.5, 0.05, 0.12);

    return group;
  },
};
