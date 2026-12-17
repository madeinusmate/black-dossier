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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p351-mooring-chain-under-water',
  name: 'Mooring chain under water',
  place: 'Venice',
  footprint: { w: 4.4, d: 6.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const stone = lib.color('#efeae2', { roughness: 0.84 });
    const stoneDark = lib.color('#d4cec2', { roughness: 0.9 });
    const iron = lib.color('#1a1c1e', { roughness: 0.38, metalness: 0.74 });
    const algae = lib.color('#1e4a40', { roughness: 0.96 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.72,color:'#1c6b62'}));

    addBox(lib, group, stoneDark, 0.18, 0, 0.12, 4.05, 0.22, 1.72, 0.6);
    addBox(lib, group, stone, 0.12, 0.22, 0.08, 4.16, 0.56, 1.7, 0.7);
    addBox(lib, group, stone, 0.2, 0.74, 0.14, 4.0, 0.08, 1.78, 0.5);
    addBox(lib, group, algae, 0.3, 0.2, 1.72, 3.7, 0.06, 0.1, 0.15);

    addBox(lib, group, stone, 1.12, 0.32, 1.74, 0.52, 0.46, 0.14, 0.25);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.17, 0.034, 8, 16)), stone);
    ring.position.set(1.38, 0.54, 1.92);
    group.add(ring);

    addBox(lib, group, water, 0.1, 0.28, 1.68, 4.15, 0.05, 4.55, 1.2);

    const links = 12;
    for (let i = 0; i < links; i++) {
      const t = i / (links - 1);
      const x = 1.38 + t * 0.95;
      const y = 0.36 - t * 0.26;
      const z = 2.02 + t * 3.55;
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.062, 0.015, 6, 10)), iron);
      link.position.set(x, y, z);
      if (i % 2 === 0) {
        link.rotation.x = Math.PI / 2;
      } else {
        link.rotation.y = Math.PI / 2;
      }
      group.add(link);
    }

    return group;
  },
};
