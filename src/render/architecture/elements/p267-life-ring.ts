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
  tile = 0.25,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p267-life-ring',
  name: 'Life ring',
  place: 'Hong Kong harbour',
  footprint: { w: 1.7, d: 1.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#6e726e', roughness: 0.9 });
    const wet = lib.standard('concrete', { tint: '#4c5552', roughness: 0.74 });
    const post = lib.color('#d9d4c8', { roughness: 0.7 });
    const scuff = lib.color('#8d8880', { roughness: 0.85 });
    const cork = lib.color('#d06a38', { roughness: 0.82 });
    const fade = lib.color('#e4b08a', { roughness: 0.88 });
    const rope = lib.color('#f3f1ea', { roughness: 0.9 });
    const rust = lib.color('#b85a2e', { roughness: 0.75, metalness: 0.35 });
    const salt = lib.color('#e8e4da', { roughness: 0.92 });

    addBox(lib, group, concrete, 0.12, 0, 0.12, 1.4, 0.06, 1.1, 0.5);
    addBox(lib, group, wet, 0.35, 0.05, 0.28, 0.55, 0.02, 0.4, 0.3);
    addBox(lib, group, post, 0.58, 0.06, 0.4, 0.14, 1.42, 0.14, 0.2);
    addBox(lib, group, scuff, 0.56, 0.2, 0.38, 0.18, 0.35, 0.04, 0.15);
    addBox(lib, group, rust, 0.6, 0.06, 0.42, 0.1, 0.06, 0.1, 0.1);
    addBox(lib, group, salt, 0.6, 1.4, 0.42, 0.1, 0.04, 0.1, 0.1);
    addBox(lib, group, post, 0.54, 1.46, 0.36, 0.22, 0.04, 0.22, 0.15);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.058, 8, 16)), cork);
    ring.position.set(0.65, 1.12, 0.64);
    group.add(ring);
    const pale = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.02, 6, 12, Math.PI * 0.7)), fade);
    pale.position.set(0.65, 1.12, 0.66);
    pale.rotation.z = 0.4;
    group.add(pale);

    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.33, 0.016, 6, 14)), rope);
    coil.position.set(0.65, 1.08, 0.66);
    group.add(coil);
    addBox(lib, group, rope, 0.62, 0.72, 0.52, 0.035, 0.22, 0.035, 0.1);
    addBox(lib, group, rope, 0.66, 0.55, 0.5, 0.03, 0.16, 0.03, 0.1);
    addBox(lib, group, rope, 0.6, 0.42, 0.48, 0.045, 0.08, 0.04, 0.1);
    addBox(lib, group, rope, 0.78, 1.02, 0.62, 0.04, 0.04, 0.05, 0.08);
    addBox(lib, group, salt, 0.9, 1.05, 0.6, 0.06, 0.05, 0.03, 0.08);

    const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.01, 6, 8)), rust);
    hook.position.set(0.65, 1.42, 0.52);
    hook.rotation.x = Math.PI / 2;
    group.add(hook);

    return group;
  },
};
