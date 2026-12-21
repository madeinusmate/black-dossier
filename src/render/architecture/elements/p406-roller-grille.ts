import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p406-roller-grille',
  name: 'Roller grille',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 4, d: 3.05 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p406-roller-grille';

    const plaster = lib.color('#e6dcc8', { roughness: 0.93 });
    const lime = lib.color('#ddd4c4', { roughness: 0.88 });
    const limeDark = lib.color('#b7b0a2', { roughness: 0.9 });
    const iron = lib.color('#1b1d21', { roughness: 0.38, metalness: 0.74 });
    const steel = lib.color('#9aa1a6', { roughness: 0.32, metalness: 0.72 });
    const brass = lib.color('#c6a25a', { roughness: 0.3, metalness: 0.76 });
    const red = lib.color('#c4232a', { roughness: 0.45 });
    const white = lib.color('#f4f1ea', { roughness: 0.5 });
    const wood = lib.color('#6d4f36', { roughness: 0.86 });
    const dark = lib.color('#2a2420', { roughness: 0.92 });
    const lit = lib.color('#f2d2a6', { roughness: 0.74, emissive: '#e39240', emissiveIntensity: 0.55 });
    const glow = lib.color('#ffe1b5', { roughness: 0.22, emissive: '#ffb15c', emissiveIntensity: 1.65 });
    const green = lib.color('#6e8f58', { roughness: 0.28, metalness: 0.1 });
    const amber = lib.color('#a86b34', { roughness: 0.26, metalness: 0.16 });
    const clear = lib.color('#d5e4ea', { roughness: 0.08, metalness: 0.22 });
    const brown = lib.color('#6a3d28', { roughness: 0.36 });

    const add = (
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

    add(limeDark, 0.08, 0, 0.08, 3.84, 0.08, 2.85);
    add(plaster, 0.1, 0.08, 0.18, 0.28, 3.15, 0.24);
    add(plaster, 3.62, 0.08, 0.18, 0.28, 3.15, 0.24);
    add(lime, 0.38, 0.08, 0.18, 3.24, 0.4, 0.26);
    add(plaster, 0.38, 2.62, 0.18, 3.24, 0.28, 0.24);
    add(red, 0.16, 2.9, 0.16, 3.68, 0.07, 0.08);
    add(white, 0.16, 2.97, 0.14, 3.68, 0.07, 0.1);
    add(red, 0.16, 3.04, 0.16, 3.68, 0.08, 0.08);
    add(lime, 0.2, 3.14, 0.2, 3.6, 0.08, 0.16);

    add(dark, 0.32, 0.08, 0.42, 3.36, 0.05, 2.25);
    add(lit, 0.36, 0.4, 2.58, 3.28, 2.15, 0.08);
    add(plaster, 0.32, 0.4, 0.44, 0.08, 2.15, 2.15);
    add(plaster, 3.6, 0.4, 0.44, 0.08, 2.15, 2.15);
    add(limeDark, 0.4, 2.5, 0.5, 3.2, 0.06, 2.05);

    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 10, 8)), glow);
    bulb.position.set(2, 2.28, 1.55);
    group.add(bulb);
    add(iron, 1.99, 2.34, 1.54, 0.02, 0.18, 0.02);
    add(iron, 1.86, 2.32, 1.46, 0.28, 0.02, 0.18);

    add(wood, 0.55, 0.86, 1.15, 2.9, 0.045, 0.42);
    add(lime, 0.5, 0.48, 0.7, 3, 0.04, 0.55);

    const backRow = [green, amber, clear, brown, green, amber, clear, green, brown];
    for (let i = 0; i < backRow.length; i += 1) {
      const h = 0.2 + (i % 4) * 0.04;
      const bottle = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.034, 0.046, h, 8)),
        backRow[i],
      );
      bottle.position.set(0.78 + i * 0.28, 0.905 + h / 2, 1.34);
      group.add(bottle);
    }

    const frontRow = [amber, green, clear, brown, green];
    for (let i = 0; i < frontRow.length; i += 1) {
      const h = 0.18 + (i % 3) * 0.05;
      const bottle = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(0.04, 0.052, h, 8)),
        frontRow[i],
      );
      bottle.position.set(0.85 + i * 0.48, 0.52 + h / 2, 0.95);
      group.add(bottle);
    }

    const lying = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 8)), amber);
    lying.rotation.z = Math.PI / 2;
    lying.position.set(1.15, 0.56, 1.15);
    group.add(lying);

    for (let y = 1.6; y <= 2.5; y += 0.075) {
      add(steel, 0.48, y, 0.4, 3.04, 0.01, 0.01);
    }
    for (let x = 0.54; x <= 3.4; x += 0.12) {
      add(steel, x, 1.58, 0.4, 0.01, 0.96, 0.01);
    }
    add(iron, 0.44, 1.52, 0.37, 3.12, 0.034, 0.022);
    add(steel, 0.42, 2.56, 0.34, 3.16, 0.06, 0.16);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 3.05, 10)), steel);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(2, 2.68, 0.42);
    group.add(drum);

    add(brass, 1.84, 1.45, 0.34, 0.16, 0.1, 0.07);
    add(brass, 1.875, 1.4, 0.4, 0.09, 0.07, 0.035);
    add(iron, 1.9, 1.55, 0.39, 0.04, 0.04, 0.02);

    return group;
  },
};
