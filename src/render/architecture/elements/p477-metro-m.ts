import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p477-metro-m',
  name: 'Metro M',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 2.8, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const add = (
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

    const pave = lib.color('#5c5e62', { roughness: 0.92 });
    const steel = lib.color('#9aa1a8', { roughness: 0.36, metalness: 0.72 });
    const steelDark = lib.color('#5a6168', { roughness: 0.45, metalness: 0.6 });
    const bolt = lib.color('#3e444a', { roughness: 0.4, metalness: 0.55 });
    const red = lib.color('#d10e18', {
      roughness: 0.4,
      metalness: 0.14,
      emissive: '#ff2430',
      emissiveIntensity: 0.8,
    });

    add(pave, 0, 0, 0, 2.8, 0.06, 2.2);
    add(steelDark, 0.78, 0.06, 0.62, 1.24, 0.08, 0.95);
    add(steel, 1.18, 0.14, 0.88, 0.4, 3.02, 0.4);
    add(steelDark, 1.1, 3.12, 0.8, 0.56, 0.08, 0.56);
    add(bolt, 0.9, 0.14, 0.74, 0.06, 0.04, 0.06);
    add(bolt, 1.82, 0.14, 0.74, 0.06, 0.04, 0.06);
    add(bolt, 0.9, 0.14, 1.38, 0.06, 0.04, 0.06);
    add(bolt, 1.82, 0.14, 1.38, 0.06, 0.04, 0.06);
    add(steelDark, 1.32, 0.3, 1.26, 0.08, 2.15, 0.08);

    const glyph = ['#     #', '##   ##', '# # # #', '#  #  #', '#     #', '#     #'];
    const cell = 0.16;
    for (let ry = 0; ry < glyph.length; ry += 1) {
      const row = glyph[ry] ?? '';
      for (let cx = 0; cx < row.length; cx += 1) {
        if (row[cx] !== '#') continue;
        add(red, 0.82 + cx * cell, 1.92 + (5 - ry) * cell, 0.72, cell, cell, 0.22);
      }
    }

    return group;
  },
};
