import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p527-welding-screen',
  name: 'Welding screen',
  place: 'Bratsk dam',
  footprint: { w: 5, d: 3.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#2a211a', { roughness: 0.94 });
    const timber = lib.color('#6e5134', { roughness: 0.9 });
    const timberDark = lib.color('#4a3424', { roughness: 0.92 });
    const canvas = lib.color('#c6b48e', { roughness: 0.88 });
    const canvasStain = lib.color('#8a7a58', { roughness: 0.92 });
    const cable = lib.color('#1c1a18', { roughness: 0.76 });
    const glass = lib.color('#2f7a3e', { roughness: 0.22, metalness: 0.08 });
    const glassDark = lib.color('#1d4e28', { roughness: 0.3, metalness: 0.06 });
    const glow = lib.color('#8ec8ff', {
      roughness: 0.45,
      emissive: '#3aa0ff',
      emissiveIntensity: 0.95,
    });
    const spill = lib.color('#b7dcff', {
      roughness: 0.85,
      emissive: '#4aa8ff',
      emissiveIntensity: 0.4,
    });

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

    box(mud, 0, 0, 0, 5, 0.06, 3.8);
    box(wet, 0.3, 0.06, 0.4, 1.2, 0.012, 0.5);
    box(wet, 3.4, 0.06, 2.6, 1.2, 0.01, 0.4);

    const postX = [0.55, 2.15, 3.75];
    for (const x of postX) {
      box(timber, x, 0, 1.55, 0.1, 1.85, 0.1);
      box(timberDark, x - 0.06, 0, 1.15, 0.22, 0.06, 0.95);
    }
    box(timberDark, 0.55, 1.74, 1.56, 3.3, 0.08, 0.08);
    box(timber, 0.55, 0.95, 1.56, 3.3, 0.07, 0.07);

    box(canvas, 0.68, 0.28, 1.52, 1.42, 1.42, 0.025);
    box(canvasStain, 0.68, 0.28, 1.515, 1.42, 0.22, 0.012);
    box(canvas, 2.28, 0.46, 1.52, 1.42, 1.2, 0.025);
    box(canvasStain, 2.28, 0.46, 1.515, 1.42, 0.16, 0.012);

    box(glow, 2.04, 0.32, 1.6, 0.26, 1.15, 0.06);
    box(glow, 2.3, 0.1, 1.58, 0.7, 0.28, 0.05);
    box(spill, 1.65, 0.062, 0.35, 1.55, 0.012, 1.1);
    box(spill, 2.05, 0.07, 0.65, 0.4, 0.01, 0.8);

    box(cable, 2.2, 0.08, 1.7, 0.03, 0.03, 1.35);
    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.018, 6, 14)), cable);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(3.15, 0.09, 3.2);
    coil.castShadow = true;
    coil.receiveShadow = true;
    group.add(coil);
    box(cable, 2.2, 0.08, 3.02, 0.8, 0.025, 0.03);

    const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.06, 0.22, 10)), glass);
    body.position.set(4.35, 0.17, 0.72);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.028, 0.07, 8)), glassDark);
    neck.position.set(4.35, 0.31, 0.72);
    neck.castShadow = true;
    group.add(neck);
    const mouth = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.016, 0.018, 8)), glass);
    mouth.position.set(4.35, 0.352, 0.72);
    group.add(mouth);

    return group;
  },
};
