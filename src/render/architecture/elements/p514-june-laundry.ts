import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p514-june-laundry',
  name: 'June laundry',
  place: 'Bratsk dam',
  footprint: { w: 7.4, d: 3.5 },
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
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 6)),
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

    const mud = lib.color('#5c4634', { roughness: 0.98 });
    const mudDark = lib.color('#3f3024', { roughness: 1 });
    const postMat = lib.color('#6d5236', { roughness: 0.9 });
    const line = lib.color('#cfc6b0', { roughness: 0.8 });
    const peg = lib.color('#8a6844', { roughness: 0.86 });
    const cloth = lib.color('#f0ebe0', { roughness: 0.88 });
    const clothWarm = lib.color('#e4d8c4', { roughness: 0.9 });
    const hem = lib.color('#5c4030', { roughness: 0.96 });
    const grass = lib.color('#5f7a34', { roughness: 0.95 });
    const grassDark = lib.color('#3f5a28', { roughness: 0.97 });

    addBox(mud, 0, 0, 0, 7.4, 0.04, 3.5);
    addBox(mudDark, 0.5, 0.04, 1.15, 6.4, 0.02, 0.85);

    addBox(postMat, 0.62, 0.04, 1.52, 0.12, 1.82, 0.12);
    addBox(postMat, 6.48, 0.04, 1.52, 0.12, 1.82, 0.12);
    addCyl(line, 3.6, 1.76, 1.58, 0.012, 0.012, 5.7, 'x');
    addBox(postMat, 3.82, 0.04, 1.52, 0.06, 1.72, 0.06);

    addBox(cloth, 1.2, 0.7, 1.46, 0.95, 1.02, 0.03);
    addBox(peg, 1.35, 1.72, 1.52, 0.06, 0.08, 0.05);
    addBox(peg, 1.95, 1.72, 1.52, 0.06, 0.08, 0.05);

    addBox(clothWarm, 2.65, 0.92, 1.48, 0.5, 0.78, 0.03);
    addBox(clothWarm, 2.55, 1.15, 1.46, 0.14, 0.28, 0.035);
    addBox(clothWarm, 3.12, 1.15, 1.46, 0.14, 0.28, 0.035);
    addBox(peg, 2.8, 1.72, 1.52, 0.05, 0.07, 0.045);

    addBox(cloth, 4.5, 0.74, 1.46, 0.92, 0.98, 0.03);
    addBox(hem, 4.46, 0.56, 1.44, 1.0, 0.2, 0.045);
    addBox(peg, 4.7, 1.72, 1.52, 0.06, 0.08, 0.05);
    addBox(peg, 5.2, 1.72, 1.52, 0.06, 0.08, 0.05);

    addBox(clothWarm, 5.9, 0.88, 1.48, 0.38, 0.72, 0.028);
    addBox(peg, 6.02, 1.72, 1.52, 0.05, 0.07, 0.04);

    const tufts: Array<[number, number, number, number]> = [
      [0.25, 0.35, 0.1, 0.08],
      [0.7, 0.55, 0.14, 0.06],
      [1.4, 0.28, 0.09, 0.07],
      [2.2, 0.7, 0.16, 0.05],
      [3.1, 0.4, 0.11, 0.08],
      [4.4, 0.25, 0.13, 0.06],
      [5.5, 0.6, 0.1, 0.07],
      [6.6, 0.35, 0.15, 0.05],
      [6.9, 2.6, 0.12, 0.07],
      [5.8, 2.85, 0.16, 0.06],
      [4.2, 3.05, 0.1, 0.08],
      [2.6, 2.7, 0.14, 0.05],
      [1.1, 3.1, 0.11, 0.07],
      [0.3, 2.4, 0.15, 0.06],
      [3.5, 3.15, 0.09, 0.08],
    ];
    for (const [x, z, h, w] of tufts) {
      const mat = h > 0.13 ? grassDark : grass;
      addBox(mat, x, 0.04, z, w, h, w);
    }

    return group;
  },
};
