import * as THREE from 'three';
import { finishWall } from '../masonry';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p144-night-stool',
  name: 'Night stool',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: 1.85, d: 1.75 },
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
    const cyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      seg = 8,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const street = lib.color('#cbbba4', { roughness: 0.96 });
    const plaster = lib.color('#ddd4c6', { roughness: 0.92 });
    const plasterDark = lib.color('#c9bfb0', { roughness: 0.93 });
    const jamb = lib.color('#1a4a48', { roughness: 0.7 });
    const interior = lib.color('#0c0b0a', { roughness: 0.94 });
    const threshold = lib.color('#b7aa94', { roughness: 0.9 });
    const wood = lib.color('#6b4a30', { roughness: 0.84 });
    const woodDark = lib.color('#4a301c', { roughness: 0.88 });
    const wool = lib.color('#6a3038', { roughness: 0.95 });
    const woolPale = lib.color('#c4b49a', { roughness: 0.94 });
    const woolBlue = lib.color('#2a3a4a', { roughness: 0.94 });
    const brass = lib.color('#b08a45', { roughness: 0.38, metalness: 0.6 });
    const brassDark = lib.color('#6e5828', { roughness: 0.45, metalness: 0.5 });
    const glass = lib.color('#ffe0b0', {
      roughness: 0.18,
      metalness: 0.05,
      emissive: '#ffaa44',
      emissiveIntensity: 0.7,
    });
    const flame = lib.color('#ffd090', {
      roughness: 0.3,
      emissive: '#ff9a3c',
      emissiveIntensity: 1.15,
    });

    box(street, 0, 0, 0, 1.85, 0.04, 0.78);
    box(threshold, 0.38, 0.02, 0.7, 1.08, 0.045, 0.18);
    box(interior, 0.42, 0, 0.86, 1.0, 0.04, 0.78);
    box(plaster, 0.12, 0, 0.86, 0.36, 2.2, 0.48);
    box(plaster, 1.38, 0, 0.86, 0.35, 2.2, 0.48);
    box(plaster, 0.12, 1.92, 0.86, 1.61, 0.28, 0.48);
    box(plasterDark, 0.12, 0, 0.84, 1.61, 0.16, 0.08);
    box(interior, 0.46, 0.04, 1.48, 0.92, 1.84, 0.16);
    box(jamb, 0.42, 0.04, 0.84, 0.06, 1.88, 0.08);
    box(jamb, 1.36, 0.04, 0.84, 0.06, 1.88, 0.08);
    box(woodDark, 0.42, 1.86, 0.82, 1.0, 0.08, 0.1);

    box(woodDark, 0.7, 0.04, 1.02, 0.045, 0.4, 0.045);
    box(woodDark, 1.05, 0.04, 1.02, 0.045, 0.4, 0.045);
    box(woodDark, 0.7, 0.04, 1.36, 0.045, 0.4, 0.045);
    box(woodDark, 1.05, 0.04, 1.36, 0.045, 0.4, 0.045);
    box(wood, 0.68, 0.16, 1.04, 0.415, 0.03, 0.035);
    box(wood, 0.68, 0.16, 1.35, 0.415, 0.03, 0.035);
    box(wood, 0.7, 0.16, 1.04, 0.035, 0.03, 0.36);
    box(wood, 1.06, 0.16, 1.04, 0.035, 0.03, 0.36);
    box(wood, 0.66, 0.42, 0.98, 0.46, 0.045, 0.44);

    box(wool, 0.7, 0.465, 1.02, 0.38, 0.045, 0.32);
    box(woolPale, 0.74, 0.51, 1.06, 0.08, 0.012, 0.24);
    box(woolBlue, 0.88, 0.51, 1.06, 0.07, 0.012, 0.24);
    box(woolPale, 1.0, 0.51, 1.08, 0.06, 0.012, 0.2);
    box(wool, 0.66, 0.22, 1.06, 0.04, 0.26, 0.28);
    box(woolBlue, 0.655, 0.24, 1.1, 0.012, 0.2, 0.06);
    const hang = box(woolPale, 0.68, 0.18, 1.28, 0.16, 0.08, 0.05);
    hang.rotation.z = 0.4;

    box(brassDark, 0.82, 0.47, 1.14, 0.14, 0.025, 0.14);
    box(brass, 0.84, 0.495, 1.16, 0.02, 0.15, 0.02);
    box(brass, 0.94, 0.495, 1.16, 0.02, 0.15, 0.02);
    box(brass, 0.84, 0.495, 1.26, 0.02, 0.15, 0.02);
    box(brass, 0.94, 0.495, 1.26, 0.02, 0.15, 0.02);
    box(glass, 0.855, 0.51, 1.175, 0.09, 0.12, 0.09);
    box(flame, 0.875, 0.54, 1.195, 0.05, 0.07, 0.05);
    cyl(flame, 0.9, 0.58, 1.22, 0.012, 0.04, 6);
    box(brass, 0.82, 0.64, 1.14, 0.16, 0.025, 0.16);
    box(brassDark, 0.86, 0.665, 1.18, 0.08, 0.02, 0.08);
    const handleL = box(brass, 0.86, 0.68, 1.2, 0.02, 0.07, 0.02);
    handleL.rotation.z = 0.5;
    const handleR = box(brass, 0.92, 0.68, 1.2, 0.02, 0.07, 0.02);
    handleR.rotation.z = -0.5;

    finishWall(group, lib, 'limestone', 0.12, 0.86, 1.61, 2.2, 0.48);
    return group;
  },
};
