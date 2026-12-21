import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p417-scaffold-bay',
  name: 'Scaffold bay',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 5.8, d: 4.0 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'p417-scaffold-bay';

    const plaster = lib.color('#e6dfd2', { roughness: 0.93 });
    const plasterStain = lib.color('#cfc4b0', { roughness: 0.95 });
    const socle = lib.color('#b7b0a4', { roughness: 0.9 });
    const timber = lib.color('#d8c4a4', { roughness: 0.84 });
    const timberDark = lib.color('#b89a72', { roughness: 0.88 });
    const plank = lib.color('#cbb892', { roughness: 0.8 });
    const iron = lib.color('#3a3e44', { roughness: 0.45, metalness: 0.6 });
    const hemp = lib.color('#b89a68', { roughness: 0.95 });
    const hole = lib.color('#2a2824', { roughness: 0.96 });
    const quay = lib.color('#c4bbaa', { roughness: 0.92 });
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
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    box(water, 0.08, 0, 0.06, 5.64, 0.11, 0.68);
    box(quay, 0.1, 0, 0.8, 5.58, 0.2, 2.5);
    box(socle, 0.14, 0, 3.32, 5.5, 0.42, 0.4);
    box(plaster, 0.14, 0.42, 3.36, 5.5, 3.35, 0.32);
    box(plasterStain, 0.4, 1.1, 3.32, 0.7, 0.9, 0.04);
    box(plasterStain, 3.6, 2.2, 3.32, 1.1, 0.45, 0.04);
    box(hole, 0.9, 1.85, 3.3, 0.1, 0.1, 0.06);
    box(hole, 4.75, 1.85, 3.3, 0.1, 0.1, 0.06);

    upright(timber, 0.95, 0.2, 2.05, 0.06, 3.5);
    upright(timber, 4.85, 0.2, 2.05, 0.06, 3.5);
    box(iron, 0.82, 0.2, 1.92, 0.26, 0.04, 0.26);
    box(iron, 4.72, 0.2, 1.92, 0.26, 0.04, 0.26);

    box(timberDark, 0.82, 0.62, 1.98, 4.16, 0.09, 0.11);
    box(timber, 0.82, 1.88, 1.98, 4.16, 0.1, 0.12);
    box(timberDark, 0.82, 3.2, 1.98, 4.16, 0.09, 0.11);

    box(plank, 0.95, 1.98, 1.72, 3.85, 0.045, 0.46);
    box(timberDark, 0.95, 2.025, 1.7, 3.85, 0.06, 0.035);

    box(timber, 0.88, 1.9, 2.05, 0.12, 0.08, 1.35);
    box(timber, 4.78, 1.9, 2.05, 0.12, 0.08, 1.35);
    box(hemp, 0.86, 1.86, 3.12, 0.16, 0.16, 0.03);
    box(hemp, 0.9, 1.88, 3.08, 0.08, 0.03, 0.12);
    box(hemp, 4.76, 1.86, 3.12, 0.16, 0.16, 0.03);
    box(hemp, 4.8, 1.88, 2.15, 0.08, 0.03, 0.16);
    box(hemp, 0.9, 1.88, 2.12, 0.08, 0.03, 0.16);

    const lashA = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.014, 6, 10)), hemp);
    lashA.position.set(0.94, 1.94, 3.18);
    group.add(lashA);
    const lashB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.014, 6, 10)), hemp);
    lashB.position.set(4.84, 1.94, 3.18);
    group.add(lashB);

    const pulley = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.15, 0.028, 8, 14)), iron);
    pulley.rotation.y = Math.PI / 2;
    pulley.position.set(4.85, 3.42, 2.05);
    group.add(pulley);
    box(iron, 4.78, 3.55, 1.98, 0.14, 0.06, 0.14);
    box(hemp, 4.84, 0.7, 2.04, 0.02, 2.55, 0.02);
    box(hemp, 4.7, 0.72, 1.98, 0.16, 0.04, 0.08);

    return group;
  },
};
