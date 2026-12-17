import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p139-mosque-arcade',
  name: 'Mosque arcade',
  place: 'Algiers casbah',
  footprint: { w: 5, d: 5 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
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
      group.add(mesh);
      return mesh;
    };

    const plaster = lib.color('#f4f0e6', { roughness: 0.9 });
    const plasterDim = lib.color('#e6dfd2', { roughness: 0.92 });
    const stain = lib.color('#d4cbb8', { roughness: 0.94 });
    const chip = lib.color('#b7ab96', { roughness: 0.95 });
    const joint = lib.color('#b3a790', { roughness: 0.96 });
    const dark = lib.color('#1c1a17', { roughness: 0.9 });
    const tileA = lib.color('#e4dccb', { roughness: 0.9 });
    const tileB = lib.color('#d5cbb8', { roughness: 0.92 });
    const tileC = lib.color('#cdc3ae', { roughness: 0.93 });
    const tileD = lib.color('#efe6d6', { roughness: 0.88 });
    const rug = lib.color('#7c2430', { roughness: 0.94 });
    const rugBorder = lib.color('#e8dcc4', { roughness: 0.92 });
    const rugInk = lib.color('#1c2c44', { roughness: 0.9 });
    const rugPale = lib.color('#f3ead8', { roughness: 0.9 });

    box(joint, 0.7, 0, 0.28, 3.6, 0.045, 4.05);
    const tones = [tileA, tileB, tileC, tileD];
    for (let ix = 0; ix < 6; ix += 1) {
      for (let iz = 0; iz < 7; iz += 1) {
        if (ix === 2 && iz === 4) continue;
        const mat = tones[(ix * 3 + iz) % tones.length];
        if (!mat) continue;
        const jitter = ((ix + iz) % 3) * 0.012;
        box(mat, 0.82 + ix * 0.52, 0.045, 0.4 + iz * 0.52, 0.48 - jitter, 0.028, 0.46);
      }
    }
    box(stain, 1.86, 0.07, 2.48, 0.5, 0.012, 0.48);

    box(rugBorder, 1.78, 0.078, 1.4, 1.4, 0.016, 2.05);
    box(rug, 1.88, 0.092, 1.52, 1.2, 0.014, 1.82);
    box(rugBorder, 2.02, 0.106, 1.68, 0.92, 0.01, 1.5);
    box(rugInk, 2.08, 0.116, 1.76, 0.8, 0.008, 0.045);
    box(rugInk, 2.08, 0.116, 3.18, 0.8, 0.008, 0.045);
    box(rugInk, 2.08, 0.116, 1.76, 0.04, 0.008, 1.46);
    box(rugInk, 2.84, 0.116, 1.76, 0.04, 0.008, 1.46);
    box(rugPale, 2.28, 0.124, 2.85, 0.4, 0.008, 0.28);
    box(rugPale, 2.38, 0.13, 3.08, 0.2, 0.008, 0.16);
    box(rugInk, 2.44, 0.136, 3.2, 0.08, 0.006, 0.1);

    const horseshoeZ = (cx: number, cy: number, cz: number, radius: number) => {
      for (let i = 0; i <= 10; i += 1) {
        const angle = -2.15 + (i * 4.3) / 10;
        const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.14, 0.26, 0.4)), plaster);
        mesh.position.set(cx + Math.sin(angle) * radius, cy + Math.cos(angle) * radius, cz);
        mesh.rotation.z = -angle;
        group.add(mesh);
      }
    };
    const horseshoeX = (cx: number, cy: number, cz: number, radius: number) => {
      for (let i = 0; i <= 10; i += 1) {
        const angle = -2.15 + (i * 4.3) / 10;
        const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 0.26, 0.14)), plaster);
        mesh.position.set(cx, cy + Math.cos(angle) * radius, cz + Math.sin(angle) * radius);
        mesh.rotation.x = angle;
        group.add(mesh);
      }
    };

    box(plaster, 0.4, 0, 4.4, 0.78, 2.72, 0.48);
    box(plaster, 1.16, 0, 4.4, 0.5, 2.58, 0.48);
    box(plaster, 3.34, 0, 4.4, 0.5, 2.58, 0.48);
    box(plaster, 3.82, 0, 4.4, 0.78, 2.72, 0.48);
    box(plasterDim, 0.4, 2.5, 4.4, 4.2, 0.26, 0.48);
    box(stain, 0.4, 0, 4.38, 4.2, 0.22, 0.08);
    box(plaster, 1.58, 1.02, 4.42, 0.28, 0.16, 0.42);
    box(plaster, 3.14, 1.02, 4.42, 0.28, 0.16, 0.42);
    box(plasterDim, 1.55, 2.05, 4.42, 0.42, 0.48, 0.44);
    box(plasterDim, 3.03, 2.05, 4.42, 0.42, 0.48, 0.44);
    box(dark, 1.78, 0.08, 4.7, 1.44, 1.55, 0.12);
    horseshoeZ(2.5, 1.46, 4.64, 0.82);
    box(chip, 1.22, 1.4, 4.36, 0.14, 0.18, 0.06);

    box(plaster, 0.16, 0, 0.5, 0.5, 2.72, 0.7);
    box(plaster, 0.16, 0, 1.18, 0.5, 2.55, 0.42);
    box(plaster, 0.16, 0, 3.18, 0.5, 2.55, 0.42);
    box(plaster, 0.16, 0, 3.58, 0.5, 2.72, 0.84);
    box(plasterDim, 0.16, 2.48, 0.5, 0.5, 0.26, 3.92);
    box(stain, 0.14, 0, 0.5, 0.08, 0.28, 3.9);
    box(plaster, 0.18, 1.0, 1.52, 0.44, 0.16, 0.26);
    box(plaster, 0.18, 1.0, 3.02, 0.44, 0.16, 0.26);
    box(plasterDim, 0.18, 2.02, 1.5, 0.44, 0.5, 0.38);
    box(plasterDim, 0.18, 2.02, 2.92, 0.44, 0.5, 0.38);
    box(dark, 0.28, 0.08, 1.72, 0.12, 1.5, 1.35);
    horseshoeX(0.41, 1.42, 2.4, 0.74);

    box(plaster, 4.34, 0, 0.5, 0.5, 2.72, 0.7);
    box(plaster, 4.34, 0, 1.18, 0.5, 2.55, 0.42);
    box(plaster, 4.34, 0, 3.18, 0.5, 2.55, 0.42);
    box(plaster, 4.34, 0, 3.58, 0.5, 2.72, 0.84);
    box(plasterDim, 4.34, 2.48, 0.5, 0.5, 0.26, 3.92);
    box(stain, 4.78, 0, 0.5, 0.06, 0.24, 3.9);
    box(plaster, 4.38, 1.0, 1.52, 0.42, 0.16, 0.26);
    box(plaster, 4.38, 1.0, 3.02, 0.42, 0.16, 0.26);
    box(plasterDim, 4.38, 2.02, 1.5, 0.42, 0.5, 0.38);
    box(plasterDim, 4.38, 2.02, 2.92, 0.42, 0.5, 0.38);
    box(dark, 4.6, 0.08, 1.72, 0.12, 1.5, 1.35);
    horseshoeX(4.59, 1.42, 2.4, 0.74);

    box(plaster, 0.16, 2.55, 4.2, 0.55, 0.2, 0.28);
    box(plaster, 4.29, 2.55, 4.2, 0.55, 0.2, 0.28);
    box(chip, 4.4, 1.15, 0.62, 0.12, 0.2, 0.1);

    return group;
  },
};
