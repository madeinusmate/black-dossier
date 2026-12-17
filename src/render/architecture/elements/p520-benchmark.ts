import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p520-benchmark',
  name: 'Benchmark',
  place: 'Bratsk dam',
  footprint: { w: 2.8, d: 2.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const silt = lib.color('#5a4636', { roughness: 0.96 });
    const wet = lib.color('#241c16', { roughness: 0.88 });
    const concrete = lib.color('#8d8a82', { roughness: 0.9 });
    const concreteDark = lib.color('#6a6760', { roughness: 0.94 });
    const brass = lib.color('#c6a15a', { roughness: 0.36, metalness: 0.74 });
    const brassDark = lib.color('#7a6230', { roughness: 0.48, metalness: 0.62 });
    const white = lib.color('#f4f1e8', { roughness: 0.7 });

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

    box(mud, 0, 0, 0, 2.8, 0.07, 2.8);
    box(wet, 0.12, 0.07, 0.18, 0.9, 0.012, 0.55);
    box(silt, 1.7, 0.07, 2.05, 0.85, 0.016, 0.5);
    box(wet, 0.2, 0.07, 2.2, 0.4, 0.01, 0.28);

    box(concreteDark, 0.62, 0.07, 0.62, 1.56, 0.06, 1.56);
    box(concrete, 0.78, 0.13, 0.78, 1.24, 0.08, 1.24);
    box(concreteDark, 0.78, 0.17, 0.78, 0.16, 0.04, 0.12);
    box(concreteDark, 1.86, 0.17, 1.88, 0.16, 0.035, 0.14);
    box(silt, 0.84, 0.21, 1.72, 0.62, 0.01, 0.2);

    const disk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.148, 0.148, 0.022, 20)), brass);
    disk.position.set(1.4, 0.221, 1.4);
    disk.castShadow = true;
    disk.receiveShadow = true;
    group.add(disk);

    const lip = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.162, 0.155, 0.008, 20)), brassDark);
    lip.position.set(1.4, 0.208, 1.4);
    lip.castShadow = true;
    group.add(lip);

    const punch = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.012, 8, 6)), brassDark);
    punch.position.set(1.4, 0.236, 1.4);
    group.add(punch);

    box(brassDark, 1.27, 0.231, 1.393, 0.26, 0.005, 0.014);
    box(brassDark, 1.393, 0.231, 1.27, 0.014, 0.005, 0.26);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.226, 0.013, 6, 28)), white);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.4, 0.223, 1.4);
    ring.castShadow = true;
    ring.receiveShadow = true;
    group.add(ring);

    box(white, 1.64, 0.21, 1.386, 0.09, 0.008, 0.028);
    box(white, 1.07, 0.21, 1.386, 0.09, 0.008, 0.028);
    box(white, 1.386, 0.21, 1.64, 0.028, 0.008, 0.09);
    box(white, 1.386, 0.21, 1.07, 0.028, 0.008, 0.09);
    box(white, 1.63, 0.19, 1.4, 0.02, 0.03, 0.016);

    return group;
  },
};
