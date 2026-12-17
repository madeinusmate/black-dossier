import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p304-frozen-laundry',
  name: 'Frozen laundry',
  place: 'Arctic station',
  footprint: { w: 5.6, d: 3.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const postMat = lib.color('#5c4636', { roughness: 0.92 });
    const cord = lib.color('#d9d3c6', { roughness: 0.8 });
    const pin = lib.color('#8a6848', { roughness: 0.86 });
    const clothA = lib.color('#e4ddd0', { roughness: 0.9 });
    const foldA = lib.color('#c9c1b2', { roughness: 0.94 });
    const clothB = lib.color('#6d8aa4', { roughness: 0.88 });
    const foldB = lib.color('#4e6c86', { roughness: 0.92 });
    const clothC = lib.color('#c5cbc6', { roughness: 0.9 });
    const foldC = lib.color('#9aa29c', { roughness: 0.94 });
    const glaze = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#d7f0f8', roughness: 0.08, metalness: 0.05 }),
    );
    const snow = lib.color('#f4f7fb', { roughness: 0.97 });
    const shade = lib.color('#c5d0dc', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.9 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const post = (x: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.065, 1.85, 8)), postMat);
      mesh.position.set(x, 0.925, 1.7);
      group.add(mesh);
      const cap = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.12, 7, 6)), snow);
      cap.scale.set(1, 0.45, 1);
      cap.position.set(x, 1.84, 1.7);
      group.add(cap);
    };
    post(0.48);
    post(5.1);

    const line = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.008, 0.008, 4.62, 6)), cord);
    line.rotation.z = Math.PI / 2;
    line.position.set(2.79, 1.66, 1.7);
    group.add(line);
    const iceLine = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 4.4, 6)), glaze);
    iceLine.rotation.z = Math.PI / 2;
    iceLine.position.set(2.79, 1.648, 1.7);
    group.add(iceLine);

    const hang = (x: number, lean: number, cloth: THREE.Material, fold: THREE.Material, wide: number) => {
      const g = new THREE.Group();
      g.position.set(x, 1.66, 1.7);
      g.rotation.x = lean;
      const body = new THREE.Mesh(lib.track(new THREE.BoxGeometry(wide, 0.52, 0.03)), cloth);
      body.position.set(0, -0.3, 0);
      g.add(body);
      const placket = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.03, 0.46, 0.012)), fold);
      placket.position.set(0.02, -0.3, 0.018);
      g.add(placket);
      const ridgeA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.035, 0.44, 0.016)), fold);
      ridgeA.position.set(-wide * 0.28, -0.3, 0.02);
      g.add(ridgeA);
      const ridgeB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.03, 0.38, 0.014)), fold);
      ridgeB.position.set(wide * 0.22, -0.28, 0.02);
      g.add(ridgeB);
      const collar = new THREE.Mesh(lib.track(new THREE.BoxGeometry(wide * 0.7, 0.06, 0.04)), fold);
      collar.position.set(0, -0.04, 0.01);
      g.add(collar);
      const sleeveL = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.15, 0.32, 0.028)), cloth);
      sleeveL.position.set(-wide * 0.55, -0.2, 0.01);
      sleeveL.rotation.z = 0.55;
      g.add(sleeveL);
      const sleeveR = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.14, 0.3, 0.028)), cloth);
      sleeveR.position.set(wide * 0.52, -0.22, 0.01);
      sleeveR.rotation.z = -0.4;
      g.add(sleeveR);
      const hem = new THREE.Mesh(lib.track(new THREE.BoxGeometry(wide * 0.96, 0.05, 0.02)), glaze);
      hem.position.set(0, -0.54, 0.012);
      g.add(hem);
      const cuff = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.08, 0.04, 0.02)), glaze);
      cuff.position.set(-wide * 0.55, -0.34, 0.02);
      g.add(cuff);
      const icicle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.01, 0.002, 0.16, 5)), glaze);
      icicle.position.set(wide * 0.2, -0.66, 0.01);
      g.add(icicle);
      const icicleB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.008, 0.002, 0.1, 5)), glaze);
      icicleB.position.set(-wide * 0.15, -0.62, 0.012);
      g.add(icicleB);
      const crust = new THREE.Mesh(lib.track(new THREE.BoxGeometry(wide * 0.5, 0.03, 0.02)), snow);
      crust.position.set(0.02, -0.08, 0.02);
      g.add(crust);
      group.add(g);
      put(pin, 0.04, 0.05, 0.03, x - 0.02, 1.64, 1.67);
    };

    hang(1.55, 0.38, clothA, foldA, 0.4);
    hang(2.85, 0.58, clothB, foldB, 0.36);
    hang(4.15, 0.46, clothC, foldC, 0.42);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.2, 0.2, 1.4, 0.8, 0.3],
      [3.8, 0.15, 1.5, 0.75, 0.26],
      [0.15, 2.45, 1.8, 0.75, 0.36],
      [3.4, 2.5, 1.9, 0.7, 0.28],
      [1.6, 2.6, 1.5, 0.55, 0.16],
      [0.35, 1.15, 0.55, 0.7, 0.2],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.36, h * 0.3, d * 0.3, x + w * 0.3, h * 0.58, z + d * 0.28);
    }
    put(snow, 2.2, 0.06, 0.14, 1.2, 0.12, 1.15);
    put(shade, 1.4, 0.04, 0.1, 2.4, 0.14, 1.35);

    return group;
  },
};
