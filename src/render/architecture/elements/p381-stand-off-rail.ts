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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p381-stand-off-rail',
  name: 'Stand-off rail',
  place: 'Bornholmer',
  footprint: { w: 5.4, d: 2.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const groundMat = lib.standard('concrete', { tint: '#a39e96', roughness: 0.95, grayscale: true });
    const galv = lib.color('#c5cbcf', { roughness: 0.32, metalness: 0.78 });
    const scuff = lib.color('#8a8178', { roughness: 0.9, metalness: 0.22 });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(5.05, 2.25, 1.1)), groundMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(2.7, 0.008, 1.3);
    group.add(pad);

    const feet: Array<[number, number]> = [
      [0.34, 0.28],
      [0.34, 1.78],
      [4.7, 0.28],
      [4.7, 1.78],
    ];
    for (const [x, z] of feet) {
      addBox(lib, group, concrete, x, 0.01, z, 0.34, 0.16, 0.34, 0.25);
    }

    const post = lib.track(new THREE.CylinderGeometry(0.04, 0.045, 0.88, 8));
    for (const [x, z] of [[0.51, 0.45], [0.51, 1.95], [4.87, 1.95], [4.87, 0.45]] as Array<[number, number]>) {
      const mesh = new THREE.Mesh(post, galv);
      mesh.position.set(x, 0.6, z);
      group.add(mesh);
    }

    const railZ = lib.track(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8));
    const near = new THREE.Mesh(railZ, galv);
    near.rotation.x = Math.PI / 2;
    near.position.set(0.51, 1.02, 1.2);
    group.add(near);
    const far = new THREE.Mesh(railZ, galv);
    far.rotation.x = Math.PI / 2;
    far.position.set(4.87, 1.02, 1.2);
    group.add(far);

    const railX = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 4.36, 8)), galv);
    railX.rotation.z = Math.PI / 2;
    railX.position.set(2.69, 1.02, 1.95);
    group.add(railX);

    const rub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.048, 0.048, 0.42, 8)), scuff);
    rub.rotation.z = Math.PI / 2;
    rub.position.set(2.55, 1.03, 1.95);
    group.add(rub);
    addBox(lib, group, scuff, 2.4, 1.06, 1.9, 0.28, 0.02, 0.06, 0.1);

    return group;
  },
};
