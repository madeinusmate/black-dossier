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
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p388-newspaper-sticks',
  name: 'Newspaper sticks',
  place: 'Vienna canal',
  footprint: { w: 4.8, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p388-newspaper-sticks';
    const plaster = lib.standard('plaster', { tint: '#e7e0d4', roughness: 0.92 });
    const stone = lib.standard('rock', { tint: '#d5cfc4', roughness: 0.86 });
    const door = lib.standard('planks', { tint: '#4a3428', roughness: 0.8 });
    const pale = lib.standard('planks', { tint: '#d7c4a2', roughness: 0.72 });
    const ink = lib.color('#2a2c30', { roughness: 0.8 });
    const band = lib.color('#1a1c1e', { roughness: 0.7 });
    const iron = lib.color('#1c1e22', { roughness: 0.45, metalness: 0.6 });
    const step = lib.standard('rock', { tint: '#c8c2b6', roughness: 0.84 });

    put(group, lib, stone, 0.15, 0, 0.2, 4.5, 0.08, 2.8, 0.7);
    put(group, lib, plaster, 0.2, 0, 0.25, 1.7, 2.85, 0.22, 1);
    put(group, lib, plaster, 3.15, 0, 0.25, 1.45, 2.85, 0.22, 1);
    put(group, lib, plaster, 1.9, 2.25, 0.25, 1.25, 0.6, 0.22, 0.8);
    put(group, lib, door, 1.98, 0.08, 0.42, 1.1, 2.12, 0.06, 0.6);
    put(group, lib, iron, 2.92, 1.05, 0.48, 0.06, 0.12, 0.04, 0.2);
    put(group, lib, step, 1.85, 0.08, 0.48, 1.35, 0.1, 0.55, 0.4);
    put(group, lib, plaster, 0.2, 0, 0.25, 0.16, 2.85, 2.6, 1);

    const pivotX = 3.55;
    const pivotY = 1.05;
    const pivotZ = 1.55;
    put(group, lib, iron, pivotX - 0.06, pivotY - 0.08, pivotZ - 0.08, 0.08, 0.16, 0.16, 0.2);

    const sticks = [
      { ang: -0.85, paper: '#f7f4ea' },
      { ang: -0.48, paper: '#efe8d4' },
      { ang: -0.12, paper: '#f3efe4' },
      { ang: 0.22, paper: '#e7e0d2' },
      { ang: 0.55, paper: '#f6f1e4' },
      { ang: 0.88, paper: '#ebe4d4' },
    ];
    sticks.forEach((stick, i) => {
      const len = 0.92;
      const dx = Math.cos(stick.ang) * len;
      const dy = Math.sin(stick.ang) * len * 0.55 + 0.35;
      const geo = lib.track(new THREE.CylinderGeometry(0.012, 0.014, len, 6));
      const mesh = new THREE.Mesh(geo, pale);
      const x1 = pivotX - 0.15 - dx;
      const y1 = pivotY + dy;
      mesh.position.set((pivotX + x1) / 2, (pivotY + y1) / 2, pivotZ + (i - 2.5) * 0.02);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3((x1 - pivotX) / len, (y1 - pivotY) / len, 0),
      );
      group.add(mesh);
      const sheet = lib.color(stick.paper, { roughness: 0.92 });
      const pw = 0.22;
      const ph = 0.32;
      const paperMesh = new THREE.Mesh(lib.track(worldUvBox(pw, ph, 0.008, 0.2)), sheet);
      paperMesh.position.set(x1 + 0.02, y1 - 0.02, pivotZ + (i - 2.5) * 0.02);
      paperMesh.rotation.z = stick.ang * 0.35;
      group.add(paperMesh);
      put(group, lib, ink, x1 - 0.04, y1 - 0.1, pivotZ + (i - 2.5) * 0.02, 0.12, 0.008, 0.006, 0.1);
    });

    const bandMesh = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.012, 6, 12)), band);
    bandMesh.position.set(pivotX - 0.08, pivotY + 0.04, pivotZ);
    bandMesh.rotation.y = Math.PI / 2;
    group.add(bandMesh);

    return group;
  },
};
