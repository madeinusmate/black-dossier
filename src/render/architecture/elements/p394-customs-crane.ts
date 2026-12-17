import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.6,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p394-customs-crane',
  name: 'Customs crane',
  place: 'Vienna canal',
  footprint: { w: 7.2, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p394-customs-crane';
    const stone = lib.standard('rock', { tint: '#d4cec2', roughness: 0.88 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.7 });
    const timber = lib.standard('planks', { tint: '#8a6844', roughness: 0.84 });
    const chain = lib.color('#6a7076', { roughness: 0.35, metalness: 0.8 });
    const wood = lib.standard('planks', { tint: '#5c4030', roughness: 0.8 });

    put(group, lib, stone, 0.2, 0, 0.25, 6.8, 0.28, 5.1, 0.9);
    put(group, lib, stone, 0.2, 0.28, 4.55, 6.8, 0.55, 0.7, 0.7);
    put(group, lib, iron, 1.35, 0.28, 1.7, 1.15, 0.1, 1.15, 0.3);

    const mast = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.1, 2.15, 8)), iron);
    mast.position.set(1.92, 1.4, 2.28);
    group.add(mast);
    put(group, lib, iron, 1.55, 2.45, 1.95, 0.75, 0.1, 0.7, 0.3);

    const jib = new THREE.Mesh(lib.track(worldUvBox(3.35, 0.1, 0.12, 0.5)), timber);
    jib.position.set(3.7, 2.72, 2.28);
    jib.rotation.z = 0.22;
    group.add(jib);
    const jibB = new THREE.Mesh(lib.track(worldUvBox(3.35, 0.1, 0.12, 0.5)), timber);
    jibB.position.set(3.7, 2.72, 2.55);
    jibB.rotation.z = 0.22;
    group.add(jibB);
    put(group, lib, timber, 2.05, 2.35, 2.2, 0.08, 0.35, 0.42, 0.3);
    put(group, lib, iron, 5.15, 3.0, 2.15, 0.28, 0.08, 0.5, 0.2);

    const stay = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.015, 0.015, 2.5, 5)), iron);
    stay.position.set(3.55, 2.15, 2.28);
    stay.rotation.z = -0.85;
    group.add(stay);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 10)), iron);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(1.55, 0.72, 2.28);
    group.add(drum);
    const handle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6)), iron);
    handle.position.set(1.28, 0.85, 2.28);
    group.add(handle);
    put(group, lib, wood, 1.15, 0.28, 2.05, 0.55, 0.08, 0.5, 0.3);

    const chainMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 1.85, 5)), chain);
    chainMesh.position.set(5.2, 2.05, 2.4);
    group.add(chainMesh);
    const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.016, 6, 10, Math.PI)), iron);
    hook.position.set(5.2, 1.05, 2.4);
    hook.rotation.z = Math.PI;
    group.add(hook);
    put(group, lib, iron, 5.14, 1.12, 2.36, 0.12, 0.06, 0.08, 0.15);

    return group;
  },
};
