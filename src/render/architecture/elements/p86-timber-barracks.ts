import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 1.2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const endWall = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  thick: number,
  depth: number,
  low: number,
  high: number,
): void => {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0, high);
  shape.lineTo(depth, low);
  shape.lineTo(depth, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  geo.translate(x + thick, 0, 0);
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

export const element: ArchitectureElement = {
  id: 'p86-timber-barracks',
  name: "Timber workers' barracks",
  place: 'Bratsk dam',
  footprint: { w: 18, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p86-timber-barracks';

    const timber = lib.standard('planks', { tint: '#5c4634', roughness: 0.94 });
    const course = lib.standard('planks', { tint: '#3f3124', roughness: 0.96 });
    const tar = lib.color('#241f1c', { roughness: 1, metalness: 0 });
    const seam = lib.color('#3a342e', { roughness: 1, metalness: 0 });
    const mud = lib.standard('dirt', { tint: '#4a3828', roughness: 1 });
    const glass = lib.color('#1b2428', { roughness: 0.22, metalness: 0.08 });
    const frame = lib.standard('planks', { tint: '#7a6248', roughness: 0.88 });
    const pipeMat = lib.color('#6a6762', { roughness: 0.4, metalness: 0.68 });
    const clothA = lib.color('#d5d0c4', { roughness: 0.92, metalness: 0 });
    const clothB = lib.color('#3d5270', { roughness: 0.9, metalness: 0 });
    const clothC = lib.color('#7a4636', { roughness: 0.9, metalness: 0 });
    const rope = lib.color('#2a241c', { roughness: 0.85, metalness: 0 });

    const hut = (
      x: number,
      z: number,
      yaw: number,
      length: number,
      depth: number,
      withPipe: boolean,
      boardWindow: boolean,
    ): void => {
      const local = new THREE.Group();
      const low = 2.5;
      const high = 2.96;
      endWall(lib, local, timber, 0, 0.12, depth, low, high);
      endWall(lib, local, timber, length - 0.12, 0.12, depth, low, high);
      box(lib, local, timber, length - 0.16, high - 0.04, 0.14, 0.08, 0, 0.02);
      box(lib, local, timber, length - 0.16, low - 0.04, 0.14, 0.08, 0, depth - 0.16);
      box(lib, local, mud, length + 0.36, 0.42, depth + 0.36, -0.18, 0, -0.18, 1.4);

      const courseGeo = lib.track(worldUvBox(length - 0.3, 0.035, 0.03, 0.8));
      for (let i = 0; i < 5; i += 1) {
        const y = 0.58 + i * 0.38;
        const near = new THREE.Mesh(courseGeo, course);
        near.position.set(length / 2, y, 0.1);
        local.add(near);
        if (y < low - 0.15) {
          const far = new THREE.Mesh(courseGeo, course);
          far.position.set(length / 2, y, depth - 0.08);
          local.add(far);
        }
      }

      const run = depth + 0.56;
      const slope = Math.hypot(run, high - low);
      const tilt = Math.atan2(high - low, run);
      const roof = new THREE.Mesh(lib.track(worldUvBox(length + 0.42, 0.07, slope, 1.4)), tar);
      roof.position.set(length / 2, (high + low) / 2 + 0.06, depth / 2);
      roof.rotation.x = tilt;
      local.add(roof);
      const seamGeo = lib.track(worldUvBox(0.05, 0.02, slope * 0.96, 0.6));
      const seams = Math.floor(length / 2.15);
      for (let i = 0; i < seams; i += 1) {
        const lap = new THREE.Mesh(seamGeo, seam);
        lap.position.set(1.1 + i * 2.15, (high + low) / 2 + 0.1, depth / 2);
        lap.rotation.x = tilt;
        local.add(lap);
      }

      const windowAt = (wx: number, wz: number, boarded: boolean): void => {
        box(lib, local, frame, 0.7, 0.58, 0.06, wx, 1.22, wz, 0.4);
        box(lib, local, boarded ? course : glass, 0.52, 0.4, 0.04, wx + 0.09, 1.31, wz + 0.02, 0.4);
      };
      windowAt(1.35, depth - 0.12, false);
      windowAt(3.55, depth - 0.12, boardWindow);
      windowAt(6.4, depth - 0.12, false);
      windowAt(9.15, depth - 0.12, false);
      if (length > 12) windowAt(11.5, depth - 0.12, false);
      windowAt(2.4, -0.02, false);
      windowAt(7.1, -0.02, false);

      const doorX = boardWindow ? length - 3.3 : 4.6;
      box(lib, local, course, 0.92, 1.98, 0.07, doorX, 0.4, depth - 0.1, 0.6);
      const door = new THREE.Mesh(lib.track(worldUvBox(0.84, 1.9, 0.04, 0.7)), timber);
      door.position.set(doorX + 0.46, 1.36, depth + 0.04);
      door.rotation.y = boardWindow ? -0.22 : 0.16;
      local.add(door);
      box(lib, local, timber, 1.15, 0.16, 0.55, doorX - 0.1, 0.02, depth + 0.05, 0.6);

      if (withPipe) {
        const stack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.09, 1.15, 8)), pipeMat);
        stack.position.set(length * 0.72, high + 0.45, 0.7);
        local.add(stack);
        const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 8)), pipeMat);
        cap.position.set(length * 0.72, high + 1.05, 0.7);
        local.add(cap);
      }

      local.position.set(x, 0, z);
      local.rotation.y = yaw;
      group.add(local);
    };

    hut(0.7, 0.9, 0.03, 14.2, 4.8, true, false);
    hut(1.7, 10.05, -0.08, 13.3, 4.6, false, true);

    box(lib, group, timber, 0.1, 2.15, 0.1, 4.4, 0, 7.35, 0.4);
    box(lib, group, timber, 0.1, 2.15, 0.1, 11.2, 0, 7.55, 0.4);
    box(lib, group, rope, 6.9, 0.025, 0.025, 4.45, 1.92, 7.42, 0.3);
    const hang = (mat: THREE.Material, x: number, z: number, lean: number): void => {
      const cloth = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.55, 0.7, 0.03)), mat);
      cloth.position.set(x, 1.5, z);
      cloth.rotation.z = lean;
      group.add(cloth);
    };
    hang(clothA, 5.6, 7.48, 0.05);
    hang(clothB, 7.5, 7.62, -0.08);
    hang(clothC, 9.6, 7.5, 0.04);

    return group;
  },
};
