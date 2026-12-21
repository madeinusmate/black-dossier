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
  tile = 1.2,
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
  const rx = x + w / 2;
  const rz = z + d / 2;
  const positions = [
    x + w, yEave, z, x, yEave, z, rx, yR, rz,
    x, yEave, z + d, x + w, yEave, z + d, rx, yR, rz,
    x, yEave, z, x, yEave, z + d, rx, yR, rz,
    x + w, yEave, z + d, x + w, yEave, z, rx, yR, rz,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

export const element: ArchitectureElement = {
  id: 'p65-lock-cabin',
  name: 'Lock cabin',
  place: 'Vienna canal',
  front: '-z',
  footprint: { w: 8.6, d: 8.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p65-lock-cabin';
    const brick = lib.standard('brick', { tint: '#8d4334', roughness: 0.9 });
    const roofMat = lib.track(lib.standard('roof_tiles', { tint: '#2c2926', roughness: 0.78 }).clone());
    roofMat.side = THREE.DoubleSide;
    const wood = lib.standard('planks', { tint: '#5c4030', roughness: 0.84 });
    const concrete = lib.standard('concrete', { tint: '#9a968e', roughness: 0.92 });
    const frame = lib.color('#efe8dc', { roughness: 0.55 });
    const glass = lib.color('#1c2830', { roughness: 0.15, metalness: 0.2 });
    const iron = lib.color('#2a2e32', { roughness: 0.38, metalness: 0.72 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3d6e78',
      roughness: 0.16,
      metalness: 0.08,
      transparent: true,
      opacity: 0.62,
    }));
    const x0 = 2.25;
    const z0 = 1.85;
    const s = 4;
    const t = 0.28;
    const wallH = 2.52;

    put(group, lib, brick, x0, 0, z0, t, wallH, 1.2, 0.8);
    put(group, lib, brick, x0, 0, z0 + 2.2, t, wallH, s - 2.2, 0.8);
    put(group, lib, brick, x0, 2.05, z0 + 1.2, t, wallH - 2.05, 1.0, 0.5);
    put(group, lib, brick, x0 + s - t, 0, z0, t, wallH, s, 0.8);
    put(group, lib, brick, x0, 0, z0, s, wallH, t, 0.8);
    put(group, lib, brick, x0, 0, z0 + s - t, 1.45, wallH, t, 0.8);
    put(group, lib, brick, x0 + 2.55, 0, z0 + s - t, 1.45, wallH, t, 0.8);
    put(group, lib, brick, x0 + 1.45, 0, z0 + s - t, 1.1, 1.12, t, 0.6);
    put(group, lib, brick, x0 + 1.45, 2.12, z0 + s - t, 1.1, 0.4, t, 0.6);

    const winX = x0 + 1.52;
    const winZ = z0 + s + 0.01;
    put(group, lib, frame, winX, 1.18, winZ, 0.96, 0.9, 0.06, 0.4);
    put(group, lib, glass, winX + 0.08, 1.26, winZ + 0.02, 0.8, 0.74, 0.03, 0.3);
    put(group, lib, frame, winX + 0.46, 1.18, winZ + 0.04, 0.04, 0.9, 0.03, 0.2);

    const doorLeaf = new THREE.BoxGeometry(0.05, 1.98, 0.92);
    doorLeaf.translate(-0.025, 0.99, 0.46);
    lib.track(doorLeaf);
    const door = new THREE.Mesh(doorLeaf, wood);
    door.position.set(x0 + 0.02, 0, z0 + 1.22);
    door.rotation.y = 0.55;
    group.add(door);
    put(group, lib, iron, x0 - 0.04, 1.05, z0 + 1.7, 0.05, 0.08, 0.08, 0.2);

    put(group, lib, wood, x0 + t, 0.04, z0 + t, s - t * 2, 0.06, s - t * 2, 0.8);
    put(group, lib, wood, x0 + 1.35, 0.74, z0 + 2.55, 1.15, 0.06, 0.62, 0.5);
    put(group, lib, wood, x0 + 1.45, 0.1, z0 + 2.6, 0.08, 0.64, 0.5, 0.3);
    put(group, lib, wood, x0 + 2.35, 0.1, z0 + 2.6, 0.08, 0.64, 0.5, 0.3);
    put(group, lib, lib.color('#efe6d4', { roughness: 0.7 }), x0 + 1.55, 0.82, z0 + 2.7, 0.42, 0.02, 0.32, 0.3);
    const stool = new THREE.CylinderGeometry(0.16, 0.16, 0.46, 8);
    lib.track(stool);
    const stoolMesh = new THREE.Mesh(stool, wood);
    stoolMesh.position.set(x0 + 2.55, 0.28, z0 + 2.15);
    group.add(stoolMesh);

    addHip(group, lib, roofMat, x0 - 0.22, z0 - 0.22, s + 0.44, s + 0.44, wallH - 0.02, 1.28);
    put(group, lib, roofMat, x0 - 0.22, wallH - 0.16, z0 + s + 0.08, s + 0.44, 0.14, 0.14, 0.6);

    put(group, lib, concrete, 1.4, 0, 6.0, 6.5, 0.36, 0.72, 1.1);
    put(group, lib, water, 0.35, 0.02, 6.55, 7.9, 0.12, 1.45, 1.4);

    [0, 1, 2, 3].forEach((i) => {
      put(group, lib, wood, 0.25, 0.4, 3.55 + i * 0.28, 2.05, 0.06, 0.2, 0.7);
    });
    put(group, lib, wood, 0.3, 0.22, 3.6, 1.95, 0.16, 0.12, 0.5);
    put(group, lib, wood, 0.3, 0.22, 4.45, 1.95, 0.16, 0.12, 0.5);

    const wx = 5.9;
    const wy = 1.18;
    const wz = 6.48;
    const rim = new THREE.TorusGeometry(0.74, 0.045, 8, 20);
    lib.track(rim);
    const rimMesh = new THREE.Mesh(rim, iron);
    rimMesh.position.set(wx, wy, wz);
    group.add(rimMesh);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.BoxGeometry(0.04, 1.4, 0.035);
      lib.track(spoke);
      const spokeMesh = new THREE.Mesh(spoke, iron);
      spokeMesh.position.set(wx, wy, wz);
      spokeMesh.rotation.z = (i * Math.PI) / 6;
      group.add(spokeMesh);
    }
    const hub = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10);
    lib.track(hub);
    const hubMesh = new THREE.Mesh(hub, iron);
    hubMesh.rotation.x = Math.PI / 2;
    hubMesh.position.set(wx, wy, wz);
    group.add(hubMesh);
    const axle = new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8);
    axle.rotateX(Math.PI / 2);
    lib.track(axle);
    const axleMesh = new THREE.Mesh(axle, iron);
    axleMesh.position.set(wx, wy, 6.18);
    group.add(axleMesh);
    put(group, lib, iron, wx - 0.16, wy - 0.16, z0 + s - 0.06, 0.32, 0.32, 0.06, 0.3);
    const handle = new THREE.BoxGeometry(0.28, 0.05, 0.05);
    lib.track(handle);
    const handleMesh = new THREE.Mesh(handle, iron);
    handleMesh.position.set(wx + 0.62, wy + 0.42, wz);
    handleMesh.rotation.z = 0.6;
    group.add(handleMesh);

    return group;
  },
};
