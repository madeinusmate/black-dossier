import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
  tile = 1.6,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, tile)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  group.add(mesh);
};

const gableX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  thick: number,
  points: Array<[number, number]>,
): void => {
  const first = points[0];
  if (!first) return;
  const shape = new THREE.Shape();
  shape.moveTo(first[0], first[1]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (!p) continue;
    shape.lineTo(p[0], p[1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  geo.translate(x + thick, 0, 0);
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

const log = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  length: number,
  radius: number,
  x: number,
  y: number,
  z: number,
  along: 'x' | 'z',
): void => {
  const geo = lib.track(new THREE.CylinderGeometry(radius, radius, length, 7));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  if (along === 'x') mesh.rotation.z = Math.PI / 2;
  else mesh.rotation.x = Math.PI / 2;
  group.add(mesh);
};

const frameOnZ = (
  lib: MaterialLibrary,
  group: THREE.Group,
  white: THREE.Material,
  glass: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
): void => {
  const t = 0.07;
  const d = 0.08;
  box(lib, group, white, w, t, d, x, y + h - t, z, 0.6);
  box(lib, group, white, w, t, d, x, y, z, 0.6);
  box(lib, group, white, t, h, d, x, y, z, 0.6);
  box(lib, group, white, t, h, d, x + w - t, y, z, 0.6);
  box(lib, group, glass, w - t * 2, h - t * 2, 0.03, x + t, y + t, z + 0.03, 0.5);
  box(lib, group, white, 0.045, h - t * 2, 0.045, x + w / 2 - 0.022, y + t, z + 0.04, 0.4);
  box(lib, group, white, w - t * 2, 0.045, 0.045, x + t, y + h / 2 - 0.02, z + 0.04, 0.4);
};

const frameOnX = (
  lib: MaterialLibrary,
  group: THREE.Group,
  white: THREE.Material,
  glass: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
): void => {
  const t = 0.07;
  const d = 0.08;
  box(lib, group, white, d, t, w, x, y + h - t, z, 0.6);
  box(lib, group, white, d, t, w, x, y, z, 0.6);
  box(lib, group, white, d, h, t, x, y, z, 0.6);
  box(lib, group, white, d, h, t, x, y, z + w - t, 0.6);
  box(lib, group, glass, 0.03, h - t * 2, w - t * 2, x + 0.03, y + t, z + t, 0.5);
  box(lib, group, white, 0.045, h - t * 2, 0.045, x + 0.04, y + t, z + w / 2 - 0.02, 0.4);
  box(lib, group, white, 0.045, 0.045, w - t * 2, x + 0.04, y + h / 2 - 0.02, z + t, 0.4);
};

export const element: ArchitectureElement = {
  id: 'p40-red-rorbu',
  name: 'Red rorbu',
  place: 'Arctic station',
  footprint: { w: 13.5, d: 12 },
  build: (lib) => {
    const group = new THREE.Group();
    const red = lib.standard('planks', { tint: '#a11f1b', roughness: 0.9 });
    const worn = lib.standard('planks', { tint: '#5e2c26', roughness: 0.96 });
    const doorMat = lib.standard('planks', { tint: '#7c241c', roughness: 0.86 });
    const white = lib.color('#f4f1e8', { roughness: 0.62 });
    const stone = lib.standard('rock', { tint: '#8b8176', roughness: 0.97 });
    const stoneDark = lib.standard('rock', { tint: '#5e584f', roughness: 0.98 });
    const snow = lib.standard('snow', { roughness: 0.9 });
    const snowShade = lib.standard('snow', { tint: '#d5dee8', roughness: 0.94 });
    const timber = lib.standard('planks', { tint: '#6a4e36', roughness: 0.94 });
    const glass = lib.color('#c9d8e4', { roughness: 0.18, metalness: 0.25, emissive: '#ffc27a', emissiveIntensity: 0.35 });

    const hx = 2.5;
    const hz = 2.0;
    const hw = 7;
    const hd = 5;
    const wallT = 0.16;
    const skirt = 0.58;
    const eave = 2.72;
    const ridgeY = 6.12;
    const ridgeZ = hz + hd / 2;

    const stones: Array<[number, number, number, number, number, number, number]> = [
      [1.15, 0, 1.7, 1.5, 0.42, 0.7, 1],
      [2.4, 0, 1.55, 1.8, 0.55, 0.55, 2],
      [4.1, 0, 1.62, 1.4, 0.38, 0.62, 3],
      [5.4, 0, 1.5, 2.1, 0.62, 0.58, 4],
      [7.3, 0, 1.68, 1.6, 0.46, 0.5, 5],
      [8.7, 0, 1.58, 1.3, 0.52, 0.64, 6],
      [1.9, 0, 6.45, 1.5, 0.46, 0.62, 7],
      [3.4, 0, 6.5, 1.3, 0.58, 0.55, 8],
      [7.55, 0, 6.48, 1.2, 0.4, 0.58, 9],
      [8.55, 0, 6.4, 1.35, 0.52, 0.62, 10],
      [6.7, 0, 6.55, 0.7, 0.36, 0.48, 11],
      [2.15, 0, 2.3, 0.55, 0.6, 1.4, 12],
      [2.05, 0, 3.8, 0.7, 0.44, 1.6, 13],
      [2.2, 0, 5.4, 0.5, 0.66, 1.5, 14],
      [9.15, 0, 2.4, 0.62, 0.5, 1.3, 15],
      [9.05, 0, 4.0, 0.7, 0.62, 1.7, 16],
      [9.2, 0, 5.7, 0.55, 0.4, 1.2, 17],
    ];
    for (const [x, y, z, w, h, d, seed] of stones) {
      box(lib, group, seed % 3 === 0 ? stoneDark : stone, w, h, d, x, y, z, 1.1);
    }

    box(lib, group, red, hw, eave - skirt, hd, hx, skirt, hz, 1.3);
    box(lib, group, worn, hw + 0.02, 0.36, 0.1, hx - 0.01, skirt, hz - 0.02, 0.8);
    box(lib, group, worn, hw + 0.02, 0.36, 0.1, hx - 0.01, skirt, hz + hd - 0.06, 0.8);
    box(lib, group, worn, 0.12, 0.7, hd, hx - 0.02, skirt, hz, 0.8);
    box(lib, group, worn, 0.12, 0.7, hd, hx + hw - 0.1, skirt, hz, 0.8);

    box(lib, group, white, 0.1, eave - skirt + 0.04, 0.1, hx - 0.04, skirt, hz - 0.04, 0.5);
    box(lib, group, white, 0.1, eave - skirt + 0.04, 0.1, hx + hw - 0.06, skirt, hz - 0.04, 0.5);
    box(lib, group, white, 0.1, eave - skirt + 0.04, 0.1, hx - 0.04, skirt, hz + hd - 0.06, 0.5);
    box(lib, group, white, 0.1, eave - skirt + 0.04, 0.1, hx + hw - 0.06, skirt, hz + hd - 0.06, 0.5);

    const gablePts: Array<[number, number]> = [
      [hz, eave],
      [hz + hd, eave],
      [ridgeZ, ridgeY],
    ];
    gableX(lib, group, red, hx, wallT, gablePts);
    gableX(lib, group, red, hx + hw - wallT, wallT, gablePts);

    const roofX = hx - 0.55;
    const roofL = hw + 1.7;
    slopeZ(lib, group, red, roofX, roofL, 0.12, eave, hz - 0.42, ridgeY, ridgeZ, 1.5);
    slopeZ(lib, group, red, roofX, roofL, 0.12, eave, hz + hd + 0.5, ridgeY, ridgeZ, 1.5);
    slopeZ(lib, group, white, hx - 0.02, 0.08, 0.08, eave + 0.02, hz - 0.38, ridgeY + 0.04, ridgeZ, 0.5);
    slopeZ(lib, group, white, hx + hw - 0.06, 0.08, 0.08, eave + 0.02, hz - 0.38, ridgeY + 0.04, ridgeZ, 0.5);
    slopeZ(lib, group, white, hx - 0.02, 0.08, 0.08, eave + 0.02, hz + hd + 0.46, ridgeY + 0.04, ridgeZ, 0.5);
    slopeZ(lib, group, white, hx + hw - 0.06, 0.08, 0.08, eave + 0.02, hz + hd + 0.46, ridgeY + 0.04, ridgeZ, 0.5);

    for (let i = 0; i < 7; i++) {
      const x = roofX + i * (roofL / 7) - 0.08;
      const w = roofL / 7 + 0.2;
      const puff = n01(i, 2) * 0.2;
      slopeZ(lib, group, i % 2 === 0 ? snow : snowShade, x, w, 0.14 + puff, eave + 0.1, hz - 0.28, ridgeY + 0.08, ridgeZ + 0.05, 1.4);
      slopeZ(
        lib,
        group,
        snow,
        x,
        w,
        0.22 + n01(i, 5) * 0.28,
        eave + 0.16 + puff,
        hz + hd + 0.36,
        ridgeY + 0.1,
        ridgeZ - 0.04,
        1.4,
      );
    }

    let lipX = hx - 0.2;
    let lip = 0;
    while (lipX < hx + hw + 0.35) {
      const w = 0.32 + n01(lip, 8) * 0.5;
      const drop = 0.22 + n01(lip, 9) * 0.7;
      const depth = 0.28 + n01(lip, 10) * 0.36;
      const hang = n01(lip, 11) * 0.28;
      const overDoor = lipX > 4.0 && lipX < 7.8;
      const useDrop = overDoor ? drop * 0.45 : drop;
      box(lib, group, snow, w, useDrop, depth, lipX, eave + 0.02 - useDrop * 0.15, hz + hd + 0.28 + hang, 0.8);
      if (!overDoor && n01(lip, 12) > 0.45) {
        box(lib, group, snowShade, w * 0.55, useDrop * 0.7, depth * 0.6, lipX + 0.08, eave - useDrop * 0.55, hz + hd + 0.42, 0.6);
      }
      lipX += w * 0.78;
      lip += 1;
    }

    frameOnZ(lib, group, white, glass, 3.2, 1.2, hz + hd - 0.02, 1.05, 1.15);
    frameOnZ(lib, group, white, glass, 7.15, 1.22, hz + hd - 0.02, 0.95, 1.05);
    frameOnX(lib, group, white, glass, hx + hw - 0.02, 3.55, ridgeZ - 0.38, 0.76, 0.84);

    box(lib, group, white, 1.15, 1.85, 0.1, 5.15, 0.52, hz + hd - 0.04, 0.5);
    box(lib, group, doorMat, 0.92, 1.68, 0.06, 5.26, 0.56, hz + hd + 0.02, 0.7);
    box(lib, group, white, 0.08, 0.08, 0.08, 5.95, 1.35, hz + hd + 0.05, 0.3);

    const porchX = 4.15;
    const porchZ = hz + hd;
    const porchW = 3.5;
    const porchD = 2.15;
    box(lib, group, timber, porchW, 0.1, porchD, porchX, 0.48, porchZ - 0.05, 1.1);
    for (let i = 0; i < 6; i++) {
      box(lib, group, timber, porchW, 0.04, 0.16, porchX, 0.56, porchZ + i * 0.34, 0.8);
    }
    const posts: Array<[number, number]> = [
      [porchX, porchZ],
      [porchX + porchW - 0.12, porchZ],
      [porchX, porchZ + porchD - 0.2],
      [porchX + porchW - 0.12, porchZ + porchD - 0.2],
    ];
    for (const [px, pz] of posts) {
      box(lib, group, white, 0.12, 1.95, 0.12, px, 0.52, pz, 0.4);
    }
    box(lib, group, white, porchW, 0.08, 0.08, porchX, 1.55, porchZ + porchD - 0.16, 0.5);
    slopeZ(lib, group, red, porchX - 0.15, porchW + 0.3, 0.08, 2.52, porchZ - 0.1, 2.18, porchZ + porchD + 0.05, 1.2);
    slopeZ(lib, group, snow, porchX - 0.05, porchW + 0.1, 0.12, 2.62, porchZ, 2.28, porchZ + porchD, 1.1);

    const stackX = 9.85;
    const stackZ = 3.35;
    for (let layer = 0; layer < 5; layer++) {
      const count = 4 - (layer > 3 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const radius = 0.11 + n01(layer * 5 + i, 20) * 0.035;
        log(
          lib,
          group,
          timber,
          0.85 + n01(i, 21) * 0.35,
          radius,
          stackX + 0.55,
          radius + 0.02 + layer * 0.2,
          stackZ + 0.2 + i * 0.42 + (layer % 2) * 0.12,
          'x',
        );
      }
    }
    box(lib, group, snow, 1.15, 0.12, 1.7, stackX + 0.05, 1.12, stackZ + 0.15, 1);

    box(lib, group, snowShade, 1.4, 0.16, 0.7, 1.7, 0, 4.2, 1);
    box(lib, group, snow, 0.9, 0.22, 1.1, 8.6, 0, 6.3, 1);
    box(lib, group, snow, 1.8, 0.1, 0.45, 3.2, 0, 1.35, 1);

    return group;
  },
};
