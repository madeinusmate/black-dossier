import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p515-birch-stand',
  name: 'Birch stand',
  place: 'Bratsk dam',
  footprint: { w: 6.8, d: 5.6 },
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

    const mud = lib.color('#5a4634', { roughness: 0.98 });
    const litter = lib.color('#6a5038', { roughness: 0.97 });
    const bark = lib.color('#e7e2d6', { roughness: 0.82 });
    const barkShade = lib.color('#cfc8b8', { roughness: 0.86 });
    const mark = lib.color('#1a1a1a', { roughness: 0.7 });
    const leaf = lib.color('#5d7a38', { roughness: 0.85 });
    const leafDark = lib.color('#3f5c28', { roughness: 0.88 });
    const grass = lib.color('#5a7434', { roughness: 0.95 });

    addBox(mud, 0, 0, 0, 6.8, 0.04, 5.6);
    addBox(litter, 1.6, 0.04, 2.4, 2.2, 0.02, 1.4);
    addBox(grass, 0.4, 0.04, 4.6, 0.08, 0.12, 0.06);
    addBox(grass, 5.8, 0.04, 1.1, 0.06, 0.1, 0.07);

    const trunks: Array<[number, number, number, number, number]> = [
      [1.15, 1.3, 4.4, 0.04, 0.065],
      [2.6, 3.4, 5.1, 0.045, 0.075],
      [4.15, 1.6, 3.6, 0.035, 0.055],
      [5.45, 3.9, 4.7, 0.04, 0.07],
      [3.4, 4.85, 3.3, 0.032, 0.05],
    ];

    for (const [x, z, h, rTop, rBot] of trunks) {
      addCyl(bark, x, h / 2, z, rTop, rBot, h, 'y');
      addCyl(barkShade, x + rBot * 0.35, h / 2, z, rTop * 0.35, rBot * 0.4, h * 0.92, 'y');
      const marks = Math.min(5, Math.floor(h / 0.7));
      for (let i = 0; i < marks; i += 1) {
        const y = 0.45 + i * 0.62;
        if (y > h - 0.3) continue;
        addBox(mark, x - 0.02, y, z - 0.02, 0.09, 0.014, 0.03);
        addBox(mark, x - rBot * 0.2, y + 0.18, z + rBot * 0.3, 0.07, 0.012, 0.025);
      }
    }

    addBox(leaf, 2.35, 4.55, 3.2, 0.22, 0.08, 0.14);
    addBox(leafDark, 2.55, 4.7, 3.45, 0.16, 0.06, 0.18);
    addBox(leaf, 2.72, 4.85, 3.25, 0.18, 0.07, 0.12);
    addBox(leafDark, 2.42, 4.95, 3.55, 0.14, 0.05, 0.1);
    addBox(leaf, 2.85, 4.62, 3.6, 0.12, 0.06, 0.14);
    addBox(leaf, 2.5, 5.02, 3.32, 0.1, 0.05, 0.08);

    return group;
  },
};
