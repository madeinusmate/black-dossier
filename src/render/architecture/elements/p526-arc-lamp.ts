import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p526-arc-lamp',
  name: 'Arc lamp',
  place: 'Bratsk dam',
  footprint: { w: 9.6, d: 4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#241c16', { roughness: 0.9 });
    const concrete = lib.color('#8a877f', { roughness: 0.92 });
    const steel = lib.color('#4a5054', { roughness: 0.5, metalness: 0.55 });
    const steelDark = lib.color('#2e3438', { roughness: 0.58, metalness: 0.45 });
    const ceramic = lib.color('#d9d3c4', { roughness: 0.45 });
    const cable = lib.color('#1a1816', { roughness: 0.78 });
    const shadow = lib.color('#1a1612', { roughness: 1 });
    const dirt = lib.color('#5c4a32', { roughness: 0.95 });
    const dirtDark = lib.color('#3a3024', { roughness: 0.96 });
    const glass = lib.color('#f7fbff', {
      roughness: 0.22,
      metalness: 0.04,
      emissive: '#ffffff',
      emissiveIntensity: 1.7,
    });
    const core = lib.color('#ffffff', {
      roughness: 0.12,
      emissive: '#eef6ff',
      emissiveIntensity: 2.2,
    });

    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      flat = false,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = !flat;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    box(mud, 0, 0, 0, 9.6, 0.07, 4);
    box(wet, 2.2, 0.07, 0.4, 1.8, 0.012, 0.4);
    box(wet, 6.4, 0.07, 2.8, 2.2, 0.01, 0.35);
    box(concrete, 0.82, 0.07, 1.42, 0.76, 0.1, 0.76);
    box(steelDark, 0.92, 0.17, 1.52, 0.56, 0.025, 0.56);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.065, 4.35, 10)), steel);
    pole.position.set(1.2, 2.345, 1.8);
    pole.castShadow = true;
    pole.receiveShadow = true;
    group.add(pole);

    const insulator = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 8)), ceramic);
    insulator.position.set(1.2, 4.58, 1.8);
    insulator.castShadow = true;
    group.add(insulator);

    box(steelDark, 0.92, 4.62, 1.52, 0.9, 0.26, 0.52);
    box(steel, 0.98, 4.68, 1.58, 0.78, 0.14, 0.4);
    box(glass, 1.8, 4.66, 1.62, 0.028, 0.16, 0.32);
    box(core, 1.805, 4.7, 1.72, 0.016, 0.06, 0.1);

    box(dirt, 1.812, 4.68, 1.66, 0.012, 0.03, 0.05);
    box(dirtDark, 1.814, 4.74, 1.78, 0.012, 0.045, 0.07);
    box(dirt, 1.812, 4.71, 1.86, 0.01, 0.02, 0.04);
    box(dirtDark, 1.813, 4.64, 1.74, 0.01, 0.018, 0.09);

    box(shadow, 1.95, 0.07, 1.58, 5.6, 0.012, 0.36, true);
    box(shadow, 6.6, 0.078, 1.38, 2.55, 0.008, 0.85, true);

    box(cable, 1.24, 0.25, 1.78, 0.028, 4.35, 0.028);
    box(cable, 1.18, 4.55, 1.78, 0.12, 0.02, 0.02);
    box(cable, 1.24, 0.08, 1.82, 0.03, 0.025, 1.55);

    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6)), steelDark);
    peg.position.set(1.26, 0.12, 3.35);
    group.add(peg);

    return group;
  },
};
