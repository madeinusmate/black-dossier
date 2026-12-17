import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p383-west-phone-box',
  name: 'West phone box',
  place: 'Bornholmer',
  footprint: { w: 2.8, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const paving = lib.standard('concrete', { tint: '#b7b2a8', roughness: 0.92, grayscale: true });
    const joint = lib.standard('concrete', { tint: '#8a8680', roughness: 0.96 });
    const red = lib.color('#c8102e', { roughness: 0.46 });
    const redDark = lib.color('#8e1020', { roughness: 0.55 });
    const paper = lib.color('#efe6c8', { roughness: 0.75 });
    const bulb = lib.color('#fff1cc', { roughness: 0.35, emissive: '#ffd98a', emissiveIntensity: 0.55 });
    const black = lib.color('#1c1e20', { roughness: 0.5, metalness: 0.4 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#c5d4d0',
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    }));

    const pad = new THREE.Mesh(lib.track(worldUvPlane(2.5, 2.3, 0.7)), paving);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.4, 0.008, 1.3);
    group.add(pad);
    addBox(lib, group, joint, 0.2, 0.012, 1.15, 2.4, 0.02, 0.04, 0.2);
    addBox(lib, group, joint, 1.35, 0.012, 0.2, 0.04, 0.02, 2.2, 0.2);

    addBox(lib, group, redDark, 0.9, 0.02, 0.76, 0.96, 0.1, 0.96, 0.3);

    const posts: Array<[number, number]> = [
      [0.96, 0.82],
      [1.74, 0.82],
      [0.96, 1.6],
      [1.74, 1.6],
    ];
    for (const [x, z] of posts) {
      addBox(lib, group, red, x, 0.12, z, 0.07, 1.98, 0.07, 0.2);
    }
    addBox(lib, group, red, 0.96, 1.95, 0.82, 0.85, 0.08, 0.07, 0.2);
    addBox(lib, group, red, 0.96, 1.95, 1.6, 0.85, 0.08, 0.07, 0.2);
    addBox(lib, group, red, 0.96, 1.95, 0.82, 0.07, 0.08, 0.85, 0.2);
    addBox(lib, group, red, 1.74, 1.95, 0.82, 0.07, 0.08, 0.85, 0.2);
    addBox(lib, group, red, 0.96, 1.05, 0.82, 0.85, 0.05, 0.07, 0.15);
    addBox(lib, group, red, 0.96, 1.05, 1.6, 0.85, 0.05, 0.07, 0.15);
    addBox(lib, group, red, 1.74, 1.05, 0.89, 0.07, 0.05, 0.71, 0.15);

    addBox(lib, group, glass, 1.05, 1.15, 1.62, 0.66, 0.72, 0.02, 0.2);
    addBox(lib, group, glass, 1.05, 0.28, 1.62, 0.66, 0.7, 0.02, 0.2);
    addBox(lib, group, glass, 0.98, 0.28, 0.92, 0.025, 1.6, 0.64, 0.2);
    addBox(lib, group, glass, 1.76, 0.28, 0.92, 0.025, 1.6, 0.64, 0.2);

    const door = new THREE.Group();
    door.position.set(1.03, 0, 0.8);
    door.rotation.y = 0.42;
    addBox(lib, door, red, 0, 0.14, -0.03, 0.62, 1.82, 0.045, 0.2);
    addBox(lib, door, glass, 0.08, 0.4, -0.04, 0.46, 1.15, 0.02, 0.15);
    addBox(lib, door, black, 0.5, 0.9, -0.06, 0.03, 0.22, 0.03, 0.1);
    group.add(door);

    addBox(lib, group, red, 0.88, 2.08, 0.74, 1.0, 0.08, 1.0, 0.25);
    const crown = new THREE.Mesh(
      lib.track(new THREE.SphereGeometry(0.52, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.3)),
      red,
    );
    crown.position.set(1.38, 1.84, 1.24);
    group.add(crown);

    addBox(lib, group, paper, 1.2, 1.35, 1.48, 0.28, 0.22, 0.02, 0.1);
    addBox(lib, group, paper, 1.28, 1.28, 1.49, 0.12, 0.08, 0.02, 0.08);
    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.045, 8, 6)), bulb);
    lamp.position.set(1.38, 1.9, 1.22);
    group.add(lamp);
    const cord = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6)), black);
    cord.position.set(1.38, 2.0, 1.22);
    group.add(cord);

    return group;
  },
};
