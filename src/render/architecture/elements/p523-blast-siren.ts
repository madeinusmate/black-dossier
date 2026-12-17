import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p523-blast-siren',
  name: 'Blast siren',
  place: 'Bratsk dam',
  footprint: { w: 4.6, d: 3.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#241c16', { roughness: 0.9 });
    const concrete = lib.color('#8a877f', { roughness: 0.92 });
    const steel = lib.color('#5a6064', { roughness: 0.48, metalness: 0.62 });
    const steelDark = lib.color('#3a4044', { roughness: 0.55, metalness: 0.5 });
    const red = lib.color('#b4231c', { roughness: 0.46, metalness: 0.28 });
    const redDark = lib.color('#7c1814', { roughness: 0.55, metalness: 0.22 });
    const white = lib.color('#f2efe6', { roughness: 0.68 });
    const cable = lib.color('#1c1a18', { roughness: 0.75 });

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

    box(mud, 0, 0, 0, 4.6, 0.07, 3.8);
    box(wet, 0.2, 0.07, 0.35, 1.4, 0.015, 0.45);
    box(wet, 2.4, 0.07, 2.5, 1.6, 0.012, 0.35);
    box(concrete, 0.85, 0.07, 1.45, 0.8, 0.1, 0.8);
    box(steelDark, 0.95, 0.17, 1.55, 0.6, 0.03, 0.6);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.065, 3.05, 10)), steel);
    pole.position.set(1.25, 1.695, 1.85);
    pole.castShadow = true;
    pole.receiveShadow = true;
    group.add(pole);

    for (let i = 0; i < 4; i++) {
      const bolt = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6)), steelDark);
      const ox = i < 2 ? 1.02 : 1.42;
      const oz = i % 2 === 0 ? 1.62 : 2.02;
      bolt.position.set(ox, 0.2, oz);
      group.add(bolt);
    }

    box(redDark, 1.22, 2.95, 1.78, 0.42, 0.16, 0.16);

    const horn = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.24, 0.07, 0.52, 14)), red);
    horn.rotation.z = -Math.PI / 2;
    horn.position.set(1.78, 3.08, 1.85);
    horn.castShadow = true;
    horn.receiveShadow = true;
    group.add(horn);

    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.24, 0.028, 6, 16)), redDark);
    lip.rotation.y = Math.PI / 2;
    lip.position.set(2.04, 3.08, 1.85);
    lip.castShadow = true;
    group.add(lip);

    box(red, 0.72, 1.55, 2.12, 1.05, 0.62, 0.045);
    box(white, 0.78, 1.95, 2.166, 0.93, 0.07, 0.012);
    box(white, 0.78, 1.78, 2.166, 0.93, 0.07, 0.012);
    box(white, 0.78, 1.61, 2.166, 0.93, 0.07, 0.012);
    box(white, 0.72, 1.55, 2.16, 0.045, 0.62, 0.012);
    box(white, 1.725, 1.55, 2.16, 0.045, 0.62, 0.012);
    box(steelDark, 1.18, 1.72, 1.8, 0.1, 0.05, 0.36);
    box(steelDark, 1.18, 1.95, 1.8, 0.1, 0.05, 0.36);

    box(cable, 1.28, 0.08, 1.82, 0.03, 2.94, 0.03);
    box(cable, 1.28, 0.08, 1.85, 0.035, 0.03, 1.45);
    box(cable, 1.26, 2.85, 1.82, 0.28, 0.025, 0.025);

    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6)), steelDark);
    peg.position.set(1.3, 0.12, 3.28);
    group.add(peg);

    return group;
  },
};
