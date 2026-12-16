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
  const xL = x + d / 2;
  const xR = x + w - d / 2;
  const rz = z + d / 2;
  tri(x + w, yEave, z, x, yEave, z, xR, yR, rz);
  if (xR - xL > 0.02) tri(x, yEave, z, xL, yR, rz, xR, yR, rz);
  tri(x, yEave, z + d, x + w, yEave, z + d, xL, yR, rz);
  if (xR - xL > 0.02) tri(x + w, yEave, z + d, xR, yR, rz, xL, yR, rz);
  tri(x, yEave, z, x, yEave, z + d, xL, yR, rz);
  tri(x + w, yEave, z + d, x + w, yEave, z, xR, yR, rz);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

export const element: ArchitectureElement = {
  id: 'p64-coffeehouse',
  name: 'Coffeehouse corner',
  place: 'Vienna canal',
  footprint: { w: 12, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p64-coffeehouse';
    const stucco = lib.standard('plaster', { tint: '#ddd4c4', roughness: 0.9 });
    const wood = lib.standard('planks', { tint: '#6a4632', roughness: 0.72 });
    const frame = lib.color('#f7f3ea', { roughness: 0.55 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5ebe8',
      roughness: 0.06,
      metalness: 0.04,
      transparent: true,
      opacity: 0.22,
    }));
    const glassDark = lib.color('#243038', { roughness: 0.2, metalness: 0.16 });
    const awningMat = lib.color('#f4efe4', { roughness: 0.78 });
    const brass = lib.color('#b08d57', { roughness: 0.32, metalness: 0.7 });
    const warm = lib.color('#ffd2a8', { emissive: '#ff8a3c', emissiveIntensity: 0.65, roughness: 0.6 });
    const floor = lib.standard('planks', { tint: '#8a6244', roughness: 0.7 });
    const roofMat = lib.track(lib.standard('roof_tiles', { tint: '#6e5348', roughness: 0.82 }).clone());
    roofMat.side = THREE.DoubleSide;
    const cloth = lib.color('#efe6d4', { roughness: 0.9 });

    put(group, lib, stucco, 0.45, 3.5, 0.45, 8.55, 6.35, 8.55, 2.4);
    put(group, lib, stucco, 0.45, 0, 0.45, 5.5, 3.5, 5.5, 2.2);
    put(group, lib, wood, 0.45, 0, 6.0, 5.4, 0.18, 3.0, 1);
    put(group, lib, wood, 6.0, 0, 0.45, 2.95, 0.18, 5.5, 1);
    put(group, lib, floor, 5.7, 0.12, 5.7, 4.4, 0.08, 4.4, 1.2);
    put(group, lib, warm, 6.2, 3.15, 6.2, 2.6, 0.06, 2.6, 1);

    const pier = (x: number, z: number, w: number, d: number): void => {
      put(group, lib, wood, x, 0.15, z, w, 3.22, d, 0.6);
    };
    pier(5.85, 8.72, 0.28, 0.28);
    pier(8.72, 5.85, 0.28, 0.28);
    pier(8.62, 8.62, 0.32, 0.32);
    pier(10.22, 8.55, 0.16, 0.16);
    pier(8.55, 10.22, 0.16, 0.16);
    pier(10.18, 10.18, 0.18, 0.18);

    const glassPane = (x: number, y: number, z: number, w: number, h: number, d: number): void => {
      put(group, lib, glass, x, y, z, w, h, d, 0.8);
    };
    glassPane(6.15, 0.22, 8.86, 2.45, 3.05, 0.04);
    glassPane(8.86, 0.22, 6.15, 0.04, 3.05, 2.45);
    glassPane(8.85, 0.22, 10.32, 1.35, 3.0, 0.04);
    glassPane(10.32, 0.22, 8.85, 0.04, 3.0, 1.35);

    const doorGeo = new THREE.BoxGeometry(1.15, 2.7, 0.04);
    lib.track(doorGeo);
    const door = new THREE.Mesh(doorGeo, glass);
    door.position.set(9.72, 1.55, 9.72);
    door.rotation.y = Math.PI / 4;
    group.add(door);
    const jamb = new THREE.BoxGeometry(1.28, 0.08, 0.08);
    lib.track(jamb);
    const head = new THREE.Mesh(jamb, wood);
    head.position.set(9.72, 2.95, 9.72);
    head.rotation.y = Math.PI / 4;
    group.add(head);
    put(group, lib, brass, 9.95, 1.15, 9.95, 0.06, 0.1, 0.06, 0.2);

    const mullionZ = (x: number, z: number, h: number): void => {
      put(group, lib, wood, x, 0.22, z, 0.05, h, 0.06, 0.3);
    };
    [6.7, 7.45, 8.2].forEach((x) => mullionZ(x, 8.84, 3.05));
    [6.7, 7.45, 8.2].forEach((z) => put(group, lib, wood, 8.84, 0.22, z, 0.06, 3.05, 0.05, 0.3));
    put(group, lib, wood, 6.15, 1.7, 8.9, 2.45, 0.05, 0.05, 0.3);
    put(group, lib, wood, 8.9, 1.7, 6.15, 0.05, 0.05, 2.45, 0.3);

    const awningNorth = new THREE.BoxGeometry(4.7, 0.045, 2.05);
    awningNorth.translate(0, 0, 1.025);
    lib.track(awningNorth);
    const awnN = new THREE.Mesh(awningNorth, awningMat);
    awnN.position.set(8.05, 3.4, 9.0);
    awnN.rotation.x = 0.2;
    group.add(awnN);
    const awningEast = new THREE.BoxGeometry(2.05, 0.045, 4.3);
    awningEast.translate(1.025, 0, 0);
    lib.track(awningEast);
    const awnE = new THREE.Mesh(awningEast, awningMat);
    awnE.position.set(9.0, 3.4, 7.85);
    awnE.rotation.z = -0.2;
    group.add(awnE);
    put(group, lib, awningMat, 9.0, 3.22, 9.0, 2.15, 0.04, 2.15, 1);
    [0, 1, 2, 3, 4, 5].forEach((i) => {
      const drop = i % 2 === 0 ? 0.22 : 0.12;
      put(group, lib, cloth, 6.15 + i * 0.72, 2.72, 10.95, 0.62, drop, 0.03, 0.4);
      put(group, lib, cloth, 10.95, 2.72, 6.2 + i * 0.62, 0.03, drop, 0.52, 0.4);
    });

    put(group, lib, lib.color('#f7f1e4', { roughness: 0.7 }), 9.08, 1.35, 6.35, 0.04, 0.72, 0.48, 0.4);
    put(group, lib, brass, 9.08, 1.32, 6.32, 0.02, 0.78, 0.54, 0.2);
    put(group, lib, wood, 9.12, 2.15, 6.55, 0.03, 0.16, 0.16, 0.2);

    const table = (x: number, z: number): void => {
      const top = new THREE.CylinderGeometry(0.42, 0.42, 0.045, 14);
      lib.track(top);
      const topMesh = new THREE.Mesh(top, wood);
      topMesh.position.set(x, 0.78, z);
      group.add(topMesh);
      const ped = new THREE.CylinderGeometry(0.05, 0.07, 0.64, 8);
      lib.track(ped);
      const pedMesh = new THREE.Mesh(ped, brass);
      pedMesh.position.set(x, 0.44, z);
      group.add(pedMesh);
    };
    table(7.15, 7.55);
    table(8.05, 6.55);
    table(6.55, 8.15);
    const chair = (x: number, z: number, rot: number): void => {
      put(group, lib, wood, x, 0.46, z, 0.34, 0.05, 0.34, 0.4);
      const back = new THREE.BoxGeometry(0.34, 0.4, 0.04);
      lib.track(back);
      const backMesh = new THREE.Mesh(back, wood);
      backMesh.position.set(x + 0.17, 0.78, z + 0.17);
      backMesh.rotation.y = rot;
      group.add(backMesh);
    };
    chair(6.7, 7.15, 0.4);
    chair(7.45, 7.9, -0.6);
    chair(7.65, 6.15, 0.8);
    chair(8.4, 6.85, 2.2);

    put(group, lib, wood, 5.85, 0.9, 5.85, 1.7, 0.08, 0.55, 0.6);
    put(group, lib, wood, 5.85, 0.9, 6.35, 0.55, 0.08, 1.3, 0.6);
    put(group, lib, brass, 5.9, 1.15, 5.9, 0.9, 0.04, 0.04, 0.2);
    const lamp = new THREE.SphereGeometry(0.1, 10, 8);
    lib.track(lamp);
    const lampMesh = new THREE.Mesh(lamp, lib.color('#ffe1b0', { emissive: '#ff9a40', emissiveIntensity: 0.9, roughness: 0.4 }));
    lampMesh.position.set(7.6, 2.75, 7.5);
    group.add(lampMesh);
    const cord = new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6);
    lib.track(cord);
    const cordMesh = new THREE.Mesh(cord, lib.color('#2c241c', { roughness: 0.6 }));
    cordMesh.position.set(7.6, 3.15, 7.5);
    group.add(cordMesh);

    const plainWindow = (x: number, y: number, z: number, along: 'x' | 'z'): void => {
      if (along === 'x') {
        put(group, lib, frame, x, y, z, 0.95, 1.55, 0.06, 0.5);
        put(group, lib, glassDark, x + 0.08, y + 0.08, z + 0.02, 0.79, 1.39, 0.03, 0.4);
      } else {
        put(group, lib, frame, x, y, z, 0.06, 1.55, 0.95, 0.5);
        put(group, lib, glassDark, x + 0.02, y + 0.08, z + 0.08, 0.03, 1.39, 0.79, 0.4);
      }
    };
    [1.3, 3.5, 5.8, 7.5].forEach((x) => {
      plainWindow(x, 4.15, 9.01, 'x');
      plainWindow(x, 7.15, 9.01, 'x');
    });
    [1.3, 3.5, 5.8, 7.5].forEach((z) => {
      plainWindow(9.01, 4.15, z, 'z');
      plainWindow(9.01, 7.15, z, 'z');
    });

    put(group, lib, stucco, 0.35, 9.85, 0.35, 8.75, 0.16, 8.75, 1.5);
    put(group, lib, stucco, 0.22, 10.01, 8.85, 8.95, 0.22, 0.28, 1);
    put(group, lib, stucco, 8.85, 10.01, 0.22, 0.28, 0.22, 8.95, 1);
    addHip(group, lib, roofMat, 0.35, 0.35, 8.75, 8.75, 10.2, 1.15);

    return group;
  },
};
