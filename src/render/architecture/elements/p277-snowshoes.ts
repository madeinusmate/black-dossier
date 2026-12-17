import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 0.8,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const logX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  len: number,
  r: number,
  x: number,
  y: number,
  z: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set(x + len / 2, y, z);
  group.add(mesh);
};

const oval = (
  lib: MaterialLibrary,
  parent: THREE.Group,
  mat: THREE.Material,
  rx: number,
  ry: number,
  tube: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1, tube, 6, 20)), mat);
  mesh.scale.set(rx, ry, 1);
  parent.add(mesh);
};

const shoe = (
  lib: MaterialLibrary,
  group: THREE.Group,
  frame: THREE.Material,
  hide: THREE.Material,
  x: number,
  y: number,
  z: number,
  tilt: number,
): void => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.z = tilt;
  oval(lib, g, frame, 0.28, 0.5, 0.016);
  for (let i = 0; i < 5; i++) {
    const web = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.012, 0.012, 0.2)), hide);
    web.position.set(0, -0.32 + i * 0.16, 0.01);
    g.add(web);
  }
  for (let i = 0; i < 3; i++) {
    const web = new THREE.Mesh(lib.track(worldUvBox(0.012, 0.78, 0.01, 0.2)), hide);
    web.position.set(-0.12 + i * 0.12, 0, 0.012);
    g.add(web);
  }
  const binding = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.06, 0.02, 0.15)), hide);
  binding.position.set(0, -0.02, 0.02);
  g.add(binding);
  group.add(g);
};

export const element: ArchitectureElement = {
  id: 'p277-snowshoes',
  name: 'Snowshoes',
  place: 'Arctic station',
  footprint: { w: 2.6, d: 1.35 },
  build: (lib) => {
    const group = new THREE.Group();
    const logs = lib.standard('planks', { tint: '#3a291c', roughness: 0.95 });
    const dark = lib.standard('planks', { tint: '#24180f', roughness: 0.97 });
    const ash = lib.standard('planks', { tint: '#d7c4a4', roughness: 0.8 });
    const hide = lib.color('#c4ae8c', { roughness: 0.9 });
    const gut = lib.color('#b9a27c', { roughness: 0.72 });
    const pegMat = lib.standard('planks', { tint: '#6b5038', roughness: 0.9 });
    const snow = lib.standard('snow', { roughness: 0.92 });
    const shade = lib.standard('snow', { tint: '#c9d6e4', roughness: 0.95 });

    for (let i = 0; i < 7; i++) {
      logX(lib, group, i % 2 === 0 ? logs : dark, 2.2, 0.08, 0.2, 0.18 + i * 0.18, 0.22);
    }
    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.02, 0.22, 6)), pegMat);
    peg.rotation.x = Math.PI / 2;
    peg.position.set(2.15, 0.72, 0.36);
    group.add(peg);

    shoe(lib, group, ash, hide, 0.78, 1.15, 0.4, 0.08);
    shoe(lib, group, ash, hide, 1.55, 1.12, 0.43, -0.06);

    const coil = new THREE.Group();
    coil.position.set(2.05, 0.48, 0.48);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07 + i * 0.025, 0.01, 5, 12)), gut);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = i * 0.012;
      coil.add(ring);
    }
    group.add(coil);
    box(lib, group, gut, 0.08, 0.012, 0.16, 1.92, 0.5, 0.42, 0.2);

    box(lib, group, snow, 0.7, 0.12, 0.36, 0.15, 0, 0.85, 0.7);
    box(lib, group, shade, 0.45, 0.18, 0.24, 1.15, 0, 0.95, 0.6);
    box(lib, group, snow, 0.55, 0.08, 0.3, 1.85, 0, 0.78, 0.6);
    box(lib, group, shade, 0.28, 0.1, 0.16, 0.4, 0.08, 1.05, 0.4);
    box(lib, group, snow, 0.22, 0.14, 0.2, 2.15, 0, 1.0, 0.5);

    return group;
  },
};
