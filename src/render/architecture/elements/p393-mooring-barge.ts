import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p393-mooring-barge',
  name: 'Mooring barge',
  place: 'Vienna canal',
  footprint: { w: 22, d: 10 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p393-mooring-barge';
    const stone = lib.standard('rock', { tint: '#d2ccc0', roughness: 0.88 });
    const stoneDark = lib.standard('rock', { tint: '#8a847a', roughness: 0.9 });
    const hull = lib.color('#1a1c1e', { roughness: 0.55, metalness: 0.35 });
    const cabin = lib.color('#f3efe6', { roughness: 0.7 });
    const roof = lib.color('#c8c2b6', { roughness: 0.75 });
    const rope = lib.color('#8a7048', { roughness: 0.9 });
    const tire = lib.color('#2a2c28', { roughness: 0.85 });
    const glass = lib.color('#1c2830', { roughness: 0.15, metalness: 0.2 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.78,
      color: '#6e5a3a',
    }));
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.65 });

    put(group, lib, water, 0.3, 0, 0.3, 21.2, 0.42, 6.3, 2);
    put(group, lib, stone, 0.2, 0, 6.35, 21.6, 1.55, 0.55, 1.2);
    put(group, lib, stone, 0.2, 1.55, 6.7, 21.6, 0.22, 2.9, 1.2);
    put(group, lib, stoneDark, 0.2, 0.7, 6.2, 21.6, 0.18, 0.16, 0.6);

    for (let i = 0; i < 6; i++) {
      const y = 0.15 + i * 0.2;
      const z = 5.55 - i * 0.42;
      put(group, lib, stone, 8.4, y, z, 2.4, 0.16, 0.4, 0.5);
    }
    put(group, lib, iron, 9.35, 0.2, 5.7, 0.12, 0.85, 0.12, 0.2);
    put(group, lib, iron, 9.7, 0.2, 5.7, 0.12, 0.85, 0.12, 0.2);

    put(group, lib, hull, 1.1, 0.28, 2.15, 16.4, 0.55, 2.55, 1.4);
    put(group, lib, hull, 1.35, 0.83, 2.35, 15.9, 0.28, 2.15, 1.2);
    put(group, lib, hull, 0.85, 0.4, 2.55, 0.35, 0.28, 1.75, 0.5);
    put(group, lib, iron, 1.5, 1.1, 2.5, 11.2, 0.04, 0.08, 0.3);
    put(group, lib, iron, 1.5, 1.1, 4.25, 11.2, 0.04, 0.08, 0.3);

    put(group, lib, cabin, 13.3, 1.1, 2.55, 3.5, 1.55, 1.75, 0.8);
    put(group, lib, roof, 13.15, 2.65, 2.42, 3.8, 0.1, 2.0, 0.5);
    put(group, lib, glass, 13.45, 1.55, 4.22, 0.7, 0.55, 0.06, 0.3);
    put(group, lib, glass, 14.55, 1.55, 4.22, 0.7, 0.55, 0.06, 0.3);
    put(group, lib, glass, 15.7, 1.45, 3.15, 0.06, 0.7, 0.55, 0.3);
    put(group, lib, iron, 16.55, 1.15, 3.15, 0.35, 0.55, 0.55, 0.3);

    const fender = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.28, 0.1, 8, 14)), tire);
    fender.position.set(6.4, 0.85, 4.55);
    fender.rotation.x = Math.PI / 2;
    group.add(fender);
    const fenderB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.28, 0.1, 8, 14)), tire);
    fenderB.position.set(11.2, 0.85, 4.55);
    fenderB.rotation.x = Math.PI / 2;
    group.add(fenderB);

    const ropeA = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6)), rope);
    ropeA.position.set(7.6, 1.35, 5.35);
    ropeA.rotation.z = 0.7;
    ropeA.rotation.x = 0.4;
    group.add(ropeA);
    const ropeB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 6)), rope);
    ropeB.position.set(14.8, 1.45, 5.45);
    ropeB.rotation.z = -0.55;
    ropeB.rotation.x = 0.35;
    group.add(ropeB);
    const bollard = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 8)), iron);
    bollard.position.set(8.5, 1.78, 7.55);
    group.add(bollard);
    const bollardB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 8)), iron);
    bollardB.position.set(15.4, 1.78, 7.7);
    group.add(bollardB);

    return group;
  },
};
