import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  tile = 1.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  segments = 10,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, height, segments)), mat);
  mesh.position.set(x, y + height / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p34-temple-hall',
  name: 'Temple hall',
  place: 'Hong Kong harbour',
  footprint: { w: 22, d: 26 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p34-temple-hall';

    const stone = lib.standard('rock', { tint: '#d5cfc2', roughness: 0.92 });
    const stoneDark = lib.standard('rock', { tint: '#a39c90', roughness: 0.94 });
    const plaster = lib.standard('plaster', { tint: '#e7dccb', roughness: 0.9 });
    const red = lib.color('#8d2c26', { roughness: 0.62 });
    const redDeep = lib.color('#6e221c', { roughness: 0.7 });
    const brass = lib.color('#d4b15e', { roughness: 0.38, metalness: 0.64 });
    const tile = lib.color('#2f7a50', { roughness: 0.38, metalness: 0.12 });
    tile.side = THREE.DoubleSide;
    const tileDark = lib.color('#1d5a38', { roughness: 0.42, metalness: 0.1 });
    tileDark.side = THREE.DoubleSide;
    const ceramic = lib.color('#f3ecdf', { roughness: 0.55 });
    const bronze = lib.color('#6d5436', { roughness: 0.42, metalness: 0.58 });
    const courtDark = lib.color('#1c1614', { roughness: 0.94 });

    addBox(group, lib, 22, 0.1, 26, 0, 0, 0, stoneDark, 2.4);
    addBox(group, lib, 17.6, 0.16, 8.8, 2.2, 0.1, 12.55, stone, 1.8);
    addBox(group, lib, 17.4, 0.85, 11.2, 2.3, 0, 1.15, stone, 1.6);
    addBox(group, lib, 0.55, 1.15, 8.4, 1.45, 0.1, 12.7, stone, 1.2);
    addBox(group, lib, 0.55, 1.15, 8.4, 20.0, 0.1, 12.7, stone, 1.2);
    addBox(group, lib, 0.7, 0.16, 0.7, 1.55, 1.25, 16.4, stone);
    addBox(group, lib, 0.7, 0.16, 0.7, 19.75, 1.25, 16.4, stone);

    for (let i = 0; i < 3; i++) {
      addBox(group, lib, 5.6, 0.22, 0.5, 8.2, 0.2 + i * 0.22, 12.32 + (2 - i) * 0.5, stone, 1.1);
    }
    addBox(group, lib, 4.2, 0.18, 0.7, 8.9, 0.1, 25.15, stone, 1);

    const screenX = [2.55, 5.75, 8.95, 13.05, 16.25, 19.45];
    for (const x of screenX) {
      addCyl(group, lib, 0.26, 0.16, x, 0.1, 23.2, stone, 10);
      addCyl(group, lib, 0.2, 3.05, x, 0.26, 23.2, red, 10);
    }
    addBox(group, lib, 17.6, 0.28, 0.36, 2.2, 3.22, 23.02, tileDark, 1);
    addBox(group, lib, 17.4, 0.08, 0.42, 2.3, 3.14, 22.99, brass, 0.6);

    const hallCols = [4.15, 6.85, 9.35, 12.65, 15.15, 17.85];
    for (const x of hallCols) {
      addCyl(group, lib, 0.28, 0.16, x, 0.85, 11.62, stoneDark, 10);
      addCyl(group, lib, 0.2, 4.12, x, 0.98, 11.62, red, 10);
      addBox(group, lib, 0.55, 0.22, 0.55, x - 0.275, 5.06, 11.38, redDeep, 0.5);
    }

    addBox(group, lib, 15.2, 4.3, 0.42, 3.4, 0.85, 1.7, plaster, 1.5);
    addBox(group, lib, 0.42, 4.3, 9.0, 3.4, 0.85, 2.12, plaster, 1.5);
    addBox(group, lib, 0.42, 4.3, 9.0, 18.18, 0.85, 2.12, plaster, 1.5);
    addBox(group, lib, 5.7, 4.3, 0.42, 3.5, 0.85, 10.73, plaster, 1.4);
    addBox(group, lib, 5.7, 4.3, 0.42, 12.8, 0.85, 10.73, plaster, 1.4);
    addBox(group, lib, 2.7, 1.15, 0.42, 9.65, 4.0, 10.73, plaster, 1);
    addBox(group, lib, 2.35, 2.95, 0.55, 9.82, 0.9, 10.2, courtDark, 0.8);
    addBox(group, lib, 1.15, 2.88, 0.1, 9.9, 0.92, 11.05, red, 0.5);
    addBox(group, lib, 1.15, 2.88, 0.1, 11.15, 0.92, 11.05, red, 0.5);
    addBox(group, lib, 2.5, 0.14, 0.7, 9.85, 0.85, 11.12, stone, 0.6);
    for (const leafX of [9.98, 11.22]) {
      for (let col = 0; col < 3; col++) {
        for (let row = 0; row < 5; row++) {
          addBox(group, lib, 0.07, 0.07, 0.04, leafX + 0.16 + col * 0.32, 1.35 + row * 0.48, 11.15, brass, 0.2);
        }
      }
    }
    for (const x of [4.3, 15.5]) {
      addBox(group, lib, 1.15, 1.45, 0.08, x, 2.15, 11.16, redDeep, 0.4);
      addBox(group, lib, 0.95, 1.2, 0.05, x + 0.1, 2.27, 11.2, courtDark, 0.3);
      for (let i = 0; i < 3; i++) addBox(group, lib, 0.9, 0.05, 0.04, x + 0.12, 2.45 + i * 0.32, 11.24, red, 0.2);
    }

    addCyl(group, lib, 0.38, 0.28, 8.45, 0.85, 11.7, stone, 12);
    addCyl(group, lib, 0.42, 0.42, 8.45, 1.1, 11.7, stoneDark, 12);
    addCyl(group, lib, 0.38, 0.28, 13.55, 0.85, 11.7, stone, 12);
    addCyl(group, lib, 0.42, 0.42, 13.55, 1.1, 11.7, stoneDark, 12);

    addCyl(group, lib, 0.28, 0.16, 11, 0.26, 16.6, bronze, 10);
    addBox(group, lib, 0.08, 0.42, 0.08, 10.72, 0.28, 16.38, bronze, 0.2);
    addBox(group, lib, 0.08, 0.42, 0.08, 11.2, 0.28, 16.82, bronze, 0.2);
    addBox(group, lib, 0.08, 0.42, 0.08, 10.78, 0.28, 16.82, bronze, 0.2);
    addCyl(group, lib, 0.36, 0.22, 11, 0.7, 16.6, bronze, 12);
    addCyl(group, lib, 0.18, 0.18, 11, 0.9, 16.6, bronze, 8);

    const ridgeSpan = 0.62;
    const curvedRoof = (
      x0: number,
      z0: number,
      x1: number,
      z1: number,
      eaveY: number,
      ridgeLift: number,
      upturn: number,
      thickness: number,
    ): void => {
      const cols = 18;
      const rows = 12;
      const yAt = (x: number, z: number): number => {
        const cx = (x0 + x1) * 0.5;
        const cz = (z0 + z1) * 0.5;
        const hx = (x1 - x0) * 0.5;
        const hz = (z1 - z0) * 0.5;
        const ax = Math.abs(x - cx) / hx;
        const az = Math.abs(z - cz) / hz;
        const slopeX = ax <= ridgeSpan ? 0 : (ax - ridgeSpan) / (1 - ridgeSpan);
        const t = Math.min(1, Math.max(slopeX, az));
        const corner = ax ** 1.35 * az ** 1.15;
        return eaveY + ridgeLift * (1 - t ** 0.82) + upturn * t ** 1.55 * corner;
      };
      const gx = cols + 1;
      const gz = rows + 1;
      const count = gx * gz;
      const positions = new Float32Array(count * 2 * 3);
      const vid = (layer: number, i: number, j: number): number => layer * count + j * gx + i;
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const x = x0 + ((x1 - x0) * i) / cols;
          const z = z0 + ((z1 - z0) * j) / rows;
          const y = yAt(x, z);
          const top = vid(0, i, j) * 3;
          positions[top] = x;
          positions[top + 1] = y;
          positions[top + 2] = z;
          const bot = vid(1, i, j) * 3;
          positions[bot] = x;
          positions[bot + 1] = y - thickness;
          positions[bot + 2] = z;
        }
      }
      const index: number[] = [];
      const push = (a: number, b: number, c: number, d: number): void => {
        index.push(a, b, c, a, c, d);
      };
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const a = vid(0, i, j);
          const b = vid(0, i + 1, j);
          const c = vid(0, i + 1, j + 1);
          const d = vid(0, i, j + 1);
          push(a, d, c, b);
          push(vid(1, i, j), vid(1, i + 1, j), vid(1, i + 1, j + 1), vid(1, i, j + 1));
        }
      }
      for (let i = 0; i < cols; i++) {
        push(vid(0, i, 0), vid(0, i + 1, 0), vid(1, i + 1, 0), vid(1, i, 0));
        const j = rows;
        push(vid(0, i, j), vid(1, i, j), vid(1, i + 1, j), vid(0, i + 1, j));
      }
      for (let j = 0; j < rows; j++) {
        push(vid(0, 0, j), vid(1, 0, j), vid(1, 0, j + 1), vid(0, 0, j + 1));
        const i = cols;
        push(vid(0, i, j), vid(0, i, j + 1), vid(1, i, j + 1), vid(1, i, j));
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setIndex(index);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(lib.track(geo), tile);
      group.add(mesh);

      const rollTo = (x0p: number, y0p: number, z0p: number, x1p: number, y1p: number, z1p: number, radius: number): void => {
        const dir = new THREE.Vector3(x1p - x0p, y1p - y0p, z1p - z0p);
        const len = dir.length();
        if (len < 0.04) return;
        const cyl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), tileDark);
        cyl.position.set((x0p + x1p) / 2, (y0p + y1p) / 2, (z0p + z1p) / 2);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.multiplyScalar(1 / len));
        group.add(cyl);
      };
      const trace = (samples: number, at: (t: number) => [number, number, number], radius: number): void => {
        let prev = at(0);
        for (let i = 1; i <= samples; i++) {
          const next = at(i / samples);
          rollTo(prev[0], prev[1], prev[2], next[0], next[1], next[2], radius);
          prev = next;
        }
      };
      const lift = 0.08;
      trace(12, (t) => {
        const x = x0 + (x1 - x0) * t;
        return [x, yAt(x, z0) + lift, z0];
      }, 0.075);
      trace(12, (t) => {
        const x = x0 + (x1 - x0) * t;
        return [x, yAt(x, z1) + lift, z1];
      }, 0.075);
      trace(10, (t) => {
        const z = z0 + (z1 - z0) * t;
        return [x0, yAt(x0, z) + lift, z];
      }, 0.07);
      trace(10, (t) => {
        const z = z0 + (z1 - z0) * t;
        return [x1, yAt(x1, z) + lift, z];
      }, 0.07);
      const cx = (x0 + x1) * 0.5;
      const cz = (z0 + z1) * 0.5;
      const hx = (x1 - x0) * 0.5;
      const hz = (z1 - z0) * 0.5;
      const ridgeY = eaveY + ridgeLift;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          trace(8, (t) => {
            const ax = ridgeSpan + (1 - ridgeSpan) * t;
            const x = cx + sx * ax * hx;
            const z = cz + sz * t * hz;
            return [x, yAt(x, z) + lift, z];
          }, 0.06);
        }
      }
      const ridgeHalf = ridgeSpan * hx;
      rollTo(cx - ridgeHalf, ridgeY + 0.1, cz, cx + ridgeHalf, ridgeY + 0.1, cz, 0.1);
      addCyl(group, lib, 0.22, 0.16, cx, ridgeY + 0.16, cz, ceramic, 8);
      addCyl(group, lib, 0.12, 0.28, cx, ridgeY + 0.3, cz, brass, 8);
      const pearl = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.12, 10, 8)), brass);
      pearl.position.set(cx, ridgeY + 0.68, cz);
      group.add(pearl);
      for (const dir of [-1, 1]) {
        addCyl(group, lib, 0.1, 0.28, cx + dir * ridgeHalf * 0.15, ridgeY + 0.22, cz, ceramic, 6);
        addBox(group, lib, 0.22, 0.16, 0.12, cx + dir * ridgeHalf * 0.55 - 0.11, ridgeY + 0.18, cz - 0.06, ceramic, 0.3);
        addBox(group, lib, 0.12, 0.12, 0.1, cx + dir * ridgeHalf * 0.55 + dir * 0.08, ridgeY + 0.28, cz - 0.05, ceramic, 0.2);
      }
    };

    curvedRoof(2.2, 0.72, 19.8, 12.75, 5.05, 2.15, 1.55, 0.2);
    curvedRoof(1.45, 21.45, 20.55, 25.12, 3.58, 1.05, 0.92, 0.15);

    return group;
  },
};
