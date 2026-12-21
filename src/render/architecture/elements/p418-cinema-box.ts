import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p418-cinema-box',
  name: 'Cinema box',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 4.8, d: 3.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p418-cinema-box';

    const quay = lib.color('#c9c0b0', { roughness: 0.92 });
    const frame = lib.color('#14161a', { roughness: 0.4, metalness: 0.55 });
    const housing = lib.color('#1c1e22', { roughness: 0.55, metalness: 0.35 });
    const opal = lib.color('#f6f1e6', {
      roughness: 0.16,
      metalness: 0.02,
      emissive: '#ffd7a4',
      emissiveIntensity: 0.62,
    });
    const letter = lib.color('#101216', { roughness: 0.38, metalness: 0.2 });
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

    box(water, 0.06, 0, 0.05, 4.68, 0.1, 0.62);
    box(quay, 0.1, 0, 0.74, 4.58, 0.12, 2.28);

    box(housing, 0.7, 0.12, 1.2, 3.3, 0.16, 1.15);
    box(housing, 0.85, 0.28, 2.05, 3.0, 1.72, 0.14);
    box(frame, 0.85, 0.28, 1.22, 0.12, 1.72, 0.88);
    box(frame, 3.73, 0.28, 1.22, 0.12, 1.72, 0.88);
    box(frame, 0.85, 1.9, 1.18, 3.0, 0.12, 1.02);
    box(frame, 0.85, 0.28, 1.18, 3.0, 0.12, 0.95);
    box(opal, 1.02, 0.46, 1.32, 0.06, 1.38, 0.68);
    box(opal, 3.62, 0.46, 1.32, 0.06, 1.38, 0.68);
    box(opal, 1.05, 0.46, 1.16, 2.6, 1.38, 0.07);
    box(opal, 1.12, 0.52, 1.28, 2.46, 1.26, 0.04);

    box(frame, 0.96, 0.4, 1.1, 0.1, 1.52, 0.1);
    box(frame, 3.64, 0.4, 1.1, 0.1, 1.52, 0.1);
    box(frame, 0.96, 1.82, 1.1, 2.78, 0.1, 0.1);
    box(frame, 0.96, 0.4, 1.1, 2.78, 0.1, 0.1);

    box(letter, 1.2, 0.68, 1.02, 0.12, 0.95, 0.07);
    box(letter, 1.2, 1.51, 1.02, 0.52, 0.12, 0.07);
    box(letter, 1.2, 1.1, 1.02, 0.4, 0.1, 0.07);
    box(letter, 1.2, 0.68, 1.02, 0.52, 0.12, 0.07);

    box(letter, 2.0, 0.7, 1.02, 0.1, 0.9, 0.07);
    box(letter, 2.5, 0.7, 1.02, 0.1, 0.9, 0.07);
    box(letter, 2.0, 1.5, 1.02, 0.6, 0.1, 0.07);
    box(letter, 2.0, 0.7, 1.02, 0.6, 0.1, 0.07);

    box(letter, 2.9, 0.82, 1.02, 0.1, 0.75, 0.07);
    box(letter, 3.35, 0.82, 1.02, 0.1, 0.75, 0.07);
    box(letter, 2.9, 0.72, 1.02, 0.55, 0.12, 0.07);

    return group;
  },
};
