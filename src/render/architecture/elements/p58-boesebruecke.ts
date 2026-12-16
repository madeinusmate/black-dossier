import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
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

const addUv = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  tile = 2.2,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addBar = (
  group: THREE.Group,
  lib: MaterialLibrary,
  geos: Map<string, THREE.BoxGeometry>,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
  material: THREE.Material,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const key = `${len.toFixed(3)}|${thick.toFixed(3)}`;
  let geo = geos.get(key);
  if (!geo) {
    geo = lib.track(new THREE.BoxGeometry(thick, len, thick));
    geos.set(key, geo);
  }
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  mesh.name = 'brace';
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p58-boesebruecke',
  name: 'Bösebrücke span',
  place: 'Bornholmer',
  footprint: { w: 26, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p58-boesebruecke';
    const geos = new Map<string, THREE.BoxGeometry>();

    const concrete = lib.standard('concrete', { tint: '#b9b6ad', roughness: 0.94 });
    const steel = lib.color('#667078', { roughness: 0.42, metalness: 0.78 });
    const steelDark = lib.color('#3a4046', { roughness: 0.38, metalness: 0.82 });
    const asphalt = lib.color('#2c3034', { roughness: 0.97, metalness: 0.02 });
    const rust = lib.color('#7a4a2c', { roughness: 0.78, metalness: 0.32 });
    const white = lib.color('#f3f4f1', { roughness: 0.62, metalness: 0.02 });

    const faceW = 2.35;
    const eastX = 23.65;
    const abZ = 2.35;
    const abD = 9.3;
    const abH = 3.3;
    const deckTop = 3.4;
    const asphaltH = 0.16;
    const asphaltY = deckTop - asphaltH;
    const roadZ = 4.4;
    const roadD = 5.2;
    const plateZ = 4.08;
    const plateD = 5.84;
    const plateH = 0.1;
    const plateY = asphaltY - plateH + 0.02;
    const southZ = 4.28;
    const northZ = 9.72;
    const webT = 0.08;
    const webY = 1.32;
    const webH = 1.7;
    const flangeD = 0.5;
    const botY = 1.18;
    const botH = 0.14;
    const topY = webY + webH;
    const topH = plateY - topY + 0.02;
    const girderX = 2.52;
    const girderW = 20.96;
    const bays = 7;
    const bayX0 = 2.58;
    const bayX1 = 23.42;

    addUv(group, lib, faceW, abH, abD, 0, 0, abZ, concrete).name = 'abutment';
    addUv(group, lib, faceW, abH, abD, eastX, 0, abZ, concrete).name = 'abutment';
    addUv(group, lib, faceW + 0.12, 4.28, 1.95, 0, 0, 0.45, concrete).name = 'abutment';
    addUv(group, lib, faceW + 0.12, 4.28, 1.85, 0, 0, abZ + abD - 0.08, concrete).name = 'abutment';
    addUv(group, lib, faceW + 0.12, 4.28, 1.95, eastX - 0.12, 0, 0.45, concrete).name = 'abutment';
    addUv(group, lib, faceW + 0.12, 4.28, 1.85, eastX - 0.12, 0, abZ + abD - 0.08, concrete).name = 'abutment';

    const corbelY = 0.52;
    const corbelH = 0.5;
    const corbelTop = corbelY + corbelH;
    const bearings: Array<[number, number]> = [
      [2.15, southZ - 0.18],
      [2.15, northZ - 0.18],
      [23.08, southZ - 0.18],
      [23.08, northZ - 0.18],
    ];
    for (const [bx, bz] of bearings) {
      addUv(group, lib, 0.78, corbelH, 0.4, bx, corbelY, bz, concrete, 1.2).name = 'bearing';
      addBox(group, lib, 0.5, 0.05, 0.32, bx + 0.12, corbelTop, bz + 0.04, steelDark).name = 'bearing';
      const roller = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 10)), rust);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(bx + 0.38, corbelTop + 0.09, bz + 0.2);
      roller.name = 'bearing';
      group.add(roller);
      addBox(group, lib, 0.46, 0.05, 0.3, bx + 0.14, corbelTop + 0.13, bz + 0.05, steelDark).name = 'bearing';
    }

    const flangeZ = (cz: number): number => cz - flangeD / 2;
    addBox(group, lib, girderW, webH, webT, girderX, webY, southZ - webT / 2, steel).name = 'girder';
    addBox(group, lib, girderW, webH, webT, girderX, webY, northZ - webT / 2, steel).name = 'girder';
    addBox(group, lib, girderW, topH, flangeD, girderX, topY, flangeZ(southZ), steelDark).name = 'girder';
    addBox(group, lib, girderW, topH, flangeD, girderX, topY, flangeZ(northZ), steelDark).name = 'girder';
    addBox(group, lib, girderW, botH, flangeD, girderX, botY, flangeZ(southZ), steelDark).name = 'girder';
    addBox(group, lib, girderW, botH, flangeD, girderX, botY, flangeZ(northZ), steelDark).name = 'girder';

    const bayW = (bayX1 - bayX0) / bays;
    const southBraceZ = southZ - flangeD / 2 - 0.06;
    const northBraceZ = northZ + flangeD / 2 + 0.06;
    for (let i = 0; i <= bays; i += 1) {
      const x = bayX0 + i * bayW;
      addBox(group, lib, 0.07, webH, 0.16, x - 0.035, webY, southZ - webT / 2 - 0.16, steel).name = 'girder';
      addBox(group, lib, 0.07, webH, 0.16, x - 0.035, webY, northZ + webT / 2, steel).name = 'girder';
      addBox(group, lib, 0.1, 0.22, northZ - southZ, x - 0.05, topY - 0.24, southZ, steelDark).name = 'brace';
      addBar(group, lib, geos, x, webY, southZ, x, topY, northZ, 0.07, steel);
      addBar(group, lib, geos, x, topY, southZ, x, webY, northZ, 0.07, steel);
    }
    for (let i = 0; i < bays; i += 1) {
      const x0 = bayX0 + i * bayW;
      const x1 = x0 + bayW;
      const y0 = webY;
      const y1 = topY;
      addBar(group, lib, geos, x0, y0, southBraceZ, x1, y1, southBraceZ, 0.08, rust);
      addBar(group, lib, geos, x1, y0, southBraceZ, x0, y1, southBraceZ, 0.08, rust);
      addBar(group, lib, geos, x0, y0, northBraceZ, x1, y1, northBraceZ, 0.08, rust);
      addBar(group, lib, geos, x1, y0, northBraceZ, x0, y1, northBraceZ, 0.08, rust);
      addBar(group, lib, geos, x0, botY + botH, southZ, x1, botY + botH, northZ, 0.07, steelDark);
      addBar(group, lib, geos, x1, botY + botH, southZ, x0, botY + botH, northZ, 0.07, steelDark);
    }

    addBox(group, lib, girderW, plateH, plateD, girderX, plateY, plateZ, steel).name = 'deck';
    addUv(group, lib, 25.7, asphaltH, roadD, 0.15, asphaltY, roadZ, asphalt, 3).name = 'deck';

    const dashGeo = lib.track(new THREE.BoxGeometry(1.15, 0.02, 0.12));
    for (let x = 1.1; x < 24.8; x += 2.3) {
      const mark = new THREE.Mesh(dashGeo, white);
      mark.position.set(x + 0.575, deckTop + 0.01, roadZ + roadD / 2);
      mark.name = 'lane-mark';
      group.add(mark);
    }

    const railGeo = lib.track(new THREE.BoxGeometry(0.06, 0.96, 0.06));
    const railZ0 = roadZ + 0.04;
    const railZ1 = roadZ + roadD - 0.1;
    for (let x = 0.45; x < 25.6; x += 2.15) {
      for (const rz of [railZ0, railZ1]) {
        const post = new THREE.Mesh(railGeo, steel);
        post.position.set(x, deckTop + 0.48, rz);
        post.name = 'rail';
        group.add(post);
      }
    }
    addBox(group, lib, 25.2, 0.05, 0.05, 0.4, deckTop + 0.9, railZ0 - 0.01, steel).name = 'rail';
    addBox(group, lib, 25.2, 0.05, 0.05, 0.4, deckTop + 0.9, railZ1 - 0.01, steel).name = 'rail';
    addBox(group, lib, 25.2, 0.04, 0.04, 0.4, deckTop + 0.48, railZ0, steel).name = 'rail';
    addBox(group, lib, 25.2, 0.04, 0.04, 0.4, deckTop + 0.48, railZ1, steel).name = 'rail';

    return group;
  },
};
