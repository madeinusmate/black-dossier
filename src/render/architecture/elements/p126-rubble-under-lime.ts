import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 2.7;
const D = 1.65;

export const element: ArchitectureElement = {
  id: 'p126-rubble-under-lime',
  name: 'Rubble under lime',
  place: 'Algiers casbah',
  front: '-z',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const lime = lib.color('#e6dcc4', { roughness: 0.9 });
    const limeShade = lib.color('#cfc3a8', { roughness: 0.93 });
    const plaster = lib.color('#f7f4ee', { roughness: 0.86 });
    const ochre = lib.color('#c48448', { roughness: 0.94 });
    const ochreDark = lib.color('#8d552c', { roughness: 0.96 });
    const ochrePale = lib.color('#d7a66a', { roughness: 0.92 });
    const brick = lib.color('#a85a3a', { roughness: 0.95 });
    const dust = lib.color('#e4d2ae', { roughness: 0.98 });
    const dustDark = lib.color('#cbb892', { roughness: 0.97 });
    const ground = lib.color('#b7a88e', { roughness: 0.98 });

    box(ground, 0, 0, 0, W, 0.04, D);

    const wallX = 0.32;
    const wallW = 2.0;
    const wallZ = 0.78;
    const wallD = 0.46;
    const wallH = 2.02;

    box(ochreDark, wallX, 0, wallZ, wallW, wallH, wallD);

    const tones = [ochre, ochrePale, brick, ochreDark, ochre, ochrePale];
    for (let course = 0; course < 12; course += 1) {
      const y = 0.28 + course * 0.13;
      const stagger = course % 2 === 0 ? 0 : 0.11;
      for (let i = 0; i < 6; i += 1) {
        const stoneW = i % 3 === 0 ? 0.28 : 0.22;
        const x = wallX + 0.18 + stagger + i * 0.28;
        if (x + stoneW > wallX + wallW - 0.16) continue;
        const tone = tones[(course + i) % tones.length] ?? ochre;
        const proud = 0.04 + ((course * 5 + i * 3) % 4) * 0.012;
        box(tone, x, y, wallZ - proud, stoneW - 0.03, 0.1, 0.1 + proud);
      }
    }

    box(lime, wallX - 0.04, 0, wallZ - 0.08, 0.28, wallH, 0.14);
    box(lime, wallX + wallW - 0.22, 0, wallZ - 0.08, 0.28, wallH, 0.14);
    box(lime, wallX + 0.2, 1.62, wallZ - 0.08, wallW - 0.42, 0.4, 0.14);
    box(limeShade, wallX + 0.2, 0, wallZ - 0.06, wallW - 0.42, 0.26, 0.1);

    box(plaster, wallX + 0.18, 0.26, wallZ - 0.12, 0.1, 0.72, 0.06);
    box(plaster, wallX + 0.22, 0.9, wallZ - 0.13, 0.08, 0.48, 0.05);
    box(plaster, wallX + 0.16, 1.35, wallZ - 0.11, 0.14, 0.28, 0.05);
    box(plaster, wallX + wallW - 0.32, 0.3, wallZ - 0.12, 0.12, 0.55, 0.06);
    box(plaster, wallX + wallW - 0.28, 0.95, wallZ - 0.13, 0.08, 0.62, 0.05);
    box(plaster, wallX + wallW - 0.36, 1.5, wallZ - 0.11, 0.16, 0.22, 0.05);
    box(plaster, wallX + 0.45, 1.58, wallZ - 0.12, 0.36, 0.08, 0.05);
    box(plaster, wallX + 1.15, 1.64, wallZ - 0.13, 0.42, 0.07, 0.05);
    box(plaster, wallX + 0.7, 0.24, wallZ - 0.1, 0.22, 0.06, 0.04);
    box(plaster, wallX + 1.35, 0.22, wallZ - 0.1, 0.18, 0.07, 0.04);

    box(limeShade, wallX - 0.02, wallH - 0.08, wallZ - 0.02, wallW + 0.06, 0.1, wallD + 0.04);

    box(dust, 0.2, 0.04, 0.12, 1.7, 0.05, 0.62);
    box(dustDark, 0.45, 0.07, 0.22, 1.15, 0.04, 0.4);
    box(dust, 1.5, 0.04, 0.18, 0.7, 0.035, 0.48);
    box(dustDark, 0.15, 0.04, 0.55, 0.4, 0.03, 0.22);

    box(plaster, 0.55, 0.04, 0.28, 0.16, 0.05, 0.12);
    box(plaster, 1.15, 0.04, 0.36, 0.22, 0.04, 0.1);
    box(lime, 1.55, 0.04, 0.24, 0.18, 0.07, 0.14);
    box(ochre, 0.85, 0.04, 0.42, 0.14, 0.08, 0.1);
    box(brick, 1.85, 0.04, 0.4, 0.16, 0.06, 0.12);
    box(ochrePale, 0.38, 0.04, 0.48, 0.12, 0.05, 0.09);
    box(plaster, 2.15, 0.04, 0.32, 0.14, 0.04, 0.11);

    return group;
  },
};
