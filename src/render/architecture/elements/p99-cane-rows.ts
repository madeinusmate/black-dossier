import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const ROW_COUNT = 8;
const ROW_X0 = 1.85;
const ROW_PITCH = 2.62;
const BAND = 1.05;
const RANKS = 7;
const Z0 = 2.35;
const Z1 = 19.35;
const CUT0 = 10.15;
const CUT1 = 11.9;
const ALONG = 0.15;

type Spot = { x: number; z: number; yaw: number; lean: number; h: number; n: number };

const bladeSpots = (): Spot[] => {
  const spots: Spot[] = [];
  let n = 0;
  for (let r = 0; r < ROW_COUNT; r++) {
    const cx = ROW_X0 + r * ROW_PITCH;
    for (let rank = 0; rank < RANKS; rank++) {
      const rx = cx - BAND / 2 + ((rank + 0.5) * BAND) / RANKS;
      for (let z = Z0; z <= Z1; z += ALONG) {
        n += 1;
        if (z > CUT0 && z < CUT1) continue;
        const jx = (hash(n) - 0.5) * 0.07;
        const jz = (hash(n + 17) - 0.5) * 0.05;
        spots.push({
          x: rx + jx,
          z: z + jz,
          yaw: hash(n + 3) * Math.PI,
          lean: 0.07 + hash(n + 9) * 0.07,
          h: 2.18 + hash(n + 5) * 0.38 + (hash(n + 11) > 0.94 ? 0.2 : 0),
          n,
        });
      }
    }
  }
  return spots;
};

const fillInstances = (
  mesh: THREE.InstancedMesh,
  spots: Spot[],
  heightOf: (spot: Spot) => number,
  y: number,
): void => {
  const dummy = new THREE.Object3D();
  spots.forEach((spot, i) => {
    dummy.position.set(spot.x, y, spot.z);
    dummy.rotation.set((hash(spot.n + 4) - 0.5) * 0.08, spot.yaw, spot.lean);
    dummy.scale.set(0.85 + hash(spot.n + 6) * 0.35, heightOf(spot), 0.8 + hash(spot.n + 8) * 0.5);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
};

export const element: ArchitectureElement = {
  id: 'p99-cane-rows',
  name: 'Cane-row walls',
  place: 'Cuba cane',
  footprint: { w: 24, d: 22 },
  build: (lib) => {
    const root = new THREE.Group();
    const field = lib.color('#8d3c2a', { roughness: 1, metalness: 0 });
    const cutEarth = lib.color('#c45a38', { roughness: 0.96, metalness: 0 });
    const bladeMat = lib.color('#347833', { roughness: 0.94, metalness: 0 });
    const dryMat = lib.color('#d2ae4e', { roughness: 0.98, metalness: 0 });
    const stubbleMat = lib.color('#c6a85a', { roughness: 1, metalness: 0 });
    const trashMat = lib.color('#a89048', { roughness: 1, metalness: 0 });

    const fieldX = 0.45;
    const fieldZ = 0.4;
    const fieldW = ROW_X0 + (ROW_COUNT - 1) * ROW_PITCH + BAND / 2 + 0.8 - fieldX;
    addBox(lib, root, field, fieldX, 0, fieldZ, fieldW, 0.05, 21.15);
    const rowSpan = ROW_X0 - BAND / 2 - 0.15;
    addBox(
      lib,
      root,
      cutEarth,
      rowSpan,
      0.05,
      CUT0 - 0.05,
      ROW_X0 + (ROW_COUNT - 1) * ROW_PITCH + BAND / 2 + 0.2 - rowSpan,
      0.035,
      CUT1 - CUT0 + 0.1,
    );

    const spots = bladeSpots();
    const bladeGeo = lib.track(new THREE.BoxGeometry(0.13, 1, 0.028));
    bladeGeo.translate(0, 0.5, 0);
    const dryGeo = lib.track(new THREE.BoxGeometry(0.11, 1, 0.03));
    dryGeo.translate(0, 0.5, 0);
    const blades = new THREE.InstancedMesh(bladeGeo, bladeMat, spots.length);
    const fringe = new THREE.InstancedMesh(dryGeo, dryMat, spots.length);
    fillInstances(blades, spots, (spot) => spot.h - 0.16, 0.24);
    fillInstances(fringe, spots, (spot) => 0.3 + hash(spot.n + 21) * 0.18, 0.04);
    root.add(blades);
    root.add(fringe);

    const caneX0 = ROW_X0 - BAND / 2;
    const caneX1 = ROW_X0 + (ROW_COUNT - 1) * ROW_PITCH + BAND / 2;
    const stubble: Spot[] = [];
    let n = 9000;
    for (let x = caneX0; x < caneX1; x += 0.4) {
      for (let z = CUT0 + 0.12; z < CUT1 - 0.08; z += 0.38) {
        n += 1;
        if (hash(n) > 0.72) continue;
        stubble.push({
          x: x + (hash(n + 2) - 0.5) * 0.12,
          z,
          yaw: hash(n) * Math.PI,
          lean: (hash(n + 3) - 0.5) * 0.2,
          h: 0.22 + hash(n + 4) * 0.2,
          n,
        });
      }
    }
    const stubGeo = lib.track(new THREE.BoxGeometry(0.045, 1, 0.045));
    stubGeo.translate(0, 0.5, 0);
    const stubs = new THREE.InstancedMesh(stubGeo, stubbleMat, stubble.length);
    fillInstances(stubs, stubble, (spot) => spot.h, 0.08);
    root.add(stubs);

    for (let i = 0; i < 22; i++) {
      const row = i % ROW_COUNT;
      const cx = ROW_X0 + row * ROW_PITCH;
      const corridor = cx + ROW_PITCH / 2;
      if (row === ROW_COUNT - 1) continue;
      const z = Z0 + hash(i + 40) * (Z1 - Z0);
      const inCut = z > CUT0 - 0.2 && z < CUT1 + 0.2;
      const w = 0.35 + hash(i + 2) * 0.55;
      const leaf = addBox(
        lib,
        root,
        trashMat,
        corridor - w / 2,
        0.055,
        inCut ? CUT0 + hash(i) * (CUT1 - CUT0) : z,
        w,
        0.02,
        0.14 + hash(i + 5) * 0.2,
      );
      leaf.rotation.y = hash(i + 7) * 1.4;
    }
    return root;
  },
};
