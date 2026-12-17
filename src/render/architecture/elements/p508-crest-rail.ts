import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p508-crest-rail',
  name: 'Crest rail',
  place: 'Bratsk dam',
  footprint: { w: 15.8, d: 3.7 },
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
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 8)),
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

    const mud = lib.color('#5a4332', { roughness: 0.98 });
    const mudDark = lib.color('#3e2e22', { roughness: 1 });
    const concrete = lib.color('#8a877f', { roughness: 0.92 });
    const concreteDark = lib.color('#6c6962', { roughness: 0.95 });
    const form = lib.color('#7a756c', { roughness: 0.9 });
    const sleeper = lib.color('#6e5336', { roughness: 0.9 });
    const sleeperDark = lib.color('#5a422c', { roughness: 0.94 });
    const rail = lib.color('#6a6260', { roughness: 0.42, metalness: 0.72 });
    const railHead = lib.color('#8d8682', { roughness: 0.34, metalness: 0.78 });
    const chair = lib.color('#4e4a46', { roughness: 0.5, metalness: 0.6 });
    const plate = lib.color('#9a3a2a', { roughness: 0.55, metalness: 0.4 });
    const yellow = lib.color('#d4a31a', { roughness: 0.5, metalness: 0.28 });
    const black = lib.color('#1c1a18', { roughness: 0.6, metalness: 0.35 });
    const timber = lib.color('#8a6844', { roughness: 0.88 });

    addBox(mud, 0, 0, 0, 15.8, 0.05, 0.36);
    addBox(mudDark, 0, 0, 3.32, 15.8, 0.06, 0.38);
    addBox(concrete, 0.28, 0.05, 0.4, 7.04, 0.46, 2.82);
    addBox(concreteDark, 7.32, 0.05, 0.4, 0.14, 0.46, 2.82);
    addBox(concrete, 7.46, 0.05, 0.4, 6.39, 0.46, 2.82);
    addBox(form, 0.28, 0.2, 3.16, 7.04, 0.06, 0.06);
    addBox(form, 7.46, 0.2, 3.16, 6.39, 0.06, 0.06);
    addBox(concreteDark, 13.85, 0.05, 0.52, 1.62, 0.56, 2.55);

    for (let i = 0; i < 14; i += 1) {
      const x = 0.55 + i * 0.9;
      const wood = i % 3 === 0 ? sleeperDark : sleeper;
      addBox(wood, x, 0.51, 0.72, 0.2, 0.13, 2.16);
      addBox(chair, x + 0.03, 0.64, 1.02, 0.14, 0.035, 0.16);
      addBox(chair, x + 0.03, 0.64, 2.28, 0.14, 0.035, 0.16);
      addCyl(black, x + 0.1, 0.67, 1.1, 0.015, 0.015, 0.03, 'y');
      addCyl(black, x + 0.1, 0.67, 2.36, 0.015, 0.015, 0.03, 'y');
    }

    addBox(rail, 0.48, 0.64, 1.06, 13.55, 0.1, 0.07);
    addBox(rail, 0.48, 0.64, 2.32, 13.55, 0.1, 0.07);
    addBox(railHead, 0.48, 0.74, 1.03, 13.55, 0.04, 0.13);
    addBox(railHead, 0.48, 0.74, 2.29, 13.55, 0.04, 0.13);

    addCyl(chair, 14.62, 1.02, 1.22, 0.08, 0.09, 0.84, 'y');
    addCyl(chair, 14.62, 1.02, 2.38, 0.08, 0.09, 0.84, 'y');
    addBox(timber, 14.32, 0.78, 1.02, 0.52, 0.3, 1.55);
    addBox(plate, 14.18, 0.72, 1.1, 0.1, 0.4, 1.38);
    addBox(yellow, 14.16, 0.74, 1.16, 0.03, 0.1, 1.26);
    addBox(black, 14.16, 0.86, 1.16, 0.03, 0.1, 1.26);
    addBox(yellow, 14.16, 0.98, 1.16, 0.03, 0.08, 1.26);
    addBox(chair, 14.22, 0.61, 0.9, 0.85, 0.05, 1.8);
    addBox(mudDark, 13.9, 0.61, 0.7, 0.35, 0.04, 0.22);

    return group;
  },
};
