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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p182-prayer-rug-and-stone',
  name: 'Prayer rug and stone',
  place: 'Syria pump station',
  footprint: { w: 5.2, d: 4.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirty = lib.color('#c4b48a', { roughness: 0.98 });
    const speck = lib.color('#8d7858', { roughness: 0.95 });
    const swept = lib.color('#efe0bc', { roughness: 0.92 });
    const field = lib.color('#9a5c58', { roughness: 0.9 });
    const border = lib.color('#5c3834', { roughness: 0.88 });
    const pale = lib.color('#cbb59a', { roughness: 0.86 });
    const stone = lib.color('#efe6d4', { roughness: 0.96 });
    const stoneShade = lib.color('#d5cbb6', { roughness: 0.94 });

    addBox(lib, group, dirty, 0.12, 0, 0.12, 4.95, 0.04, 4.15, 0.75);
    addBox(lib, group, swept, 1.3, 0.045, 0.65, 2.6, 0.025, 3.05, 0.45);

    const rx = 1.8;
    const rz = 1.15;
    const rw = 1.55;
    const rd = 2.15;
    addBox(lib, group, field, rx, 0.08, rz, rw, 0.02, rd, 0.3);
    addBox(lib, group, border, rx, 0.1, rz, rw, 0.02, 0.08, 0.15);
    addBox(lib, group, border, rx, 0.1, rz + rd - 0.08, rw, 0.02, 0.08, 0.15);
    addBox(lib, group, border, rx, 0.1, rz, 0.08, 0.02, rd, 0.15);
    addBox(lib, group, border, rx + rw - 0.08, 0.1, rz, 0.08, 0.02, rd, 0.15);
    addBox(lib, group, pale, rx + 0.16, 0.12, rz + 0.18, rw - 0.32, 0.02, 0.06, 0.1);
    addBox(lib, group, pale, rx + 0.55, 0.12, rz + 0.7, 0.45, 0.02, 0.9, 0.15);
    addBox(lib, group, pale, rx + 0.62, 0.125, rz + rd - 0.55, 0.3, 0.02, 0.08, 0.1);
    addBox(lib, group, pale, rx + 0.7, 0.125, rz + rd - 0.42, 0.16, 0.02, 0.16, 0.1);

    const marker = new THREE.Mesh(lib.track(worldUvBox(0.32, 0.5, 0.12, 0.2)), stone);
    marker.position.set(2.45, 0.32, 3.42);
    marker.rotation.z = 0.05;
    group.add(marker);
    addBox(lib, group, stoneShade, 2.22, 0.08, 3.32, 0.42, 0.08, 0.22, 0.15);

    addBox(lib, group, speck, 0.4, 0.04, 0.45, 0.35, 0.03, 0.22, 0.12);
    addBox(lib, group, speck, 4.3, 0.04, 1.4, 0.28, 0.025, 0.4, 0.1);
    addBox(lib, group, speck, 0.55, 0.04, 3.4, 0.45, 0.02, 0.3, 0.12);
    const pebble = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.06, 6, 5)), stoneShade);
    pebble.position.set(4.55, 0.08, 3.6);
    pebble.scale.set(1.3, 0.7, 1);
    group.add(pebble);

    return group;
  },
};
