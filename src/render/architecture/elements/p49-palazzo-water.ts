import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const pointedHole = (left: number, opening: number, spring: number, rise: number, segs: number): THREE.Path => {
  const path = new THREE.Path();
  const right = left + opening;
  path.moveTo(right, 0);
  path.lineTo(right, spring);
  for (let i = 1; i < segs; i++) {
    const t = 1 - i / segs;
    const k = 1 - Math.abs(2 * t - 1) ** 0.52;
    path.lineTo(left + opening * t, spring + rise * k);
  }
  path.lineTo(left, spring);
  path.lineTo(left, 0);
  path.closePath();
  return path;
};

const rectHole = (x: number, y: number, w: number, h: number): THREE.Path => {
  const path = new THREE.Path();
  path.moveTo(x + w, y);
  path.lineTo(x + w, y + h);
  path.lineTo(x, y + h);
  path.lineTo(x, y);
  path.closePath();
  return path;
};

export const element: ArchitectureElement = {
  id: 'p49-palazzo-water',
  name: 'Palazzo water storey',
  place: 'Venice',
  footprint: { w: 22, d: 16 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 2): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const extrude = (shape: THREE.Shape, mat: THREE.Material, x: number, y: number, z: number, depth: number): void => {
      const geo = lib.track(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };

    const stone = lib.color('#e6e0d2', { roughness: 0.84 });
    const stoneDark = lib.color('#cfc6b6', { roughness: 0.9 });
    const slime = lib.color('#3c5a44', { roughness: 0.97 });
    const brick = lib.standard('brick', { tint: '#f2c2a2', roughness: 0.92 });
    const tiles = lib.standard('roof_tiles', { tint: '#e4b39a', roughness: 0.88 });
    const wetFloor = lib.color('#b7b1a4', { roughness: 0.96 });
    const recess = lib.color('#161410', { roughness: 0.72 });
    const iron = lib.color('#3c4246', { roughness: 0.4, metalness: 0.68 });

    const bx = 2.15;
    const bz = 0.7;
    const bw = 17.7;
    const bd = 11.55;
    const wallT = 0.58;
    const northFace = bz + bd;
    const frontZ = northFace - wallT;
    const arches = 5;
    const pier = 0.74;
    const opening = (bw - pier * (arches + 1)) / arches;
    const spring = 1.16;
    const rise = 1.38;
    const slabY = 2.72;
    const slabH = 0.26;
    const slabTop = slabY + slabH;
    const wallTop = 6.22;
    const waterY = spring;

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(20.6, 6.15));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(11.0, waterY, 12.55);
    group.add(water);

    const ground = new THREE.Shape();
    ground.moveTo(0, 0);
    ground.lineTo(bw, 0);
    ground.lineTo(bw, slabY);
    ground.lineTo(0, slabY);
    ground.closePath();
    for (let i = 0; i < arches; i++) ground.holes.push(pointedHole(pier + i * (pier + opening), opening, spring, rise, 16));
    extrude(ground, stone, bx, 0, frontZ, wallT);

    box(stone, bx, 0, bz, wallT, slabTop, bd - wallT);
    box(stone, bx + bw - wallT, 0, bz, wallT, slabTop, bd - wallT);
    box(stone, bx, 0, bz, bw, slabTop, wallT);

    const loggiaZ = northFace - 3.05;
    const passage = 1.35;
    const passX = bx + bw / 2 - passage / 2;
    box(stone, bx + wallT, 0, loggiaZ, passX - bx - wallT, slabY, 0.42);
    box(stone, passX + passage, 0, loggiaZ, bx + bw - wallT - passX - passage, slabY, 0.42);
    box(stoneDark, passX, slabY - 0.62, loggiaZ, passage, 0.62, 0.42);
    box(wetFloor, bx + wallT + 0.05, 0.05, loggiaZ + 0.42, bw - wallT * 2 - 0.1, 0.07, frontZ - loggiaZ - 0.5);

    for (const i of [1, 3]) {
      const px = bx + pier + i * (pier + opening) + opening / 2 - 0.28;
      box(stone, px, 0, loggiaZ + 1.15, 0.56, slabY, 0.56);
    }

    for (let i = 0; i <= arches; i++) {
      const px = bx + i * (pier + opening);
      box(slime, px + 0.04, 0.62, northFace - 0.02, pier - 0.08, waterY - 0.58, 0.08);
    }
    box(slime, bx - 0.04, 0.62, bz + wallT, 0.08, waterY - 0.58, bd - wallT * 2);
    box(slime, bx + bw - 0.04, 0.62, bz + wallT, 0.08, waterY - 0.58, bd - wallT * 2);

    for (let i = 0; i < arches; i++) {
      const left = bx + pier + i * (pier + opening);
      const cx = left + opening / 2;
      box(stoneDark, cx - 0.16, spring + rise - 0.34, northFace - 0.04, 0.32, 0.42, 0.14);
      box(slime, left - 0.02, 0.62, frontZ + 0.08, 0.07, waterY - 0.58, wallT - 0.16);
      box(slime, left + opening - 0.05, 0.62, frontZ + 0.08, 0.07, waterY - 0.58, wallT - 0.16);
    }

    box(stoneDark, bx - 0.06, slabY - 0.06, bz - 0.04, bw + 0.12, 0.18, bd + 0.1);
    box(brick, bx + 0.42, slabTop - 0.06, bz + 0.42, bw - 0.84, 0.06, bd - 0.84, 1.3);

    const upperH = wallTop - slabTop;
    const bayCenter = (i: number): number => pier + i * (pier + opening) + opening / 2;
    const northWall = new THREE.Shape();
    northWall.moveTo(0, 0);
    northWall.lineTo(bw, 0);
    northWall.lineTo(bw, upperH);
    northWall.lineTo(0, upperH);
    northWall.closePath();
    for (let i = 0; i < arches; i++) {
      const cx = bayCenter(i);
      if (i === 2) northWall.holes.push(rectHole(cx - 0.48, 0.06, 0.96, 2.28));
      else northWall.holes.push(rectHole(cx - 0.38, 0.78, 0.76, 1.62));
    }
    extrude(northWall, brick, bx, slabTop, northFace - 0.46, 0.46);

    const surround = (cx: number, y: number, w: number, h: number): void => {
      const z = northFace - 0.02;
      box(stone, cx - w / 2 - 0.1, y - 0.1, z, w + 0.2, 0.1, 0.1);
      box(stone, cx - w / 2 - 0.1, y + h, z, w + 0.2, 0.12, 0.1);
      box(stone, cx - w / 2 - 0.1, y, z, 0.1, h, 0.1);
      box(stone, cx + w / 2, y, z, 0.1, h, 0.1);
      box(recess, cx - w / 2 + 0.04, y + 0.04, northFace - 0.7, w - 0.08, h - 0.08, 0.08);
    };
    for (let i = 0; i < arches; i++) {
      const cx = bx + bayCenter(i);
      if (i === 2) surround(cx, slabTop + 0.06, 0.96, 2.28);
      else surround(cx, slabTop + 0.78, 0.76, 1.62);
    }

    const balX = bx + bayCenter(1) - 0.7;
    const balW = bayCenter(3) - bayCenter(1) + 1.4;
    box(stone, balX, slabTop - 0.04, northFace - 0.08, balW, 0.14, 1.02);
    box(stone, balX, slabTop + 0.62, northFace + 0.78, balW, 0.1, 0.12);
    box(stone, balX, slabTop + 0.08, northFace + 0.78, 0.12, 0.58, 0.12);
    box(stone, balX + balW - 0.12, slabTop + 0.08, northFace + 0.78, 0.12, 0.58, 0.12);
    const balusters = 8;
    for (let i = 0; i < balusters; i++) {
      const x = balX + 0.28 + ((balW - 0.56) * i) / (balusters - 1);
      box(stone, x, slabTop + 0.1, northFace + 0.8, 0.1, 0.52, 0.1);
    }
    for (const t of [0.15, 0.4, 0.6, 0.85]) {
      box(stoneDark, balX + balW * t, slabY + 0.15, northFace + 0.08, 0.22, slabTop - slabY - 0.12, 0.36);
    }

    const stairCount = 15;
    const stairRun = 0.34;
    const stairRise = slabTop / stairCount;
    const stairX = bx + bw + 0.02;
    const stairW = 0.98;
    for (let i = 0; i < stairCount; i++) {
      const z = northFace - 0.15 - (i + 1) * stairRun;
      box(stone, stairX, 0, z, stairW, (i + 1) * stairRise, stairRun + 0.015);
      box(stoneDark, stairX + stairW - 0.1, (i + 1) * stairRise, z, 0.1, 0.62, stairRun);
    }
    const landingZ = northFace - 0.15 - stairCount * stairRun - 0.85;
    box(stone, stairX - 0.08, slabTop - 0.16, landingZ, stairW + 0.16, 0.16, 0.9);

    const eastLen = bd;
    const eastH = upperH;
    const eastWall = new THREE.Shape();
    eastWall.moveTo(0, 0);
    eastWall.lineTo(eastLen, 0);
    eastWall.lineTo(eastLen, eastH);
    eastWall.lineTo(0, eastH);
    eastWall.closePath();
    const doorLocal = landingZ + 0.12 - bz;
    eastWall.holes.push(rectHole(doorLocal, 0.04, 0.86, 2.15));
    eastWall.holes.push(rectHole(1.35, 0.82, 0.62, 1.35));
    eastWall.holes.push(rectHole(8.7, 0.82, 0.62, 1.35));
    const eastGeo = lib.track(new THREE.ExtrudeGeometry(eastWall, { depth: 0.46, bevelEnabled: false }));
    const eastMesh = new THREE.Mesh(eastGeo, brick);
    eastMesh.position.set(bx + bw, slabTop, bz);
    eastMesh.rotation.y = -Math.PI / 2;
    group.add(eastMesh);
    box(stone, bx + bw - 0.04, slabTop + 0.04, landingZ + 0.12, 0.12, 2.15, 0.1);
    box(stone, bx + bw - 0.04, slabTop + 0.04, landingZ + 0.98, 0.12, 2.15, 0.1);
    box(stone, bx + bw - 0.04, slabTop + 2.19, landingZ + 0.12, 0.12, 0.12, 0.96);
    box(recess, bx + bw - 0.42, slabTop + 0.1, landingZ + 0.2, 0.08, 2.0, 0.7);

    box(brick, bx, slabTop, bz, wallT, upperH, bd);
    box(brick, bx, slabTop, bz, bw, upperH, wallT);
    for (const wz of [1.5, 4.4, 7.2]) {
      box(stone, bx - 0.06, slabTop + 0.85, bz + wz, 0.1, 1.4, 0.7);
      box(recess, bx + 0.12, slabTop + 0.95, bz + wz + 0.08, 0.08, 1.2, 0.5);
    }

    box(stone, bx - 0.08, wallTop - 0.08, bz - 0.06, bw + 0.16, 0.22, 0.28);
    box(stone, bx - 0.08, wallTop - 0.08, northFace - 0.22, bw + 0.16, 0.22, 0.3);
    box(stone, bx - 0.08, wallTop - 0.08, bz, 0.28, 0.22, bd);
    box(stone, bx + bw - 0.2, wallTop - 0.08, bz, 0.28, 0.22, bd);
    box(stone, bx - 0.02, wallTop + 0.08, bz - 0.02, 0.32, 0.78, bd + 0.04);
    box(stone, bx + bw - 0.3, wallTop + 0.08, bz - 0.02, 0.32, 0.78, bd + 0.04);
    box(stone, bx, wallTop + 0.08, bz - 0.02, bw, 0.78, 0.32);
    box(stone, bx, wallTop + 0.08, northFace - 0.3, bw, 0.78, 0.32);

    const inset = 0.72;
    const roofX = bx + inset;
    const roofW = bw - inset * 2;
    const southEave = bz + inset;
    const northEave = northFace - inset;
    const midZ = (southEave + northEave) / 2;
    const eavesY = wallTop + 0.05;
    const ridgeY = eavesY + 0.55;
    const halfD = midZ - southEave;
    const roofSteps = 5;
    for (let i = 0; i < roofSteps; i++) {
      const t = i / roofSteps;
      const t1 = (i + 1) / roofSteps;
      const y = eavesY + (ridgeY - eavesY) * t;
      const z0 = southEave + halfD * t;
      const z1 = southEave + halfD * t1;
      box(tiles, roofX, y, z0, roofW, 0.12, z1 - z0, 1.5);
      const nz0 = northEave - halfD * t1;
      const nz1 = northEave - halfD * t;
      box(tiles, roofX, y, nz0, roofW, 0.12, nz1 - nz0, 1.5);
    }
    box(tiles, roofX, ridgeY - 0.02, midZ - 0.18, roofW, 0.16, 0.36, 1.5);
    box(brick, bx + bw * 0.72, wallTop + 0.15, bz + bd * 0.42, 0.55, 0.7, 0.55, 1.2);
    box(stoneDark, bx + bw * 0.72 - 0.06, wallTop + 0.85, bz + bd * 0.42 - 0.06, 0.67, 0.12, 0.67);

    const pipeGeo = lib.track(new THREE.CylinderGeometry(0.06, 0.07, wallTop - 0.2, 8));
    const pipe = new THREE.Mesh(pipeGeo, iron);
    pipe.position.set(bx + bw + 0.12, (wallTop - 0.2) / 2 + 0.15, bz + 1.4);
    group.add(pipe);

    return group;
  },
};
