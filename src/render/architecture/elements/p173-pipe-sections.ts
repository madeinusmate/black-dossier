import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSection = (
  lib: MaterialLibrary,
  parent: THREE.Group,
  steel: THREE.Material,
  cut: THREE.Material,
  black: THREE.Material,
  straw: THREE.Material,
  timber: THREE.Material,
  hole: THREE.Material,
  x: number,
  z: number,
  len: number,
  r: number,
  yaw: number,
  packNear: boolean,
): void => {
  const stock = new THREE.Group();
  stock.position.set(x, r + 0.22, z);
  stock.rotation.y = yaw;

  const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 20, 1, true)), steel);
  pipe.rotation.x = Math.PI / 2;
  stock.add(pipe);

  const band = new THREE.Mesh(
    lib.track(new THREE.CylinderGeometry(r + 0.02, r + 0.02, len * 0.36, 18, 1, true)),
    black,
  );
  band.rotation.x = Math.PI / 2;
  band.position.z = len * 0.06;
  stock.add(band);

  const rimGeo = lib.track(new THREE.TorusGeometry(r - 0.008, 0.045, 6, 20));
  const nearRim = new THREE.Mesh(rimGeo, cut);
  nearRim.position.z = len / 2;
  stock.add(nearRim);
  const farRim = new THREE.Mesh(rimGeo, cut);
  farRim.position.z = -len / 2;
  stock.add(farRim);

  const mouthGeo = lib.track(new THREE.CircleGeometry(r * 0.88, 18));
  const nearMouth = new THREE.Mesh(mouthGeo, hole);
  nearMouth.position.z = len / 2 - 0.08;
  stock.add(nearMouth);
  const farMouth = new THREE.Mesh(mouthGeo, hole);
  farMouth.position.z = -len / 2 + 0.08;
  farMouth.rotation.y = Math.PI;
  stock.add(farMouth);

  const packZ = packNear ? len / 2 - 0.02 : -len / 2 + 0.02;
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.4;
    const wad = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.08, 0.11, 0.28)), straw);
    wad.position.set(Math.cos(ang) * r * 0.38, Math.sin(ang) * r * 0.38, packZ);
    wad.rotation.z = ang;
    stock.add(wad);
  }

  const beamW = r * 2 + 0.9;
  addBox(lib, stock, timber, -beamW / 2, -r - 0.16, -len * 0.32, beamW, 0.16, 0.26, 0.3);
  addBox(lib, stock, timber, -beamW / 2, -r - 0.16, len * 0.18, beamW, 0.16, 0.26, 0.3);
  addBox(lib, stock, black, -0.05, -r - 0.03, -len * 0.16, 0.1, 0.05, len * 0.4, 0.15);

  parent.add(stock);
};

export const element: ArchitectureElement = {
  id: 'p173-pipe-sections',
  name: 'Pipe sections',
  place: 'Syria pump station',
  footprint: { w: 8.6, d: 6.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const steel = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.62 });
    const cut = lib.color('#b7c0c8', { roughness: 0.28, metalness: 0.78 });
    const black = lib.color('#0b0c0d', { roughness: 0.22, metalness: 0.42 });
    const straw = lib.color('#d4c078', { roughness: 0.94 });
    const timber = lib.color('#2a2118', { roughness: 0.58, metalness: 0.08 });
    const hole = lib.track(
      new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.95, side: THREE.DoubleSide }),
    );

    addBox(lib, group, sand, 0.12, 0, 0.12, 8.35, 0.05, 6.1, 0.85);
    addSection(lib, group, steel, cut, black, straw, timber, hole, 1.85, 2.55, 3.35, 0.5, 0.07, false);
    addSection(lib, group, steel, cut, black, straw, timber, hole, 4.3, 3.85, 2.45, 0.4, -0.16, true);
    addSection(lib, group, steel, cut, black, straw, timber, hole, 6.75, 2.35, 3.05, 0.55, 0.09, false);

    addBox(lib, group, straw, 1.15, 0.05, 5.35, 0.4, 0.06, 0.22, 0.15);
    addBox(lib, group, straw, 5.9, 0.05, 0.4, 0.28, 0.05, 0.24, 0.12);
    addBox(lib, group, black, 3.55, 0.05, 1.15, 0.45, 0.02, 0.28, 0.12);

    return group;
  },
};
