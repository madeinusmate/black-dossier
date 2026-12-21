import * as THREE from 'three';
import { leafBlade } from '../leaves';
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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addFrond = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  cx: number,
  cy: number,
  cz: number,
  ang: number,
  len: number,
  droop: number,
  width: number,
): void => {
  const leaf = new THREE.Mesh(lib.track(leafBlade(len, width * 1.4, len * Math.sin(droop), true)), mat);
  leaf.position.set(cx, cy, cz);
  leaf.rotation.y = ang;
  group.add(leaf);
};

export const element: ArchitectureElement = {
  id: 'p561-royal-palm',
  name: 'Royal palm',
  place: 'Cuba cane',
  footprint: { w: 9.6, d: 9.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const earthDark = lib.color('#7a3424', { roughness: 0.97 });
    const shaft = lib.color('#928574', { roughness: 0.36, metalness: 0.02 });
    const shaftBright = lib.color('#3d9454', { roughness: 0.3, metalness: 0.02 });
    const ring = lib.color('#efeae0', { roughness: 0.62 });
    const frond = lib.color('#386334', { roughness: 0.84 });
    const frondDeep = lib.color('#234528', { roughness: 0.88 });

    addBox(lib, group, earth, 0.35, 0, 0.35, 8.9, 0.06, 8.9, 1.4);
    addBox(lib, group, earthDark, 2.4, 0.06, 2.2, 4.8, 0.03, 5.1, 1.1);

    const cx = 4.8;
    const cz = 4.8;
    const flare = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.5, 0.42, 12)), shaft);
    flare.position.set(cx, 0.21, cz);
    group.add(flare);

    const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.3, 7.55, 12)), shaft);
    trunk.position.set(cx, 0.42 + 3.775, cz);
    group.add(trunk);

    const pale = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12)), ring);
    pale.position.set(cx, 8.05, cz);
    group.add(pale);

    const crownshaft = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.34, 1.15, 12)), shaftBright);
    crownshaft.position.set(cx, 8.7, cz);
    group.add(crownshaft);

    for (let i = 0; i < 16; i++) {
      const radius = 0.31 - i * 0.005;
      const scar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius + 0.007, 0.045, 12)), ring);
      scar.position.set(cx, 0.65 + i * 0.47, cz);
      group.add(scar);
    }
    const crownY = 9.22;
    for (let i = 0; i < 8; i++) {
      addFrond(lib, group, frond, cx, crownY, cz, (i / 8) * Math.PI * 2, 2.15, 0.22, 0.42);
    }
    for (let i = 0; i < 10; i++) {
      addFrond(lib, group, i % 2 === 0 ? frondDeep : frond, cx, crownY - 0.08, cz, (i / 10) * Math.PI * 2 + 0.2, 2.55, 0.48, 0.58);
    }
    for (let i = 0; i < 5; i++) {
      addFrond(lib, group, frond, cx, crownY + 0.05, cz, (i / 5) * Math.PI * 2 + 0.4, 1.15, -0.35, 0.16);
    }

    return group;
  },
};
