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
  tile = 1.3,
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
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.3)), mat);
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

const blanket = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  nx: number,
  nz: number,
  heightAt: (x: number, z: number) => number,
): void => {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const cols = nx + 1;
  const id = (i: number, j: number): number => j * cols + i;
  const warm = new THREE.Color('#f4f1ea');
  const blue = new THREE.Color('#8eabc0');
  const dirt = new THREE.Color('#c3bba8');
  for (let j = 0; j <= nz; j++) {
    const z = z0 + ((z1 - z0) * j) / nz;
    for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      const h = Math.max(0.025, heightAt(x, z));
      positions.push(x, h, z);
      const crest = Math.min(1, h / 1.35);
      const tone = dirt.clone().lerp(blue, 0.35 + crest * 0.2).lerp(warm, crest);
      colors.push(tone.r, tone.g, tone.b);
      uvs.push(x * 0.35, z * 0.35);
    }
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = id(i, j);
      const b = id(i + 1, j);
      const c = id(i, j + 1);
      const d = id(i + 1, j + 1);
      indices.push(a, c, d, a, d, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(lib.track(geo), mat));
};

export const element: ArchitectureElement = {
  id: 'p48-scour-drift',
  name: 'Scour and drift',
  place: 'Arctic station',
  footprint: { w: 16, d: 14 },
  build: (lib) => {
    const group = new THREE.Group();
    const wall = lib.standard('planks', { tint: '#5c5348', roughness: 0.92 });
    const trim = lib.color('#d9d3c6', { roughness: 0.7 });
    const doorMat = lib.standard('planks', { tint: '#3a332c', roughness: 0.88 });
    const glass = lib.color('#b7c9d6', { roughness: 0.18, metalness: 0.2, emissive: '#ffd2a8', emissiveIntensity: 0.28 });
    const gravel = lib.standard('dirt', { tint: '#7a7164', roughness: 0.97 });
    const grit = lib.standard('rock', { tint: '#8d867c', roughness: 0.98 });
    const skiff = lib.standard('snow', { tint: '#c9c3b2', roughness: 0.95 });
    const snow = lib.standard('snow', { roughness: 0.9, vertexColors: true, grayscale: true });
    const pack = lib.standard('snow', { tint: '#b7bdc2', roughness: 0.8 });
    const roof = lib.standard('planks', { tint: '#4e463e', roughness: 0.9 });

    const hx = 4.05;
    const hz = 3.55;
    const hw = 5.15;
    const hd = 4.05;
    const eave = 2.28;
    const ridgeY = 3.22;
    const ridgeZ = hz + hd / 2;
    const north = hz + hd;

    box(lib, group, wall, hw, eave, 0.14, hx, 0, hz, 1.2);
    box(lib, group, wall, 0.14, eave, hd - 0.14, hx, 0, hz + 0.14, 1.2);

    const winX = hx + 1.55;
    const winW = 1.2;
    const sill = 1.28;
    const winH = 0.74;
    box(lib, group, wall, hw, sill, 0.14, hx, 0, north - 0.14, 1.2);
    box(lib, group, wall, hw, eave - (sill + winH), 0.14, hx, sill + winH, north - 0.14, 1.2);
    box(lib, group, wall, winX - hx, winH, 0.14, hx, sill, north - 0.14, 1);
    box(lib, group, wall, hx + hw - (winX + winW), winH, 0.14, winX + winW, sill, north - 0.14, 1);
    box(lib, group, trim, winW + 0.1, 0.06, 0.08, winX - 0.05, sill + winH, north - 0.02, 0.4);
    box(lib, group, trim, winW + 0.1, 0.06, 0.08, winX - 0.05, sill - 0.02, north - 0.02, 0.4);
    box(lib, group, trim, 0.06, winH, 0.08, winX - 0.05, sill, north - 0.02, 0.4);
    box(lib, group, trim, 0.06, winH, 0.08, winX + winW - 0.01, sill, north - 0.02, 0.4);
    box(lib, group, glass, winW - 0.08, winH - 0.08, 0.03, winX + 0.04, sill + 0.04, north + 0.01, 0.4);

    const doorZ = hz + 1.35;
    const doorW = 0.95;
    const doorH = 1.85;
    const east = hx + hw;
    box(lib, group, wall, 0.14, eave, doorZ - hz, east - 0.14, 0, hz, 1);
    box(lib, group, wall, 0.14, eave, north - 0.14 - (doorZ + doorW), east - 0.14, 0, doorZ + doorW, 1);
    box(lib, group, wall, 0.14, eave - doorH, doorW, east - 0.14, doorH, doorZ, 1);
    box(lib, group, trim, 0.08, doorH + 0.06, 0.07, east - 0.02, 0.02, doorZ - 0.04, 0.4);
    box(lib, group, trim, 0.08, doorH + 0.06, 0.07, east - 0.02, 0.02, doorZ + doorW - 0.03, 0.4);
    box(lib, group, trim, 0.08, 0.07, doorW + 0.08, east - 0.02, doorH, doorZ - 0.04, 0.4);
    box(lib, group, doorMat, 0.06, doorH - 0.08, doorW - 0.1, east + 0.01, 0.06, doorZ + 0.05, 0.6);

    const gable: Array<[number, number]> = [
      [hz, eave],
      [north, eave],
      [ridgeZ, ridgeY],
    ];
    gableX(lib, group, wall, hx, 0.12, gable);
    gableX(lib, group, wall, east - 0.12, 0.12, gable);
    slopeZ(lib, group, roof, hx - 0.18, hw + 0.36, 0.08, eave, hz - 0.18, ridgeY, ridgeZ);
    slopeZ(lib, group, roof, hx - 0.18, hw + 0.36, 0.08, eave, north + 0.22, ridgeY, ridgeZ);
    slopeZ(lib, group, skiff, hx + 0.2, 1.5, 0.05, eave + 0.08, hz - 0.05, ridgeY + 0.02, ridgeZ);
    slopeZ(lib, group, skiff, hx + 3.1, 1.3, 0.04, eave + 0.06, hz + 0.15, ridgeY, ridgeZ + 0.1);
    slopeZ(lib, group, snow, hx - 0.05, hw + 0.15, 0.1, eave + 0.1, north + 0.12, ridgeY + 0.04, ridgeZ);

    blanket(lib, group, snow, hx - 0.35, east - 0.15, north - 0.02, 12.15, 18, 16, (x, z) => {
      const outward = z - (north - 0.02);
      const t = 1 - outward / 4.5;
      if (t <= 0) return 0.03;
      const along = Math.exp(-((x - (winX + winW / 2)) ** 2) / (2 * 1.2 ** 2));
      return 0.03 + 1.36 * Math.max(0, t) ** 1.2 * (0.32 + 0.68 * along);
    });

    const pathZ = doorZ + 0.08;
    box(lib, group, gravel, 5.3, 0.045, 1.05, east - 0.02, 0.01, pathZ, 1.4);
    blanket(lib, group, snow, east + 0.05, 14.7, pathZ + 0.95, pathZ + 2.05, 12, 4, (x) => {
      const fade = 1 - Math.max(0, x - 13.4) / 1.4;
      return 0.08 + 0.48 * Math.max(0, fade);
    });
    blanket(lib, group, snow, east + 0.05, 14.7, pathZ - 1.15, pathZ - 0.05, 12, 4, (x) => {
      const fade = 1 - Math.max(0, x - 13.4) / 1.4;
      return 0.06 + 0.42 * Math.max(0, fade);
    });

    for (let i = 0; i < 16; i++) {
      const x = 0.4 + n01(i, 3) * 3.4 + (i % 3) * 0.15;
      const z = 0.4 + n01(i, 5) * 2.9 + (i > 8 ? hz - 0.3 : 0);
      const w = 0.45 + n01(i, 6) * 0.7;
      const d = 0.35 + n01(i, 7) * 0.55;
      const mat = i % 2 === 0 ? gravel : grit;
      box(lib, group, mat, w, 0.04, d, x, 0, z, 0.8);
      if (n01(i, 8) > 0.45) {
        box(lib, group, skiff, w * 0.6, 0.035, d * 0.5, x + 0.08, 0.03, z + 0.06, 0.6);
      }
    }
    for (let i = 0; i < 8; i++) {
      box(lib, group, i % 2 ? gravel : skiff, 0.5 + n01(i, 11) * 0.4, 0.03, 0.35, 0.5 + i * 0.4, 0, hz + 0.4 + n01(i, 12) * 1.2, 0.6);
    }

    box(lib, group, pack, 3.2, 0.025, 0.16, 0.6, 0.015, 1.4, 0.5);
    box(lib, group, pack, 3.2, 0.025, 0.16, 0.6, 0.015, 1.85, 0.5);

    for (let i = 0; i < 5; i++) {
      const geo = lib.track(new THREE.SphereGeometry(0.1, 6, 5));
      const mesh = new THREE.Mesh(geo, pack);
      mesh.scale.set(1.35, 0.16, 0.85);
      mesh.position.set(east + 0.7 + i * 0.85, 0.05, pathZ + 0.35 + (i % 2) * 0.28);
      mesh.rotation.y = n01(i, 15);
      group.add(mesh);
    }

    return group;
  },
};
