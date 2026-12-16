import * as THREE from 'three';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p94-duckboards',
  name: 'Duckboard walk',
  place: 'Panmunjom',
  footprint: { w: 18, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p94-duckboards';

    const mudMat = lib.standard('dirt', { tint: '#3a2c20', roughness: 1, metalness: 0 });
    const wetMat = lib.color('#2a2218', { roughness: 0.32, metalness: 0.06 });
    const pale = lib.color('#e8d4b2', { roughness: 0.84, metalness: 0 });
    const muddy = lib.color('#6d5640', { roughness: 0.96, metalness: 0 });
    const bearerMat = lib.standard('planks', { tint: '#5c4634', roughness: 0.94, metalness: 0 });

    const place = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ): void => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      place(lib.track(new THREE.BoxGeometry(w, h, d)), mat, w, h, d, x, y, z);
    };

    place(lib.track(worldUvBox(18, 0.05, 14, 1.6)), mudMat, 18, 0.05, 14, 0, 0, 0);
    box(wetMat, 2.4, 0.012, 1.6, 0.6, 0.05, 2.2);
    box(wetMat, 3.2, 0.012, 2.1, 5.4, 0.05, 9.6);
    box(wetMat, 1.8, 0.012, 2.4, 14.8, 0.05, 1.1);

    const slatY = 0.132;
    const slatH = 0.03;
    const board = 0.13;
    const gap = 0.055;
    const pitch = board + gap;
    const cap = 0.11;

    // travel 'z': boards span X and step along Z. travel 'x': boards span Z and step along X.
    const addDeck = (x0: number, x1: number, z0: number, z1: number, travel: 'x' | 'z'): void => {
      if (travel === 'z') {
        const span = x1 - x0;
        const run = z1 - z0;
        const count = Math.max(1, Math.floor((run + gap) / pitch));
        const midGeo = lib.track(new THREE.BoxGeometry(span - cap * 2, slatH, board));
        const capGeo = lib.track(new THREE.BoxGeometry(cap, slatH, board));
        const endGeo = lib.track(new THREE.BoxGeometry(span, slatH, board));
        for (let i = 0; i < count; i++) {
          const z = z0 + i * pitch;
          if (i === 0 || i === count - 1) {
            place(endGeo, muddy, span, slatH, board, x0, slatY, z);
          } else {
            place(capGeo, muddy, cap, slatH, board, x0, slatY, z);
            place(midGeo, pale, span - cap * 2, slatH, board, x0 + cap, slatY, z);
            place(capGeo, muddy, cap, slatH, board, x1 - cap, slatY, z);
          }
        }
        const bearerLen = count * pitch - gap;
        const bearerGeo = lib.track(worldUvBox(0.09, 0.09, bearerLen, 1.3));
        place(bearerGeo, bearerMat, 0.09, 0.09, bearerLen, x0 + 0.18, 0.038, z0);
        place(bearerGeo, bearerMat, 0.09, 0.09, bearerLen, x1 - 0.27, 0.038, z0);
        return;
      }
      const span = z1 - z0;
      const run = x1 - x0;
      const count = Math.max(1, Math.floor((run + gap) / pitch));
      const midGeo = lib.track(new THREE.BoxGeometry(board, slatH, span - cap * 2));
      const capGeo = lib.track(new THREE.BoxGeometry(board, slatH, cap));
      const endGeo = lib.track(new THREE.BoxGeometry(board, slatH, span));
      for (let i = 0; i < count; i++) {
        const x = x0 + i * pitch;
        if (i === 0 || i === count - 1) {
          place(endGeo, muddy, board, slatH, span, x, slatY, z0);
        } else {
          place(capGeo, muddy, board, slatH, cap, x, slatY, z0);
          place(midGeo, pale, board, slatH, span - cap * 2, x, slatY, z0 + cap);
          place(capGeo, muddy, board, slatH, cap, x, slatY, z1 - cap);
        }
      }
      const bearerLen = count * pitch - gap;
      const bearerGeo = lib.track(worldUvBox(bearerLen, 0.09, 0.09, 1.3));
      place(bearerGeo, bearerMat, bearerLen, 0.09, 0.09, x0, 0.038, z0 + 0.18);
      place(bearerGeo, bearerMat, bearerLen, 0.09, 0.09, x0, 0.038, z1 - 0.27);
    };

    // Path from the back, a wider turn, then the walk, then the broad landing.
    addDeck(2.35, 3.75, 0.55, 6.25, 'z');
    addDeck(2.05, 4.85, 6.25, 8.85, 'z');
    addDeck(4.95, 11.05, 6.7, 8.15, 'x');
    addDeck(11.15, 17.35, 4.45, 11.35, 'z');

    return group;
  },
};
