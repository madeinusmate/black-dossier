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
  id: 'p571-molasses-tank',
  name: 'Molasses tank',
  place: 'Cuba cane',
  footprint: { w: 5.4, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const steel = lib.standard('corrugated', { tint: '#9aa19a', roughness: 0.42, metalness: 0.46 });
    const steelDark = lib.color('#5e6560', { roughness: 0.4, metalness: 0.5 });
    const timber = lib.color('#6a4a30', { roughness: 0.9 });
    const tear = lib.color('#140e0c', { roughness: 0.22, metalness: 0.08 });
    const pad = lib.color('#1a100c', { roughness: 0.18, metalness: 0.12 });

    addBox(lib, group, earth, 0.12, 0, 0.12, 5.15, 0.05, 3.25, 1.1);

    const cradle = (cx: number): void => {
      addBox(lib, group, timber, cx - 0.16, 0.05, 1.15, 0.1, 0.42, 0.32, 0.25);
      addBox(lib, group, timber, cx - 0.16, 0.05, 2.15, 0.1, 0.42, 0.32, 0.25);
      addBox(lib, group, timber, cx - 0.2, 0.32, 1.4, 0.18, 0.08, 0.85, 0.25);
    };
    cradle(1.95);
    cradle(3.45);

    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.6, 0.6, 2.5, 16)), steel);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(2.7, 1.0, 1.82);
    group.add(tank);
    for (const x of [1.85, 3.5]) {
      const hoop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.63, 0.63, 0.06, 16)), steelDark);
      hoop.rotation.z = Math.PI / 2;
      hoop.position.set(x, 1.0, 1.82);
      group.add(hoop);
    }
    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 8)), steelDark);
    cap.position.set(2.7, 1.63, 1.82);
    group.add(cap);

    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 8)), steelDark);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(4.06, 0.72, 1.82);
    group.add(pipe);
    const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 10)), steel);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(4.18, 0.72, 1.82);
    group.add(wheel);
    addBox(lib, group, steelDark, 4.16, 0.6, 1.79, 0.03, 0.24, 0.03, 0.1);
    addBox(lib, group, steelDark, 4.16, 0.69, 1.7, 0.03, 0.03, 0.24, 0.1);

    addBox(lib, group, tear, 3.12, 0.55, 1.18, 0.07, 0.5, 0.035, 0.1);
    addBox(lib, group, tear, 3.13, 0.28, 1.17, 0.05, 0.28, 0.03, 0.1);
    const drop = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.07, 0.2, 8)), tear);
    drop.rotation.z = Math.PI;
    drop.position.set(3.15, 0.16, 1.16);
    group.add(drop);
    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.32, 0.025, 10)), pad);
    puddle.position.set(3.18, 0.07, 1.05);
    group.add(puddle);
    addBox(lib, group, pad, 2.9, 0.055, 0.78, 0.6, 0.02, 0.42, 0.2);

    return group;
  },
};
