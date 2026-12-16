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
  tile = 1.8,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p60-wall-slabs',
  name: 'Wall slab run',
  place: 'Bornholmer',
  footprint: { w: 24, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p60-wall-slabs';

    const sandMat = lib.color('#e3d0a4', { roughness: 1, metalness: 0 });
    const rakeMat = lib.color('#b49668', { roughness: 1, metalness: 0 });
    const slabA = lib.standard('concrete', { tint: '#d4d0c6', roughness: 0.92 });
    const slabB = lib.standard('concrete', { tint: '#c2bfb4', roughness: 0.93 });
    const slabC = lib.standard('concrete', { tint: '#b7b3a8', roughness: 0.94 });
    const patchMat = lib.standard('concrete', { tint: '#e4dccb', roughness: 0.86 });
    const scarMat = lib.color('#6e5344', { roughness: 0.9, metalness: 0.08 });
    const pipeMat = lib.color('#6a655c', { roughness: 0.55, metalness: 0.48 });
    const rust = lib.color('#8a4e2e', { roughness: 0.82, metalness: 0.28 });
    const footingMat = lib.standard('concrete', { tint: '#a8a49a', roughness: 0.96 });

    const wallZ = 4.9;
    const wallT = 0.36;
    const panelW = 2.55;
    const gapW = 0.2;
    const count = 7;
    const panelH = 3.32;
    const panelY = 0.14;
    const total = count * panelW + (count - 1) * gapW;
    const x0 = (24 - total) / 2;
    const tones = [slabA, slabB, slabC, slabA, slabB, slabC, slabA];

    addBox(group, lib, 23.2, 0.2, wallZ - 0.25, 0.4, 0, 0.3, sandMat).name = 'sand';
    addBox(group, lib, 23.2, 0.2, 6.15, 0.4, 0, wallZ + wallT + 0.08, sandMat).name = 'sand';
    addBox(group, lib, x0 - 0.3, 0.16, wallT + 0.5, 0.35, 0, wallZ - 0.12, sandMat).name = 'sand';
    addBox(group, lib, 24 - (x0 + total) - 0.4, 0.16, wallT + 0.5, x0 + total + 0.05, 0, wallZ - 0.12, sandMat).name = 'sand';

    const southRake = lib.track(new THREE.BoxGeometry(22.6, 0.02, 0.03));
    for (let z = 0.55; z < wallZ - 0.35; z += 0.38) {
      const line = new THREE.Mesh(southRake, rakeMat);
      line.position.set(12, 0.21, z);
      line.name = 'rake';
      group.add(line);
    }
    const northRake = lib.track(new THREE.BoxGeometry(22.6, 0.02, 0.03));
    for (let z = wallZ + wallT + 0.35; z < 11.5; z += 0.38) {
      const line = new THREE.Mesh(northRake, rakeMat);
      line.position.set(12, 0.21, z);
      line.name = 'rake';
      group.add(line);
    }

    for (let i = 0; i < count; i += 1) {
      const x = x0 + i * (panelW + gapW);
      const tone = tones[i] ?? slabA;
      addUv(group, lib, panelW, 0.16, wallT + 0.14, x, 0, wallZ - 0.07, footingMat, 1.4).name = 'footing';
      addUv(group, lib, panelW, panelH, wallT, x, panelY, wallZ, tone, 1.5).name = 'slab';
    }

    const patchX = x0 + 2 * (panelW + gapW) + 0.7;
    addUv(group, lib, 1.05, 0.78, 0.035, patchX, panelY + 1.35, wallZ - 0.03, patchMat, 0.8).name = 'patch';

    const scarX = x0 + 4 * (panelW + gapW) + 0.85;
    addBox(group, lib, 0.05, 2.15, 0.025, scarX, panelY + 0.55, wallZ - 0.02, scarMat).name = 'ladder-scar';
    addBox(group, lib, 0.05, 2.15, 0.025, scarX + 0.42, panelY + 0.55, wallZ - 0.02, scarMat).name = 'ladder-scar';
    const rungGeo = lib.track(new THREE.BoxGeometry(0.47, 0.04, 0.02));
    for (let s = 0; s < 6; s += 1) {
      const rung = new THREE.Mesh(rungGeo, scarMat);
      rung.position.set(scarX + 0.235, panelY + 0.75 + s * 0.32, wallZ - 0.01);
      rung.name = 'ladder-scar';
      group.add(rung);
    }

    const pipeR = 0.08;
    const pipeY = panelY + panelH + pipeR + 0.02;
    const pipeLen = total + 0.12;
    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(pipeR, pipeR, pipeLen, 12)), pipeMat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(x0 + total / 2, pipeY, wallZ + wallT / 2);
    pipe.name = 'pipe';
    group.add(pipe);

    const collarGeo = lib.track(new THREE.BoxGeometry(0.14, 0.2, 0.22));
    for (let i = 0; i < count - 1; i += 1) {
      const x = x0 + (i + 1) * panelW + i * gapW + gapW / 2;
      const collar = new THREE.Mesh(collarGeo, rust);
      collar.position.set(x, pipeY, wallZ + wallT / 2);
      collar.name = 'pipe-clamp';
      group.add(collar);
      addBox(group, lib, 0.08, 0.16, 0.08, x - gapW / 2 - 0.1, panelY + panelH - 0.02, wallZ + wallT / 2 - 0.04, rust).name = 'pipe-clamp';
      addBox(group, lib, 0.08, 0.16, 0.08, x + gapW / 2 + 0.02, panelY + panelH - 0.02, wallZ + wallT / 2 - 0.04, rust).name = 'pipe-clamp';
    }

    return group;
  },
};
