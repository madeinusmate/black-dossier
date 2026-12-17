import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p308-tarred-rope-coil',
  name: 'Tarred rope coil',
  place: 'Arctic station',
  footprint: { w: 3.6, d: 3.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const tar = lib.color('#12100e', { roughness: 0.68, metalness: 0.08 });
    const tarWet = lib.color('#1c1814', { roughness: 0.5, metalness: 0.14 });
    const fidMat = lib.color('#b08968', { roughness: 0.78 });
    const glove = lib.color('#5c4032', { roughness: 0.9 });
    const gloveDark = lib.color('#3e2c22', { roughness: 0.94 });
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c9d3de', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.9 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const radii = [0.24, 0.36, 0.48, 0.6];
    for (let i = 0; i < radii.length; i++) {
      const radius = radii[i] ?? 0.4;
      const ring = new THREE.Mesh(
        lib.track(new THREE.TorusGeometry(radius, 0.055, 6, 18)),
        i % 2 === 0 ? tar : tarWet,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(1.75, 0.06, 1.65);
      group.add(ring);
      if (i % 2 === 1) {
        put(snow, 0.08, 0.03, 0.06, 1.75 + radius - 0.04, 0.08, 1.62);
      }
    }

    const plug = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 8)), snow);
    plug.position.set(1.75, 0.05, 1.65);
    group.add(plug);
    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 8, 6)), bright);
    dome.scale.set(1, 0.55, 1);
    dome.position.set(1.75, 0.1, 1.65);
    group.add(dome);
    put(shade, 0.08, 0.04, 0.06, 1.68, 0.08, 1.58);

    const fid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.01, 0.022, 0.3, 6)), fidMat);
    fid.rotation.z = Math.PI / 2;
    fid.rotation.y = 0.4;
    fid.position.set(2.75, 0.03, 1.05);
    group.add(fid);
    put(snow, 0.12, 0.04, 0.08, 2.6, 0, 0.98);

    put(glove, 0.14, 0.035, 0.18, 0.32, 0.02, 2.15);
    put(gloveDark, 0.1, 0.02, 0.05, 0.34, 0.05, 2.12);
    put(glove, 0.045, 0.025, 0.07, 0.44, 0.02, 2.28);
    put(gloveDark, 0.12, 0.02, 0.04, 0.33, 0.045, 2.22);
    put(snow, 0.08, 0.025, 0.06, 0.36, 0.05, 2.2);
    put(shade, 0.16, 0.03, 0.1, 0.28, 0, 2.08);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.1, 0.15, 1.1, 0.7, 0.22],
      [2.4, 0.15, 1.05, 0.6, 0.16],
      [0.12, 2.6, 1.3, 0.65, 0.2],
      [2.3, 2.55, 1.1, 0.65, 0.18],
      [2.55, 1.7, 0.8, 0.7, 0.12],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.35, h * 0.3, d * 0.3, x + w * 0.3, h * 0.55, z + d * 0.25);
    }

    return group;
  },
};
