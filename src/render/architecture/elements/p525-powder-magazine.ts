import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p525-powder-magazine',
  name: 'Powder magazine',
  place: 'Bratsk dam',
  footprint: { w: 10.2, d: 8.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#241c16', { roughness: 0.9 });
    const earth = lib.color('#6a5438', { roughness: 0.96 });
    const earthDark = lib.color('#4e3c2a', { roughness: 0.97 });
    const earthDeep = lib.color('#5c4632', { roughness: 0.95 });
    const rock = lib.color('#7a746c', { roughness: 0.94 });
    const concrete = lib.color('#8e8b84', { roughness: 0.9 });
    const concreteDark = lib.color('#6e6b64', { roughness: 0.93 });
    const steel = lib.color('#5c6368', { roughness: 0.48, metalness: 0.58 });
    const steelDark = lib.color('#3a4044', { roughness: 0.55, metalness: 0.5 });
    const brass = lib.color('#b08a3e', { roughness: 0.4, metalness: 0.6 });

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

    box(mud, 0, 0, 0, 10.2, 0.08, 8.4);
    box(wet, 3.5, 0.08, 0.25, 3.2, 0.02, 1.35);
    box(wet, 4.3, 0.1, 0.7, 1.4, 0.012, 0.7);

    box(earth, 1.5, 0.08, 2.5, 7.2, 1.4, 4.6);
    box(earthDark, 2.2, 1.48, 3.0, 5.8, 0.8, 3.7);
    box(earthDeep, 2.9, 2.28, 3.45, 4.4, 0.55, 2.8);
    box(earthDark, 1.55, 0.08, 3.1, 0.7, 0.7, 2.4);
    box(earth, 8.4, 0.08, 3.2, 0.7, 0.55, 2.2);
    box(earth, 3.7, 2.23, 1.9, 2.5, 0.42, 1.55);
    box(earthDark, 3.25, 0.08, 1.85, 0.85, 1.55, 1.05);
    box(earth, 6.1, 0.08, 1.85, 0.95, 1.55, 1.05);

    box(rock, 1.85, 0.85, 3.4, 0.28, 0.18, 0.22);
    box(rock, 8.15, 0.7, 4.2, 0.32, 0.2, 0.24);
    box(rock, 3.3, 1.85, 5.6, 0.26, 0.16, 0.2);
    box(rock, 6.6, 2.15, 4.4, 0.22, 0.14, 0.18);

    box(concrete, 4.05, 0.08, 1.7, 0.24, 2.15, 0.62);
    box(concrete, 5.91, 0.08, 1.7, 0.24, 2.15, 0.62);
    box(concrete, 4.05, 1.95, 1.7, 2.1, 0.28, 0.62);
    box(concreteDark, 4.29, 0.08, 1.66, 1.62, 0.12, 0.7);
    box(concreteDark, 4.29, 0.2, 1.74, 1.62, 1.75, 0.58);

    box(steel, 4.38, 0.24, 1.66, 1.44, 1.68, 0.08);
    box(steelDark, 4.4, 0.88, 1.58, 0.07, 0.58, 0.08);
    box(steelDark, 4.38, 0.92, 1.56, 0.11, 0.06, 0.06);
    box(steelDark, 4.38, 1.32, 1.56, 0.11, 0.06, 0.06);
    box(steelDark, 5.52, 1.02, 1.56, 0.18, 0.08, 0.08);
    box(steelDark, 5.58, 0.92, 1.55, 0.1, 0.12, 0.06);
    box(brass, 5.62, 0.8, 1.54, 0.08, 0.12, 0.05);
    box(steelDark, 5.615, 0.9, 1.52, 0.02, 0.08, 0.025);
    box(steelDark, 5.67, 0.9, 1.52, 0.02, 0.08, 0.025);
    box(steelDark, 5.615, 0.97, 1.52, 0.075, 0.02, 0.025);

    const rod = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.016, 1.2, 6)), steel);
    rod.position.set(5.1, 3.43, 4.85);
    rod.castShadow = true;
    group.add(rod);
    const tip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.004, 0.02, 0.12, 6)), steelDark);
    tip.position.set(5.1, 4.08, 4.85);
    group.add(tip);

    box(steelDark, 5.09, 2.84, 4.85, 0.02, 0.02, 1.4);
    box(steelDark, 5.09, 2.28, 6.25, 0.02, 0.58, 0.02);
    box(steelDark, 5.09, 2.28, 6.25, 0.02, 0.02, 0.47);
    box(steelDark, 5.09, 1.48, 6.7, 0.02, 0.82, 0.02);
    box(steelDark, 5.09, 1.48, 6.7, 0.02, 0.02, 0.42);
    box(steelDark, 5.09, 0.08, 7.1, 0.02, 1.42, 0.02);

    const stake = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6)), steel);
    stake.position.set(5.1, 0.2, 7.55);
    stake.castShadow = true;
    group.add(stake);
    box(brass, 5.07, 0.28, 7.1, 0.06, 0.04, 0.46);

    return group;
  },
};
