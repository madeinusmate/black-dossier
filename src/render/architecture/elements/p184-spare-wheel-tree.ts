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

const hangTire = (
  lib: MaterialLibrary,
  group: THREE.Group,
  tire: THREE.Material,
  hub: THREE.Material,
  tireGeo: THREE.BufferGeometry,
  x: number,
  y: number,
  z: number,
  faceX: boolean,
): void => {
  const wheel = new THREE.Mesh(tireGeo, tire);
  const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 8)), hub);
  if (faceX) {
    wheel.rotation.y = Math.PI / 2;
    cap.rotation.z = Math.PI / 2;
  } else {
    cap.rotation.x = Math.PI / 2;
  }
  wheel.position.set(x, y, z);
  cap.position.set(x, y, z);
  group.add(wheel);
  group.add(cap);
};

export const element: ArchitectureElement = {
  id: 'p184-spare-wheel-tree',
  name: 'Spare wheel tree',
  place: 'Syria pump station',
  footprint: { w: 4.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const postMat = lib.color('#2a2118', { roughness: 0.7 });
    const rubber = lib.color('#1a1a1a', { roughness: 0.84, metalness: 0.08 });
    const hubMat = lib.color('#8a9096', { roughness: 0.35, metalness: 0.7 });
    const steel = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.6 });
    const grease = lib.color('#14110c', { roughness: 0.25, metalness: 0.15 });

    addBox(lib, group, sand, 0.12, 0, 0.12, 4.55, 0.04, 3.35, 0.7);
    const stain = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.55, 0.6, 0.015, 16)), grease);
    stain.position.set(1.9, 0.05, 1.75);
    group.add(stain);
    addBox(lib, group, grease, 2.3, 0.05, 1.4, 0.45, 0.02, 0.22, 0.1);

    addBox(lib, group, postMat, 1.78, 0.04, 1.62, 0.16, 1.6, 0.16, 0.2);
    const axle = lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6));
    const armFrontA = new THREE.Mesh(axle, steel);
    armFrontA.rotation.x = Math.PI / 2;
    armFrontA.position.set(1.86, 1.22, 1.95);
    group.add(armFrontA);
    const armFrontB = new THREE.Mesh(axle, steel);
    armFrontB.rotation.x = Math.PI / 2;
    armFrontB.position.set(1.86, 0.48, 1.95);
    group.add(armFrontB);
    const armSide = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 6)), steel);
    armSide.rotation.z = Math.PI / 2;
    armSide.position.set(2.18, 1.02, 1.7);
    group.add(armSide);
    const armWest = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 6)), steel);
    armWest.rotation.z = Math.PI / 2;
    armWest.position.set(1.52, 0.74, 1.7);
    group.add(armWest);

    const tireGeo = lib.track(new THREE.TorusGeometry(0.28, 0.07, 8, 16));
    hangTire(lib, group, rubber, hubMat, tireGeo, 1.86, 1.22, 2.16, false);
    hangTire(lib, group, rubber, hubMat, tireGeo, 1.86, 0.48, 2.16, false);
    hangTire(lib, group, rubber, hubMat, tireGeo, 2.38, 1.02, 1.7, true);
    hangTire(lib, group, rubber, hubMat, tireGeo, 1.32, 0.74, 1.7, true);

    addBox(lib, group, steel, 3.2, 0.04, 0.85, 0.42, 0.04, 0.3, 0.15);
    const barrel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.05, 0.62, 8)), steel);
    barrel.position.set(3.4, 0.38, 1.0);
    group.add(barrel);
    const spout = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6)), steel);
    spout.rotation.z = Math.PI / 2;
    spout.position.set(3.55, 0.62, 1.0);
    group.add(spout);
    const handle = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.28, 0.03, 0.03)), hubMat);
    handle.position.set(3.22, 0.78, 1.0);
    handle.rotation.z = -0.45;
    group.add(handle);

    addBox(lib, group, steel, 0.48, 0.04, 2.45, 0.28, 0.03, 0.16, 0.1);
    const jack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.055, 0.2, 8)), steel);
    jack.position.set(0.62, 0.16, 2.53);
    group.add(jack);
    const saddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.05, 0.03, 8)), hubMat);
    saddle.position.set(0.62, 0.28, 2.53);
    group.add(saddle);
    const lever = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.22, 0.02, 0.02)), steel);
    lever.position.set(0.78, 0.18, 2.53);
    lever.rotation.z = 0.4;
    group.add(lever);

    return group;
  },
};
