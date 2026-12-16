import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p33-godown-hoist',
  name: 'Godown hoist wall',
  place: 'Hong Kong harbour',
  footprint: { w: 24, d: 16 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p33-godown-hoist';

    const brick = lib.standard('brick', { tint: '#b85b42', roughness: 0.9 });
    const salt = lib.color('#8b9084', { roughness: 0.95 });
    const rust = lib.color('#7a4030', { roughness: 0.86 });
    const timber = lib.standard('planks', { tint: '#8d5a34', roughness: 0.88 });
    const timberDark = lib.standard('planks', { tint: '#5c3b24', roughness: 0.9 });
    const interior = lib.color('#14110e', { roughness: 0.96 });
    const iron = lib.color('#4e4944', { roughness: 0.46, metalness: 0.62 });
    const plate = lib.color('#e4d8c0', { roughness: 0.8 });
    const plateAlt = lib.color('#d2c09a', { roughness: 0.82 });
    const concrete = lib.standard('concrete', { tint: '#bdb8ae', roughness: 0.94 });
    const roof = lib.standard('corrugated', { tint: '#a39e94', roughness: 0.74, metalness: 0.22 });
    const waterMat = lib.track(new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72, color: '#3e6a72' }));

    const faceZ = 8.6;
    const wallT = 0.48;
    const wallTop = 8.25;
    const saltTop = 0.92;
    const bays = [
      { x: 1.7, w: 2.5, sill: 0.16, head: 4.55, swing: 'left' as const },
      { x: 6.0, w: 2.7, sill: 1.42, head: 5.25, swing: 'shut' as const },
      { x: 10.45, w: 2.45, sill: 0.42, head: 4.05, swing: 'both' as const },
      { x: 14.95, w: 2.85, sill: 1.82, head: 5.45, swing: 'crack' as const },
      { x: 19.85, w: 1.2, sill: 0.1, head: 2.32, swing: 'office' as const },
    ];

    const stained = (x: number, y: number, w: number, h: number): void => {
      const z = faceZ - wallT;
      if (y < saltTop) {
        const top = Math.min(y + h, saltTop);
        addBox(group, lib, w, top - y, wallT, x, y, z, salt, 1.1);
      }
      if (y + h > saltTop) {
        const bot = Math.max(y, saltTop);
        addBox(group, lib, w, y + h - bot, wallT, x, bot, z, brick, 0.85);
      }
    };

    addBox(group, lib, 23.2, 0.22, 8.2, 0.4, 0, 0.35, concrete, 2.4);
    addBox(group, lib, 23.1, wallTop, 0.46, 0.45, 0, 0.35, brick, 0.9);
    addBox(group, lib, 0.46, wallTop, 8.2, 0.4, 0, 0.4, brick, 0.9);
    addBox(group, lib, 0.46, wallTop, 8.2, 23.14, 0, 0.4, brick, 0.9);
    addBox(group, lib, 23.2, 0.22, 8.3, 0.4, wallTop - 0.08, 0.4, roof, 1.4);
    addBox(group, lib, 23.1, 0.82, 0.42, 0.45, wallTop - 0.12, faceZ - 0.42, brick, 0.8);
    addBox(group, lib, 22.4, 0.28, 1.75, 0.8, 0.02, faceZ, concrete, 2);

    let cursor = 0.5;
    for (const bay of bays) {
      stained(cursor, 0, bay.x - cursor, wallTop);
      stained(bay.x, 0, bay.w, bay.sill);
      stained(bay.x, bay.head, bay.w, wallTop - bay.head);
      addBox(group, lib, bay.w - 0.12, bay.head - bay.sill - 0.04, 1.35, bay.x + 0.06, bay.sill, faceZ - wallT - 1.35, interior, 1);
      const plaque = bay.swing === 'office' ? plateAlt : plate;
      addBox(group, lib, Math.min(0.46, bay.w * 0.4), 0.32, 0.05, bay.x + bay.w * 0.5 - 0.2, bay.head + 0.08, faceZ, plaque, 0.3);
      addBox(group, lib, 0.06, 0.18, 0.03, bay.x + bay.w * 0.5 - 0.03, bay.head + 0.14, faceZ + 0.05, lib.color('#3a342c', { roughness: 0.7 }));
      cursor = bay.x + bay.w;
    }
    stained(cursor, 0, 23.5 - cursor, wallTop);

    const hangLeaf = (hingeX: number, sign: number, y: number, w: number, h: number, angle: number): void => {
      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0, faceZ - 0.02);
      pivot.rotation.y = sign * angle;
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, 0.07, 0.8)), timber);
      mesh.position.set(sign * w * 0.5, y + h * 0.5, 0.05);
      pivot.add(mesh);
      group.add(pivot);
    };

    for (const bay of bays) {
      const h = bay.head - bay.sill - 0.1;
      const y = bay.sill + 0.04;
      if (bay.swing === 'office') {
        hangLeaf(bay.x + 0.06, 1, y, bay.w - 0.12, h, 0);
        continue;
      }
      const leafW = (bay.w - 0.16) / 2;
      const left = bay.swing === 'left' ? 0.95 : bay.swing === 'both' ? 0.55 : bay.swing === 'crack' ? 0.28 : 0;
      const right = bay.swing === 'both' ? 1.15 : 0;
      hangLeaf(bay.x + 0.06, 1, y, leafW, h, left);
      hangLeaf(bay.x + bay.w - 0.06, -1, y, leafW, h, right);
    }

    const beamY = 6.82;
    const beamZ = 9.55;
    addBox(group, lib, 18.6, 0.38, 0.32, 1.55, beamY, beamZ, timberDark, 1.2);
    addBox(group, lib, 18.6, 0.06, 0.36, 1.55, beamY + 0.32, beamZ - 0.02, iron, 0.8);
    for (const x of [2.4, 6.8, 11.2, 15.6, 19.2]) {
      const brace = new THREE.Mesh(lib.track(worldUvBox(0.16, 1.55, 0.16, 0.6)), timber);
      brace.position.set(x, 6.35, 9.05);
      brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0.85, 1.15).normalize());
      group.add(brace);
      addBox(group, lib, 0.18, 0.7, 0.08, x - 0.2, 5.15, faceZ, rust, 0.4);
    }

    for (const x of [7.3, 16.3]) {
      const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.055, 8, 18)), iron);
      wheel.position.set(x, beamY - 0.42, beamZ + 0.16);
      wheel.rotation.y = Math.PI / 2;
      group.add(wheel);
      addBox(group, lib, 0.08, 0.34, 0.08, x - 0.04, beamY - 0.02, beamZ + 0.08, iron, 0.3);
      const hook = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.028, 6, 12)), iron);
      hook.position.set(x, beamY - 0.86, beamZ + 0.16);
      hook.rotation.x = Math.PI / 2;
      group.add(hook);
    }
    addCylRope(group, lib, 7.3, beamY - 0.78, beamZ + 0.16, 1.55, timberDark);

    addBox(group, lib, 0.7, 0.62, 0.7, 21.7, 0.28, 9.35, timber, 0.6);
    addBox(group, lib, 0.62, 0.48, 0.62, 22.35, 0.28, 9.55, timberDark, 0.6);
    const barrel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.34, 0.86, 10)), timber);
    barrel.position.set(22.0, 0.72, 9.7);
    group.add(barrel);
    const hoop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 10)), iron);
    hoop.position.set(22.0, 0.85, 9.7);
    group.add(hoop);

    const water = new THREE.Mesh(lib.track(worldUvPlane(23.2, 5.35, 2.4)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(12, 0.34, 13.025);
    group.add(water);

    return group;
  },
};

const addCylRope = (
  group: THREE.Group,
  lib: MaterialLibrary,
  x: number,
  yTop: number,
  z: number,
  length: number,
  mat: THREE.Material,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.025, length, 6)), mat);
  mesh.position.set(x, yTop - length / 2, z);
  group.add(mesh);
};
