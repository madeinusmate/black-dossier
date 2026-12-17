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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p384-searchlight-pair',
  name: 'Searchlight pair',
  place: 'Bornholmer',
  footprint: { w: 8.8, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.standard('concrete', { tint: '#2a2c30', roughness: 0.97, grayscale: true });
    const shoulder = lib.standard('concrete', { tint: '#9a968e', roughness: 0.95, grayscale: true });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const black = lib.color('#1a1c1e', { roughness: 0.5, metalness: 0.4 });
    const cable = lib.color('#141618', { roughness: 0.7, metalness: 0.15 });
    const lensMat = lib.color('#d6a62e', { roughness: 0.22, metalness: 0.12 });

    const south = new THREE.Mesh(lib.track(worldUvPlane(8.4, 1.15, 1.2)), shoulder);
    south.rotation.x = -Math.PI / 2;
    south.position.set(4.4, 0.008, 0.7);
    group.add(south);
    const road = new THREE.Mesh(lib.track(worldUvPlane(8.4, 2.15, 1.5)), asphalt);
    road.rotation.x = -Math.PI / 2;
    road.position.set(4.4, 0.01, 2.3);
    group.add(road);
    const north = new THREE.Mesh(lib.track(worldUvPlane(8.4, 1.05, 1.2)), shoulder);
    north.rotation.x = -Math.PI / 2;
    north.position.set(4.4, 0.008, 3.9);
    group.add(north);

    const housingGeo = lib.track(new THREE.CylinderGeometry(0.16, 0.18, 0.5, 12));
    const lensGeo = lib.track(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12));

    addBox(lib, group, concrete, 3.02, 0.01, 0.38, 0.36, 0.1, 0.36, 0.25);
    addBox(lib, group, black, 3.12, 0.1, 0.48, 0.16, 0.95, 0.16, 0.2);
    const southLamp = new THREE.Mesh(housingGeo, black);
    southLamp.rotation.x = Math.PI / 2 + 0.28;
    southLamp.position.set(3.2, 1.16, 0.95);
    group.add(southLamp);
    const southLens = new THREE.Mesh(lensGeo, lensMat);
    southLens.rotation.x = Math.PI / 2 + 0.28;
    southLens.position.set(3.2, 1.1, 1.2);
    group.add(southLens);
    addBox(lib, group, black, 3.02, 1.2, 1.02, 0.36, 0.06, 0.22, 0.15);

    addBox(lib, group, concrete, 5.42, 0.01, 3.82, 0.36, 0.1, 0.36, 0.25);
    addBox(lib, group, black, 5.52, 0.1, 3.92, 0.16, 0.95, 0.16, 0.2);
    const northLamp = new THREE.Mesh(housingGeo, black);
    northLamp.rotation.x = -Math.PI / 2 - 0.28;
    northLamp.position.set(5.6, 1.16, 3.62);
    group.add(northLamp);
    const northLens = new THREE.Mesh(lensGeo, lensMat);
    northLens.rotation.x = -Math.PI / 2 - 0.28;
    northLens.position.set(5.6, 1.1, 3.38);
    group.add(northLens);
    addBox(lib, group, black, 5.42, 1.2, 3.28, 0.36, 0.06, 0.22, 0.15);

    addBox(lib, group, cable, 3.16, 0.15, 0.52, 0.05, 0.9, 0.05, 0.1);
    addBox(lib, group, cable, 3.16, 0.04, 0.52, 1.16, 0.05, 0.05, 0.1);
    addBox(lib, group, cable, 4.28, 0.04, 0.52, 0.05, 0.05, 3.4, 0.1);
    addBox(lib, group, cable, 4.28, 0.04, 3.88, 1.3, 0.05, 0.05, 0.1);
    addBox(lib, group, cable, 5.54, 0.12, 3.9, 0.05, 0.92, 0.05, 0.1);

    return group;
  },
};
