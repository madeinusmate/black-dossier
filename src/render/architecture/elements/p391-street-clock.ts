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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p391-street-clock',
  name: 'Street clock',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 5.2, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p391-street-clock';
    const plaster = lib.standard('plaster', { tint: '#e4dccf', roughness: 0.92 });
    const stone = lib.standard('rock', { tint: '#d8d2c6', roughness: 0.84 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.68 });
    const enamel = lib.color('#f6f3ea', { roughness: 0.35 });
    const gold = lib.color('#d4b15a', { roughness: 0.3, metalness: 0.7 });
    const tick = lib.color('#1a1c1e', { roughness: 0.5 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5e4ea',
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.12,
    }));
    const pigeon = lib.color('#8d9094', { roughness: 0.75 });
    const beak = lib.color('#c48a3a', { roughness: 0.5 });
    const pave = lib.standard('rock', { tint: '#cfc8ba', roughness: 0.92 });

    put(group, lib, pave, 0.15, 0, 0.15, 3.3, 0.08, 3.3, 0.7);
    put(group, lib, stone, 2.15, 0, 2.15, 2.9, 0.42, 2.9, 0.8);
    put(group, lib, plaster, 2.35, 0.42, 2.35, 2.7, 4.4, 0.28, 1.2);
    put(group, lib, plaster, 2.35, 0.42, 2.55, 0.28, 4.4, 2.5, 1.2);
    put(group, lib, stone, 2.2, 2.55, 2.2, 0.35, 0.16, 0.35, 0.3);
    put(group, lib, stone, 2.2, 4.15, 2.2, 0.4, 0.18, 0.4, 0.3);

    put(group, lib, iron, 1.35, 3.05, 2.22, 0.9, 0.08, 0.1, 0.3);
    put(group, lib, iron, 2.15, 3.05, 1.35, 0.1, 0.08, 0.9, 0.3);
    put(group, lib, iron, 1.15, 2.85, 2.18, 0.12, 0.28, 0.16, 0.25);
    put(group, lib, iron, 1.55, 3.13, 1.15, 0.7, 0.06, 0.08, 0.2);

    const face = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20)), enamel);
    face.rotation.z = Math.PI / 2;
    face.position.set(1.22, 3.2, 1.22);
    face.rotation.y = Math.PI / 4;
    group.add(face);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.42, 0.03, 6, 20)), iron);
    rim.rotation.y = Math.PI / 4;
    rim.position.set(1.18, 3.2, 1.18);
    group.add(rim);
    const glassDisc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.38, 0.38, 0.02, 18)), glass);
    glassDisc.rotation.y = Math.PI / 4;
    glassDisc.rotation.z = Math.PI / 2;
    glassDisc.position.set(1.12, 3.2, 1.12);
    group.add(glassDisc);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tickMesh = new THREE.Mesh(lib.track(worldUvBox(0.025, i % 3 === 0 ? 0.08 : 0.045, 0.01, 0.1)), tick);
      tickMesh.position.set(1.2 + Math.cos(a) * 0.32, 3.2 + Math.sin(a) * 0.32, 1.2);
      tickMesh.rotation.z = a - Math.PI / 2;
      group.add(tickMesh);
    }
    const hour = new THREE.Mesh(lib.track(worldUvBox(0.035, 0.2, 0.02, 0.1)), gold);
    hour.position.set(1.16, 3.28, 1.16);
    hour.rotation.z = 0.5;
    group.add(hour);
    const minute = new THREE.Mesh(lib.track(worldUvBox(0.02, 0.3, 0.015, 0.1)), gold);
    minute.position.set(1.14, 3.32, 1.14);
    minute.rotation.z = -1.1;
    group.add(minute);
    const boss = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.03, 8, 6)), gold);
    boss.position.set(1.12, 3.2, 1.12);
    group.add(boss);

    put(group, lib, pigeon, 1.55, 3.2, 1.42, 0.22, 0.1, 0.1, 0.2);
    put(group, lib, pigeon, 1.62, 3.28, 1.4, 0.08, 0.06, 0.08, 0.15);
    put(group, lib, beak, 1.7, 3.3, 1.42, 0.06, 0.02, 0.02, 0.1);
    put(group, lib, pigeon, 1.48, 3.18, 1.5, 0.04, 0.08, 0.03, 0.1);

    return group;
  },
};
