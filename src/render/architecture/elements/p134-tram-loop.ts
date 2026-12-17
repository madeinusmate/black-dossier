import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 8.2;
const D = 7.6;

export const element: ArchitectureElement = {
  id: 'p134-tram-loop',
  name: 'Tram loop',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const street = lib.color('#8d8476', { roughness: 0.97 });
    const cobble = lib.color('#b7b1a4', { roughness: 0.94 });
    const cobbleDark = lib.color('#8a847a', { roughness: 0.96 });
    const cobblePale = lib.color('#d2cbbd', { roughness: 0.92 });
    const rail = lib.color('#b7bcc2', { roughness: 0.32, metalness: 0.78 });
    const railDark = lib.color('#6a7076', { roughness: 0.45, metalness: 0.6 });
    const oil = lib.color('#1c1814', { roughness: 0.28, metalness: 0.08 });
    const pole = lib.color('#4a4e52', { roughness: 0.5, metalness: 0.45 });
    const wireMat = lib.color('#1a1c1e', { roughness: 0.5, metalness: 0.4 });
    const ceramic = lib.color('#f6f6f2', { roughness: 0.32 });

    const cx = 4.15;
    const cz = 3.75;

    box(street, 0, 0, 0, W, 0.035, D);

    const tones = [cobble, cobbleDark, cobblePale];
    for (let ix = 0; ix < 16; ix += 1) {
      for (let iz = 0; iz < 15; iz += 1) {
        const x = 0.7 + ix * 0.44 + (iz % 2) * 0.08;
        const z = 0.45 + iz * 0.45;
        const mx = x + 0.15;
        const mz = z + 0.13;
        const dx = mx - cx;
        const dz = mz - cz;
        if (dx * dx + dz * dz > 3.15 * 3.15) continue;
        if (x < 0.15 || z < 0.15 || x + 0.32 > W - 0.1 || z + 0.28 > D - 0.1) continue;
        const tone = tones[(ix * 3 + iz) % 3];
        if (!tone) continue;
        const h = 0.04 + ((ix * 5 + iz * 2) % 4) * 0.006;
        box(tone, x, 0.035, z, 0.3, h, 0.26);
      }
    }

    const railRing = (r: number, mat: THREE.Material, y: number, h: number) => {
      const n = 28;
      const chord = 2 * r * Math.sin(Math.PI / n) * 0.92;
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * r;
        const z = cz + Math.sin(a) * r;
        const mesh = box(mat, x - chord / 2, y, z - 0.035, chord, h, 0.07);
        mesh.rotation.y = a + Math.PI / 2;
      }
    };

    railRing(2.05, railDark, 0.09, 0.04);
    railRing(3.0, railDark, 0.09, 0.04);
    railRing(2.05, rail, 0.125, 0.045);
    railRing(3.0, rail, 0.125, 0.045);

    for (let i = 0; i < 10; i += 1) {
      const a = 0.7 + i * 0.16;
      const r = 3.02;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      const len = 0.28;
      const mesh = box(oil, x - len / 2, 0.1, z - 0.08, len, 0.012, 0.16);
      mesh.rotation.y = a + Math.PI / 2;
    }

    const poleA = 0.18;
    const poleR = 3.42;
    const px = cx + Math.cos(poleA) * poleR;
    const pz = cz + Math.sin(poleA) * poleR;
    box(pole, px - 0.08, 0.03, pz - 0.08, 0.22, 0.04, 0.22);
    box(pole, px - 0.05, 0.07, pz - 0.05, 0.1, 4.55, 0.1);
    box(pole, px - 1.15, 4.35, pz - 0.04, 1.2, 0.05, 0.08);
    box(ceramic, px - 1.2, 4.28, pz - 0.06, 0.1, 0.08, 0.1);

    const wireR = 2.52;
    const wireN = 24;
    const wireChord = 2 * wireR * Math.sin(Math.PI / wireN) * 0.94;
    for (let i = 0; i < wireN; i += 1) {
      const a = (i / wireN) * Math.PI * 2;
      const x = cx + Math.cos(a) * wireR;
      const z = cz + Math.sin(a) * wireR;
      const mesh = box(wireMat, x - wireChord / 2, 4.22, z - 0.008, wireChord, 0.016, 0.016);
      mesh.rotation.y = a + Math.PI / 2;
    }

    return group;
  },
};
