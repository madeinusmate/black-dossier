import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p530-cement-footprints',
  name: 'Cement footprints',
  place: 'Bratsk dam',
  footprint: { w: 7.6, d: 3.5 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#241c16', { roughness: 0.98 });
    const mudDark = lib.color('#1a1410', { roughness: 0.96 });
    const crust = lib.color('#e6e0d2', { roughness: 0.9 });
    const crustDark = lib.color('#cfc6b4', { roughness: 0.92 });
    const pale = lib.color('#efe8d8', { roughness: 0.9 });
    const mid = lib.color('#e2d9c8', { roughness: 0.92 });
    const washed = lib.color('#b7b1a4', { roughness: 0.88 });
    const film = lib.color('#d5d0c4', { roughness: 0.7 });
    const puddleMat = lib.color('#2a3330', { roughness: 0.18, metalness: 0.08 });
    const glint = lib.color('#8a9a96', { roughness: 0.25, metalness: 0.12 });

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

    box(mud, 0, 0, 0, 7.6, 0.05, 3.5);
    box(mudDark, 0.4, 0.05, 0.3, 1.6, 0.012, 0.45);
    box(mudDark, 3.2, 0.05, 2.6, 1.4, 0.01, 0.4);
    box(mudDark, 2.1, 0.05, 1.4, 0.9, 0.008, 0.25);

    box(crust, 0.35, 0.05, 1.15, 0.42, 0.035, 0.28);
    box(crustDark, 0.82, 0.05, 1.4, 0.26, 0.025, 0.18);
    box(crust, 0.55, 0.05, 1.85, 0.18, 0.02, 0.14);
    box(mudDark, 0.7, 0.07, 1.22, 0.03, 0.02, 0.16);

    const soleGeo = lib.track(new THREE.CylinderGeometry(0.068, 0.068, 0.012, 10));
    const heelGeo = lib.track(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 8));
    const mats = [pale, pale, mid, mid, mid, washed];

    for (let i = 0; i < 6; i++) {
      const x = 1.15 + i * 0.72;
      const sway = i % 2 === 0 ? 0.08 : -0.06;
      const yaw = (i - 2) * 0.05;
      const feet: Array<[number, number]> = [
        [1.15 + sway, -0.12],
        [2.15 - sway, 0.1],
      ];
      for (const [z, toe] of feet) {
        const pad = new THREE.Mesh(soleGeo, mats[i]);
        pad.position.set(x, 0.062, z);
        pad.scale.set(1.5, 1, 0.82);
        pad.rotation.y = yaw + toe;
        pad.receiveShadow = true;
        group.add(pad);
        const heel = new THREE.Mesh(heelGeo, mats[i]);
        heel.position.set(x - 0.1, 0.064, z);
        heel.scale.set(1.05, 1, 0.85);
        heel.rotation.y = yaw;
        heel.receiveShadow = true;
        group.add(heel);
      }
      if (i < 5) {
        box(i > 3 ? washed : mid, x + 0.25, 0.05, 1.45, 0.22, 0.008, 0.05);
      }
    }

    const filmMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.82, 0.82, 0.012, 16)), film);
    filmMesh.scale.set(1.08, 1, 0.82);
    filmMesh.position.set(6.4, 0.06, 1.7);
    filmMesh.receiveShadow = true;
    group.add(filmMesh);

    const water = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.68, 0.68, 0.02, 16)), puddleMat);
    water.scale.set(1.05, 1, 0.8);
    water.position.set(6.4, 0.078, 1.7);
    water.receiveShadow = true;
    group.add(water);

    const ripple = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.42, 0.012, 6, 18)), glint);
    ripple.rotation.x = Math.PI / 2;
    ripple.position.set(6.4, 0.092, 1.7);
    group.add(ripple);

    const last = new THREE.Mesh(heelGeo, washed);
    last.position.set(5.72, 0.066, 1.85);
    last.scale.set(1.1, 1, 0.8);
    last.rotation.y = 0.3;
    last.receiveShadow = true;
    group.add(last);

    return group;
  },
};
