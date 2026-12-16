import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.6,
): void => {
  const geo = worldUvBox(w, h, d, tile);
  lib.track(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBatter = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x0: number,
  x1: number,
  zBack: number,
  zTop: number,
  zToe: number,
  yBase: number,
  yTop: number,
): void => {
  const positions = [
    x0, yBase, zBack,
    x0, yTop, zBack,
    x0, yTop, zTop,
    x0, yBase, zToe,
    x1, yBase, zBack,
    x1, yTop, zBack,
    x1, yTop, zTop,
    x1, yBase, zToe,
  ];
  const indices = [
    1, 5, 6, 1, 6, 2,
    2, 3, 7, 2, 7, 6,
    0, 1, 5, 0, 5, 4,
    0, 4, 7, 0, 7, 3,
    0, 3, 2, 0, 2, 1,
    4, 5, 6, 4, 6, 7,
  ];
  const uvs: number[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    uvs.push((positions[i] ?? 0) / 2, (positions[i + 1] ?? 0) / 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

export const element: ArchitectureElement = {
  id: 'p66-embankment',
  name: 'Canal embankment',
  place: 'Vienna canal',
  footprint: { w: 18, d: 10 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p66-embankment';
    const stone = lib.track(lib.standard('rock', { tint: '#a39e94', roughness: 0.92 }).clone());
    stone.side = THREE.DoubleSide;
    const joint = lib.standard('rock', { tint: '#6d6a64', roughness: 0.88 });
    const moss = lib.standard('rock', { tint: '#5c655c', roughness: 0.95 });
    const pave = lib.standard('cobble', { tint: '#8e8a84', roughness: 0.95 });
    const iron = lib.color('#2c3034', { roughness: 0.4, metalness: 0.74 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3a6872',
      roughness: 0.14,
      metalness: 0.1,
      transparent: true,
      opacity: 0.6,
    }));

    const yTop = 2;
    const yBase = 0.12;
    const zBack = 3.15;
    const zTop = 3.62;
    const zToe = 4.78;
    const dy = yTop - yBase;
    const dz = zToe - zTop;
    const tilt = Math.atan2(dy, dz);
    const nLen = Math.hypot(dy, dz);
    const ny = dz / nLen;
    const nz = dy / nLen;

    put(group, lib, pave, 0, 1.72, 0, 7.25, 0.28, 3.5, 1.3);
    put(group, lib, pave, 10.55, 1.72, 0, 7.45, 0.28, 3.5, 1.3);
    put(group, lib, pave, 7.25, 1.72, 0, 3.3, 0.28, 3.05, 1.3);
    put(group, lib, stone, 0.15, 1.9, 3.35, 7.1, 0.16, 0.42, 1);
    put(group, lib, stone, 10.55, 1.9, 3.35, 7.2, 0.16, 0.42, 1);

    addBatter(group, lib, stone, 0.2, 7.2, zBack, zTop, zToe, yBase, yTop);
    addBatter(group, lib, stone, 10.6, 17.75, zBack, zTop, zToe, yBase, yTop);

    const courses = (x0: number, x1: number): void => {
      for (let i = 0; i < 5; i++) {
        const t = (i + 0.5) / 5;
        const y = yTop + (yBase - yTop) * t;
        const z = zTop + (zToe - zTop) * t;
        const geo = new THREE.BoxGeometry(x1 - x0 - 0.08, 0.04, 0.16);
        lib.track(geo);
        const mesh = new THREE.Mesh(geo, i === 4 ? moss : joint);
        mesh.position.set((x0 + x1) / 2, y + ny * 0.04, z + nz * 0.04);
        mesh.rotation.x = tilt;
        group.add(mesh);
      }
      for (let k = 1; k < 4; k++) {
        const x = x0 + ((x1 - x0) * k) / 4;
        const geo = new THREE.BoxGeometry(0.03, 0.025, nLen * 0.86);
        lib.track(geo);
        const mesh = new THREE.Mesh(geo, joint);
        const y = (yTop + yBase) / 2;
        const z = (zTop + zToe) / 2;
        mesh.position.set(x, y + ny * 0.045, z + nz * 0.045);
        mesh.rotation.x = tilt;
        group.add(mesh);
      }
    };
    courses(0.2, 7.2);
    courses(10.6, 17.75);

    const steps = 8;
    const riser = (yTop - 0.32) / steps;
    const tread = 0.3;
    for (let i = 0; i < steps; i++) {
      put(group, lib, stone, 7.4, yTop - (i + 1) * riser, 3.15 + i * tread, 3.0, riser, tread, 0.9);
    }
    put(group, lib, stone, 7.15, 0, 3.1, 0.22, 2.0, 2.7, 1);
    put(group, lib, stone, 10.42, 0, 3.1, 0.22, 2.0, 2.7, 1);
    put(group, lib, stone, 7.15, 0.08, 5.5, 3.5, 0.24, 1.45, 1);
    put(group, lib, moss, 7.2, 0.3, 6.7, 3.4, 0.06, 0.2, 0.5);

    put(group, lib, water, 0.15, 0.02, 4.55, 17.7, 0.14, 5.15, 2);

    const ring = (x: number, t: number, hang: boolean): void => {
      const y = yTop + (yBase - yTop) * t;
      const z = zTop + (zToe - zTop) * t;
      const geo = new THREE.TorusGeometry(0.16, 0.028, 6, 12);
      lib.track(geo);
      const mesh = new THREE.Mesh(geo, iron);
      mesh.position.set(x, y + ny * 0.08, z + nz * 0.08);
      group.add(mesh);
      const pin = new THREE.BoxGeometry(0.08, 0.08, 0.1);
      lib.track(pin);
      const pinMesh = new THREE.Mesh(pin, iron);
      pinMesh.position.set(x, y + ny * 0.02, z + nz * 0.02);
      group.add(pinMesh);
      if (!hang) return;
      for (let i = 0; i < 5; i++) {
        const link = new THREE.TorusGeometry(0.05, 0.012, 5, 8);
        lib.track(link);
        const linkMesh = new THREE.Mesh(link, iron);
        linkMesh.position.set(x, y - 0.18 - i * 0.09, z + nz * 0.12);
        linkMesh.rotation.y = i % 2 === 0 ? Math.PI / 2 : 0;
        group.add(linkMesh);
      }
    };
    ring(2.1, 0.42, false);
    ring(5.0, 0.55, false);
    ring(12.5, 0.4, true);
    ring(15.7, 0.58, false);

    return group;
  },
};
