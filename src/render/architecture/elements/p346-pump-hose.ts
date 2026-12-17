import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p346-pump-hose',
  name: 'Pump hose',
  place: 'Venice',
  footprint: { w: 8.2, d: 6.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#e7e2d6', { roughness: 0.9 });
    const brick = lib.color('#a8483a', { roughness: 0.94 });
    const iron = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.72 });
    const hose = lib.color('#8b8f92', { roughness: 0.7 });
    const rib = lib.color('#5e6368', { roughness: 0.78 });
    const algae = lib.color('#1e4a40', { roughness: 0.95 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, brick, 0.2, 0, 0.16, 7.8, 0.08, 2.28, 0.35);
    addBox(lib, group, stone, 0.18, 0, 0.14, 0.2, 1.72, 2.32, 0.8);
    addBox(lib, group, stone, 0.18, 0, 0.14, 3.6, 1.35, 0.16, 0.8);
    addBox(lib, group, stone, 5.7, 0, 0.14, 2.28, 1.15, 0.16, 0.7);

    addBox(lib, group, stone, 0.22, 0, 2.4, 7.75, 0.28, 0.24, 0.7);
    addBox(lib, group, stone, 0.16, 0.28, 2.36, 7.88, 0.14, 0.48, 0.7);
    addBox(lib, group, algae, 0.4, 0.24, 2.7, 7.3, 0.035, 0.12, 0.2);

    addBox(lib, group, water, 0.14, 0.06, 2.92, 7.9, 0.06, 3.48, 1.2);

    addBox(lib, group, iron, 0.5, 0.08, 0.42, 0.82, 0.08, 0.58, 0.2);
    addBox(lib, group, iron, 0.58, 0.16, 0.5, 0.52, 0.26, 0.4, 0.18);
    addBox(lib, group, iron, 0.64, 0.42, 0.56, 0.4, 0.1, 0.28, 0.15);
    addBox(lib, group, iron, 0.76, 0.52, 0.64, 0.1, 0.18, 0.1, 0.1);
    addBox(lib, group, iron, 1.02, 0.28, 0.66, 0.32, 0.08, 0.1, 0.1);
    addBox(lib, group, hose, 1.28, 0.26, 0.64, 0.16, 0.1, 0.14, 0.12);

    const pulley = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10)), iron);
    pulley.rotation.z = Math.PI / 2;
    pulley.position.set(0.7, 0.32, 0.46);
    group.add(pulley);

    const segments = 15;
    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1);
      const x = 1.42 + t * 3.15;
      const z = 0.82 + t * 4.55;
      const y = t < 0.4 ? 0.34 + t * 0.32 : 0.468 - (t - 0.4) * 0.5;
      const tube = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8)), hose);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(x, y, z);
      group.add(tube);
      const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.055, 8)), rib);
      band.rotation.x = Math.PI / 2;
      band.position.set(x, y, z - 0.02);
      group.add(band);
    }

    addBox(lib, group, water, 4.35, 0.12, 5.15, 0.42, 0.05, 0.28, 0.2);
    addBox(lib, group, water, 4.55, 0.12, 5.38, 0.28, 0.04, 0.22, 0.15);
    addBox(lib, group, water, 4.2, 0.12, 5.32, 0.22, 0.035, 0.18, 0.15);

    return group;
  },
};
