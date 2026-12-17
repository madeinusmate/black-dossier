import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p519-rainbow-puddle',
  name: 'Rainbow puddle',
  place: 'Bratsk dam',
  footprint: { w: 6.5, d: 4.05 },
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

    const red = lib.color('#8d3f2c', { roughness: 0.97 });
    const redDark = lib.color('#6e3222', { roughness: 0.99 });
    const redWet = lib.color('#a24a30', { roughness: 0.7 });
    const black = lib.color('#12100e', { roughness: 0.22, metalness: 0.4 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.7,color:'#6a4e32'}));
    const tread = lib.color('#2a1812', { roughness: 0.9 });
    const clod = lib.color('#9a4630', { roughness: 0.96 });

    addBox(red, 0, 0, 0, 6.5, 0.05, 4.05);
    addBox(redDark, 0.3, 0.04, 0.3, 2.2, 0.02, 0.8);
    addBox(redWet, 4.4, 0.04, 3.1, 1.6, 0.02, 0.7);
    addBox(redDark, 0.35, 0.05, 1.12, 5.7, 0.07, 0.22);
    addBox(red, 0.35, 0.05, 2.48, 5.7, 0.08, 0.3);

    addBox(black, 1.25, 0.055, 1.4, 3.85, 0.02, 1.0);
    addBox(water, 1.2, 0.07, 1.35, 3.95, 0.02, 1.1);

    const films: Array<[string, number]> = [
      ['#c43838', 0],
      ['#e07a28', 1],
      ['#d4c24a', 2],
      ['#3d9a62', 3],
      ['#3a6ec4', 4],
      ['#7a48a8', 5],
    ];
    for (const [hex, i] of films) {
      const film = lib.color(hex, { roughness: 0.24, metalness: 0.38 });
      const inset = 0.03 + i * 0.045;
      const x = 1.2 - inset;
      const z = 1.35 - inset;
      const w = 3.95 + inset * 2;
      const d = 1.1 + inset * 2;
      const t = 0.038;
      addBox(film, x, 0.09, z, w, 0.012, t);
      addBox(film, x, 0.09, z + d - t, w, 0.012, t);
      addBox(film, x, 0.09, z, t, 0.012, d);
      addBox(film, x + w - t, 0.09, z, t, 0.012, d);
    }

    for (let i = 0; i < 18; i += 1) {
      const x = 0.28 + i * 0.33;
      addBox(tread, x, 0.1, 2.18, 0.16, 0.016, 0.055);
      addBox(tread, x, 0.1, 2.4, 0.16, 0.016, 0.055);
    }

    addBox(clod, 0.8, 0.05, 2.7, 0.22, 0.06, 0.16);
    addBox(clod, 5.6, 0.05, 1.05, 0.18, 0.05, 0.14);
    addBox(redDark, 5.35, 0.1, 2.22, 0.4, 0.02, 0.12);

    return group;
  },
};
