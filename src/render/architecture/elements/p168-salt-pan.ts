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
  tile = 0.8,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p168-salt-pan',
  name: 'Salt pan',
  place: 'Syria pump station',
  footprint: { w: 13, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e0cfae', roughness: 0.97 });
    const track = lib.color('#c4a882', { roughness: 0.94 });
    const rut = lib.color('#8f7048', { roughness: 0.9 });
    const salt = lib.color('#f4f1e6', { roughness: 0.62 });
    const saltRim = lib.color('#fbf8f0', { roughness: 0.5 });
    const crack = lib.color('#6e685c', { roughness: 0.9 });
    const damp = lib.color('#b7b2a4', { roughness: 0.78 });
    const boot = lib.color('#5c574e', { roughness: 0.85 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(12.6, 11.6, 2.2)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(6.5, 0.008, 6.0);
    group.add(ground);

    addBox(lib, group, track, 0.3, 0.02, 0.2, 1.7, 0.04, 10.4, 1.2);
    addBox(lib, group, rut, 0.55, 0.055, 0.3, 0.16, 0.02, 10.1, 0.6);
    addBox(lib, group, rut, 1.45, 0.055, 0.3, 0.14, 0.02, 10.1, 0.6);
    addBox(lib, group, track, 0.35, 0.03, 10.2, 12.15, 0.045, 1.4, 1.2);
    addBox(lib, group, rut, 0.6, 0.07, 10.45, 11.5, 0.02, 0.14, 0.6);
    addBox(lib, group, rut, 0.6, 0.07, 11.15, 11.5, 0.02, 0.12, 0.6);
    addBox(lib, group, track, 10.75, 0.025, 8.15, 1.85, 0.04, 2.35, 1);
    addBox(lib, group, rut, 11.05, 0.06, 8.3, 0.14, 0.02, 2.05, 0.5);
    addBox(lib, group, rut, 12.05, 0.06, 8.3, 0.12, 0.02, 2.05, 0.5);

    addBox(lib, group, salt, 2.5, 0.03, 2.0, 8.0, 0.055, 8.0, 1.4);
    addBox(lib, group, saltRim, 2.5, 0.08, 2.0, 8.0, 0.02, 0.08, 0.4);
    addBox(lib, group, saltRim, 2.5, 0.08, 9.92, 8.0, 0.02, 0.08, 0.4);
    addBox(lib, group, saltRim, 2.5, 0.08, 2.0, 0.08, 0.02, 8.0, 0.4);
    addBox(lib, group, saltRim, 10.42, 0.08, 2.0, 0.08, 0.02, 8.0, 0.4);

    addBox(lib, group, crack, 3.1, 0.085, 2.4, 0.035, 0.02, 5.6, 0.3);
    addBox(lib, group, crack, 4.6, 0.085, 3.2, 0.03, 0.02, 4.8, 0.3);
    addBox(lib, group, crack, 6.4, 0.085, 2.3, 0.03, 0.02, 6.9, 0.3);
    addBox(lib, group, crack, 8.2, 0.085, 3.6, 0.028, 0.02, 4.4, 0.3);
    addBox(lib, group, crack, 3.0, 0.086, 4.1, 4.2, 0.02, 0.03, 0.3);
    addBox(lib, group, crack, 4.8, 0.086, 6.3, 4.6, 0.02, 0.028, 0.3);
    addBox(lib, group, crack, 3.4, 0.086, 8.1, 5.5, 0.02, 0.03, 0.3);
    addBox(lib, group, crack, 5.5, 0.087, 3.4, 2.4, 0.02, 0.025, 0.2);
    addBox(lib, group, crack, 7.1, 0.087, 5.2, 1.8, 0.02, 0.025, 0.2);

    addBox(lib, group, damp, 4.9, 0.09, 4.5, 3.3, 0.025, 2.7, 0.6);
    addBox(lib, group, damp, 5.4, 0.1, 5.0, 2.1, 0.02, 1.6, 0.4);

    addBox(lib, group, boot, 8.55, 0.1, 3.15, 0.28, 0.02, 0.1, 0.15);
    addBox(lib, group, boot, 8.84, 0.105, 3.17, 0.09, 0.02, 0.08, 0.1);

    return group;
  },
};
