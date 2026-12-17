import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p524-blasting-mat',
  name: 'Blasting mat',
  place: 'Bratsk dam',
  footprint: { w: 6.8, d: 5.6 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a3028', { roughness: 0.98 });
    const wet = lib.color('#241c16', { roughness: 0.92 });
    const dust = lib.color('#c2b49a', { roughness: 0.96 });
    const dustDark = lib.color('#a89880', { roughness: 0.95 });
    const rubber = lib.color('#141414', { roughness: 0.94 });
    const rubberDust = lib.color('#2e2c28', { roughness: 0.96 });
    const chain = lib.color('#6a6e72', { roughness: 0.4, metalness: 0.7 });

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

    box(mud, 0, 0, 0, 6.8, 0.06, 5.6);
    box(wet, 0.2, 0.06, 0.25, 1.1, 0.012, 0.4);
    box(wet, 5.4, 0.06, 4.6, 1.1, 0.01, 0.55);
    box(dust, 0.85, 0.06, 0.7, 4.9, 0.028, 3.85);
    box(dustDark, 1.1, 0.088, 0.95, 1.4, 0.008, 0.9);
    box(dustDark, 3.6, 0.088, 2.8, 1.6, 0.008, 1.1);

    const tireGeo = lib.track(new THREE.TorusGeometry(0.3, 0.09, 8, 16));
    const xs = [1.5, 2.36, 3.22, 4.08];
    const zs = [1.4, 2.26, 3.12];
    for (let ix = 0; ix < xs.length; ix++) {
      for (let iz = 0; iz < zs.length; iz++) {
        const dusty = (ix + iz) % 5 === 0;
        const mesh = new THREE.Mesh(tireGeo, dusty ? rubberDust : rubber);
        mesh.rotation.x = Math.PI / 2;
        mesh.position.set(xs[ix] ?? 0, 0.175 - (ix === 2 && iz === 1 ? 0.015 : 0), zs[iz] ?? 0);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    }

    const link = (x: number, y: number, z: number, along: 'x' | 'z') => {
      if (along === 'x') box(chain, x, y, z, 0.12, 0.03, 0.05);
      else box(chain, x, y, z, 0.05, 0.03, 0.12);
    };

    for (let ix = 0; ix < xs.length - 1; ix++) {
      for (let iz = 0; iz < zs.length; iz++) {
        const x = ((xs[ix] ?? 0) + (xs[ix + 1] ?? 0)) / 2 - 0.06;
        const z = zs[iz] ?? 0;
        link(x, 0.2, z - 0.02, 'x');
        link(x + 0.02, 0.24, z + 0.04, 'x');
      }
    }
    for (let ix = 0; ix < xs.length; ix++) {
      for (let iz = 0; iz < zs.length - 1; iz++) {
        const z = ((zs[iz] ?? 0) + (zs[iz + 1] ?? 0)) / 2 - 0.06;
        const x = xs[ix] ?? 0;
        link(x - 0.02, 0.2, z, 'z');
        link(x + 0.04, 0.23, z + 0.02, 'z');
      }
    }

    link(1.15, 0.12, 1.35, 'x');
    link(1.05, 0.08, 1.42, 'z');
    link(4.45, 0.14, 3.05, 'x');
    link(4.55, 0.09, 3.1, 'z');

    return group;
  },
};
