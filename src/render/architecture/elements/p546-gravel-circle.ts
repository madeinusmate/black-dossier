import * as THREE from 'three';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p546-gravel-circle',
  name: 'Gravel circle',
  place: 'Panmunjom',
  footprint: { w: 8.4, d: 8.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const soil = lib.standard('dirt', { tint: '#3a2c22', roughness: 0.98 });
    const gravel = lib.standard('rock', { tint: '#ddd6c8', roughness: 0.97 });
    const worn = lib.standard('rock', { tint: '#cfc6b6', roughness: 0.94 });
    const line = lib.standard('dirt', { tint: '#5c4e42', roughness: 0.96 });
    const pebble = lib.standard('rock', { tint: '#b5aea2', roughness: 0.93 });

    const disk = (mat: THREE.Material, r: number, h: number, y: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 40)), mat);
      mesh.position.set(4.2, y, 4.2);
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    disk(soil, 3.72, 0.04, 0.02);
    disk(gravel, 3.3, 0.05, 0.055);
    disk(worn, 1.22, 0.014, 0.087);

    const groove = lib.track(worldUvBox(0.4, 0.01, 0.026, 0.2));
    const xAxis = new THREE.Vector3(1, 0, 0);
    const dir = new THREE.Vector3();
    const ring = (radius: number, count: number, a0: number, sweep: number): void => {
      for (let i = 0; i < count; i++) {
        const a = a0 + (sweep * i) / count;
        const mesh = new THREE.Mesh(groove, line);
        mesh.position.set(4.2 + Math.cos(a) * radius, 0.088, 4.2 + Math.sin(a) * radius);
        dir.set(-Math.sin(a), 0, Math.cos(a));
        mesh.quaternion.setFromUnitVectors(xAxis, dir);
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    };

    ring(2.18, 30, 0.04, Math.PI * 2);
    ring(2.76, 15, 0.4, Math.PI * 1.28);

    const stone = lib.track(worldUvBox(0.14, 0.06, 0.11, 0.1));
    const pebbles: Array<[number, number, number, number]> = [
      [6.45, 5.55, 1, 0.85],
      [2.25, 5.7, 0.75, 1.15],
      [6.15, 2.45, 0.9, 0.7],
      [2.7, 2.85, 0.7, 1],
      [5.05, 6.25, 0.85, 0.8],
    ];
    for (const [x, z, sx, sz] of pebbles) {
      const mesh = new THREE.Mesh(stone, pebble);
      mesh.position.set(x, 0.1, z);
      mesh.scale.set(sx, 1, sz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    return group;
  },
};
