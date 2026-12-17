import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p297-melt-pool',
  name: 'Melt pool',
  place: 'Arctic station',
  footprint: { w: 7.4, d: 6.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sky = lib.color('#8ecae6', { roughness: 0.18, metalness: 0.08 });
    const ringMat = lib.color('#16384a', { roughness: 0.62 });
    const plate = lib.color('#d5e4f0', { roughness: 0.28 });
    const plateDeep = lib.color('#9bb8cc', { roughness: 0.34 });
    const crack = lib.color('#0c0d10', { roughness: 0.9 });
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#c9d6e6', { roughness: 0.95 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const plates: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.25, 0.04, 0.3, 1.9, 1.55, plate],
      [0.35, 0.09, 2.15, 1.55, 1.35, ice],
      [0.2, 0.05, 4.15, 2.05, 1.15, plateDeep],
      [2.15, 0.12, 5.15, 2.3, 1.1, plate],
      [4.85, 0.07, 0.25, 2.2, 1.45, ice],
      [5.15, 0.11, 4.55, 1.9, 1.7, plate],
      [5.35, 0.06, 2.15, 1.15, 1.05, plateDeep],
      [0.3, 0.14, 3.7, 0.85, 0.7, ice],
    ];
    for (let i = 0; i < plates.length; i++) {
      const p = plates[i];
      if (!p) continue;
      box(p[5], p[3], p[1], p[4], p[0], 0.02, p[2]);
    }

    const skyDisc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.98, 0.98, 0.04, 20)), sky);
    skyDisc.position.set(3.55, 0.05, 3.15);
    group.add(skyDisc);
    const glaze = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.02, 1.02, 0.045, 20)), ice);
    glaze.position.set(3.55, 0.09, 3.15);
    group.add(glaze);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.16, 0.07, 7, 22)), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(3.55, 0.12, 3.15);
    group.add(ring);

    const cracks: Array<[number, number, number, number]> = [
      [4.72, 3.05, 0.42, 0.05],
      [5.1, 3.32, 0.38, 0.045],
      [5.42, 3.18, 0.34, 0.04],
      [5.74, 3.48, 0.36, 0.04],
      [6.08, 3.28, 0.32, 0.035],
      [6.38, 3.58, 0.3, 0.03],
      [4.68, 2.35, 0.28, 0.04],
      [4.92, 2.05, 0.26, 0.035],
    ];
    for (let i = 0; i < cracks.length; i++) {
      const c = cracks[i];
      if (!c) continue;
      box(crack, c[2], 0.02, c[3], c[0], 0.1, c[1]);
    }

    lump(snow, 1.15, 0, 5.85, 0.38, 0.14, 0.28);
    lump(shade, 6.55, 0, 0.85, 0.36, 0.16, 0.3);
    lump(snow, 6.4, 0, 5.9, 0.32, 0.12, 0.26);
    lump(shade, 0.7, 0, 0.7, 0.3, 0.1, 0.24);

    return group;
  },
};
