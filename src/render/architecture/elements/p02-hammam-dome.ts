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
  const steps = 16;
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
  tile = 1.4,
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

const W = 11.4;
const D = 11.4;

export const element: ArchitectureElement = {
  id: 'p02-hammam-dome',
  name: 'Hammam dome',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f4efe6', { roughness: 0.9 });
    const limeCut = lib.track(new THREE.MeshStandardMaterial({
      color: '#f4efe6',
      roughness: 0.9,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }));
    const domeWhite = lib.color('#fbf8f2', { roughness: 0.82 });
    const drumMat = lib.color('#f3eee4', { roughness: 0.86 });
    const stone = lib.color('#8d8478', { roughness: 0.95 });
    const clay = lib.color('#c46b3c', { roughness: 0.84 });
    const clayDark = lib.color('#8a452c', { roughness: 0.8 });
    const dark = lib.color('#1e1a17', { roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6e4a30', roughness: 0.86 });
    const finialMat = lib.color('#efe8dc', { roughness: 0.7 });

    const wallT = 0.52;
    const baseH = 0.42;
    const wallH = 3.22;
    const roofT = 0.16;
    const roofY = wallH;
    const roofTop = wallH + roofT;
    const cx = W / 2;
    const cz = D / 2;
    const hole = 3.46;
    const inner = cx - hole;

    const skirt = (x: number, z: number, w: number, d: number): void => {
      addBox(group, lib, stone, x, 0, z, w, baseH, d);
      addBox(group, lib, lime, x, baseH, z, w, wallH - baseH, d);
    };
    skirt(0, 0, W, wallT);
    skirt(0, 0, wallT, D);
    skirt(W - wallT, 0, wallT, D);

    const doorZ = D - wallT;
    addWallX(group, lib, limeCut, 0, 0, doorZ, W, wallH, wallT, [
      { cx, threshold: 0.18, crown: 2.32, radius: 0.66, drop: 0.5 },
    ]);
    addBox(group, lib, stone, 0, 0, doorZ, cx - 0.78, baseH, wallT);
    addBox(group, lib, stone, cx + 0.78, 0, doorZ, W - (cx + 0.78), baseH, wallT);
    addBox(group, lib, dark, cx - 0.55, 0.2, doorZ - 0.85, 1.1, 2.05, 0.7);

    const hinge = new THREE.Group();
    hinge.position.set(cx - 0.58, 0.18, doorZ + 0.02);
    hinge.rotation.y = 0.7;
    const leaf = new THREE.Mesh(lib.track(worldUvBox(0.62, 1.9, 0.06, 0.5)), timber);
    leaf.position.set(0.31, 0.95, 0.03);
    hinge.add(leaf);
    group.add(hinge);

    addBox(group, lib, lime, wallT, roofY, wallT, W - wallT * 2, roofT, inner - wallT);
    addBox(group, lib, lime, wallT, roofY, cz + hole, W - wallT * 2, roofT, D - wallT - (cz + hole));
    addBox(group, lib, lime, wallT, roofY, inner, inner - wallT, roofT, hole * 2);
    addBox(group, lib, lime, cz + hole, roofY, inner, W - wallT - (cz + hole), roofT, hole * 2);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(3.4, 3.48, 0.5, 28)), drumMat);
    drum.position.set(cx, roofTop + 0.25, cz);
    group.add(drum);
    const dome = new THREE.Mesh(lib.track(new THREE.SphereGeometry(3.42, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2)), domeWhite);
    dome.position.set(cx, roofTop + 0.5, cz);
    group.add(dome);
    const neck = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8)), finialMat);
    neck.position.set(cx, roofTop + 0.5 + 3.42 + 0.14, cz);
    group.add(neck);
    const ball = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 10, 8)), finialMat);
    ball.position.set(cx, roofTop + 0.5 + 3.42 + 0.32, cz);
    group.add(ball);

    const pots: Array<[number, number, number, number]> = [
      [3.35, 10.02, 0.62, 0.18],
      [4.55, 9.82, 0.4, 0.15],
      [7.15, 10.12, 0.55, 0.17],
      [8.25, 9.9, 0.34, 0.14],
      [9.95, 4.15, 0.48, 0.16],
      [10.08, 7.05, 0.58, 0.19],
      [1.42, 4.9, 0.36, 0.15],
      [1.5, 7.55, 0.5, 0.16],
    ];
    for (const pot of pots) {
      const [x, z, h, r] = pot;
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 0.92, r, h, 8)), clay);
      body.position.set(x, roofTop + h / 2, z);
      group.add(body);
      const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 1.08, r * 1.02, 0.06, 8)), clayDark);
      rim.position.set(x, roofTop + h - 0.03, z);
      group.add(rim);
      const mouth = new THREE.Mesh(lib.track(new THREE.CircleGeometry(r * 0.62, 8)), dark);
      mouth.rotation.x = -Math.PI / 2;
      mouth.position.set(x, roofTop + h - 0.02, z);
      group.add(mouth);
    }

    return group;
  },
};
