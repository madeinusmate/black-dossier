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
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p554-coffee-urn',
  name: 'Coffee urn',
  place: 'Panmunjom',
  footprint: { w: 2.4, d: 1.9 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#6a4e38', roughness: 0.98 });
    const timber = lib.standard('planks', { tint: '#7a5c40', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#4e3828', roughness: 0.92 });
    const steel = lib.color('#c5cacf', { roughness: 0.32, metalness: 0.72 });
    const steelDark = lib.color('#8a9096', { roughness: 0.4, metalness: 0.6 });
    const enamel = lib.color('#f7f4ee', { roughness: 0.35, metalness: 0.12 });
    const rim = lib.color('#2a4e86', { roughness: 0.32, metalness: 0.2 });
    const coffee = lib.color('#3a2418', { roughness: 0.7 });

    addBox(lib, group, dirt, 0, 0, 0, 2.4, 0.03, 1.9, 0.6);

    addBox(lib, group, timberDark, 0.2, 0.03, 0.22, 0.7, 0.04, 0.52, 0.25);
    addBox(lib, group, timber, 0.2, 0.07, 0.22, 0.04, 0.26, 0.04, 0.12);
    addBox(lib, group, timber, 0.86, 0.07, 0.22, 0.04, 0.26, 0.04, 0.12);
    addBox(lib, group, timber, 0.2, 0.07, 0.7, 0.04, 0.26, 0.04, 0.12);
    addBox(lib, group, timber, 0.86, 0.07, 0.7, 0.04, 0.26, 0.04, 0.12);
    addBox(lib, group, timber, 0.24, 0.12, 0.22, 0.62, 0.03, 0.04, 0.15);
    addBox(lib, group, timber, 0.24, 0.24, 0.22, 0.62, 0.03, 0.04, 0.15);
    addBox(lib, group, timber, 0.24, 0.12, 0.7, 0.62, 0.03, 0.04, 0.15);
    addBox(lib, group, timber, 0.24, 0.24, 0.7, 0.62, 0.03, 0.04, 0.15);
    addBox(lib, group, timberDark, 0.2, 0.28, 0.22, 0.7, 0.035, 0.52, 0.2);

    const urn = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.19, 0.2, 0.96, 16)), steel);
    urn.position.set(1.52, 0.58, 0.78);
    urn.castShadow = true;
    urn.receiveShadow = true;
    group.add(urn);
    const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.205, 0.205, 0.04, 16)), steelDark);
    band.position.set(1.52, 0.72, 0.78);
    group.add(band);
    const lid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 16)), steelDark);
    lid.position.set(1.52, 1.08, 0.78);
    lid.castShadow = true;
    group.add(lid);
    const knob = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.028, 8, 6)), steel);
    knob.position.set(1.52, 1.12, 0.78);
    group.add(knob);
    const handle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.012, 6, 12)), steelDark);
    handle.position.set(1.7, 0.7, 0.78);
    handle.castShadow = true;
    group.add(handle);

    for (const [fx, fz] of [
      [1.38, 0.64],
      [1.66, 0.64],
      [1.52, 0.92],
    ] as const) {
      addBox(lib, group, steelDark, fx - 0.03, 0.03, fz - 0.03, 0.06, 0.08, 0.06, 0.08);
    }

    addBox(lib, group, steelDark, 1.44, 0.32, 0.96, 0.14, 0.05, 0.1, 0.08);
    addBox(lib, group, steel, 1.48, 0.28, 1.04, 0.04, 0.08, 0.04, 0.05);
    addBox(lib, group, coffee, 1.42, 0.03, 0.98, 0.16, 0.008, 0.22, 0.1);

    const cupGeo = lib.track(new THREE.CylinderGeometry(0.046, 0.04, 0.05, 10));
    const rimGeo = lib.track(new THREE.CylinderGeometry(0.048, 0.048, 0.008, 10));
    for (let i = 0; i < 6; i++) {
      const cup = new THREE.Mesh(cupGeo, enamel);
      cup.position.set(0.42, 0.055 + i * 0.048, 1.28);
      cup.castShadow = true;
      group.add(cup);
      const lip = new THREE.Mesh(rimGeo, rim);
      lip.position.set(0.42, 0.076 + i * 0.048, 1.28);
      group.add(lip);
    }
    for (let i = 0; i < 2; i++) {
      const cup = new THREE.Mesh(cupGeo, enamel);
      cup.position.set(0.48 + i * 0.12, 0.34, 0.46);
      cup.castShadow = true;
      group.add(cup);
      const lip = new THREE.Mesh(rimGeo, rim);
      lip.position.set(0.48 + i * 0.12, 0.36, 0.46);
      group.add(lip);
    }

    const tipped = new THREE.Mesh(cupGeo, enamel);
    tipped.position.set(0.95, 0.05, 1.45);
    tipped.rotation.z = Math.PI / 2;
    tipped.castShadow = true;
    group.add(tipped);
    const tippedRim = new THREE.Mesh(rimGeo, rim);
    tippedRim.position.set(1.02, 0.05, 1.45);
    tippedRim.rotation.z = Math.PI / 2;
    group.add(tippedRim);
    addBox(lib, group, steel, 1.05, 0.035, 1.55, 0.16, 0.008, 0.012, 0.05);

    return group;
  },
};
