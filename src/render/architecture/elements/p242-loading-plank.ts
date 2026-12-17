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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p242-loading-plank',
  name: 'Loading plank',
  place: 'Hong Kong harbour',
  footprint: { w: 6.8, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5e6562', roughness: 0.95 });
    const wet = lib.standard('concrete', { tint: '#3c4643', roughness: 0.62, metalness: 0.08 });
    const timber = lib.standard('planks', { tint: '#b89058', roughness: 0.84 });
    const dark = lib.standard('planks', { tint: '#6e4e32', roughness: 0.88 });
    const rope = lib.color('#cbb58a', { roughness: 0.9 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.76, metalness: 0.32 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#1a4338',
      roughness: 0.16,
      metalness: 0.18,
      transparent: true,
      opacity: 0.9,
    }));

    const harbour = new THREE.Mesh(lib.track(worldUvPlane(5.3, 2.9, 1.1)), water);
    harbour.rotation.x = -Math.PI / 2;
    harbour.position.set(4.0, 0.08, 1.7);
    group.add(harbour);

    addBox(lib, group, concrete, 0.2, 0, 0.75, 1.25, 1.06, 1.6, 0.45);
    addBox(lib, group, wet, 0.35, 1.06, 0.9, 0.95, 0.03, 1.25, 0.3);
    addBox(lib, group, rust, 0.4, 0, 0.85, 0.16, 1.12, 0.16, 0.12);
    addBox(lib, group, timber, 5.62, 0, 1.22, 0.18, 0.4, 0.2, 0.15);

    const run = 4.7;
    const drop = 0.72;
    const angle = Math.atan2(drop, run);
    const len = Math.hypot(run, drop);
    const slope = new THREE.Group();
    slope.position.set(3.5, 0.66, 1.55);
    slope.rotation.z = -angle;
    group.add(slope);

    const plank = new THREE.Mesh(lib.track(worldUvBox(len, 0.12, 0.76, 0.4)), timber);
    slope.add(plank);
    for (let i = 0; i < 6; i++) {
      const batten = new THREE.Mesh(lib.track(worldUvBox(0.07, 0.03, 0.76, 0.15)), dark);
      batten.position.set(-2.0 + i * 0.8, 0.075, 0);
      slope.add(batten);
    }
    for (let i = 0; i < 4; i++) {
      const post = new THREE.Mesh(lib.track(worldUvBox(0.04, 0.46, 0.04, 0.1)), dark);
      post.position.set(-1.7 + i * 1.15, 0.3, 0.32);
      slope.add(post);
    }
    const rail = new THREE.Mesh(lib.track(worldUvBox(4.05, 0.025, 0.025, 0.15)), rope);
    rail.position.set(0.05, 0.52, 0.32);
    slope.add(rail);
    const rail2 = new THREE.Mesh(lib.track(worldUvBox(4.05, 0.018, 0.018, 0.12)), rope);
    rail2.position.set(0.05, 0.4, 0.32);
    slope.add(rail2);

    return group;
  },
};
