import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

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
  tile = 0,
): THREE.Mesh => {
  const geo = lib.track(tile > 0 ? worldUvBox(w, h, d, tile) : new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addStrut = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thickness: number,
): void => {
  const dir = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0);
  const len = dir.length();
  if (len < 0.05) return;
  const geo = lib.track(new THREE.BoxGeometry(thickness, len, thickness));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p81-bleachers',
  name: 'Parade bleachers',
  place: 'Moscow parade',
  footprint: { w: 16, d: 7.4 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p81-bleachers';

    const plankMats = [
      lib.standard('planks', { tint: '#8a6a48', roughness: 0.94 }),
      lib.standard('planks', { tint: '#6e5338', roughness: 0.96 }),
      lib.standard('planks', { tint: '#a07c56', roughness: 0.92 }),
    ];
    const poleMat = lib.standard('planks', { tint: '#4e3b2c', roughness: 0.95 });
    const braceMat = lib.color('#5a4636', { roughness: 0.9 });
    const buntingA = lib.color('#d02020', { roughness: 0.78 }).clone();
    buntingA.side = THREE.DoubleSide;
    lib.track(buntingA);
    const buntingB = lib.color('#a81818', { roughness: 0.8 }).clone();
    buntingB.side = THREE.DoubleSide;
    lib.track(buntingB);
    const ropeMat = lib.color('#6a5a40', { roughness: 0.9 });
    const cupMat = lib.color('#e4dcc8', { roughness: 0.55 });
    const scrapMat = lib.color('#b01c1c', { roughness: 0.86 });

    const postX = [0.5, 4.15, 8, 11.85, 15.5];
    const tiers = [
      { z: 4.82, y: 2.06 },
      { z: 3.4, y: 2.54 },
      { z: 1.98, y: 3.02 },
      { z: 0.56, y: 3.5 },
    ];
    const treadD = 1.46;
    const boards = 5;
    const boardGap = 0.045;
    const boardD = (treadD - boardGap * (boards - 1)) / boards;
    const postR = 0.065;

    const postGeo = lib.track(new THREE.CylinderGeometry(postR, postR * 1.08, 1, 7));
    const placePost = (x: number, z: number, h: number): void => {
      const mesh = new THREE.Mesh(postGeo, poleMat);
      mesh.scale.set(1, h, 1);
      mesh.position.set(x, h / 2, z);
      group.add(mesh);
    };

    for (const x of postX) {
      for (const tier of tiers) {
        placePost(x, tier.z + 0.18, tier.y);
        placePost(x, tier.z + treadD - 0.22, tier.y);
      }
    }

    for (const tier of tiers) {
      addBox(lib, group, poleMat, 0.35, tier.y - 0.12, tier.z + 0.08, 15.3, 0.08, 0.1, 1.1);
      addBox(lib, group, poleMat, 0.35, tier.y - 0.12, tier.z + treadD - 0.28, 15.3, 0.08, 0.1, 1.1);
    }

    for (let t = 0; t < tiers.length; t++) {
      const tier = tiers[t];
      if (!tier) continue;
      for (let b = 0; b < postX.length - 1; b++) {
        const x0 = postX[b] ?? 0;
        const x1 = postX[b + 1] ?? x0;
        const bayX = x0 + 0.1;
        const bayW = x1 - x0 - 0.2;
        const mat = plankMats[(b + t) % plankMats.length] ?? plankMats[0]!;
        for (let p = 0; p < boards; p++) {
          const z = tier.z + p * (boardD + boardGap);
          const wobble = ((b + p + t) % 3) * 0.008;
          addBox(lib, group, mat, bayX, tier.y + wobble, z, bayW, 0.05, boardD, 0.85);
        }
        for (const zx of [0.2, bayW * 0.5, bayW - 0.28]) {
          addBox(lib, group, poleMat, bayX + zx, tier.y - 0.1, tier.z + 0.08, 0.08, 0.08, treadD - 0.2);
        }
      }
    }

    addStrut(lib, group, braceMat, 0.5, 2.06, 6.05, 0.5, 3.5, 0.75, 0.09);
    addStrut(lib, group, braceMat, 15.5, 2.06, 6.05, 15.5, 3.5, 0.75, 0.09);
    addStrut(lib, group, braceMat, 0.5, 0.2, 5.9, 0.5, 1.85, 4.9, 0.07);
    addStrut(lib, group, braceMat, 0.5, 0.2, 4.9, 0.5, 1.85, 5.9, 0.07);
    addStrut(lib, group, braceMat, 15.5, 0.2, 5.9, 15.5, 1.85, 4.9, 0.07);
    addStrut(lib, group, braceMat, 15.5, 0.2, 4.9, 15.5, 1.85, 5.9, 0.07);
    addStrut(lib, group, braceMat, 0.55, 0.15, 1.1, 3.7, 1.7, 1.1, 0.07);
    addStrut(lib, group, braceMat, 3.7, 0.15, 1.1, 0.55, 1.7, 1.1, 0.07);

    const ropeY = 1.92;
    const ropeZ = 6.48;
    const ropeGeo = lib.track(new THREE.CylinderGeometry(0.018, 0.018, 14.6, 6));
    ropeGeo.rotateZ(Math.PI / 2);
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.position.set(8, ropeY, ropeZ);
    group.add(rope);

    const flagW = 0.68;
    const flagDrop = 0.62;
    const flagGeo = lib.track(new THREE.BufferGeometry());
    flagGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([0, 0, 0, flagW, 0, 0, flagW / 2, -flagDrop, 0.1]), 3),
    );
    flagGeo.setIndex([0, 1, 2]);
    flagGeo.computeVertexNormals();
    for (let x = 0.55; x < 15.3; x += 0.78) {
      const flag = new THREE.Mesh(flagGeo, ((x * 10) | 0) % 2 === 0 ? buntingA : buntingB);
      flag.position.set(x, ropeY, ropeZ);
      group.add(flag);
    }

    const cupGeo = lib.track(new THREE.CylinderGeometry(0.045, 0.035, 0.1, 8));
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(6.2, 2.64, 4.15);
    group.add(cup);
    const scrap = addBox(lib, group, scrapMat, 10.4, 3.08, 2.35, 0.38, 0.05, 0.22);
    scrap.rotation.y = 0.4;

    return group;
  },
};
