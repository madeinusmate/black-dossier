import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p521-staff-gauge',
  name: 'Staff gauge',
  place: 'Bratsk dam',
  footprint: { w: 3.4, d: 6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const bed = lib.color('#2c241c', { roughness: 0.98 });
    const bank = lib.color('#4a3a2c', { roughness: 0.97 });
    const mud = lib.color('#3a2e24', { roughness: 0.96 });
    const water = lib.color('#5c4632', { roughness: 0.42, metalness: 0.08 });
    const waterDark = lib.color('#3e3226', { roughness: 0.5 });
    const timber = lib.color('#8a6844', { roughness: 0.88 });
    const timberWet = lib.color('#4e3a28', { roughness: 0.92 });
    const black = lib.color('#1a1816', { roughness: 0.8 });
    const white = lib.color('#e7e2d6', { roughness: 0.74 });
    const red = lib.color('#8e2e28', { roughness: 0.7 });
    const siltMark = lib.color('#6a5a48', { roughness: 0.9 });
    const iron = lib.color('#5c5854', { roughness: 0.55, metalness: 0.4 });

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
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    box(bed, 0, 0, 0, 3.4, 0.05, 6);
    box(bank, 0, 0.05, 0, 3.4, 0.52, 1.55);
    box(mud, 0, 0.05, 1.55, 3.4, 0.34, 0.22);
    box(mud, 0, 0.05, 1.77, 3.4, 0.16, 0.16);
    box(water, 0.06, 0.05, 1.9, 3.28, 0.32, 4);
    box(waterDark, 0.4, 0.36, 2.3, 2.5, 0.012, 0.18);
    box(waterDark, 0.2, 0.36, 3.6, 1.8, 0.01, 0.12);
    box(waterDark, 1.1, 0.36, 4.8, 1.6, 0.01, 0.14);

    box(timberWet, 1.52, 0, 3.42, 0.16, 0.37, 0.07);
    box(timber, 1.52, 0.37, 3.42, 0.16, 2.68, 0.07);
    box(iron, 1.5, 2.98, 3.4, 0.2, 0.04, 0.1);
    box(iron, 1.56, 0, 3.4, 0.08, 0.06, 0.11);

    box(black, 1.46, 0.355, 3.39, 0.28, 0.03, 0.13);

    for (let i = 0; i < 15; i++) {
      const y = 0.5 + i * 0.16;
      const major = i % 5 === 0;
      const mat = major ? red : i % 2 === 0 ? black : white;
      const h = major ? 0.09 : 0.055;
      const d = major ? 0.07 : 0.045;
      box(mat, 1.68, y, 3.43, 0.016, h, d);
    }

    box(siltMark, 1.68, 0.08, 3.44, 0.012, 0.05, 0.04);
    box(siltMark, 1.68, 0.2, 3.445, 0.012, 0.04, 0.035);
    box(black, 1.68, 0.3, 3.43, 0.012, 0.05, 0.06);

    const bolt = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 6)), iron);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(1.68, 1.35, 3.455);
    bolt.castShadow = true;
    group.add(bolt);

    const boltHigh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 6)), iron);
    boltHigh.rotation.z = Math.PI / 2;
    boltHigh.position.set(1.68, 2.4, 3.455);
    boltHigh.castShadow = true;
    group.add(boltHigh);

    return group;
  },
};
