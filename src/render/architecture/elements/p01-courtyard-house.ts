import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

type ArchHole = { cx: number; threshold: number; crown: number; radius: number; drop: number };

const archPath = (hole: ArchHole): THREE.Path => {
  const cy = hole.crown - hole.radius;
  const aR = -hole.drop;
  const aL = Math.PI + hole.drop;
  const px = (a: number): number => hole.cx + Math.cos(a) * hole.radius;
  const py = (a: number): number => cy + Math.sin(a) * hole.radius;
  const path = new THREE.Path();
  path.moveTo(px(aR), hole.threshold);
  path.lineTo(px(aR), py(aR));
  const steps = 18;
  for (let i = 1; i <= steps; i++) {
    const a = aR + ((aL - aR) * i) / steps;
    path.lineTo(px(a), py(a));
  }
  path.lineTo(px(aL), hole.threshold);
  path.closePath();
  return path;
};

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addWallX = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  length: number,
  height: number,
  thickness: number,
  holes: ArchHole[],
): void => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length, 0);
  shape.lineTo(length, height);
  shape.lineTo(0, height);
  shape.closePath();
  for (const hole of holes) shape.holes.push(archPath(hole));
  const geo = lib.track(new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 2, steps: 1 }));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  group.add(mesh);
};

const W = 16.8;
const D = 18.6;

export const element: ArchitectureElement = {
  id: 'p01-courtyard-house',
  name: 'Courtyard house',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f1e6d4', { roughness: 0.94 });
    const limeCut = lib.track(new THREE.MeshStandardMaterial({
      color: '#f1e6d4',
      roughness: 0.94,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }));
    const roofLime = lib.color('#f7f2e6', { roughness: 0.9 });
    const dirt = lib.color('#747a6c', { roughness: 0.98 });
    const stone = lib.standard('cobble', { tint: '#e4d8c6', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#7a5236', roughness: 0.84 });
    const timberDark = lib.color('#3c2c22', { roughness: 0.78 });
    const leaf = lib.color('#3f6a34', { roughness: 0.9 });
    const trunk = lib.color('#6b4b32', { roughness: 0.88 });
    const soil = lib.color('#6e6456', { roughness: 0.96 });

    const wallH = 3.36;
    const roofT = 0.18;
    const topY = wallH + roofT;
    const southD = 4.4;
    const northZ = 14.2;
    const westW = 4.2;
    const eastX = 12.6;
    const courtW = eastX - westW;
    const courtD = northZ - southD;
    const skirt = 0.4;

    const course = (x: number, z: number, w: number, d: number): void => {
      addBox(group, lib, dirt, x, 0, z, w, skirt, d);
      addBox(group, lib, lime, x, skirt, z, w, wallH - skirt, d);
    };

    course(0, 0, W, 0.5);
    course(0, 0, 0.5, D);
    course(W - 0.5, 0, 0.5, D);

    const doorZ = D - 0.54;
    addWallX(group, lib, limeCut, 0, 0, doorZ, W, wallH, 0.5, [
      { cx: 8.4, threshold: 0.18, crown: 2.26, radius: 0.68, drop: 0.56 },
    ]);
    addBox(group, lib, dirt, 0, 0, doorZ, 7.7, skirt, 0.54);
    addBox(group, lib, dirt, 9.1, 0, doorZ, W - 9.1, skirt, 0.54);
    addBox(group, lib, stone, 7.82, 0, D - 0.4, 1.16, 0.16, 0.4, 0.7);

    addBox(group, lib, lime, westW, 0, southD - 0.5, courtW, wallH, 0.5);
    addBox(group, lib, lime, westW - 0.5, 0, southD, 0.5, wallH, courtD);
    addBox(group, lib, lime, eastX, 0, southD, 0.5, wallH, courtD);
    addBox(group, lib, lime, westW, 0, northZ, 7.72 - westW, wallH, 0.5);
    addBox(group, lib, lime, 9.08, 0, northZ, eastX - 9.08, wallH, 0.5);

    addBox(group, lib, roofLime, 0, wallH, 0, W, roofT, southD);
    addBox(group, lib, roofLime, 0, wallH, northZ, W, roofT, D - northZ);
    addBox(group, lib, roofLime, 0, wallH, southD, westW, roofT, 8.3 - southD);
    addBox(group, lib, roofLime, 0, wallH, 9.55, westW, roofT, northZ - 9.55);
    addBox(group, lib, roofLime, 0, wallH, 8.3, 3.55, roofT, 1.25);
    addBox(group, lib, timber, 3.55, wallH, 8.3, 1.7, roofT, 1.25, 0.7);
    addBox(group, lib, roofLime, eastX, wallH, southD, W - eastX, roofT, courtD);

    const parapetH = 0.96;
    const parapetT = 0.2;
    addBox(group, lib, lime, 0, topY, 0, W, parapetH, parapetT);
    addBox(group, lib, lime, 0, topY, D - parapetT, W, parapetH, parapetT);
    addBox(group, lib, lime, 0, topY, parapetT, parapetT, parapetH, D - parapetT * 2);
    addBox(group, lib, lime, W - parapetT, topY, parapetT, parapetT, parapetH, D - parapetT * 2);

    addBox(group, lib, lime, westW, topY, southD - parapetT, courtW, parapetH, parapetT);
    addBox(group, lib, lime, westW, topY, northZ, courtW, parapetH, parapetT);
    addBox(group, lib, lime, eastX, topY, southD, parapetT, parapetH, courtD);
    addBox(group, lib, lime, westW - parapetT, topY, southD, parapetT, parapetH, 8.25 - southD);
    addBox(group, lib, lime, westW - parapetT, topY, 9.6, parapetT, parapetH, northZ - 9.6);

    addBox(group, lib, stone, westW, 0.03, southD, courtW, 0.07, courtD, 1.1);
    addBox(group, lib, stone, 7.72, 0.1, northZ, 1.36, 0.08, doorZ - northZ, 0.8);

    const treadW = 0.9;
    const treadX = 4.35;
    for (let i = 0; i < 12; i++) {
      addBox(group, lib, timber, treadX, i * 0.295, 4.7 + i * 0.3, treadW, 0.295, 0.3, 0.65);
    }
    const rail = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.06, 5.05, 0.45)), timberDark);
    rail.position.set(5.32, 2.72, 6.5);
    rail.rotation.x = -0.777;
    group.add(rail);
    for (const iz of [0, 3, 6, 9, 11]) {
      const y0 = (iz + 1) * 0.295;
      addBox(group, lib, timberDark, 5.24, y0, 4.78 + iz * 0.3, 0.06, 0.82, 0.06, 0.4);
    }

    const hinge = new THREE.Group();
    hinge.position.set(7.84, 0.18, doorZ + 0.04);
    hinge.rotation.y = 0.62;
    const door = new THREE.Mesh(lib.track(worldUvBox(0.64, 1.84, 0.06, 0.5)), timber);
    door.position.set(0.32, 0.92, 0.02);
    hinge.add(door);
    group.add(hinge);

    addBox(group, lib, soil, 9.45, 0.1, 10.2, 1.4, 0.04, 1.4, 0.8);
    const trunkMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.14, 1.65, 8)), trunk);
    trunkMesh.position.set(10.15, 0.96, 10.9);
    group.add(trunkMesh);
    const crowns: Array<[number, number, number, number]> = [
      [10.15, 2.5, 10.9, 0.82],
      [10.6, 2.28, 11.28, 0.52],
      [9.68, 2.32, 10.48, 0.48],
    ];
    for (const crown of crowns) {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(crown[3], 12, 8)), leaf);
      mesh.position.set(crown[0], crown[1], crown[2]);
      group.add(mesh);
    }

    return group;
  },
};
