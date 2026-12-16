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
  const steps = 14;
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
  tile = 1.5,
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

const addWallZ = (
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
  mesh.rotation.y = -Math.PI / 2;
  mesh.position.set(x + thickness, y, z);
  group.add(mesh);
};

const W = 13.2;
const D = 11.4;

export const element: ArchitectureElement = {
  id: 'p03-square-minaret',
  name: 'Square minaret',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f2eadc', { roughness: 0.93 });
    const limeCut = lib.track(new THREE.MeshStandardMaterial({
      color: '#f2eadc',
      roughness: 0.93,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }));
    const stone = lib.color('#8a8174', { roughness: 0.96 });
    const roofLime = lib.color('#f6f1e4', { roughness: 0.9 });
    const dark = lib.color('#221e1b', { roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6d4a32', roughness: 0.85 });
    const finial = lib.color('#efe6d6', { roughness: 0.7 });

    const wallT = 0.5;
    const baseH = 0.4;
    const hallH = 3.4;
    const roofT = 0.18;
    const roofTop = hallH + roofT;
    const side = 3.5;
    const sx = (W - side) / 2;
    const sz = (D - side) / 2;
    const shaftT = 0.42;
    const shaftH = 12.6;

    const course = (x: number, z: number, w: number, d: number): void => {
      addBox(group, lib, stone, x, 0, z, w, baseH, d);
      addBox(group, lib, lime, x, baseH, z, w, hallH - baseH, d);
    };
    course(0, 0, W, wallT);
    course(0, 0, wallT, D);
    course(W - wallT, 0, wallT, D);
    addWallX(group, lib, limeCut, 0, 0, D - wallT, W, hallH, wallT, [
      { cx: W / 2, threshold: 0.18, crown: 2.28, radius: 0.68, drop: 0.48 },
    ]);
    addBox(group, lib, stone, 0, 0, D - wallT, W / 2 - 0.85, baseH, wallT);
    addBox(group, lib, stone, W / 2 + 0.85, 0, D - wallT, W / 2 - 0.85, baseH, wallT);
    addBox(group, lib, dark, W / 2 - 0.55, 0.2, D - wallT - 0.9, 1.1, 2.0, 0.75);
    const hinge = new THREE.Group();
    hinge.position.set(W / 2 - 0.6, 0.18, D - wallT + 0.02);
    hinge.rotation.y = 0.58;
    const leaf = new THREE.Mesh(lib.track(worldUvBox(0.62, 1.88, 0.06, 0.5)), timber);
    leaf.position.set(0.31, 0.94, 0.02);
    hinge.add(leaf);
    group.add(hinge);

    addBox(group, lib, roofLime, 0, hallH, 0, W, roofT, sz);
    addBox(group, lib, roofLime, 0, hallH, sz + side, W, roofT, D - (sz + side));
    addBox(group, lib, roofLime, 0, hallH, sz, sx, roofT, side);
    addBox(group, lib, roofLime, sx + side, hallH, sz, W - (sx + side), roofT, side);
    addBox(group, lib, lime, 0, roofTop, 0, W, 0.7, 0.2);
    addBox(group, lib, lime, 0, roofTop, D - 0.2, W, 0.7, 0.2);
    addBox(group, lib, lime, 0, roofTop, 0.2, 0.2, 0.7, D - 0.4);
    addBox(group, lib, lime, W - 0.2, roofTop, 0.2, 0.2, 0.7, D - 0.4);

    const sills = [1.7, 4.9, 8.15];
    const shaftHoles: ArchHole[] = sills.map((sill) => ({
      cx: side / 2,
      threshold: sill,
      crown: sill + 1.14,
      radius: 0.26,
      drop: 0.24,
    }));
    addWallX(group, lib, limeCut, sx, roofTop, sz, side, shaftH, shaftT, shaftHoles);
    addWallX(group, lib, limeCut, sx, roofTop, sz + side - shaftT, side, shaftH, shaftT, shaftHoles);
    addWallZ(group, lib, limeCut, sx, roofTop, sz, side, shaftH, shaftT, shaftHoles);
    addWallZ(group, lib, limeCut, sx + side - shaftT, roofTop, sz, side, shaftH, shaftT, shaftHoles);

    addBox(group, lib, stone, sx - 0.08, roofTop, sz - 0.08, side + 0.16, 0.22, side + 0.16);
    const bandY = roofTop + 6.15;
    addBox(group, lib, stone, sx - 0.06, bandY, sz - 0.06, side + 0.12, 0.12, 0.08);
    addBox(group, lib, stone, sx - 0.06, bandY, sz + side - 0.02, side + 0.12, 0.12, 0.08);
    addBox(group, lib, stone, sx - 0.06, bandY, sz, 0.08, 0.12, side);
    addBox(group, lib, stone, sx + side - 0.02, bandY, sz, 0.08, 0.12, side);

    const proj = 0.46;
    const balY = roofTop + 10.35;
    addBox(group, lib, roofLime, sx - proj, balY, sz - proj, side + proj * 2, 0.14, proj);
    addBox(group, lib, roofLime, sx - proj, balY, sz + side, side + proj * 2, 0.14, proj);
    addBox(group, lib, roofLime, sx - proj, balY, sz, proj, 0.14, side);
    addBox(group, lib, roofLime, sx + side, balY, sz, proj, 0.14, side);
    const railH = 0.78;
    const railT = 0.12;
    const railY = balY + 0.14;
    addBox(group, lib, lime, sx - proj, railY, sz - proj, side + proj * 2, railH, railT);
    addBox(group, lib, lime, sx - proj, railY, sz + side + proj - railT, side + proj * 2, railH, railT);
    addBox(group, lib, lime, sx - proj, railY, sz - proj, railT, railH, side + proj * 2);
    addBox(group, lib, lime, sx + side + proj - railT, railY, sz - proj, railT, railH, side + proj * 2);

    const capY = roofTop + shaftH;
    addBox(group, lib, stone, sx - 0.1, capY, sz - 0.1, side + 0.2, 0.14, side + 0.2);
    const lantern = 2.25;
    const lx = sx + (side - lantern) / 2;
    const lz = sz + (side - lantern) / 2;
    const lanternH = 1.62;
    const lanternT = 0.28;
    const lanternHole: ArchHole[] = [{ cx: lantern / 2, threshold: 0.32, crown: 1.28, radius: 0.3, drop: 0.28 }];
    addWallX(group, lib, limeCut, lx, capY + 0.14, lz, lantern, lanternH, lanternT, lanternHole);
    addWallX(group, lib, limeCut, lx, capY + 0.14, lz + lantern - lanternT, lantern, lanternH, lanternT, lanternHole);
    addWallZ(group, lib, limeCut, lx, capY + 0.14, lz, lantern, lanternH, lanternT, lanternHole);
    addWallZ(group, lib, limeCut, lx + lantern - lanternT, capY + 0.14, lz, lantern, lanternH, lanternT, lanternHole);
    const lampY = capY + 0.14 + lanternH;
    addBox(group, lib, roofLime, lx - 0.12, lampY, lz - 0.12, lantern + 0.24, 0.12, lantern + 0.24);
    const capDome = new THREE.Mesh(
      lib.track(new THREE.SphereGeometry(0.72, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
      lime,
    );
    capDome.position.set(sx + side / 2, lampY + 0.12, sz + side / 2);
    group.add(capDome);
    const spike = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.07, 0.7, 6)), finial);
    spike.position.set(sx + side / 2, lampY + 0.12 + 0.72 + 0.28, sz + side / 2);
    group.add(spike);

    return group;
  },
};
