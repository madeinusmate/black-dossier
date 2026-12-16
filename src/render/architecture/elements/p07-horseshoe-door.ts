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
  const steps = 20;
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

const W = 6.8;
const D = 2.95;

export const element: ArchitectureElement = {
  id: 'p07-horseshoe-door',
  name: 'Horseshoe doorway',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const limeCut = lib.track(new THREE.MeshStandardMaterial({
      color: '#f3ecdf',
      roughness: 0.93,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }));
    const stone = lib.color('#c8bfb0', { roughness: 0.9 });
    const stoneDark = lib.color('#8d8478', { roughness: 0.95 });
    const dark = lib.color('#1a1614', { roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6b4630', roughness: 0.84 });
    const interior = lib.color('#c9beae', { roughness: 0.95 });

    const wallZ = 1.42;
    const wallT = 0.8;
    const wallH = 4.65;
    const cx = 3.4;

    addBox(group, lib, interior, 0.35, 0, 0.25, W - 0.7, 0.08, wallZ - 0.25, 1.1);
    addBox(group, lib, lime, 0, 0, 0, W, wallH, 0.32);
    addBox(group, lib, lime, 0, 0, 0.32, 0.32, wallH, wallZ - 0.32);
    addBox(group, lib, lime, W - 0.32, 0, 0.32, 0.32, wallH, wallZ - 0.32);
    addBox(group, lib, interior, 0.32, 3.25, 0.32, W - 0.64, 0.16, wallZ - 0.32);
    addBox(group, lib, dark, cx - 0.7, 0.2, 0.4, 1.4, 2.15, 0.55);

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(W, 0);
    shape.lineTo(W, wallH);
    shape.lineTo(0, wallH);
    shape.closePath();
    const hole: ArchHole = { cx, threshold: 0.2, crown: 2.46, radius: 0.74, drop: 0.6 };
    shape.holes.push(archPath(hole));
    const geo = lib.track(new THREE.ExtrudeGeometry(shape, { depth: wallT, bevelEnabled: false, curveSegments: 2, steps: 1 }));
    const wall = new THREE.Mesh(geo, limeCut);
    wall.position.set(0, 0, wallZ);
    group.add(wall);

    const spring = 0.74 * Math.cos(0.6);
    addBox(group, lib, stoneDark, cx - spring - 0.18, 0.2, wallZ + wallT, 0.16, 1.15, 0.06, 0.5);
    addBox(group, lib, stoneDark, cx + spring, 0.2, wallZ + wallT, 0.16, 1.15, 0.06, 0.5);
    addBox(group, lib, stone, cx - 0.7, 0, wallZ + wallT, 1.4, 0.2, D - (wallZ + wallT), 0.6);

    addBox(group, lib, stone, 0.2, wallH, wallZ - 0.04, 0.7, 0.14, wallT + 0.1, 0.5);
    addBox(group, lib, stone, 1.15, wallH, wallZ - 0.02, 0.95, 0.12, wallT + 0.06, 0.5);
    addBox(group, lib, stone, 2.3, wallH, wallZ, 1.4, 0.16, wallT, 0.5);
    addBox(group, lib, stone, 3.9, wallH, wallZ - 0.03, 0.8, 0.13, wallT + 0.08, 0.5);
    addBox(group, lib, stone, 4.95, wallH, wallZ, 1.55, 0.15, wallT, 0.5);

    const hinge = new THREE.Group();
    hinge.position.set(cx - spring + 0.04, 0.2, wallZ + 0.08);
    hinge.rotation.y = -0.72;
    const leaf = new THREE.Mesh(lib.track(worldUvBox(0.7, 1.92, 0.06, 0.45)), timber);
    leaf.position.set(0.35, 0.96, 0);
    hinge.add(leaf);
    group.add(hinge);

    return group;
  },
};
