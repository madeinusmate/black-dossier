import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p424-broken-railing',
  name: 'Broken railing',
  place: 'Vienna canal',
  footprint: { w: 8.2, d: 3.0 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p424-broken-railing';

    const pave = lib.color('#c9c0b0', { roughness: 0.93 });
    const stone = lib.color('#d4cdc0', { roughness: 0.86 });
    const stoneDark = lib.color('#b7b0a2', { roughness: 0.9 });
    const chip = lib.color('#c8c0b0', { roughness: 0.88 });
    const iron = lib.color('#1a1c1f', { roughness: 0.4, metalness: 0.7 });
    const hemp = lib.color('#c4a56e', { roughness: 0.95 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.75,color:'#6e5a3a'}));

    const box = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 8.08, 0.1, 0.55);
    box(pave, 0.1, 0, 1.35, 7.95, 0.08, 1.5);
    box(stone, 0.18, 0.08, 0.68, 3.45, 0.4, 0.55);
    box(stone, 4.28, 0.08, 0.68, 3.7, 0.4, 0.55);
    box(stoneDark, 0.18, 0.44, 0.68, 3.45, 0.05, 0.08);
    box(stoneDark, 4.28, 0.44, 0.68, 3.7, 0.05, 0.08);
    box(chip, 3.72, 0.08, 1.28, 0.26, 0.09, 0.16);
    box(chip, 3.95, 0.08, 1.18, 0.14, 0.06, 0.12);
    box(stoneDark, 3.62, 0.08, 0.78, 0.18, 0.16, 0.22);

    box(iron, 0.28, 0.48, 0.86, 0.08, 0.7, 0.08);
    box(iron, 7.75, 0.48, 0.86, 0.08, 0.7, 0.08);
    box(iron, 0.32, 1.1, 0.88, 7.5, 0.045, 0.05);
    box(iron, 0.32, 0.5, 0.9, 3.35, 0.035, 0.035);
    box(iron, 4.45, 0.5, 0.9, 3.35, 0.035, 0.035);

    for (let i = 0; i < 22; i += 1) {
      if (i === 10 || i === 11) continue;
      const x = 0.48 + i * 0.33;
      box(iron, x, 0.48, 0.9, 0.032, 0.62, 0.032);
    }

    box(hemp, 3.55, 0.92, 0.89, 0.32, 0.04, 0.04);
    box(hemp, 3.82, 0.78, 0.89, 0.34, 0.04, 0.04);
    box(hemp, 4.12, 0.9, 0.89, 0.36, 0.04, 0.04);
    box(hemp, 3.5, 0.88, 0.86, 0.08, 0.08, 0.08);
    box(hemp, 4.4, 0.86, 0.86, 0.08, 0.08, 0.08);

    return group;
  },
};
