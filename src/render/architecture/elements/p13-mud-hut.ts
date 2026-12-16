import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const W = 14;
const D = 8;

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
  tile = 1.2,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  segments = 10,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(
    lib.track(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments)),
    mat,
  );
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p13-mud-hut',
  name: 'Mud-brick guard hut',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();

    const x0 = 0.8;
    const x1 = 6.05;
    const z0 = 1.85;
    const z1 = 6.15;
    const baseThick = 0.52;
    const topThick = 0.32;
    const courses = 5;
    const courseH = 0.42;
    const wallH = courses * courseH;
    const doorX0 = 2.95;
    const doorX1 = 3.82;
    const doorCourses = 4;
    const sw = { x: x0 + baseThick, z: z0 + baseThick };
    const se = { x: x1 - baseThick, z: z0 + baseThick };
    const nw = { x: x0 + baseThick, z: z1 - baseThick };
    const ne = { x: x1 - baseThick, z: z1 - baseThick };

    const earth = [
      lib.standard('dirt', { tint: '#c4a078', roughness: 0.98 }),
      lib.standard('dirt', { tint: '#ddc09a', roughness: 0.96 }),
      lib.standard('dirt', { tint: '#b48960', roughness: 0.98 }),
      lib.standard('dirt', { tint: '#d2b48a', roughness: 0.97 }),
      lib.standard('dirt', { tint: '#a67b52', roughness: 0.99 }),
    ];
    const plaster = lib.standard('plaster', { tint: '#cbb89a', roughness: 0.92 });
    const plank = lib.standard('planks', { tint: '#a07850', roughness: 0.9 });
    const plankDark = lib.standard('planks', { tint: '#6e5038', roughness: 0.88 });
    const floorMat = lib.standard('dirt', { tint: '#6a5038', roughness: 1 });
    const shadowMat = lib.color('#1c1612', { roughness: 1 });
    const reed = lib.color('#c6a45e', { roughness: 0.95 });
    const tin = lib.color('#8d928a', { roughness: 0.42, metalness: 0.62 });
    const concrete = lib.standard('concrete', { tint: '#d4cfc3', roughness: 0.9 });
    const concreteStain = lib.standard('concrete', { tint: '#7a756c', roughness: 0.95 });
    const formLine = lib.color('#5e5c56', { roughness: 0.86 });
    const skirt = lib.standard('dirt', { tint: '#8d6844', roughness: 1 });

    const thickAt = (i: number): number => {
      const t = (i + 0.5) / courses;
      return baseThick + (topThick - baseThick) * t;
    };

    for (let i = 0; i < courses; i += 1) {
      const mat = earth[i] ?? plaster;
      const thick = thickAt(i);
      const inset = baseThick - thick;
      const y = i * courseH;
      const southZ = z0 + inset;
      const northZ = z1 - inset - thick;
      const westX = x0 + inset;
      const eastX = x1 - inset - thick;
      const xL = sw.x - 0.04;
      const xR = se.x + 0.04;
      const zB = sw.z - 0.04;
      const zT = nw.z + 0.04;

      if (i >= doorCourses) {
        addBox(group, lib, mat, xL, y, southZ, xR - xL, courseH, thick);
      } else {
        addBox(group, lib, mat, xL, y, southZ, doorX0 - xL, courseH, thick);
        addBox(group, lib, mat, doorX1, y, southZ, xR - doorX1, courseH, thick);
      }
      addBox(group, lib, mat, xL, y, northZ, xR - xL, courseH, thick);
      addBox(group, lib, mat, westX, y, zB, thick, courseH, zT - zB);

      if (i === 2) {
        const winZ0 = 3.72;
        const winZ1 = 4.16;
        addBox(group, lib, mat, eastX, y, zB, thick, courseH, winZ0 - zB);
        addBox(group, lib, mat, eastX, y, winZ1, thick, courseH, zT - winZ1);
        const frame = 0.045;
        const faceX = eastX + thick - 0.01;
        addBox(group, lib, plankDark, faceX, y - 0.02, winZ0 - frame, 0.045, courseH + 0.04, frame);
        addBox(group, lib, plankDark, faceX, y - 0.02, winZ1, 0.045, courseH + 0.04, frame);
        addBox(group, lib, plankDark, faceX, y - 0.02, winZ0 - frame, 0.045, frame, winZ1 - winZ0 + frame * 2);
        addBox(group, lib, plankDark, faceX, y + courseH - frame + 0.02, winZ0 - frame, 0.045, frame, winZ1 - winZ0 + frame * 2);
        addBox(group, lib, shadowMat, eastX - 0.22, y + 0.04, winZ0 + 0.04, 0.2, courseH - 0.08, winZ1 - winZ0 - 0.08);
      } else {
        addBox(group, lib, mat, eastX, y, zB, thick, courseH, zT - zB);
      }
    }

    const cornerMat = earth[2] ?? plaster;
    addCyl(group, lib, cornerMat, sw.x, 0, sw.z, topThick, baseThick, wallH, 12);
    addCyl(group, lib, cornerMat, se.x, 0, se.z, topThick, baseThick, wallH, 12);
    addCyl(group, lib, cornerMat, nw.x, 0, nw.z, topThick, baseThick, wallH, 12);
    addCyl(group, lib, cornerMat, ne.x, 0, ne.z, topThick, baseThick, wallH, 12);

    addBox(group, lib, floorMat, sw.x + 0.02, 0, sw.z + 0.02, se.x - sw.x - 0.04, 0.06, nw.z - sw.z - 0.04, 1.6);
    addBox(group, lib, shadowMat, doorX0 + 0.08, 0.06, sw.z + 0.05, doorX1 - doorX0 - 0.16, 1.45, 0.55);

    const roofX = x0 + 0.06;
    const roofZ = z0 + 0.05;
    const roofW = x1 - x0 - 0.12;
    const roofD = z1 - z0 - 0.1;
    const roofMat = earth[1] ?? plaster;
    addBox(group, lib, roofMat, roofX, wallH, roofZ, roofW, 0.16, roofD, 1.5);
    addBox(group, lib, earth[3] ?? roofMat, 1.7, wallH + 0.14, 2.7, 1.6, 0.08, 1.15, 1.2);
    addBox(group, lib, earth[0] ?? roofMat, 3.6, wallH + 0.14, 4.15, 1.35, 0.11, 1.25, 1.2);
    addBox(group, lib, earth[4] ?? roofMat, 2.35, wallH + 0.15, 3.55, 0.9, 0.06, 0.7, 1.2);

    const reedGeo = lib.track(new THREE.BoxGeometry(0.028, 0.018, 0.13));
    const reedRun = (horizontal: boolean, origin: number, span: number, fixed: number, out: number): void => {
      const count = Math.floor(span / 0.16);
      for (let i = 0; i < count; i += 1) {
        const mesh = new THREE.Mesh(reedGeo, reed);
        const along = origin + 0.08 + i * 0.16;
        if (horizontal) mesh.position.set(along, wallH + 0.03, fixed + out);
        else mesh.position.set(fixed + out, wallH + 0.03, along);
        if (!horizontal) mesh.rotation.y = Math.PI / 2;
        group.add(mesh);
      }
    };
    reedRun(true, roofX, roofW, roofZ, -0.02);
    reedRun(true, roofX, roofW, roofZ + roofD, 0.02);
    reedRun(false, roofZ, roofD, roofX, -0.02);
    reedRun(false, roofZ, roofD, roofX + roofW, 0.02);

    addCyl(group, lib, tin, 4.85, wallH + 0.16, 5.15, 0.04, 0.045, 0.38, 8);
    const spout = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8)), tin);
    spout.rotation.z = Math.PI / 2;
    spout.position.set(4.98, wallH + 0.52, 5.15);
    group.add(spout);

    const door = new THREE.Group();
    door.position.set(doorX0, 0, z0 + baseThick - 0.02);
    door.rotation.y = -0.58;
    const boardGeo = lib.track(worldUvBox(0.18, 1.6, 0.038, 0.7));
    for (let i = 0; i < 4; i += 1) {
      const board = new THREE.Mesh(boardGeo, i === 2 ? plankDark : plank);
      board.position.set(0.04 + 0.09 + i * 0.2, 0.82, 0);
      door.add(board);
    }
    const brace = new THREE.Mesh(lib.track(new THREE.BoxGeometry(1.05, 0.07, 0.018)), plankDark);
    brace.position.set(0.42, 0.78, 0.028);
    brace.rotation.z = 0.78;
    door.add(brace);
    const midRail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.74, 0.07, 0.018)), plankDark);
    midRail.position.set(0.42, 1.28, 0.028);
    door.add(midRail);
    const latch = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.08, 0.04, 0.03)), tin);
    latch.position.set(0.72, 1.05, 0.03);
    door.add(latch);
    group.add(door);

    addBox(group, lib, skirt, doorX0 - 0.1, 0, z0 - 0.28, doorX1 - doorX0 + 0.35, 0.08, 0.32, 1);
    addBox(group, lib, skirt, x0 - 0.12, 0, z0 - 0.08, 0.22, 0.1, z1 - z0 + 0.16, 1.4);
    addBox(group, lib, skirt, x1 - 0.08, 0, z0 - 0.06, 0.2, 0.09, z1 - z0 + 0.12, 1.4);
    addBox(group, lib, skirt, x0, 0, z1 - 0.06, x1 - x0, 0.08, 0.18, 1.4);

    const bench = lib.standard('planks', { tint: '#7a5a3c', roughness: 0.9 });
    addBox(group, lib, bench, sw.x + 0.18, 0.42, 3.15, 0.34, 0.06, 1.15, 0.8);
    addBox(group, lib, bench, sw.x + 0.22, 0, 3.22, 0.06, 0.42, 0.06, 0.5);
    addBox(group, lib, bench, sw.x + 0.22, 0, 4.16, 0.06, 0.42, 0.06, 0.5);

    const wallX = 7.35;
    const wallZ = 2.05;
    const wallW = 5.15;
    const wallT = 0.34;
    const wallHgt = 3.2;
    addBox(group, lib, concreteStain, wallX - 0.08, 0, wallZ - 0.08, wallW + 0.46, 0.16, wallT + 0.16, 2.4);
    addBox(group, lib, concreteStain, wallX, 0.16, wallZ, wallW, 0.42, wallT, 2.2);
    addBox(group, lib, concrete, wallX, 0.58, wallZ, wallW, wallHgt - 0.58, wallT, 2.2);
    addBox(group, lib, concrete, wallX - 0.06, wallHgt, wallZ - 0.05, wallW + 0.12, 0.12, wallT + 0.1, 2);
    addBox(group, lib, concrete, wallX + wallW - wallT, 0.16, wallZ + wallT, wallT, wallHgt - 0.16, 2.15, 2.2);
    addBox(group, lib, concrete, wallX + wallW - wallT - 0.05, wallHgt, wallZ + wallT - 0.04, wallT + 0.1, 0.12, 2.24, 2);

    for (let i = 0; i < 6; i += 1) {
      const y = 0.72 + i * 0.4;
      addBox(group, lib, formLine, wallX + 0.04, y, wallZ - 0.018, wallW - 0.08, 0.018, 0.02, 0.4);
    }
    for (let i = 0; i < 4; i += 1) {
      const x = wallX + 0.55 + i * 1.2;
      addBox(group, lib, formLine, x, 0.6, wallZ - 0.02, 0.02, wallHgt - 0.7, 0.022, 0.4);
      addCyl(group, lib, formLine, x + 0.28, 1.15, wallZ - 0.012, 0.018, 0.018, 0.03, 6);
      addCyl(group, lib, formLine, x + 0.28, 2.15, wallZ - 0.012, 0.018, 0.018, 0.03, 6);
    }

    return group;
  },
};
