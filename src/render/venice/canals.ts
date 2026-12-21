import * as THREE from 'three';
import { bridgeHeight, veniceBridges, type VeniceBridge } from '../../missions/veniceBridges';
import type { MaterialLibrary } from '../materials';
import { Masonry } from './houses';

type Point = [number, number, number];
const stone = '#dfcdb0',
  cap = '#faf0da',
  brick = '#985744',
  iron = '#2e4142';

function ponte(m: Masonry, b: VeniceBridge) {
  const point = (u: number, y: number, v: number): Point => (b.alongX ? [b.x + u, y, b.z + v] : [b.x + v, y, b.z + u]);
  const box = (u: number, y: number, v: number, w: number, h: number, d: number, color: string) =>
    m.box(...point(u, y, v), b.alongX ? w : d, h, b.alongX ? d : w, color);
  const n = b.run * 2,
    half = b.width / 2;
  const soffit = (u: number) => Math.max(-0.48, b.crown - 0.55 - (b.crown + 0.2) * Math.pow(u / (b.run * 0.65), 2));
  for (let i = 0; i < n; i++) {
    const a = i - b.run,
      e = a + 1,
      y = bridgeHeight(b, a),
      t = bridgeHeight(b, e);
    const lo = soffit(a),
      hi = soffit(e);
    m.face(
      [point(a, y, -half), point(e, t, -half), point(e, t, half), point(a, y, half)],
      i % 2 ? '#b6a996' : '#c7b8a4',
    );
    m.face([point(a, lo, -half), point(e, hi, -half), point(e, hi, half), point(a, lo, half)], '#776c59');
    for (const s of [-1, 1]) {
      const edge = s * half;
      m.face([point(a, lo, edge), point(e, hi, edge), point(e, t, edge), point(a, y, edge)], brick);
      m.face(
        [
          point(a, lo, edge + s * 0.025),
          point(e, hi, edge + s * 0.025),
          point(e, hi + 0.32, edge + s * 0.025),
          point(a, lo + 0.32, edge + s * 0.025),
        ],
        i % 2 ? stone : cap,
      );
      box(a + 0.5, Math.min(y, t) - 0.14, edge, 1, 0.68 + Math.abs(t - y), 0.32, brick);
      box(a + 0.5, Math.max(y, t) + 0.54, edge, 1, 0.15, 0.46, cap);
      if (i % 4 === 0 || i === n - 1) box(a + 0.5, Math.min(y, t), edge, 0.46, 1.02, 0.52, stone);
    }
  }
}

function palina(m: Masonry, x: number, z: number, red: boolean) {
  const p = (i: number, y: number, r = 0.15): Point => [
    x + r * Math.cos((i * Math.PI) / 4),
    y,
    z + r * Math.sin((i * Math.PI) / 4),
  ];
  for (let i = 0; i < 8; i++) {
    for (let k = -2; k < 10; k++) {
      const a = k * 0.32;
      m.face(
        [p(i, a), p(i + 1, a), p(i + 2, a + 0.32), p(i + 1, a + 0.32)],
        k < 1 ? '#4a4235' : (i - k + 16) % 8 < 4 ? cap : red ? '#ab3030' : '#235779',
      );
    }
    m.face([p(i, 3.2, 0.22), p(i + 1, 3.2, 0.22), [x, 3.64, z]], '#bc934b');
  }
}

function gondola(m: Masonry, x: number, z: number, angle: number) {
  const p = (u: number, y: number, v: number): Point => [
    x + u * Math.sin(angle) + v * Math.cos(angle),
    y,
    z + u * Math.cos(angle) - v * Math.sin(angle),
  ];
  const width = (u: number) => 0.76 * (1 - Math.pow(u / 5, 2));
  const lip = (u: number) => 0.4 + 0.85 * Math.pow(u / 5, 6);
  for (let i = -10; i < 10; i++) {
    const a = i / 2,
      b = a + 0.5;
    for (const s of [-1, 1]) {
      const l = width(a) * s,
        r = width(b) * s;
      m.face([p(a, -0.08, l * 0.6), p(b, -0.08, r * 0.6), p(b, lip(b), r), p(a, lip(a), l)], '#141e22');
      m.face([p(a, lip(a), l), p(b, lip(b), r), p(b, lip(b), r * 0.88), p(a, lip(a), l * 0.88)], '#ac8958');
    }
    const deck = Math.abs(a) > 3 ? '#1c2425' : '#663d27';
    m.face(
      [
        p(a, lip(a) - 0.09, width(a)),
        p(b, lip(b) - 0.09, width(b)),
        p(b, lip(b) - 0.09, -width(b)),
        p(a, lip(a) - 0.09, -width(a)),
      ],
      deck,
    );
  }
  for (const u of [-1.8, 0.5, 2.5]) {
    m.face([p(u, 0.49, -0.59), p(u, 0.49, 0.59), p(u + 0.42, 0.49, 0.59), p(u + 0.42, 0.49, -0.59)], '#a02e25');
    m.face([p(u, 0.49, -0.59), p(u, 0.49, 0.59), p(u - 0.1, 0.94, 0.52), p(u - 0.1, 0.94, -0.52)], '#892a20');
  }
  m.face([p(4.7, 0.82, 0), p(5.12, 0.82, 0), p(5.25, 1.74, 0), p(4.8, 1.57, 0)], '#dedccc');
}

export function buildCanals(lib: MaterialLibrary, material: THREE.Material) {
  const group = new THREE.Group(),
    m = new Masonry();
  for (const bridge of veniceBridges) ponte(m, bridge);
  const quay = (x: number, z: number, length: number, alongX = false) => {
    const at = (u: number, y: number, w: number, h: number, d: number, color: string) =>
      m.box(x + (alongX ? u : 0), y, z + (alongX ? 0 : u), alongX ? w : d, h, alongX ? d : w, color);
    at(length / 2, -0.82, length, 1.17, 0.92, '#716850');
    for (let i = 0; i < length; i += 2) {
      const len = Math.min(2, length - i);
      at(i + len / 2, 0.35, len - 0.025, 0.19, 1.02, i % 6 === 0 ? '#baab92' : stone);
    }
    for (let u = 6; u < length - 2; u += 15) {
      at(u, 0.54, 0.36, 0.48, 0.36, iron);
      at(u, 1.02, 0.55, 0.14, 0.55, iron);
    }
  };
  for (const x of [236, 256]) {
    quay(x, 0, 117);
    quay(x, 127, 11);
    quay(x, 146, 87);
    quay(x, 249, 58);
  }
  for (const x of [227, 245]) quay(x, 328, 106);
  for (const z of [117, 127]) {
    let cursor = 0;
    for (const b of veniceBridges.filter((b) => !b.alongX)) {
      if (cursor < 236 && b.x > 256) {
        quay(cursor, z, 236 - cursor, true);
        cursor = 256;
      }
      quay(cursor, z, b.x - 3 - cursor, true);
      cursor = b.x + 3;
    }
    quay(cursor, z, 574 - cursor, true);
  }
  quay(574, 0, 117);
  quay(574, 127, 241);
  quay(574, 386, 48);
  quay(550, 368, 24, true);
  quay(550, 386, 24, true);
  // Cast iron standards at the landings and along the Zattere.
  for (const [x, z] of [
    [233, 231],
    [233, 251],
    [260, 232],
    [260, 250],
    [230, 137],
    [262, 137],
    [572, 41],
    [572, 93],
    [572, 150],
    [572, 191],
    [572, 234],
    [572, 269],
    [572, 315],
    [572, 360],
    [572, 400],
  ] as const) {
    m.box(x, 0.37, z, 0.48, 0.25, 0.48, iron);
    m.box(x, 0.62, z, 0.22, 0.77, 0.22, iron);
    m.box(x, 1.39, z, 0.12, 2.42, 0.12, iron);
    m.box(x, 3.66, z, 1.76, 0.11, 0.12, iron);
    for (const i of [-1, 0, 1]) {
      const u = x + i * 0.78,
        y = i ? 3.74 : 4.12;
      m.box(u, 3.75, z, 0.1, y - 3.7, 0.1, iron);
      m.box(u, y, z, 0.36, 0.12, 0.36, iron);
      m.box(u, y + 0.12, z, 0.31, 0.52, 0.31, '#f6c792');
      m.box(u, y + 0.64, z, 0.52, 0.1, 0.52, iron);
      m.box(u, y + 0.74, z, 0.25, 0.15, 0.25, iron);
    }
  }
  // Oak boarding stage at the marine insertion.
  for (let i = 0; i < 24; i++) m.box(244.5, 0.42, 195 + i / 3, 9, 0.28, 0.312, i % 3 ? '#98704b' : '#825738');
  for (const x of [240, 249]) for (const z of [195, 202.7]) m.box(x, -0.6, z, 0.3, 1.76, 0.3, '#4d3928');
  for (const [x, z, angle] of [
    [239, 25, 0.12],
    [252, 54, -0.14],
    [239, 161, -0.09],
    [253, 182, 0.06],
    [239, 282, 0.06],
    [230, 391, 0.11],
    [578, 19, 0.15],
    [577, 85, 0],
    [577, 169, 0.12],
    [578, 204, -0.21],
    [577, 227, 0.08],
    [578, 267, 0.06],
    [577, 328, -0.15],
    [577, 394, 0.15],
    [580, 407, -0.1],
    [62, 120, 1.56],
    [146, 124, 1.44],
    [335, 120, 1.61],
    [465, 124, 1.55],
  ] as const) {
    gondola(m, x, z, angle);
    for (const i of [-1, 1])
      palina(
        m,
        x + 3.4 * i * Math.sin(angle) - 1.2 * Math.cos(angle),
        z + 3.4 * i * Math.cos(angle) + 1.2 * Math.sin(angle),
        z % 3 !== 0,
      );
  }
  m.emit(lib, group, material);
  return group;
}
