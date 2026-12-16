import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox } from '../../materials';

const W = 13.4;
const D = 10.6;
const X0 = 2.6;
const X1 = 10.6;
const ZS = 2.62;
const ZN = 7.62;
const RIDGE_Z = (ZS + ZN) / 2;
const WALL_H = 0.9;
const RIDGE_H = 2.48;

const bow = (u: number): number => Math.sin(u * Math.PI) * 0.32;
const southZ = (u: number): number => ZS - bow(u);
const northZ = (u: number): number => ZN + bow(u);
const xAt = (u: number): number => X0 + (X1 - X0) * u;

const buildGrid = (
  nu: number,
  nv: number,
  at: (u: number, v: number) => [number, number, number],
): { positions: number[]; uvs: number[]; indices: number[] } => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let iv = 0; iv <= nv; iv += 1) {
    for (let iu = 0; iu <= nu; iu += 1) {
      const u = iu / nu;
      const v = iv / nv;
      const p = at(u, v);
      positions.push(p[0], Math.max(0.01, p[1]), p[2]);
      uvs.push(u * 4, v * 2);
    }
  }
  const row = nu + 1;
  for (let iv = 0; iv < nv; iv += 1) {
    for (let iu = 0; iu < nu; iu += 1) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return { positions, uvs, indices };
};

const flipIndex = (src: number[]): number[] => {
  const out: number[] = [];
  for (let i = 0; i + 2 < src.length; i += 3) {
    const a = src[i];
    const b = src[i + 1];
    const c = src[i + 2];
    if (a === undefined || b === undefined || c === undefined) continue;
    out.push(a, c, b);
  }
  return out;
};

const firstNormal = (positions: number[], indices: number[]): THREE.Vector3 => {
  const ia = (indices[0] ?? 0) * 3;
  const ib = (indices[1] ?? 0) * 3;
  const ic = (indices[2] ?? 0) * 3;
  const ax = positions[ia] ?? 0;
  const ay = positions[ia + 1] ?? 0;
  const az = positions[ia + 2] ?? 0;
  const bx = positions[ib] ?? 0;
  const by = positions[ib + 1] ?? 0;
  const bz = positions[ib + 2] ?? 0;
  const cx = positions[ic] ?? 0;
  const cy = positions[ic + 1] ?? 0;
  const cz = positions[ic + 2] ?? 0;
  return new THREE.Vector3(bx - ax, by - ay, bz - az).cross(new THREE.Vector3(cx - ax, cy - ay, cz - az)).normalize();
};

export const element: ArchitectureElement = {
  id: 'p15-ridge-tent',
  name: 'Ridge store tent',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const canvas = lib.color('#c6b07c', { roughness: 0.94 });
    const canvasIn = lib.color('#a89062', { roughness: 0.96 });
    const dust = lib.color('#9a8454', { roughness: 0.98 });
    const patchMat = lib.color('#e4d6ae', { roughness: 0.9 });
    const stitch = lib.color('#7d6a42', { roughness: 0.88 });
    const ropeMat = lib.color('#3e3a32', { roughness: 0.92 });
    const wood = lib.standard('planks', { tint: '#8d6844', roughness: 0.88 });
    const pegMat = lib.color('#6a5038', { roughness: 0.9 });
    const crateMat = lib.standard('planks', { tint: '#9a7048', roughness: 0.86 });
    const sackMat = lib.color('#c2b48a', { roughness: 0.95 });
    const floorMat = lib.color('#8d734c', { roughness: 1 });

    const addSpan = (
      mat: THREE.Material,
      r0: number,
      r1: number,
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      segs = 6,
    ): void => {
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.02) return;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r1, r0, len, segs)), mat);
      mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const addCloth = (
      grid: { positions: number[]; uvs: number[]; indices: number[] },
      outward: THREE.Vector3,
      outer: THREE.Material,
      inner: THREE.Material | null,
      push = 0.01,
    ): void => {
      const indices = firstNormal(grid.positions, grid.indices).dot(outward) < 0 ? flipIndex(grid.indices) : grid.indices;
      const scratch = new THREE.BufferGeometry();
      scratch.setAttribute('position', new THREE.Float32BufferAttribute(grid.positions, 3));
      scratch.setIndex(indices);
      scratch.computeVertexNormals();
      const nrm = scratch.getAttribute('normal') as THREE.BufferAttribute;
      const shell = (sign: number, mat: THREE.Material, index: number[]): void => {
        const pos = new Float32Array(grid.positions.length);
        for (let i = 0; i < nrm.count; i += 1) {
          pos[i * 3] = (grid.positions[i * 3] ?? 0) + nrm.getX(i) * push * sign;
          pos[i * 3 + 1] = Math.max(0.012, (grid.positions[i * 3 + 1] ?? 0) + nrm.getY(i) * push * sign);
          pos[i * 3 + 2] = (grid.positions[i * 3 + 2] ?? 0) + nrm.getZ(i) * push * sign;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(grid.uvs.slice(), 2));
        geo.setIndex(index);
        geo.computeVertexNormals();
        group.add(new THREE.Mesh(lib.track(geo), mat));
      };
      shell(1, outer, indices);
      if (inner) shell(-1, inner, flipIndex(indices));
      scratch.dispose();
    };

    const wrinkle = (u: number, v: number): number => Math.sin(u * Math.PI * 5.5) * Math.sin(v * Math.PI) * 0.018;

    addCloth(
      buildGrid(18, 8, (u, v) => {
        const zE = southZ(u);
        const z = zE + (RIDGE_Z - zE) * v;
        const y = WALL_H + (RIDGE_H - WALL_H) * v - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.07 - wrinkle(u, v);
        return [xAt(u), y, z];
      }),
      new THREE.Vector3(0, 0.7, -0.7),
      canvas,
      canvasIn,
    );
    addCloth(
      buildGrid(18, 8, (u, v) => {
        const zE = northZ(u);
        const z = zE + (RIDGE_Z - zE) * v;
        const y = WALL_H + (RIDGE_H - WALL_H) * v - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.06 - wrinkle(u, v);
        return [xAt(u), y, z];
      }),
      new THREE.Vector3(0, 0.7, 0.7),
      canvas,
      canvasIn,
    );

    const northWall = (u0: number, u1: number, v0: number, v1: number): { positions: number[]; uvs: number[]; indices: number[] } =>
      buildGrid(12, 5, (u, v) => {
        const uu = u0 + (u1 - u0) * u;
        const vv = v0 + (v1 - v0) * v;
        const flare = 0.1 * (1 - vv);
        return [xAt(uu), 0.02 + (WALL_H + 0.03) * vv, northZ(uu) + flare];
      });
    addCloth(northWall(0, 1, 0, 0.38), new THREE.Vector3(0, 0, 1), dust, canvasIn, 0.012);
    addCloth(northWall(0, 1, 0.36, 1), new THREE.Vector3(0, 0, 1), canvas, canvasIn);

    const southReturn = (u0: number, u1: number, outer: THREE.Material, v0: number, v1: number): void => {
      addCloth(
        buildGrid(4, 4, (u, v) => {
          const uu = u0 + (u1 - u0) * u;
          const vv = v0 + (v1 - v0) * v;
          return [xAt(uu), 0.02 + (WALL_H + 0.02) * vv, southZ(uu) - 0.08 * (1 - vv)];
        }),
        new THREE.Vector3(0, 0, -1),
        outer,
        canvasIn,
      );
    };
    southReturn(0, 0.1, dust, 0, 0.4);
    southReturn(0, 0.1, canvas, 0.36, 1);
    southReturn(0.9, 1, dust, 0, 0.4);
    southReturn(0.9, 1, canvas, 0.36, 1);

    const endPanel = (xEdge: number, sign: number, v0: number, v1: number): { positions: number[]; uvs: number[]; indices: number[] } =>
      buildGrid(8, 8, (u, v) => {
        const vv = v0 + (v1 - v0) * v;
        const y = 0.02 + (RIDGE_H - 0.02) * vv;
        const t = y <= WALL_H ? 0 : (y - WALL_H) / (RIDGE_H - WALL_H);
        const zSouth = southZ(sign < 0 ? 0 : 1) * (1 - t) + RIDGE_Z * t;
        const zNorth = northZ(sign < 0 ? 0 : 1) * (1 - t) + RIDGE_Z * t;
        const z = zSouth + (zNorth - zSouth) * u;
        const bulge = Math.sin(u * Math.PI) * (1 - t * 0.4) * 0.1;
        return [xEdge + sign * bulge, y, z];
      });
    addCloth(endPanel(X0, -1, 0, 0.22), new THREE.Vector3(-1, 0, 0), dust, canvasIn);
    addCloth(endPanel(X0, -1, 0.2, 1), new THREE.Vector3(-1, 0, 0), canvas, canvasIn);
    addCloth(endPanel(X1, 1, 0, 0.22), new THREE.Vector3(1, 0, 0), dust, canvasIn);
    addCloth(endPanel(X1, 1, 0.2, 1), new THREE.Vector3(1, 0, 0), canvas, canvasIn);

    addCloth(
      buildGrid(16, 8, (u, v) => [xAt(u), 0.035, southZ(u) + (northZ(u) - southZ(u)) * v]),
      new THREE.Vector3(0, 1, 0),
      floorMat,
      null,
      0,
    );

    for (let i = 0; i <= 8; i += 1) {
      const u = 0.1 + (0.8 * i) / 8;
      const u2 = 0.1 + (0.8 * (i + 1)) / 8;
      if (i === 8) break;
      addSpan(canvas, 0.1, 0.1, xAt(u), WALL_H - 0.02, southZ(u), xAt(u2), WALL_H - 0.02, southZ(u2), 8);
      addSpan(dust, 0.055, 0.055, xAt(u), WALL_H - 0.1, southZ(u) - 0.02, xAt(u2), WALL_H - 0.1, southZ(u2) - 0.02, 6);
    }
    const tie = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.08, 0.04, 0.04)), stitch);
    tie.position.set(xAt(0.55), WALL_H + 0.02, southZ(0.55));
    group.add(tie);

    addSpan(wood, 0.042, 0.038, 1.95, RIDGE_H + 0.04, RIDGE_Z, 11.25, RIDGE_H + 0.04, RIDGE_Z, 8);
    addSpan(canvas, 0.055, 0.05, X0, RIDGE_H, RIDGE_Z, X1, RIDGE_H, RIDGE_Z, 8);
    addSpan(wood, 0.05, 0.045, 2.95, 0, RIDGE_Z, 2.95, RIDGE_H, RIDGE_Z, 6);
    addSpan(wood, 0.05, 0.045, 10.25, 0, RIDGE_Z, 10.25, RIDGE_H, RIDGE_Z, 6);

    addCloth(
      buildGrid(6, 4, (u, v) => {
        const uu = 0.52 + u * 0.24;
        const vv = 0.32 + v * 0.38;
        const zE = northZ(uu);
        const z = zE + (RIDGE_Z - zE) * vv;
        const y = WALL_H + (RIDGE_H - WALL_H) * vv;
        return [xAt(uu), y, z];
      }),
      new THREE.Vector3(0, 0.75, 0.6),
      patchMat,
      null,
      0.02,
    );

    const pegs: Array<[number, number]> = [
      [2.15, 0.62],
      [4.7, 0.58],
      [6.6, 0.55],
      [8.6, 0.58],
      [11.05, 0.62],
      [2.15, 9.85],
      [4.7, 9.95],
      [6.6, 10.02],
      [8.6, 9.95],
      [11.05, 9.85],
      [0.58, 4.3],
      [0.58, 6.0],
      [12.75, 4.3],
      [12.75, 6.0],
    ];
    for (const peg of pegs) {
      const px = peg[0];
      const pz = peg[1];
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.02, 0.22, 5)), pegMat);
      mesh.position.set(px, 0.14, pz);
      mesh.rotation.z = px < 6.6 ? 0.22 : -0.22;
      mesh.rotation.x = pz < RIDGE_Z ? -0.16 : 0.16;
      group.add(mesh);
    }

    const ropeTo = (ax: number, ay: number, az: number, bx: number, by: number, bz: number): void => {
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2 - 0.1;
      const mz = (az + bz) / 2;
      addSpan(ropeMat, 0.012, 0.01, ax, ay, az, mx, Math.max(0.08, my), mz, 4);
      addSpan(ropeMat, 0.01, 0.012, mx, Math.max(0.08, my), mz, bx, by, bz, 4);
    };
    ropeTo(1.98, RIDGE_H, RIDGE_Z, 0.58, 0.16, 4.3);
    ropeTo(1.98, RIDGE_H, RIDGE_Z, 0.58, 0.16, 6.0);
    ropeTo(11.2, RIDGE_H, RIDGE_Z, 12.75, 0.16, 4.3);
    ropeTo(11.2, RIDGE_H, RIDGE_Z, 12.75, 0.16, 6.0);
    ropeTo(2.7, WALL_H, southZ(0.02), 2.15, 0.14, 0.62);
    ropeTo(10.45, WALL_H, southZ(0.98), 11.05, 0.14, 0.62);
    ropeTo(2.7, WALL_H, northZ(0.02), 2.15, 0.14, 9.85);
    ropeTo(10.45, WALL_H, northZ(0.98), 11.05, 0.14, 9.85);
    for (const u of [0.25, 0.5, 0.75]) {
      ropeTo(xAt(u), WALL_H - 0.02, southZ(u) - 0.02, xAt(u), 0.12, 0.58);
      ropeTo(xAt(u), WALL_H, northZ(u) + 0.06, xAt(u), 0.12, u === 0.5 ? 10.02 : 9.95);
    }

    const addCrate = (x: number, y: number, z: number, w: number, h: number, d: number): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, 0.6)), crateMat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      const lid = new THREE.Mesh(lib.track(worldUvBox(w + 0.04, 0.05, d + 0.04, 0.6)), crateMat);
      lid.position.set(x + w / 2, y + h + 0.04, z + d / 2);
      lid.rotation.z = 0.08;
      lid.rotation.y = -0.04;
      group.add(lid);
    };
    addCrate(4.15, 0.05, 4.35, 0.95, 0.62, 0.72);
    addCrate(6.55, 0.05, 5.35, 1.15, 0.78, 0.8);
    const sack = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.32, 8, 6)), sackMat);
    sack.scale.set(1.15, 0.72, 0.9);
    sack.position.set(5.55, 0.26, 3.55);
    group.add(sack);

    return group;
  },
};
