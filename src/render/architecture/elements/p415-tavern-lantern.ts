import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p415-tavern-lantern',
  name: 'Tavern lantern',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 4.8, d: 4.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p415-tavern-lantern';

    const plaster = lib.color('#e4ddd0', { roughness: 0.92 });
    const stone = lib.color('#cfc6b6', { roughness: 0.88 });
    const stoneDark = lib.color('#b3a894', { roughness: 0.94 });
    const doorMat = lib.color('#3a2c24', { roughness: 0.84 });
    const iron = lib.color('#1a1c1f', { roughness: 0.42, metalness: 0.72 });
    const glass = lib.color('#e8c48a', {
      roughness: 0.2,
      metalness: 0.05,
      emissive: '#ffb15a',
      emissiveIntensity: 0.85,
    });
    const flame = lib.color('#ffd7a0', {
      roughness: 0.3,
      emissive: '#ff9a3c',
      emissiveIntensity: 1.35,
    });
    const twig = lib.color('#5a4030', { roughness: 0.9 });
    const leaf = lib.color('#3d6a38', { roughness: 0.8 });
    const leafDark = lib.color('#2c4e2a', { roughness: 0.86 });
    const recess = lib.color('#14120f', { roughness: 0.95 });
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

    box(water, 0.08, 0, 0.06, 4.64, 0.1, 0.7);
    box(stone, 0.1, 0, 0.82, 4.58, 0.46, 0.72);
    box(stoneDark, 0.1, 0.42, 0.82, 4.58, 0.05, 0.08);

    box(plaster, 0.18, 0, 3.35, 1.35, 2.4, 0.46);
    box(plaster, 3.22, 0, 3.35, 1.38, 2.4, 0.46);
    box(stone, 1.4, 1.38, 3.28, 1.95, 1.02, 0.58);
    box(recess, 1.68, 0.04, 3.48, 1.36, 1.26, 0.22);
    box(doorMat, 1.62, 0.02, 3.42, 1.48, 1.32, 0.1);
    box(stone, 1.55, 0, 3.15, 1.65, 0.04, 0.28);
    box(iron, 1.72, 0.35, 3.5, 0.62, 0.035, 0.028);
    box(iron, 1.72, 1.05, 3.5, 0.62, 0.035, 0.028);
    box(iron, 1.64, 0.2, 3.5, 0.05, 1.0, 0.03);

    box(stoneDark, 1.38, 0, 1.52, 0.2, 0.62, 1.88);
    box(stoneDark, 3.15, 0, 1.52, 0.2, 0.62, 1.88);
    box(stone, 1.6, 0, 1.54, 1.52, 0.46, 0.4);
    box(stone, 1.6, 0, 1.96, 1.52, 0.32, 0.4);
    box(stoneDark, 1.6, 0, 2.38, 1.52, 0.2, 0.4);
    box(stone, 1.6, 0, 2.8, 1.52, 0.1, 0.38);

    box(iron, 2.28, 2.05, 2.72, 0.08, 0.07, 0.62);
    box(iron, 2.22, 1.72, 2.72, 0.045, 0.36, 0.045);
    box(iron, 2.14, 1.42, 2.62, 0.03, 0.5, 0.03);
    box(iron, 2.46, 1.42, 2.62, 0.03, 0.5, 0.03);
    box(iron, 2.14, 1.42, 2.92, 0.03, 0.5, 0.03);
    box(iron, 2.46, 1.42, 2.92, 0.03, 0.5, 0.03);
    box(iron, 2.14, 1.89, 2.62, 0.35, 0.03, 0.03);
    box(iron, 2.14, 1.89, 2.92, 0.35, 0.03, 0.03);
    box(iron, 2.14, 1.42, 2.62, 0.03, 0.03, 0.33);
    box(iron, 2.46, 1.42, 2.62, 0.03, 0.03, 0.33);
    box(iron, 2.1, 1.92, 2.58, 0.42, 0.055, 0.4);
    box(iron, 2.18, 1.97, 2.66, 0.26, 0.05, 0.24);
    box(iron, 2.12, 1.36, 2.6, 0.38, 0.05, 0.36);
    box(glass, 2.18, 1.48, 2.6, 0.26, 0.38, 0.02);
    box(glass, 2.18, 1.48, 2.94, 0.26, 0.38, 0.02);
    box(glass, 2.145, 1.48, 2.66, 0.02, 0.38, 0.24);
    box(glass, 2.455, 1.48, 2.66, 0.02, 0.38, 0.24);
    box(flame, 2.26, 1.58, 2.7, 0.1, 0.18, 0.1);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.012, 6, 12)), iron);
    ring.position.set(2.32, 2.08, 2.78);
    group.add(ring);
    const pull = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.045, 0.01, 6, 10)), iron);
    pull.position.set(2.82, 0.72, 3.56);
    group.add(pull);

    box(twig, 1.55, 2.4, 3.4, 0.07, 0.2, 0.42);
    box(twig, 2.85, 2.4, 3.42, 0.07, 0.18, 0.38);
    box(leaf, 1.7, 2.5, 3.28, 0.55, 0.04, 0.08);
    box(leafDark, 2.05, 2.56, 3.38, 0.62, 0.035, 0.07);
    box(leaf, 2.4, 2.46, 3.22, 0.48, 0.04, 0.1);
    box(leafDark, 1.85, 2.36, 3.1, 0.06, 0.16, 0.32);
    box(leaf, 2.55, 2.34, 3.08, 0.08, 0.12, 0.3);
    box(leaf, 2.15, 2.58, 3.32, 0.18, 0.05, 0.14);
    box(leafDark, 2.7, 2.52, 3.48, 0.22, 0.045, 0.16);
    box(twig, 2.2, 2.4, 3.55, 0.9, 0.04, 0.05);

    return group;
  },
};
