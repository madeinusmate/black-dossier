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
  tile = 1.5,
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
    uvs.push((positions[i] ?? 0) / 2, (positions[i + 2] ?? 0) / 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

const addArch = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x0: number,
  x1: number,
  zc: number,
  yc: number,
  radius: number,
): void => {
  const segments = 14;
  const positions: number[] = [];
  const indices: number[] = [];
  const vert = (x: number, y: number, z: number): number => {
    const i = positions.length / 3;
    positions.push(x, y, z);
    return i;
  };
  const row0: number[] = [];
  const row1: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (Math.PI * i) / segments;
    const y = yc + Math.sin(a) * radius;
    const z = zc + Math.cos(a) * radius;
    row0.push(vert(x0, y, z));
    row1.push(vert(x1, y, z));
  }
  for (let i = 0; i < segments; i++) {
    const a0 = row0[i];
    const a1 = row0[i + 1];
    const b0 = row1[i];
    const b1 = row1[i + 1];
    if (a0 === undefined || a1 === undefined || b0 === undefined || b1 === undefined) continue;
    indices.push(a0, b0, b1, a0, b1, a1);
  }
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

const addRamp = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  thickness: number,
): void => {
  const positions = [
    x0, y0, z0,
    x1, y1, z0,
    x1, y1, z1,
    x0, y0, z1,
    x0, y0 - thickness, z0,
    x1, y1 - thickness, z0,
    x1, y1 - thickness, z1,
    x0, y0 - thickness, z1,
  ];
  const indices = [
    0, 3, 2, 0, 2, 1,
    4, 5, 6, 4, 6, 7,
    0, 1, 5, 0, 5, 4,
    3, 7, 6, 3, 6, 2,
    0, 4, 7, 0, 7, 3,
    1, 2, 6, 1, 6, 5,
  ];
  const uvs: number[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    uvs.push((positions[i] ?? 0) / 1.4, (positions[i + 2] ?? 0) / 1.4);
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
  id: 'p69-quay-towpath',
  name: 'Quay and towpath',
  place: 'Vienna canal',
  footprint: { w: 18, d: 13 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p69-quay-towpath';
    const stone = lib.track(lib.standard('rock', { tint: '#a8a296', roughness: 0.92 }).clone());
    stone.side = THREE.DoubleSide;
    const cobble = lib.standard('cobble', { tint: '#8c8882', roughness: 0.95 });
    const gravel = lib.standard('dirt', { tint: '#6a6256', roughness: 0.98 });
    const wood = lib.standard('planks', { tint: '#6a5344', roughness: 0.8 });
    const iron = lib.color('#2a2e32', { roughness: 0.4, metalness: 0.7 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3c6c76',
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.58,
    }));

    const yQuay = 2;
    const yPath = 0.12;
    put(group, lib, cobble, 0, yQuay - 0.28, 0, 11.2, 0.28, 5.05, 1.3);
    put(group, lib, cobble, 3.9, yQuay - 0.22, 4.7, 1.5, 0.16, 0.4, 0.8);
    addRamp(group, lib, cobble, 11.2, 13.25, yQuay, 2.55, 0, 5.05, 0.32);

    const zBack = 4.55;
    const zTop = 4.95;
    const zToe = 5.85;
    addBatter(group, lib, stone, 0.1, 3.75, zBack, zTop, zToe, yPath, yQuay);
    addBatter(group, lib, stone, 5.45, 13.1, zBack, zTop, zToe, yPath, yQuay);
    addBatter(group, lib, stone, 13.15, 17.9, zBack, zTop, zToe, 0.4, 2.15);

    const steps = 9;
    const riser = (yQuay - yPath) / steps;
    const tread = 0.28;
    for (let i = 0; i < steps; i++) {
      put(
        group, lib, stone,
        3.85,
        yQuay - (i + 1) * riser,
        4.9 + i * tread,
        1.5,
        riser,
        tread,
        0.8,
      );
    }
    put(group, lib, stone, 3.7, yPath, 4.85, 0.16, 1.7, 2.55, 0.7);
    put(group, lib, stone, 5.35, yPath, 4.85, 0.16, 1.7, 2.55, 0.7);

    put(group, lib, gravel, 0.1, 0.02, 6.25, 17.75, 0.1, 3.05, 1.2);
    put(group, lib, stone, 0.1, yPath, 9.2, 17.7, 0.18, 0.22, 0.8);
    put(group, lib, water, 0.05, 0, 9.35, 17.9, 0.08, 3.45, 2);

    const bx0 = 13.2;
    const bx1 = 18;
    const zc = 7.75;
    const yc = 0.48;
    const radius = 1.68;
    addArch(group, lib, stone, bx0, bx1, zc, yc, radius);
    for (let i = 0; i <= 8; i++) {
      const a = (Math.PI * i) / 8;
      const y = yc + Math.sin(a) * (radius + 0.16);
      const z = zc + Math.cos(a) * (radius + 0.16);
      const geo = new THREE.BoxGeometry(0.28, 0.22, 0.28);
      lib.track(geo);
      const mesh = new THREE.Mesh(geo, stone);
      mesh.position.set(bx0 + 0.08, y, z);
      mesh.rotation.x = a - Math.PI / 2;
      group.add(mesh);
    }
    put(group, lib, stone, bx0, 0, 5.55, bx1 - bx0, 0.7, 0.7, 1);
    put(group, lib, stone, bx0, 0, 9.25, bx1 - bx0, 0.62, 0.55, 1);
    put(group, lib, cobble, bx0, 2.02, 0.15, bx1 - bx0, 0.54, 10.35, 1.2);
    put(group, lib, stone, bx0, 2.5, 0.15, 0.22, 0.55, 10.35, 0.6);
    put(group, lib, stone, bx1 - 0.22, 2.5, 0.15, 0.22, 0.55, 10.35, 0.6);
    put(group, lib, stone, bx0, 2.5, 10.28, bx1 - bx0, 0.42, 0.18, 0.5);

    const ring = (x: number, y: number, z: number): void => {
      const geo = new THREE.TorusGeometry(0.14, 0.026, 6, 10);
      lib.track(geo);
      const mesh = new THREE.Mesh(geo, iron);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    ring(1.6, 1.15, 5.95);
    ring(8.4, 1.05, 6.0);
    ring(11.2, 1.2, 5.9);

    const bollard = new THREE.CylinderGeometry(0.12, 0.14, 0.85, 8);
    lib.track(bollard);
    const bollardMesh = new THREE.Mesh(bollard, iron);
    bollardMesh.position.set(2.1, yQuay + 0.42, 3.6);
    group.add(bollardMesh);

    const hull = new THREE.SphereGeometry(0.5, 12, 8);
    lib.track(hull);
    const hullMesh = new THREE.Mesh(hull, wood);
    hullMesh.scale.set(3.1, 0.52, 0.95);
    hullMesh.position.set(2.35, 0.3, 9.35);
    group.add(hullMesh);
    const bow = new THREE.ConeGeometry(0.26, 0.7, 8);
    bow.rotateZ(-Math.PI / 2);
    lib.track(bow);
    const bowMesh = new THREE.Mesh(bow, wood);
    bowMesh.scale.set(1, 0.62, 0.9);
    bowMesh.position.set(4.05, 0.38, 9.35);
    group.add(bowMesh);
    put(group, lib, wood, 1.7, 0.42, 9.05, 2.2, 0.04, 0.08, 0.4);
    put(group, lib, wood, 1.7, 0.42, 9.58, 2.2, 0.04, 0.08, 0.4);
    put(group, lib, wood, 2.4, 0.4, 9.15, 0.35, 0.04, 0.4, 0.3);

    return group;
  },
};
