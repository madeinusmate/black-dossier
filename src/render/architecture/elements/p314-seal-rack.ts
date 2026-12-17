import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p314-seal-rack',
  name: 'Seal rack',
  place: 'Arctic station',
  footprint: { w: 4.0, d: 3.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const pole = lib.color('#e4d5b8', { roughness: 0.88 });
    const poleDark = lib.color('#cbb892', { roughness: 0.9 });
    const skin = lib.color('#2a221e', { roughness: 0.92 });
    const belly = lib.color('#3a302a', { roughness: 0.9 });
    const thong = lib.color('#d2c09a', { roughness: 0.8 });
    const stone = lib.color('#5e5a55', { roughness: 0.97 });
    const stoneDark = lib.color('#3e3c38', { roughness: 0.98 });
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c7d2de', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });
    const rime = lib.color('#eef5fa', { roughness: 0.4 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const upright = (x: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.044, 1.78, 7)), pole);
      mesh.position.set(x, 0.89, 1.6);
      group.add(mesh);
    };
    upright(1.25);
    upright(2.6);
    const rail = (y: number, mat: THREE.Material) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.034, 0.034, 1.5, 7)), mat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(1.925, y, 1.6);
      group.add(mesh);
    };
    rail(0.28, poleDark);
    rail(1.62, pole);
    const foot = (x: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.034, 0.7, 6)), poleDark);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, 0.04, 1.6);
      group.add(mesh);
    };
    foot(1.25);
    foot(2.6);

    put(skin, 0.95, 0.7, 0.02, 1.45, 0.55, 1.57);
    put(belly, 0.5, 0.28, 0.018, 1.68, 0.4, 1.575);
    put(skin, 0.22, 0.16, 0.018, 2.15, 0.95, 1.58);
    put(belly, 0.18, 0.12, 0.016, 1.55, 1.05, 1.585);

    const laces: Array<[number, number, number, number, number]> = [
      [1.27, 0.7, 0.2, 0.012, 0.012],
      [1.27, 0.98, 0.2, 0.012, 0.012],
      [1.27, 1.22, 0.2, 0.012, 0.012],
      [2.38, 0.72, 0.22, 0.012, 0.012],
      [2.38, 1.0, 0.22, 0.012, 0.012],
      [2.38, 1.24, 0.22, 0.012, 0.012],
      [1.7, 1.24, 0.012, 0.36, 0.012],
      [2.05, 1.24, 0.012, 0.36, 0.012],
      [1.68, 0.26, 0.012, 0.22, 0.012],
      [2.08, 0.26, 0.012, 0.22, 0.012],
    ];
    for (const [x, y, w, h, d] of laces) put(thong, w, h, d, x, y, 1.575);

    put(rime, 1.15, 0.03, 0.06, 1.35, 1.64, 1.56);
    const cap = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.06, 6, 5)), snow);
    cap.scale.set(1.4, 0.4, 0.8);
    cap.position.set(1.9, 1.68, 1.6);
    group.add(cap);

    put(stone, 0.28, 0.16, 0.22, 2.85, 0, 1.15);
    put(stoneDark, 0.16, 0.1, 0.14, 2.98, 0.1, 1.22);
    const cobble = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 7, 6)), stone);
    cobble.scale.set(1.2, 0.65, 1);
    cobble.position.set(2.95, 0.12, 1.28);
    group.add(cobble);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.2, 1.2, 0.75, 0.26],
      [2.7, 0.15, 1.1, 0.7, 0.2],
      [0.15, 2.35, 1.6, 0.8, 0.32],
      [2.3, 2.4, 1.45, 0.75, 0.22],
      [1.4, 0.9, 0.8, 0.4, 0.08],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.34, h * 0.3, d * 0.28, x + w * 0.28, h * 0.52, z + d * 0.2);
    }
    put(snow, 0.7, 0.06, 0.35, 1.5, 0, 1.4);
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.26, 8, 6)), snow);
    nose.scale.set(1.3, 0.32, 0.8);
    nose.position.set(0.6, 0.1, 2.7);
    group.add(nose);

    return group;
  },
};
