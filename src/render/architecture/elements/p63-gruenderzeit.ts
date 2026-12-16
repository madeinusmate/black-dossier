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
  tile = 2,
): void => {
  const geo = worldUvBox(w, h, d, tile);
  lib.track(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addHip = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  z: number,
  w: number,
  d: number,
  yEave: number,
  rise: number,
): void => {
  const yR = yEave + rise;
  const positions: number[] = [];
  const tri = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
  ): void => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };
  if (w >= d - 0.001) {
    const xL = x + d / 2;
    const xR = x + w - d / 2;
    const rz = z + d / 2;
    tri(x + w, yEave, z, x, yEave, z, xR, yR, rz);
    if (xR - xL > 0.02) tri(x, yEave, z, xL, yR, rz, xR, yR, rz);
    tri(x, yEave, z + d, x + w, yEave, z + d, xL, yR, rz);
    if (xR - xL > 0.02) tri(x + w, yEave, z + d, xR, yR, rz, xL, yR, rz);
    tri(x, yEave, z, x, yEave, z + d, xL, yR, rz);
    tri(x + w, yEave, z + d, x + w, yEave, z, xR, yR, rz);
  } else {
    const zL = z + w / 2;
    const zR = z + d - w / 2;
    const rx = x + w / 2;
    tri(x, yEave, z, x, yEave, z + d, rx, yR, zR);
    if (zR - zL > 0.02) tri(x, yEave, z, rx, yR, zR, rx, yR, zL);
    tri(x + w, yEave, z + d, x + w, yEave, z, rx, yR, zL);
    if (zR - zL > 0.02) tri(x + w, yEave, z + d, rx, yR, zL, rx, yR, zR);
    tri(x + w, yEave, z, x, yEave, z, rx, yR, zL);
    tri(x, yEave, z + d, x + w, yEave, z + d, rx, yR, zR);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

const addDormer = (
  group: THREE.Group,
  lib: MaterialLibrary,
  stucco: THREE.Material,
  roofMat: THREE.Material,
  frame: THREE.Material,
  glass: THREE.Material,
  cx: number,
): void => {
  const w = 1.18;
  const x = cx - w / 2;
  const zFront = 14.28;
  const depth = 0.95;
  const yBase = 14.15;
  const wallH = 1.02;
  const yEave = yBase + wallH;
  put(group, lib, stucco, x, yBase, zFront, w, wallH, 0.08, 1);
  put(group, lib, stucco, x, yBase, zFront - depth, 0.08, wallH, depth, 1);
  put(group, lib, stucco, x + w - 0.08, yBase, zFront - depth, 0.08, wallH, depth, 1);
  put(group, lib, frame, x + 0.28, yBase + 0.28, zFront + 0.04, 0.62, 0.62, 0.04, 0.6);
  put(group, lib, glass, x + 0.36, yBase + 0.36, zFront + 0.02, 0.46, 0.46, 0.03, 0.5);
  const rise = 0.48;
  const yR = yEave + rise;
  const rx = cx;
  const z0 = zFront - depth - 0.06;
  const z1 = zFront + 0.12;
  const positions: number[] = [];
  const tri = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx0: number, cy: number, cz: number,
  ): void => {
    positions.push(ax, ay, az, bx, by, bz, cx0, cy, cz);
  };
  tri(x - 0.06, yEave, z0, x - 0.06, yEave, z1, rx, yR, z1);
  tri(x - 0.06, yEave, z0, rx, yR, z1, rx, yR, z0);
  tri(x + w + 0.06, yEave, z1, x + w + 0.06, yEave, z0, rx, yR, z0);
  tri(x + w + 0.06, yEave, z1, rx, yR, z0, rx, yR, z1);
  tri(x - 0.06, yEave, z1, x + w + 0.06, yEave, z1, rx, yR, z1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, roofMat));
};

export const element: ArchitectureElement = {
  id: 'p63-gruenderzeit',
  name: 'Gründerzeit block',
  place: 'Vienna canal',
  footprint: { w: 16, d: 16 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p63-gruenderzeit';
    const stucco = lib.standard('plaster', { tint: '#d2a594', roughness: 0.9 });
    const stone = lib.standard('rock', { tint: '#c8c1b6', roughness: 0.84 });
    const roofMat = lib.track(lib.standard('roof_tiles', { tint: '#7a4636', roughness: 0.8 }).clone());
    roofMat.side = THREE.DoubleSide;
    const wood = lib.standard('planks', { tint: '#4a3228', roughness: 0.82 });
    const cobble = lib.standard('cobble', { tint: '#8b8680', roughness: 0.96 });
    const frame = lib.color('#f3efe6', { roughness: 0.58 });
    const glass = lib.color('#1a232b', { roughness: 0.18, metalness: 0.22 });
    const shopGlass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5e0e4',
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.32,
    }));
    const warm = lib.color('#ffc48a', { emissive: '#e07030', emissiveIntensity: 0.45, roughness: 0.72 });
    const iron = lib.color('#3c4044', { roughness: 0.42, metalness: 0.62 });
    const brick = lib.standard('brick', { tint: '#7a4034', roughness: 0.9 });
    const faceZ = 14.75;
    const bays = [2.6, 5.31, 8.03, 10.74, 13.45];

    put(group, lib, stucco, 0.8, 0, 0.75, 4.7, 13.05, 8.07, 2.4);
    put(group, lib, stucco, 10.5, 0, 0.75, 4.75, 13.05, 8.07, 2.4);
    put(group, lib, stucco, 0.8, 0, 8.88, 6.05, 13.05, 5.87, 2.4);
    put(group, lib, stucco, 9.2, 0, 8.88, 6.05, 13.05, 5.87, 2.4);
    put(group, lib, stucco, 6.85, 3.28, 8.88, 2.35, 9.77, 5.87, 2.4);
    put(group, lib, cobble, 5.55, 0.02, 0.8, 4.9, 0.06, 13.7, 1.3);
    put(group, lib, lib.color('#2a2622', { roughness: 0.9 }), 6.95, 3.16, 8.95, 2.15, 0.1, 5.6, 1);

    put(group, lib, stone, 0.72, 0, faceZ - 0.02, 6.05, 0.42, 0.16, 1.2);
    put(group, lib, stone, 9.28, 0, faceZ - 0.02, 6.05, 0.42, 0.16, 1.2);
    put(group, lib, stucco, 0.55, 6.95, faceZ - 0.04, 14.9, 0.1, 0.18, 1.4);
    put(group, lib, stucco, 0.55, 10.0, faceZ - 0.04, 14.9, 0.1, 0.18, 1.4);
    put(group, lib, stucco, 0.48, 13.05, 14.52, 15.04, 0.16, 0.34, 1.6);
    put(group, lib, stucco, 0.28, 13.21, 14.38, 15.44, 0.4, 0.58, 1.6);
    put(group, lib, stucco, 0.4, 13.61, 14.5, 15.2, 0.16, 0.4, 1.6);
    put(group, lib, stucco, 15.12, 13.05, 0.55, 0.28, 0.16, 14.15, 1.4);
    put(group, lib, stucco, 15.02, 13.21, 0.4, 0.5, 0.4, 14.45, 1.4);
    put(group, lib, stucco, 15.1, 13.61, 0.5, 0.36, 0.16, 14.3, 1.4);
    put(group, lib, stucco, 0.32, 13.05, 0.55, 0.28, 0.16, 14.15, 1.4);
    put(group, lib, stucco, 0.22, 13.21, 0.4, 0.46, 0.4, 14.45, 1.4);

    for (let i = 0; i < 14; i++) {
      const y = 0.5 + i * 0.88;
      const qw = i % 2 === 0 ? 0.7 : 0.4;
      put(group, lib, stone, 0.72, y, faceZ - 0.05, qw, 0.78, 0.16, 0.8);
      put(group, lib, stone, 15.33 - qw, y, faceZ - 0.05, qw, 0.78, 0.16, 0.8);
    }

    const windowZ = (
      x: number, y: number, w: number, h: number, glazing: THREE.Material, hood: boolean,
    ): void => {
      const zf = faceZ + 0.012;
      put(group, lib, frame, x, y, zf, 0.06, h, 0.07, 0.5);
      put(group, lib, frame, x + w - 0.06, y, zf, 0.06, h, 0.07, 0.5);
      put(group, lib, frame, x, y + h - 0.06, zf, w, 0.06, 0.07, 0.5);
      put(group, lib, frame, x, y, zf, w, 0.06, 0.07, 0.5);
      put(group, lib, glazing, x + 0.08, y + 0.08, zf + 0.02, w - 0.16, h - 0.16, 0.03, 0.5);
      put(group, lib, stone, x - 0.05, y - 0.07, zf, w + 0.1, 0.07, 0.2, 0.6);
      if (hood) put(group, lib, stucco, x - 0.08, y + h, zf, w + 0.16, 0.08, 0.22, 0.6);
    };

    bays.forEach((cx, index) => {
      const x = cx - 0.56;
      windowZ(x, 4.72, 1.12, 1.78, glass, true);
      windowZ(x, 7.62, 1.12, 1.72, glass, true);
      windowZ(x, 10.48, 1.12, 1.58, glass, true);
      if (index === 2) return;
      const sx = cx - 0.72;
      put(group, lib, stone, sx - 0.08, 0.4, faceZ + 0.01, 1.6, 2.62, 0.16, 1);
      put(group, lib, warm, sx + 0.1, 0.58, faceZ + 0.02, 1.24, 2.2, 0.04, 0.6);
      put(group, lib, shopGlass, sx, 0.52, faceZ + 0.07, 1.44, 2.38, 0.035, 0.8);
      put(group, lib, wood, sx, 1.55, faceZ + 0.1, 1.44, 0.06, 0.05, 0.4);
    });

    put(group, lib, stone, 6.62, 0, faceZ - 0.02, 0.28, 3.32, 0.22, 0.8);
    put(group, lib, stone, 9.15, 0, faceZ - 0.02, 0.28, 3.32, 0.22, 0.8);
    const archCx = 8.03;
    const spring = 3.28;
    const radius = 1.2;
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI - (i / 8) * Math.PI;
      const sx = archCx + Math.cos(a) * radius;
      const sy = spring + Math.sin(a) * radius;
      const wide = i === 4 ? 0.42 : 0.32;
      const geo = new THREE.BoxGeometry(wide, 0.2, 0.36);
      lib.track(geo);
      const stoneMesh = new THREE.Mesh(geo, stone);
      stoneMesh.position.set(sx, sy, faceZ + 0.12);
      stoneMesh.rotation.z = a - Math.PI / 2;
      group.add(stoneMesh);
    }
    const fanGeo = new THREE.CircleGeometry(1.05, 14, 0, Math.PI);
    lib.track(fanGeo);
    const fan = new THREE.Mesh(fanGeo, glass);
    fan.position.set(archCx, spring, faceZ + 0.06);
    group.add(fan);
    [Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].forEach((ang) => {
      const bar = new THREE.BoxGeometry(0.035, 0.98, 0.02);
      bar.translate(0, 0.49, 0);
      lib.track(bar);
      const mullion = new THREE.Mesh(bar, frame);
      mullion.position.set(archCx, spring, faceZ + 0.09);
      mullion.rotation.z = ang - Math.PI / 2;
      group.add(mullion);
    });

    const leftLeaf = new THREE.BoxGeometry(1.02, 3.12, 0.06);
    leftLeaf.translate(0.51, 1.56, 0);
    lib.track(leftLeaf);
    const leftDoor = new THREE.Mesh(leftLeaf, wood);
    leftDoor.position.set(6.92, 0, 14.58);
    leftDoor.rotation.y = 0.12;
    group.add(leftDoor);
    const rightLeaf = new THREE.BoxGeometry(1.02, 3.12, 0.06);
    rightLeaf.translate(-0.51, 1.56, 0);
    lib.track(rightLeaf);
    const rightDoor = new THREE.Mesh(rightLeaf, wood);
    rightDoor.position.set(9.12, 0, 14.58);
    rightDoor.rotation.y = -0.62;
    group.add(rightDoor);

    const sideWindow = (z: number, y: number, h: number): void => {
      const xFace = 15.26;
      put(group, lib, frame, xFace, y, z, 0.07, h, 0.06, 0.5);
      put(group, lib, frame, xFace, y, z + 0.84, 0.07, h, 0.06, 0.5);
      put(group, lib, frame, xFace, y + h - 0.06, z, 0.07, 0.06, 0.9, 0.5);
      put(group, lib, frame, xFace, y, z, 0.07, 0.06, 0.9, 0.5);
      put(group, lib, glass, xFace + 0.02, y + 0.08, z + 0.08, 0.03, h - 0.16, 0.74, 0.5);
    };
    [3.2, 6.4, 11.4].forEach((z) => {
      sideWindow(z, 4.72, 1.7);
      sideWindow(z, 7.7, 1.6);
      sideWindow(z, 10.55, 1.45);
    });

    addHip(group, lib, roofMat, 0.45, 8.7, 15.1, 6.15, 13.82, 2.45);
    addHip(group, lib, roofMat, 0.5, 0.45, 5.15, 8.4, 13.82, 2.15);
    addHip(group, lib, roofMat, 10.35, 0.45, 5.15, 8.4, 13.82, 2.15);
    put(group, lib, roofMat, 0.45, 13.64, 14.72, 15.1, 0.2, 0.16, 1.4);
    [3.4, 8.03, 12.55].forEach((cx) => {
      addDormer(group, lib, stucco, roofMat, frame, glass, cx);
    });
    [4.15, 11.35].forEach((cx) => {
      put(group, lib, brick, cx, 15.5, 11.55, 0.55, 1.85, 0.72, 0.7);
      put(group, lib, stone, cx - 0.06, 17.35, 11.48, 0.67, 0.12, 0.86, 0.5);
      const pot = new THREE.CylinderGeometry(0.1, 0.12, 0.28, 8);
      lib.track(pot);
      const potMesh = new THREE.Mesh(pot, brick);
      potMesh.position.set(cx + 0.28, 17.6, 11.9);
      group.add(potMesh);
    });

    const pipe = new THREE.CylinderGeometry(0.045, 0.045, 12.7, 8);
    lib.track(pipe);
    const pipeMesh = new THREE.Mesh(pipe, iron);
    pipeMesh.position.set(1.15, 6.55, 14.95);
    group.add(pipeMesh);
    put(group, lib, iron, 1.02, 12.85, 14.82, 0.26, 0.18, 0.2, 0.4);

    return group;
  },
};
