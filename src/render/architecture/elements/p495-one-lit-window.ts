import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p495-one-lit-window',
  name: 'One lit window',
  place: 'Moscow parade',
  front: '-z',
  footprint: { w: 11.8, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();

    const addBox = (
      parent: THREE.Group,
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
      parent.add(mesh);
      return mesh;
    };

    const addCyl = (mat: THREE.Material, x: number, y: number, z: number, r: number, h: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const panel = lib.color('#727a80', { roughness: 0.9 });
    const seam = lib.color('#8e969c', { roughness: 0.82 });
    const plinth = lib.color('#5c6368', { roughness: 0.88 });
    const reveal = lib.color('#14181c', { roughness: 0.7 });
    const glass = lib.color('#0e1418', { roughness: 0.08, metalness: 0.42 });
    const mullion = lib.color('#2a3034', { roughness: 0.45, metalness: 0.3 });
    const glow = lib.color('#ffd7ae', { roughness: 0.5, emissive: '#ffb15a', emissiveIntensity: 0.95 });
    const drape = lib.color('#6e342c', { roughness: 0.9 });
    const drapeLit = lib.color('#e0b08a', { roughness: 0.75, emissive: '#c87848', emissiveIntensity: 0.28 });
    const rod = lib.color('#2a2420', { roughness: 0.6 });
    const spill = lib.color('#e8b48a', { roughness: 0.55, emissive: '#e09048', emissiveIntensity: 0.22 });
    const stain = lib.color('#8a7068', { roughness: 0.88 });
    const paving = lib.color('#3a4044', { roughness: 0.72 });
    const wet = lib.color('#2a3236', { roughness: 0.28, metalness: 0.1 });
    const pipe = lib.color('#8a9094', { roughness: 0.35, metalness: 0.62 });
    const cap = lib.color('#6a7074', { roughness: 0.5, metalness: 0.4 });

    addBox(group, paving, 0, 0, 0, 11.8, 0.05, 1.55);
    addBox(group, wet, 0.4, 0.05, 0.2, 10.8, 0.012, 1.15);
    addBox(group, plinth, 0.22, 0, 1.58, 11.32, 0.58, 0.2);
    addBox(group, panel, 0.28, 0, 1.7, 11.22, 14.7, 1.8);
    addBox(group, cap, 0.18, 14.55, 1.52, 11.42, 0.16, 0.55);

    const seamsX = [0.36, 2.22, 4.92, 7.62, 10.95];
    for (const x of seamsX) {
      addBox(group, seam, x, 0.55, 1.6, 0.07, 13.9, 0.12);
    }
    for (let j = 0; j < 6; j += 1) {
      addBox(group, seam, 0.32, 0.58 + j * 2.72, 1.6, 11.1, 0.07, 0.12);
    }

    for (let j = 0; j < 5; j += 1) {
      for (let i = 0; i < 4; i += 1) {
        const x = 0.72 + i * 2.7;
        const y = 0.88 + j * 2.72;
        const lit = i === 1 && j === 3;
        addBox(group, reveal, x - 0.08, y - 0.08, 1.62, 1.56, 1.64, 0.08);
        if (lit) {
          addBox(group, glow, x, y, 1.56, 1.4, 1.48, 0.05);
          addBox(group, drape, x + 0.03, y + 0.06, 1.5, 0.48, 1.32, 0.05);
          addBox(group, drapeLit, x + 0.48, y + 0.1, 1.49, 0.06, 1.22, 0.04);
          addBox(group, drape, x + 1.02, y + 0.08, 1.5, 0.32, 1.26, 0.045);
          addBox(group, rod, x + 0.04, y + 1.36, 1.48, 1.32, 0.035, 0.04);
          addBox(group, stain, x + 0.4, y - 0.22, 1.6, 0.55, 0.12, 0.05);
        } else {
          addBox(group, glass, x, y, 1.56, 1.4, 1.48, 0.04);
          addBox(group, mullion, x, y + 0.7, 1.53, 1.4, 0.04, 0.03);
        }
      }
    }

    addBox(group, spill, 3.25, 0.062, 0.28, 1.75, 0.015, 1.05);
    addCyl(pipe, 11.15, 0.2, 1.4, 0.04, 14.15);
    addBox(group, cap, 11.05, 14.3, 1.28, 0.2, 0.08, 0.24);

    return group;
  },
};
