import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p529-cable-tray',
  name: 'Cable tray',
  place: 'Bratsk dam',
  footprint: { w: 8.6, d: 2.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#1a2224', { roughness: 0.55, metalness: 0.08 });
    const concrete = lib.color('#7a776f', { roughness: 0.94 });
    const steel = lib.color('#8a9094', { roughness: 0.42, metalness: 0.55 });
    const bracket = lib.color('#5e6468', { roughness: 0.5, metalness: 0.48 });
    const cable = lib.color('#141414', { roughness: 0.72 });
    const dripMat = lib.color('#8eb4b8', { roughness: 0.2, metalness: 0.05 });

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

    const cableRun = (z: number, length: number, y: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.028, length, 8)), cable);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(0.7 + length / 2, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    box(mud, 0, 0, 0, 8.6, 0.06, 2.6);
    box(concrete, 0.35, 0.06, 0.85, 7.9, 0.05, 0.9);

    const posts = [0.7, 2.3, 3.9, 5.5, 7.1];
    for (const x of posts) {
      box(bracket, x, 0, 1.22, 0.08, 1.02, 0.08);
      box(bracket, x - 0.02, 0.55, 1.18, 0.05, 0.45, 0.05);
      box(steel, x - 0.04, 0.98, 1.08, 0.16, 0.04, 0.46);
    }

    box(steel, 0.5, 1.0, 1.05, 7.15, 0.03, 0.52);
    box(steel, 0.5, 1.03, 1.05, 7.15, 0.09, 0.025);
    box(steel, 0.5, 1.03, 1.545, 7.15, 0.09, 0.025);

    cableRun(1.16, 6.7, 1.07);
    cableRun(1.28, 6.55, 1.075);
    cableRun(1.4, 6.8, 1.065);
    cableRun(1.22, 6.4, 1.09);

    box(cable, 7.35, 1.0, 1.18, 0.2, 0.04, 0.05);
    box(cable, 7.5, 0.86, 1.19, 0.16, 0.04, 0.045);
    box(cable, 7.62, 0.7, 1.2, 0.14, 0.04, 0.04);
    box(cable, 7.72, 0.54, 1.2, 0.12, 0.04, 0.04);
    box(cable, 7.8, 0.4, 1.2, 0.1, 0.04, 0.038);

    const dropA = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.032, 8, 6)), dripMat);
    dropA.position.set(7.86, 0.3, 1.22);
    group.add(dropA);
    const dropB = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.02, 8, 6)), dripMat);
    dropB.position.set(7.86, 0.16, 1.22);
    group.add(dropB);

    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.18, 0.012, 10)), wet);
    puddle.position.set(7.86, 0.07, 1.22);
    puddle.receiveShadow = true;
    group.add(puddle);

    box(wet, 7.05, 0.55, 1.24, 0.02, 0.45, 0.03);

    return group;
  },
};
