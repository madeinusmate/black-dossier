import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p420-fishing-rest',
  name: 'Fishing rest',
  place: 'Vienna canal',
  footprint: { w: 6.8, d: 4.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p420-fishing-rest';

    const pave = lib.color('#c9c0b0', { roughness: 0.93 });
    const joint = lib.color('#aea496', { roughness: 0.96 });
    const coping = lib.color('#d5cfc2', { roughness: 0.84 });
    const copingDark = lib.color('#b7b0a2', { roughness: 0.9 });
    const wood = lib.color('#8a6844', { roughness: 0.86 });
    const woodDark = lib.color('#6b4e34', { roughness: 0.9 });
    const rod = lib.color('#4a4036', { roughness: 0.55 });
    const tin = lib.color('#2a2c28', { roughness: 0.4, metalness: 0.48 });
    const tinLid = lib.color('#3a3c38', { roughness: 0.35, metalness: 0.55 });
    const polished = lib.color('#e8e2d6', { roughness: 0.12, metalness: 0.08 });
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

    const upright = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 10)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    const alongZ = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      len: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 0.45, len, 6)), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z + len / 2);
      group.add(mesh);
    };

    box(water, 0.06, 0, 0.05, 6.68, 0.13, 1.12);
    box(coping, 0.12, 0, 1.22, 6.55, 0.46, 0.4);
    box(copingDark, 0.12, 0.42, 1.22, 6.55, 0.05, 0.08);
    box(pave, 0.12, 0, 1.66, 6.55, 0.1, 2.95);
    box(joint, 0.12, 0.1, 2.55, 6.55, 0.012, 0.03);
    box(joint, 0.12, 0.1, 3.5, 6.55, 0.012, 0.03);
    box(joint, 3.3, 0.1, 1.66, 0.03, 0.012, 2.95);

    box(woodDark, 1.85, 0.1, 2.55, 0.06, 0.36, 0.06);
    box(woodDark, 2.28, 0.1, 2.55, 0.06, 0.36, 0.06);
    box(woodDark, 1.85, 0.1, 2.95, 0.06, 0.36, 0.06);
    box(woodDark, 2.28, 0.1, 2.95, 0.06, 0.36, 0.06);
    box(wood, 1.78, 0.46, 2.48, 0.58, 0.06, 0.55);
    box(woodDark, 1.88, 0.24, 2.55, 0.46, 0.035, 0.045);
    box(woodDark, 1.85, 0.24, 2.58, 0.045, 0.035, 0.4);

    box(wood, 3.7, 0.1, 1.9, 0.06, 0.5, 0.06);
    box(wood, 4.16, 0.1, 1.9, 0.06, 0.5, 0.06);
    box(woodDark, 3.66, 0.56, 1.88, 0.58, 0.045, 0.1);
    box(wood, 3.78, 0.6, 1.84, 0.08, 0.08, 0.05);
    box(wood, 4.08, 0.6, 1.84, 0.08, 0.08, 0.05);
    alongZ(rod, 3.96, 0.62, 0.38, 0.014, 1.62);

    upright(tin, 1.55, 0.1, 3.35, 0.11, 0.13);
    upright(tinLid, 1.55, 0.23, 3.35, 0.12, 0.025);

    const stone = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.13, 12, 8)), polished);
    stone.position.set(5.35, 0.59, 1.42);
    group.add(stone);

    return group;
  },
};
