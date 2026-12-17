import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p517-corduroy-road',
  name: 'Corduroy road',
  place: 'Bratsk dam',
  footprint: { w: 9.8, d: 5.1 },
  build: (lib) => {
    const group = new THREE.Group();
    const addBox = (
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
      return mesh;
    };
    const addCyl = (
      mat: THREE.Material,
      cx: number,
      cy: number,
      cz: number,
      rTop: number,
      rBot: number,
      height: number,
      axis: 'x' | 'y' | 'z',
    ) => {
      const mesh = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 7)),
        mat,
      );
      if (axis === 'x') mesh.rotation.z = Math.PI / 2;
      if (axis === 'z') mesh.rotation.x = Math.PI / 2;
      mesh.position.set(cx, cy, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    const mud = lib.color('#5a4030', { roughness: 0.99 });
    const mudDark = lib.color('#3a2a1e', { roughness: 1 });
    const wet = lib.color('#2c2218', { roughness: 0.55, metalness: 0.08 });
    const logMat = lib.color('#6e5434', { roughness: 0.92 });
    const logDark = lib.color('#5a4228', { roughness: 0.94 });
    const splinter = lib.color('#c4a078', { roughness: 0.88 });
    const ridge = lib.color('#6a4c34', { roughness: 0.96 });

    addBox(mud, 0, 0, 0, 9.8, 0.1, 5.1);
    addBox(mudDark, 0.2, 0.08, 0.35, 9.4, 0.03, 0.4);
    addBox(mudDark, 0.2, 0.08, 4.4, 9.4, 0.03, 0.4);

    for (let i = 0; i < 30; i += 1) {
      const cx = 0.48 + i * 0.3;
      if (i === 16) continue;
      const wood = i % 4 === 0 ? logDark : logMat;
      const length = i % 5 === 0 ? 3.2 : 3.5;
      addCyl(wood, cx, 0.22, 2.55, 0.12, 0.12, length, 'z');
    }

    addCyl(logMat, 5.28, 0.22, 1.6, 0.12, 0.12, 1.45, 'z');
    addCyl(logDark, 5.32, 0.24, 3.55, 0.11, 0.11, 1.25, 'z');
    addBox(splinter, 5.12, 0.14, 2.42, 0.32, 0.07, 0.28);
    addBox(splinter, 5.22, 0.18, 2.55, 0.14, 0.05, 0.16);

    addBox(wet, 0.3, 0.28, 2.22, 9.2, 0.035, 0.48);
    addBox(mudDark, 5.05, 0.1, 2.32, 0.6, 0.04, 0.5);
    addBox(ridge, 0.35, 0.3, 1.95, 9.05, 0.05, 0.16);
    addBox(ridge, 0.35, 0.3, 2.78, 9.05, 0.05, 0.18);

    return group;
  },
};
