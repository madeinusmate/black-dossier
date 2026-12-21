import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p512-mudroom',
  name: 'Mudroom',
  place: 'Bratsk dam',
  front: '-z',
  footprint: { w: 6.8, d: 4.4 },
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

    const mud = lib.color('#5a4330', { roughness: 0.99 });
    const mudDark = lib.color('#3a2a1e', { roughness: 1 });
    const board = lib.color('#a07a4e', { roughness: 0.9 });
    const boardDark = lib.color('#7a5a36', { roughness: 0.93 });
    const raw = lib.color('#b08958', { roughness: 0.92 });
    const post = lib.color('#6b4e32', { roughness: 0.9 });
    const steel = lib.color('#8e9498', { roughness: 0.36, metalness: 0.68 });
    const boot = lib.color('#2a241c', { roughness: 0.84 });
    const bootBrown = lib.color('#5a3a24', { roughness: 0.86 });
    const sole = lib.color('#1a1612', { roughness: 0.95 });
    const coat = lib.color('#4a5a48', { roughness: 0.92 });

    addBox(mud, 0, 0, 0, 6.8, 0.05, 4.4);
    addBox(mudDark, 1.8, 0.04, 0.15, 2.2, 0.02, 0.7);

    for (let i = 0; i < 9; i += 1) {
      const wood = i % 2 === 0 ? board : boardDark;
      addBox(wood, 0.48, 0.08, 0.9 + i * 0.26, 5.45, 0.07, 0.2);
    }

    addBox(post, 0.52, 0.15, 0.98, 0.12, 2.22, 0.12);
    addBox(post, 0.52, 0.15, 2.95, 0.12, 2.22, 0.12);
    addBox(post, 5.65, 0.15, 0.98, 0.12, 2.22, 0.12);
    addBox(post, 5.65, 0.15, 2.95, 0.12, 2.22, 0.12);

    for (let i = 0; i < 28; i += 1) {
      const wood = i % 2 === 0 ? raw : boardDark;
      addBox(wood, 0.4 + i * 0.2, 0.05, 3.48, 0.16, 2.38, 0.08);
    }

    addBox(board, 0.35, 2.36, 0.78, 5.85, 0.08, 2.82);
    addBox(boardDark, 0.35, 2.28, 0.74, 5.85, 0.1, 0.08);
    addCyl(steel, 0.7, 2.32, 1.15, 0.012, 0.012, 0.02, 'y');
    addCyl(steel, 5.7, 2.32, 1.15, 0.012, 0.012, 0.02, 'y');

    const addHook = (x: number) => {
      addBox(steel, x, 1.7, 3.32, 0.04, 0.14, 0.2);
      addBox(steel, x, 1.62, 3.16, 0.04, 0.06, 0.16);
    };
    for (const x of [1.05, 1.75, 2.45, 3.15, 3.85]) addHook(x);

    addBox(coat, 1.62, 1.12, 3.22, 0.3, 0.56, 0.03);
    addBox(coat, 1.52, 1.32, 3.2, 0.12, 0.32, 0.04);
    addBox(coat, 1.9, 1.32, 3.2, 0.12, 0.28, 0.04);

    const addBoot = (leather: THREE.Material, x: number, z: number) => {
      addBox(sole, x, 0.15, z, 0.13, 0.04, 0.28);
      addBox(leather, x + 0.01, 0.19, z + 0.1, 0.11, 0.14, 0.16);
      addBox(leather, x, 0.31, z + 0.12, 0.13, 0.18, 0.14);
    };
    addBoot(boot, 1.15, 1.35);
    addBoot(bootBrown, 1.55, 1.38);
    addBoot(boot, 1.98, 1.32);
    addBoot(bootBrown, 2.42, 1.36);
    addBoot(boot, 2.88, 1.34);
    addBox(sole, 3.4, 0.15, 1.5, 0.3, 0.04, 0.13);
    addBox(bootBrown, 3.46, 0.19, 1.52, 0.18, 0.08, 0.11);

    addBox(steel, 2.15, 0.05, 0.14, 1.4, 0.045, 0.06);
    addBox(steel, 2.15, 0.05, 0.74, 1.4, 0.045, 0.06);
    addBox(steel, 2.15, 0.05, 0.14, 0.05, 0.05, 0.66);
    addBox(steel, 3.5, 0.05, 0.14, 0.05, 0.05, 0.66);
    addBox(mudDark, 2.24, 0.02, 0.22, 1.2, 0.04, 0.5);
    addBox(mud, 2.4, 0.08, 0.3, 0.45, 0.02, 0.22);
    for (let i = 0; i < 7; i += 1) {
      addBox(steel, 2.24, 0.09, 0.24 + i * 0.075, 1.16, 0.018, 0.028);
    }

    addBox(board, 0.72, 0.46, 1.72, 1.65, 0.06, 0.4);
    addBox(post, 0.8, 0.15, 1.8, 0.08, 0.32, 0.08);
    addBox(post, 0.8, 0.15, 1.98, 0.08, 0.32, 0.08);
    addBox(post, 2.2, 0.15, 1.8, 0.08, 0.32, 0.08);
    addBox(post, 2.2, 0.15, 1.98, 0.08, 0.32, 0.08);
    addBox(boardDark, 0.72, 0.52, 2.04, 1.65, 0.32, 0.05);

    return group;
  },
};
