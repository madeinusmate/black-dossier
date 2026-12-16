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

const W = 15.2;
const D = 18.4;

export const element: ArchitectureElement = {
  id: 'p12-drain-lane',
  name: 'Drain lane',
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
    const roofA = lib.color('#f7f2e6', { roughness: 0.9 });
    const roofB = lib.color('#efe6d4', { roughness: 0.91 });
    const dirt = lib.color('#747a6c', { roughness: 0.98 });
    const stone = lib.standard('cobble', { tint: '#d9d0be', roughness: 0.96 });
    const stoneWorn = lib.standard('cobble', { tint: '#c4b8a4', roughness: 0.98 });
    const gutterMat = lib.color('#3e3a34', { roughness: 0.94 });
    const dark = lib.color('#1c1916', { roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6d4a32', roughness: 0.84 });

    const wallH = 5.2;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(13.15, 0);
    shape.lineTo(13.15, wallH);
    shape.lineTo(0, wallH);
    shape.closePath();
    shape.holes.push(archPath({ cx: 4.05, threshold: 0.2, crown: 2.42, radius: 0.66, drop: 0.55 }));
    const westWall = new THREE.Mesh(
      lib.track(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false, curveSegments: 2, steps: 1 })),
      limeCut,
    );
    westWall.rotation.y = -Math.PI / 2;
    westWall.position.set(5.05, 0, 0);
    group.add(westWall);

    const walls: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.35, 0, 0.48, 13.15, wallH, lime],
      [0.35, 0, 4.2, 0.48, wallH, lime],
      [0.35, 12.67, 4.2, 0.48, wallH, lime],
      [7.4, 0, 0.5, 6.9, 5.05, lime],
      [6.8, 6.4, 1.1, 0.5, 5.05, lime],
      [6.8, 6.9, 0.5, 3.6, 5.15, lime],
      [7.3, 10.0, 5.15, 0.5, 4.9, lime],
      [12.35, 10.5, 0.5, 7.9, 4.75, lime],
      [4.55, 12.75, 5.65, 0.5, 5.25, lime],
      [9.7, 13.25, 0.5, 5.15, 4.95, lime],
      [7.9, 0, 6.9, 0.42, 5.1, lime],
      [14.35, 0, 0.45, 6.9, 5.1, lime],
      [7.9, 6.9, 6.9, 0.4, 5.35, roofB],
      [14.35, 6.9, 0.45, 3.6, 5.35, lime],
      [12.85, 10.5, 1.95, 0.42, 4.7, lime],
      [12.85, 17.95, 1.95, 0.45, 4.7, lime],
      [14.35, 10.92, 0.45, 7.03, 4.7, lime],
      [0.83, 13.25, 8.87, 0.42, 5.05, lime],
      [0.35, 16.75, 9.35, 0.45, 5.05, lime],
    ];
    for (const wall of walls) {
      addBox(group, lib, wall[5], wall[0], 0, wall[1], wall[2], wall[4], wall[3]);
    }

    const roofs: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.83, 4.48, 0.48, 3.72, 12.19, roofA],
      [7.9, 4.32, 0.42, 6.45, 6.48, roofB],
      [7.3, 4.85, 6.9, 7.05, 3.1, roofA],
      [12.85, 4.15, 10.92, 1.5, 7.03, roofB],
      [0.83, 4.62, 13.67, 8.87, 3.08, roofA],
    ];
    for (const roof of roofs) {
      addBox(group, lib, roof[5], roof[0], roof[1], roof[2], roof[3], 0.16, roof[4]);
    }

    const floors: Array<[number, number, number, number, number]> = [
      [5.05, 0, 1.0, 6.9, 0.05],
      [6.22, 0, 1.18, 6.9, 0.05],
      [5.05, 6.9, 0.78, 3.6, 0.05],
      [6.0, 6.9, 0.8, 3.6, 0.05],
      [5.05, 10.55, 2.35, 0.95, 0.3],
      [5.05, 11.68, 2.35, 1.07, 0.3],
      [7.55, 10.55, 4.8, 0.95, 0.3],
      [7.55, 11.68, 4.8, 1.07, 0.3],
      [10.2, 12.75, 0.95, 5.65, 0.3],
      [11.35, 12.75, 1.0, 5.65, 0.3],
    ];
    for (const floor of floors) {
      addBox(group, lib, floor[4] > 0.1 ? stoneWorn : stone, floor[0], floor[4], floor[1], floor[2], 0.08, floor[3], 1.05);
    }
    addBox(group, lib, stone, 5.05, 0.12, 10.28, 1.75, 0.18, 0.32, 0.7);

    const gutters: Array<[number, number, number, number]> = [
      [6.05, 0, 0.18, 6.9],
      [5.83, 6.9, 0.18, 3.6],
      [5.3, 11.5, 6.85, 0.18],
      [11.15, 12.75, 0.18, 5.5],
    ];
    for (const g of gutters) {
      const alongZ = g[3] > g[2];
      addBox(group, lib, gutterMat, g[0], alongZ ? 0.02 : 0.28, g[1], g[2], 0.045, g[3], 0.6);
    }

    addBox(group, lib, dirt, 5.05, 0, 0, 0.035, 0.36, 3.35);
    addBox(group, lib, dirt, 5.05, 0, 4.85, 0.035, 0.36, 8.3);
    addBox(group, lib, dirt, 7.37, 0, 0, 0.035, 0.36, 6.5);
    addBox(group, lib, dirt, 6.77, 0, 6.9, 0.035, 0.36, 3.1);

    addBox(group, lib, dark, 3.55, 0.22, 3.35, 0.95, 2.1, 1.45);
    const hinge = new THREE.Group();
    hinge.position.set(5.06, 0.2, 3.55);
    hinge.rotation.y = 0.78;
    const leaf = new THREE.Mesh(lib.track(worldUvBox(0.06, 1.9, 0.68, 0.45)), timber);
    leaf.position.set(0.04, 0.95, 0.34);
    hinge.add(leaf);
    group.add(hinge);

    addBox(group, lib, roofA, 4.55, 3.18, 7.55, 2.75, 0.16, 1.85);
    addBox(group, lib, lime, 4.55, 3.34, 7.55, 2.75, 0.62, 0.14);
    addBox(group, lib, lime, 4.55, 3.34, 9.26, 2.75, 0.62, 0.14);

    addBox(group, lib, dark, 7.52, 2.85, 2.15, 0.1, 0.48, 0.22);

    return group;
  },
};
