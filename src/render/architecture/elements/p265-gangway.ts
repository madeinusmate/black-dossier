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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p265-gangway',
  name: 'Gangway',
  place: 'Hong Kong harbour',
  footprint: { w: 9.2, d: 3.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const deck = lib.standard('planks', { tint: '#7d684c', roughness: 0.9 });
    const worn = lib.standard('planks', { tint: '#5c4e3e', roughness: 0.94 });
    const concrete = lib.standard('concrete', { tint: '#6a6e6a', roughness: 0.9 });
    const steel = lib.color('#3e514c', { roughness: 0.48, metalness: 0.55 });
    const steelPale = lib.color('#6a7874', { roughness: 0.42, metalness: 0.5 });
    const rust = lib.color('#c45c2a', { roughness: 0.72, metalness: 0.4 });
    const rubber = lib.color('#1a1c1a', { roughness: 0.84 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.72,
      color: '#1c6b62',
      roughness: 0.14,
    }));

    addBox(lib, group, water, 2.3, 0, 0.2, 6.7, 0.07, 3.4, 1.2);
    addBox(lib, group, concrete, 0.08, 0.08, 0.25, 2.25, 0.16, 3.15, 0.7);
    for (let i = 0; i < 9; i++) {
      addBox(lib, group, i % 3 === 0 ? worn : deck, 0.15, 0.24, 0.32 + i * 0.32, 2.05, 0.08, 0.28, 0.5);
    }
    addBox(lib, group, rust, 1.7, 0.32, 1.15, 0.4, 0.04, 0.9, 0.3);

    addBox(lib, group, rubber, 1.82, 0.36, 0.95, 0.38, 0.1, 1.2, 0.25);
    addBox(lib, group, rubber, 1.9, 0.46, 0.98, 0.22, 0.08, 1.14, 0.2);
    const pin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8)), steel);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(2.02, 0.5, 1.52);
    group.add(pin);

    const ramp = new THREE.Group();
    ramp.position.set(2.08, 0.52, 1.5);
    ramp.rotation.z = 0.32;
    group.add(ramp);

    const put = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, 0.35)), mat);
      mesh.position.set(x, y, z);
      ramp.add(mesh);
    };

    put(steel, 2.8, 0.035, 0, 5.6, 0.07, 1.05);
    put(steelPale, 2.8, 0.07, 0.2, 5.4, 0.015, 0.08);
    put(rust, 4.4, 0.075, -0.28, 1.1, 0.02, 0.16);
    put(steel, 2.8, -0.05, 0.46, 5.4, 0.06, 0.05);
    put(steel, 2.8, -0.05, -0.46, 5.4, 0.06, 0.05);
    for (let i = 0; i < 6; i++) {
      const x = 0.4 + i * 1.0;
      put(steel, x, 0.48, 0.5, 0.04, 0.82, 0.04);
      put(steel, x, 0.48, -0.5, 0.04, 0.82, 0.04);
      put(i === 4 ? rust : steel, x, 0.04, 0, 0.04, 0.08, 0.9);
    }
    put(steelPale, 2.75, 0.9, 0.5, 5.2, 0.04, 0.04);
    put(steelPale, 2.75, 0.9, -0.5, 5.2, 0.04, 0.04);
    put(steel, 2.75, 0.48, 0.5, 5.2, 0.03, 0.03);
    put(steel, 2.75, 0.48, -0.5, 5.2, 0.03, 0.03);

    const axle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8)), steel);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(5.35, -0.16, 0);
    ramp.add(axle);
    for (const side of [-0.42, 0.42]) {
      const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 10)), rubber);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(5.35, -0.16, side);
      ramp.add(wheel);
      const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8)), steelPale);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(5.35, -0.16, side);
      ramp.add(hub);
    }

    return group;
  },
};
