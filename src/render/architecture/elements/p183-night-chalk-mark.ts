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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p183-night-chalk-mark',
  name: 'Night chalk mark',
  place: 'Syria pump station',
  footprint: { w: 5.2, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const grey = lib.color('#8e9499', { roughness: 0.5, metalness: 0.48 });
    const greyDark = lib.color('#6a7076', { roughness: 0.55, metalness: 0.4 });
    const chalk = lib.color('#f7f4ea', { roughness: 0.92 });
    const concrete = lib.color('#b7b2a6', { roughness: 0.9 });
    const wet = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#7f98a4',
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.72,
      }),
    );

    addBox(lib, group, sand, 0.12, 0, 0.15, 4.95, 0.04, 3.1, 0.7);
    addBox(lib, group, concrete, 1.15, 0.04, 1.28, 0.35, 0.16, 0.42, 0.25);
    addBox(lib, group, concrete, 3.35, 0.04, 1.28, 0.38, 0.16, 0.42, 0.25);

    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.42, 0.42, 3.2, 18, 1, true)), grey);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(2.5, 0.62, 1.52);
    group.add(pipe);
    const ringGeo = lib.track(new THREE.TorusGeometry(0.42, 0.028, 6, 16));
    const ringL = new THREE.Mesh(ringGeo, greyDark);
    ringL.rotation.y = Math.PI / 2;
    ringL.position.set(0.92, 0.62, 1.52);
    group.add(ringL);
    const ringR = new THREE.Mesh(ringGeo, greyDark);
    ringR.rotation.y = Math.PI / 2;
    ringR.position.set(4.08, 0.62, 1.52);
    group.add(ringR);
    const joint = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.445, 0.03, 6, 16)), greyDark);
    joint.rotation.y = Math.PI / 2;
    joint.position.set(2.95, 0.62, 1.52);
    group.add(joint);

    const z = 1.95;
    addBox(lib, group, chalk, 1.62, 0.48, z, 0.04, 0.28, 0.02, 0.08);
    addBox(lib, group, chalk, 1.42, 0.62, z, 0.26, 0.04, 0.02, 0.08);
    addBox(lib, group, chalk, 1.42, 0.62, z, 0.04, 0.14, 0.02, 0.08);
    addBox(lib, group, chalk, 2.05, 0.6, z, 0.58, 0.035, 0.02, 0.08);
    const headUp = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.16, 0.035, 0.02)), chalk);
    headUp.position.set(2.68, 0.66, z + 0.01);
    headUp.rotation.z = 0.6;
    group.add(headUp);
    const headDn = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.16, 0.035, 0.02)), chalk);
    headDn.position.set(2.68, 0.56, z + 0.01);
    headDn.rotation.z = -0.6;
    group.add(headDn);

    const streak = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.03, 0.22, 0.015)), wet);
    streak.position.set(2.95, 0.58, 1.93);
    group.add(streak);
    const drip = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.02, 0.16, 0.02)), wet);
    drip.position.set(2.95, 0.12, 1.52);
    group.add(drip);
    const bead = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.035, 8, 6)), wet);
    bead.position.set(2.95, 0.05, 1.52);
    group.add(bead);
    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.14, 0.015, 12)), wet);
    puddle.position.set(2.95, 0.045, 1.55);
    group.add(puddle);

    return group;
  },
};
