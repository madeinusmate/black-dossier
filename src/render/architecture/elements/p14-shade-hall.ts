import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const W = 14.4;
const D = 10.6;

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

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
  tile = 1.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addBeam = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.05) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.09, 0.1, len)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

const sheetGrid = (
  lib: MaterialLibrary,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  sample: (x: number, z: number) => number,
  yShift: number,
  flip: boolean,
): THREE.BufferGeometry => {
  const sx = 16;
  const sz = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let iz = 0; iz <= sz; iz += 1) {
    for (let ix = 0; ix <= sx; ix += 1) {
      const x = x0 + ((x1 - x0) * ix) / sx;
      const z = z0 + ((z1 - z0) * iz) / sz;
      positions.push(x, sample(x, z) + yShift, z);
      uvs.push(x / 0.34, z / 0.34);
    }
  }
  const row = sx + 1;
  for (let iz = 0; iz < sz; iz += 1) {
    for (let ix = 0; ix < sx; ix += 1) {
      const a = iz * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      if (flip) indices.push(a, b, c, b, d, c);
      else indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return lib.track(geo);
};

export const element: ArchitectureElement = {
  id: 'p14-shade-hall',
  name: 'Open shade hall',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const iron = lib.standard('corrugated', { tint: '#b7b1a4', roughness: 0.58, metalness: 0.62 });
    const ironUnder = lib.color('#2a2824', { roughness: 0.8, metalness: 0.28 });
    const steel = lib.color('#5e6360', { roughness: 0.46, metalness: 0.72 });
    const rust = lib.color('#7a4630', { roughness: 0.84, metalness: 0.28 });
    const wood = lib.standard('planks', { tint: '#8a6844', roughness: 0.9 });
    const footingMat = lib.standard('concrete', { tint: '#c8c2b4', roughness: 0.94 });
    const pack = lib.standard('dirt', { tint: '#5a4632', roughness: 1, vertexColors: true, grayscale: true });

    const xs = [1.28, 5.02, 8.78, 12.48];
    const zs = [1.32, 4.95, 8.55];
    const hs = [
      [3.5, 3.42, 3.34, 3.26],
      [3.02, 2.94, 2.86, 2.76],
      [2.52, 2.44, 2.36, 2.28],
    ];
    const sags = [
      [0.16, 0.3, 0.18],
      [0.22, 0.36, 0.2],
    ];
    const heightAt = (col: number, row: number): number => hs[row]?.[col] ?? 3;

    for (let j = 0; j < zs.length - 1; j += 1) {
      for (let i = 0; i < xs.length - 1; i += 1) {
        const xA = xs[i] ?? 0;
        const xB = xs[i + 1] ?? 0;
        const zA = zs[j] ?? 0;
        const zB = zs[j + 1] ?? 0;
        const h00 = heightAt(i, j);
        const h10 = heightAt(i + 1, j);
        const h01 = heightAt(i, j + 1);
        const h11 = heightAt(i + 1, j + 1);
        const sag = sags[j]?.[i] ?? 0.2;
        const x0 = xA - (i === 0 ? 0.5 : 0.08);
        const x1 = xB + (i === xs.length - 2 ? 0.5 : 0.08);
        const z0 = zA - (j === 0 ? 0.42 : 0.06);
        const z1 = zB + (j === zs.length - 2 ? 0.62 : 0.06);
        const sample = (x: number, z: number): number => {
          const u = clamp((x - xA) / (xB - xA), 0, 1);
          const v = clamp((z - zA) / (zB - zA), 0, 1);
          const h = (1 - u) * (1 - v) * h00 + u * (1 - v) * h10 + (1 - u) * v * h01 + u * v * h11;
          const droop = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * sag;
          const rib = Math.sin(x * 36.5) * 0.012;
          const lap = (i + j) % 2 === 0 ? 0.016 : 0;
          return h - droop + rib + lap;
        };
        group.add(new THREE.Mesh(sheetGrid(lib, x0, z0, x1, z1, sample, 0, false), iron));
        group.add(new THREE.Mesh(sheetGrid(lib, x0, z0, x1, z1, sample, -0.028, true), ironUnder));
      }
    }

    for (let row = 0; row < zs.length; row += 1) {
      for (let col = 0; col < xs.length; col += 1) {
        const x = xs[col] ?? 0;
        const z = zs[row] ?? 0;
        const h = heightAt(col, row);
        const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.065, 0.072, h - 0.08, 8)), steel);
        pole.position.set(x, (h - 0.08) / 2 + 0.08, z);
        group.add(pole);
        const rustBand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.078, 0.08, 0.28, 8)), rust);
        rustBand.position.set(x, 0.26, z);
        group.add(rustBand);
        addBox(group, lib, footingMat, x - 0.2, 0, z - 0.2, 0.4, 0.12, 0.4, 0.8);
      }
    }

    for (let row = 0; row < zs.length; row += 1) {
      for (let col = 0; col < xs.length - 1; col += 1) {
        const xA = xs[col] ?? 0;
        const xB = xs[col + 1] ?? 0;
        const z = zs[row] ?? 0;
        const hA = heightAt(col, row) - 0.08;
        const hB = heightAt(col + 1, row) - 0.08;
        addBeam(group, lib, wood, xA, hA, z, xB, hB, z);
      }
    }
    for (let col = 0; col < xs.length; col += 1) {
      for (let row = 0; row < zs.length - 1; row += 1) {
        const zA = zs[row] ?? 0;
        const zB = zs[row + 1] ?? 0;
        const x = xs[col] ?? 0;
        const hA = heightAt(col, row) - 0.08;
        const hB = heightAt(col, row + 1) - 0.08;
        addBeam(group, lib, wood, x, hA, zA, x, hB, zB);
      }
    }

    const px0 = 0.55;
    const pz0 = 0.55;
    const px1 = 13.7;
    const pz1 = 9.85;
    const gx = 28;
    const gz = 22;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const light = new THREE.Color('#d8c4a4');
    const dark = new THREE.Color('#6a543c');
    for (let iz = 0; iz <= gz; iz += 1) {
      for (let ix = 0; ix <= gx; ix += 1) {
        const x = px0 + ((px1 - px0) * ix) / gx;
        const z = pz0 + ((pz1 - pz0) * iz) / gz;
        const n = Math.sin(x * 1.7) * Math.cos(z * 1.4) * 0.035 + Math.sin(x * 4.2 + z * 2.1) * 0.018;
        positions.push(x, Math.max(0.02, 0.055 + n), z);
        uvs.push(x / 1.8, z / 1.8);
        const shade = clamp(0.45 + n * 4, 0, 1);
        const c = dark.clone().lerp(light, shade);
        colors.push(c.r, c.g, c.b);
      }
    }
    const rowN = gx + 1;
    for (let iz = 0; iz < gz; iz += 1) {
      for (let ix = 0; ix < gx; ix += 1) {
        const a = iz * rowN + ix;
        const b = a + 1;
        const c = a + rowN;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const ground = new THREE.BufferGeometry();
    ground.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    ground.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    ground.setIndex(indices);
    ground.computeVertexNormals();
    group.add(new THREE.Mesh(lib.track(ground), pack));

    return group;
  },
};
