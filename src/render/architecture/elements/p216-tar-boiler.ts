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
  id: 'p216-tar-boiler',
  name: 'Tar boiler',
  place: 'East Berlin',
  footprint: { w: 3.6, d: 2.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8d8982', roughness: 0.96 });
    const soot = lib.color('#1a1816', { roughness: 0.95, metalness: 0.15 });
    const kettle = lib.color('#2a2c2e', { roughness: 0.55, metalness: 0.45 });
    const tar = lib.color('#0e0c0a', { roughness: 0.22, metalness: 0.08 });
    const fire = lib.color('#c45a28', { roughness: 0.6, emissive: '#e07030', emissiveIntensity: 0.45 });
    const wood = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const spoke = lib.color('#c8ccd0', { roughness: 0.3, metalness: 0.7 });
    const rubber = lib.color('#151515', { roughness: 0.9 });

    addBox(lib, group, sett, 0.08, 0, 0.08, 3.4, 0.05, 2.2, 0.7);
    addBox(lib, group, tar, 1.3, 0.05, 0.85, 0.7, 0.02, 0.45, 0.2);
    addBox(lib, group, tar, 1.7, 0.05, 1.35, 0.35, 0.015, 0.55, 0.15);
    addBox(lib, group, tar, 0.9, 0.055, 1.1, 0.22, 0.012, 0.18, 0.1);

    addBox(lib, group, soot, 0.85, 0.18, 0.7, 1.15, 0.45, 0.85, 0.4);
    addBox(lib, group, fire, 1.05, 0.28, 0.9, 0.55, 0.12, 0.45, 0.2);
    const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.48, 0.42, 0.7, 12)), kettle);
    body.position.set(1.45, 0.95, 1.15);
    group.add(body);
    const lid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.48, 0.08, 12)), soot);
    lid.position.set(1.45, 1.32, 1.15);
    group.add(lid);
    const stack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 8)), soot);
    stack.position.set(1.75, 1.15, 0.85);
    group.add(stack);
    addBox(lib, group, tar, 1.85, 0.7, 1.15, 0.08, 0.35, 0.06, 0.1);

    const ladle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6)), soot);
    ladle.position.set(2.15, 1.05, 1.35);
    ladle.rotation.z = 0.5;
    group.add(ladle);
    const cup = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 6, 5)), tar);
    cup.position.set(2.35, 0.78, 1.4);
    group.add(cup);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 10));
    for (const [x, z, block] of [[0.7, 0.65, true], [0.7, 1.6, false], [2.15, 0.65, false], [2.15, 1.65, false]] as const) {
      const y = block ? 0.38 : 0.32;
      const wheel = new THREE.Mesh(wheelGeo, rubber);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, y, z);
      group.add(wheel);
      for (let s = 0; s < 4; s++) {
        const bar = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.015, 0.22, 0.015)), spoke);
        bar.position.set(x, y, z);
        bar.rotation.z = (s * Math.PI) / 4;
        group.add(bar);
      }
    }
    addBox(lib, group, wood, 0.5, 0.05, 0.48, 0.4, 0.12, 0.28, 0.2);
    addBox(lib, group, soot, 0.55, 0.22, 0.7, 1.7, 0.06, 0.08, 0.15);
    addBox(lib, group, soot, 0.55, 0.22, 1.5, 1.7, 0.06, 0.08, 0.15);

    return group;
  },
};
