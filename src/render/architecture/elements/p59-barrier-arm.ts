import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p59-barrier-arm',
  name: 'Striped barrier arm',
  place: 'Bornholmer',
  footprint: { w: 18, d: 11 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p59-barrier-arm';

    const asphalt = lib.color('#2a2e32', { roughness: 0.97, metalness: 0.02 });
    const red = lib.color('#d01218', { roughness: 0.48, metalness: 0.08 });
    const white = lib.color('#f4f1ea', { roughness: 0.5, metalness: 0.03 });
    const stop = lib.color('#f7f7f4', { roughness: 0.55, metalness: 0.02 });
    const housingMat = lib.color('#4c5648', { roughness: 0.55, metalness: 0.35 });
    const steel = lib.color('#3c4246', { roughness: 0.4, metalness: 0.72 });
    const weightMat = lib.color('#2a2c2e', { roughness: 0.48, metalness: 0.55 });
    const amber = lib.color('#ffbf3c', { roughness: 0.35, metalness: 0.08, emissive: '#ff9a1a', emissiveIntensity: 1.5 });
    const tip = lib.color('#ff2a2a', { roughness: 0.35, metalness: 0.1, emissive: '#ff1a1a', emissiveIntensity: 1.4 });

    const roadY = 0.08;
    addBox(group, lib, 17.2, roadY, 8.1, 0.4, 0, 1.45, asphalt).name = 'asphalt';

    const armZ = 5.55;
    const armY = 0.93;
    const armH = 0.14;
    const armD = 0.16;
    const bandW = 0.5;
    const armX = 1.9;
    const bands = 27;
    const bandGeo = lib.track(new THREE.BoxGeometry(bandW + 0.004, armH, armD));
    for (let i = 0; i < bands; i += 1) {
      const band = new THREE.Mesh(bandGeo, i % 2 === 0 ? red : white);
      const x = armX + i * bandW;
      band.position.set(x + bandW / 2, armY + armH / 2, armZ + armD / 2);
      band.name = 'barrier-band';
      group.add(band);
    }

    const pivotX = 1.28;
    const pivotZ = armZ - 0.18;
    addBox(group, lib, 0.95, 0.06, 0.78, pivotX - 0.1, roadY, pivotZ - 0.1, steel).name = 'pivot';
    addBox(group, lib, 0.7, 1.02, 0.56, pivotX, roadY, pivotZ, housingMat).name = 'pivot';
    addBox(group, lib, 0.08, 0.16, 0.58, pivotX + 0.7, roadY + 0.7, pivotZ - 0.01, red).name = 'pivot';
    const shaft = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 12)), steel);
    shaft.position.set(pivotX + 0.7, armY + armH / 2 + 0.12, armZ + armD / 2);
    shaft.name = 'pivot';
    group.add(shaft);

    addBox(group, lib, 1.7, 0.08, 0.08, 0.35, armY + 0.03, armZ + 0.04, steel).name = 'counterweight';
    addBox(group, lib, 0.58, 0.46, 0.42, 0.38, 0.4, armZ - 0.12, weightMat).name = 'counterweight';
    addBox(group, lib, 0.5, 0.06, 0.06, 0.42, 0.86, armZ + 0.05, steel).name = 'counterweight';

    const tipX = armX + bands * bandW;
    addBox(group, lib, 0.12, 0.1, 0.1, 8.4, armY + armH, armZ + 0.03, amber).name = 'lamp';
    addBox(group, lib, 0.1, 0.1, 0.12, tipX - 0.12, armY + 0.02, armZ + 0.02, tip).name = 'lamp';

    addBox(group, lib, 13.2, 0.025, 0.42, 2.2, roadY - 0.004, 3.35, stop).name = 'stop-line';

    return group;
  },
};
