import * as THREE from 'three';
import { finishWall } from '../masonry';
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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p341-fresco-patch',
  name: 'Fresco patch',
  place: 'Venice',
  front: '-z',
  footprint: { w: 5.6, d: 1.3 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p341-fresco-patch';
    const brick = lib.standard('brick', { tint: '#a34838', roughness: 0.95 });
    const bare = lib.standard('plaster', { tint: '#cfc4b0', roughness: 0.94 });
    const ground = lib.color('#c4a36a', { roughness: 0.92 });
    const groundLost = lib.color('#b08958', { roughness: 0.94 });
    const robe = lib.color('#7f93aa', { roughness: 0.88 });
    const robeFade = lib.color('#9aabbc', { roughness: 0.9 });
    const skin = lib.color('#d2b394', { roughness: 0.86 });
    const ochre = lib.color('#c48a48', { roughness: 0.9 });

    put(group, lib, brick, 0.15, 0, 0.45, 5.3, 3.35, 0.42, 0.32);
    put(group, lib, bare, 0.35, 0.2, 0.32, 1.1, 2.4, 0.08, 0.4);
    put(group, lib, bare, 3.9, 0.35, 0.34, 1.25, 2.15, 0.07, 0.4);
    put(group, lib, bare, 1.5, 0.4, 0.3, 2.5, 2.35, 0.08, 0.4);
    put(group, lib, bare, 1.2, 2.5, 0.32, 0.55, 0.4, 0.06, 0.25);
    put(group, lib, bare, 3.7, 1.9, 0.33, 0.4, 0.55, 0.05, 0.2);

    put(group, lib, ground, 1.7, 1.05, 0.28, 1.7, 1.45, 0.04, 0.3);
    put(group, lib, groundLost, 1.45, 1.35, 0.27, 0.28, 0.55, 0.035, 0.2);
    put(group, lib, ground, 3.3, 1.4, 0.27, 0.42, 0.7, 0.035, 0.2);
    put(group, lib, groundLost, 2.05, 2.4, 0.27, 0.85, 0.28, 0.035, 0.18);
    put(group, lib, ground, 1.55, 0.85, 0.29, 0.35, 0.22, 0.03, 0.15);

    put(group, lib, robe, 2.05, 1.2, 0.26, 0.42, 0.95, 0.04, 0.25);
    put(group, lib, robeFade, 2.4, 1.45, 0.25, 0.16, 0.55, 0.035, 0.15);
    const head = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 10)), skin);
    head.rotation.x = Math.PI / 2;
    head.position.set(2.22, 2.22, 0.27);
    group.add(head);
    put(group, lib, robeFade, 1.92, 1.85, 0.25, 0.18, 0.08, 0.03, 0.1);

    put(group, lib, ochre, 2.85, 1.25, 0.26, 0.32, 0.72, 0.035, 0.2);
    const headB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 10)), skin);
    headB.rotation.x = Math.PI / 2;
    headB.position.set(2.98, 2.02, 0.27);
    group.add(headB);
    put(group, lib, ochre, 3.12, 1.4, 0.26, 0.1, 0.28, 0.03, 0.12);

    put(group, lib, robeFade, 3.55, 1.7, 0.3, 0.16, 0.22, 0.03, 0.12);
    put(group, lib, groundLost, 1.25, 1.7, 0.3, 0.14, 0.2, 0.03, 0.1);
    put(group, lib, brick, 4.4, 1.2, 0.38, 0.55, 0.9, 0.06, 0.25);
    put(group, lib, brick, 0.4, 1.5, 0.4, 0.4, 0.7, 0.05, 0.2);

    finishWall(group, lib, 'istrian', 0.15, 0.45, 5.3, 3.35, 0.42);
    return group;
  },
};
