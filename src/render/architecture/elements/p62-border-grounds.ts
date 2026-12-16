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

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p62-border-grounds',
  name: 'Sand, cobble, bridge asphalt',
  place: 'Bornholmer',
  footprint: { w: 24, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p62-border-grounds';

    const sandMat = lib.color('#e6d3a8', { roughness: 1, metalness: 0 });
    const rakeMat = lib.color('#b89a6c', { roughness: 1, metalness: 0 });
    const printMat = lib.color('#c2a878', { roughness: 1, metalness: 0 });
    const cobbleMat = lib.standard('cobble', { tint: '#d5d0c8', roughness: 0.96 });
    const settMat = lib.color('#ffffff', { roughness: 0.97, metalness: 0.02 });
    const asphalt = lib.color('#26292d', { roughness: 0.97, metalness: 0.02 });
    const white = lib.color('#f4f5f2', { roughness: 0.6, metalness: 0.02 });

    addBox(group, lib, 7.98, 0.1, 17.96, 0.01, 0, 0.02, sandMat).name = 'sand';
    const bed = new THREE.Mesh(lib.track(worldUvBox(7.96, 0.06, 17.96, 0.85)), cobbleMat);
    bed.position.set(8.02 + 3.98, 0.03, 0.02 + 8.98);
    bed.name = 'cobble';
    group.add(bed);
    addBox(group, lib, 7.96, 0.13, 17.96, 16.02, 0, 0.02, asphalt).name = 'asphalt';

    const rakeGeo = lib.track(new THREE.BoxGeometry(0.03, 0.018, 17.4));
    for (let i = 0; i < 16; i += 1) {
      const line = new THREE.Mesh(rakeGeo, rakeMat);
      line.position.set(0.4 + i * 0.46, 0.11, 9);
      line.name = 'rake';
      group.add(line);
    }

    const printGeo = lib.track(new THREE.SphereGeometry(0.13, 8, 6));
    const placePrint = (x: number, z: number, yaw: number): void => {
      const mesh = new THREE.Mesh(printGeo, printMat);
      mesh.position.set(x, 0.115, z);
      mesh.rotation.y = yaw;
      mesh.scale.set(1.15, 0.22, 0.5);
      mesh.name = 'footprint';
      group.add(mesh);
    };
    const yaw = 0.62;
    const side = yaw + Math.PI / 2;
    for (let i = 0; i < 6; i += 1) {
      const x = 1.7 + i * 0.78;
      const z = 3.4 + i * 1.35;
      const ox = Math.cos(side) * 0.12;
      const oz = Math.sin(side) * 0.12;
      placePrint(x + ox, z + oz, yaw);
      placePrint(x - ox, z - oz, yaw);
    }

    const settW = 0.4;
    const settD = 0.22;
    const setts: Array<{ x: number; z: number; h: number; yaw: number; shade: number }> = [];
    let row = 0;
    for (let z = 0.18; z + settD < 17.82; z += 0.27) {
      const stagger = row % 2 === 0 ? 0 : 0.22;
      let col = 0;
      for (let x = 8.16 + stagger; x + settW < 15.88; x += 0.455) {
        const n = hash(row * 97 + col * 13 + 4);
        if (n > 0.972) {
          col += 1;
          continue;
        }
        const worn = n > 0.94;
        setts.push({
          x,
          z,
          h: worn ? 0.032 : 0.048 + n * 0.07,
          yaw: worn ? (n - 0.97) * 2.2 : (n - 0.5) * 0.05,
          shade: 0.34 + n * 0.26,
        });
        col += 1;
      }
      row += 1;
    }

    const settGeo = lib.track(new THREE.BoxGeometry(1, 1, 1));
    const stones = new THREE.InstancedMesh(settGeo, settMat, setts.length);
    const settColors = new THREE.InstancedBufferAttribute(new Float32Array(setts.length * 3), 3);
    stones.instanceColor = settColors;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < setts.length; i += 1) {
      const sett = setts[i];
      if (!sett) continue;
      dummy.position.set(sett.x + settW / 2, 0.05 + sett.h / 2, sett.z + settD / 2);
      dummy.rotation.set(0, sett.yaw, 0);
      dummy.scale.set(settW, sett.h, settD);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
      settColors.setXYZ(i, sett.shade, sett.shade * 0.985, sett.shade * 0.95);
    }
    stones.instanceMatrix.needsUpdate = true;
    settColors.needsUpdate = true;
    stones.computeBoundingBox();
    stones.name = 'cobble';
    group.add(stones);

    addBox(group, lib, 0.11, 0.02, 17.15, 16.4, 0.13, 0.42, white).name = 'lane-mark';
    const dashGeo = lib.track(new THREE.BoxGeometry(0.14, 0.022, 1.25));
    for (let z = 0.55; z < 17.3; z += 2.15) {
      const dash = new THREE.Mesh(dashGeo, white);
      dash.position.set(20, 0.142, z + 0.625);
      dash.name = 'lane-mark';
      group.add(dash);
    }

    return group;
  },
};
