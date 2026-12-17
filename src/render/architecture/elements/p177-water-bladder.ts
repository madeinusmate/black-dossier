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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p177-water-bladder',
  name: 'Water bladder',
  place: 'Syria pump station',
  footprint: { w: 7.2, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const dust = lib.color('#efe3c4', { roughness: 0.92 });
    const damp = lib.color('#b7a27a', { roughness: 0.9 });
    const olive = lib.color('#4a5230', { roughness: 0.72, metalness: 0.06 });
    const oliveDark = lib.color('#32381f', { roughness: 0.66, metalness: 0.08 });
    const valveMat = lib.color('#1a1c1e', { roughness: 0.4, metalness: 0.6 });
    const hoseMat = lib.color('#2c3420', { roughness: 0.58, metalness: 0.12 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 6.9, 0.05, 4.9, 0.85);

    const loaf = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 22, 14)), olive);
    loaf.scale.set(1.95, 0.42, 1.08);
    loaf.position.set(2.85, 0.48, 2.25);
    group.add(loaf);
    const sag = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 16, 12)), oliveDark);
    sag.scale.set(0.85, 0.28, 0.7);
    sag.position.set(3.85, 0.32, 2.45);
    group.add(sag);

    const flange = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 12)), oliveDark);
    flange.position.set(2.85, 0.9, 2.25);
    group.add(flange);
    const valve = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10)), valveMat);
    valve.position.set(2.85, 0.97, 2.25);
    group.add(valve);
    const handle = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.16, 0.03, 0.04)), valveMat);
    handle.position.set(2.85, 1.05, 2.25);
    group.add(handle);

    const drop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 8)), hoseMat);
    drop.position.set(3.55, 0.68, 2.25);
    drop.rotation.z = 0.7;
    group.add(drop);
    const run = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 8)), hoseMat);
    run.rotation.z = Math.PI / 2;
    run.position.set(4.45, 0.12, 2.25);
    group.add(run);
    const turn = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.042, 0.042, 1.25, 8)), hoseMat);
    turn.rotation.x = Math.PI / 2;
    turn.position.set(5.05, 0.1, 2.85);
    group.add(turn);

    addDiscRing(lib, group, damp, sand, 5.55, 3.45);
    addBox(lib, group, damp, 5.25, 0.05, 3.2, 0.7, 0.03, 0.55, 0.3);

    const specks: Array<[number, number, number, number]> = [
      [2.4, 0.82, 2.05, 0.14],
      [3.15, 0.86, 2.55, 0.18],
      [2.7, 0.88, 1.9, 0.1],
      [3.4, 0.72, 2.1, 0.12],
      [2.15, 0.7, 2.45, 0.11],
      [3.6, 0.55, 2.7, 0.13],
    ];
    specks.forEach(([x, y, z, s]) => {
      const speck = new THREE.Mesh(lib.track(new THREE.SphereGeometry(s, 8, 6)), dust);
      speck.scale.y = 0.45;
      speck.position.set(x, y, z);
      group.add(speck);
    });

    addBox(lib, group, dust, 1.4, 0.05, 3.5, 0.7, 0.02, 0.4, 0.2);
    addBox(lib, group, dust, 4.2, 0.05, 1.2, 0.5, 0.02, 0.35, 0.15);

    return group;
  },
};

const addDiscRing = (
  lib: MaterialLibrary,
  group: THREE.Group,
  damp: THREE.Material,
  sand: THREE.Material,
  x: number,
  z: number,
): void => {
  const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.55, 0.08, 6, 18)), sand);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(x, 0.1, z);
  group.add(rim);
  const pit = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.42, 0.48, 0.03, 16)), damp);
  pit.position.set(x, 0.06, z);
  group.add(pit);
};
