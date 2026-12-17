import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const W = 2.7;
const D = 2.7;

export const element: ArchitectureElement = {
  id: 'p127-court-cistern-cover',
  name: 'Court cistern cover',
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

    const court = lib.color('#ddd3c2', { roughness: 0.94 });
    const courtDark = lib.color('#b7aa96', { roughness: 0.96 });
    const courtPale = lib.color('#efe6d6', { roughness: 0.92 });
    const joint = lib.color('#7a7368', { roughness: 0.98 });
    const slab = lib.color('#c9bba4', { roughness: 0.9 });
    const slabWorn = lib.color('#b3a48e', { roughness: 0.95 });
    const iron = lib.color('#e7eef3', { roughness: 0.22, metalness: 0.88 });
    const ironDark = lib.color('#8d949a', { roughness: 0.4, metalness: 0.7 });
    const crack = lib.color('#2a2724', { roughness: 0.96 });

    const slabX = 0.95;
    const slabZ = 0.95;
    const slabS = 0.8;
    const top = 0.07;
    const gap = 0.02;

    const pave = (x: number, z: number, w: number, d: number) => {
      const cols = Math.max(1, Math.round(w / 0.46));
      const rows = Math.max(1, Math.round(d / 0.46));
      const tw = w / cols;
      const td = d / rows;
      for (let ix = 0; ix < cols; ix += 1) {
        for (let iz = 0; iz < rows; iz += 1) {
          const tone = (ix + iz) % 3 === 0 ? courtDark : (ix + iz) % 3 === 1 ? courtPale : court;
          const inset = 0.01;
          box(tone, x + ix * tw + inset, 0, z + iz * td + inset, tw - inset * 2, top, td - inset * 2);
        }
      }
    };

    pave(0.05, 0.05, slabX - gap - 0.05, D - 0.1);
    pave(slabX + slabS + gap, 0.05, W - 0.05 - (slabX + slabS + gap), D - 0.1);
    pave(slabX, 0.05, slabS, slabZ - gap - 0.05);
    pave(slabX, slabZ + slabS + gap, slabS, D - 0.05 - (slabZ + slabS + gap));

    box(slab, slabX, 0, slabZ, slabS, top, slabS);
    box(slabWorn, slabX + 0.12, top, slabZ + 0.18, 0.5, 0.008, 0.38);
    box(slabWorn, slabX + 0.48, top, slabZ + 0.08, 0.22, 0.008, 0.28);
    box(joint, slabX - 0.016, 0, slabZ - 0.016, 0.016, top, slabS + 0.032);
    box(joint, slabX + slabS, 0, slabZ - 0.016, 0.016, top, slabS + 0.032);
    box(joint, slabX, 0, slabZ - 0.016, slabS, top, 0.016);
    box(joint, slabX, 0, slabZ + slabS, slabS, top, 0.016);

    const cx = slabX + slabS / 2;
    const cz = slabZ + slabS / 2;
    box(ironDark, cx - 0.11, top, cz - 0.08, 0.22, 0.012, 0.16);

    const ringR = 0.075;
    const ringN = 8;
    for (let i = 0; i < ringN; i += 1) {
      const a = (i / ringN) * Math.PI * 2;
      const chord = 0.07;
      const thick = 0.02;
      const x = cx + Math.cos(a) * ringR;
      const z = cz + Math.sin(a) * ringR;
      const mesh = box(iron, x - chord / 2, top + 0.012, z - thick / 2, chord, 0.018, thick);
      mesh.rotation.y = a + Math.PI / 2;
    }
    box(ironDark, cx - 0.025, top + 0.01, cz - ringR - 0.03, 0.05, 0.02, 0.04);

    const crackMesh = box(crack, cx - 0.28, top + 0.008, cz - 0.015, 0.62, 0.01, 0.028);
    crackMesh.rotation.y = 0.55;
    const branch = box(crack, cx + 0.02, top + 0.008, cz + 0.02, 0.22, 0.01, 0.02);
    branch.rotation.y = -0.4;

    box(courtDark, 0.12, top, 0.2, 0.4, 0.008, 0.28);
    box(courtPale, 2.05, top, 1.9, 0.4, 0.008, 0.36);

    return group;
  },
};
