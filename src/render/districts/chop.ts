import * as THREE from 'three';
import { Masonry } from '../masonry';
import type { MaterialLibrary } from '../materials';
import { Front, limestone, iron, type Design } from './kit';
export function archiveWagon(lib: MaterialLibrary, body: THREE.Group) {
  const m = new Masonry();
  m.box(0, 0.56, 0, 10.9, 0.37, 2.55, iron);
  m.box(0, 0.93, 0, 10.34, 2.82, 2.63, '#9e4f32');
  for (const k of [-1, 1]) {
    for (let i = -5; i <= 5; i++) m.box(i, 0.96, k * 1.34, 0.12, 2.8, 0.12, iron);
    m.box(0, 0.96, k * 1.45, 3.3, 2.64, 0.13, '#86452f');
    m.box(0, 3.56, k * 1.48, 5.71, 0.17, 0.16, iron);
    m.box(0, 1.92, k * 1.56, 0.31, 0.32, 0.12, limestone);
    for (let i = 0; i < 3; i++) m.box(3.45, 2.61 + i * 0.19, k * 1.4, 0.71, 0.09, 0.04, limestone);
    for (const x of [-4.2, -2.93, 2.93, 4.2]) {
      const geo = lib.track(new THREE.CylinderGeometry(0.49, 0.49, 0.26, 14));
      geo.rotateX(Math.PI / 2);
      const wheel = new THREE.Mesh(geo, lib.color('#262522'));
      wheel.position.set(x, 0.49, k * 0.93);
      body.add(wheel);
    }
    m.box(0, 3.71, k * 0.66, 10.66, 0.24, 1.47, '#727979');
  }
  m.box(0, 3.92, 0, 10.66, 0.19, 1.29, '#818889');
  m.emit(lib, body, lib.track(new THREE.MeshStandardMaterial({ vertexColors: true })));
  body.rotation.y = -0.43;
}
export const chop: Design = (s) => {
  const { b, top: y } = s,
    station = b.id === 'bldg_office' || b.name === 'Staff Platform',
    shed = !station && b.style === 'pit_shed';
  const t = y + (station ? 3.8 : 0);
  s.frontage(
    t,
    station ? '#e4c58c' : shed ? '#a7644a' : '#bfa777',
    limestone,
    3.85,
    shed ? 2.42 : 1.72,
    (f, u, h, w, d) => {
      if (station) f.arch(u, h + d - 0.18, 0.49, w * 0.51, 0.19, limestone);
      if (shed) f.block(u - w * 0.5 - 0.41, h - 0.76, 0.42, 0.36, d + 1.42, 0.43, '#864534');
    },
  );
  s.pitch(
    0,
    0,
    t + 0.31,
    b.w + 1.56,
    b.d + 1.56,
    station ? 3.3 : 2.51,
    shed ? '#687678' : '#597776',
    limestone,
    station ? b.w * 0.22 : 0,
  );
  if (station) {
    const f = new Front(s, 0);
    f.block(0, t - 0.55, 0.91, 12.7, 0.58, 1.49, limestone);
    for (const k of [-1, 1]) {
      for (const x of [3.9, 5.61]) {
        f.block(k * x, 0, 0.73, 0.57, t - 0.36, 0.57, limestone);
        f.block(k * x, t - 1, 0.73, 0.85, 0.47, 0.85, limestone);
      }
    }
    s.face([f.p(-6.4, t, 1.59), f.p(6.4, t, 1.59), f.p(0, t + 3.8, 1.59)], limestone);
    f.arch(0, t, 1.62, 2.01, 0.51, iron);
    for (let j = -2; j <= 2; j++) f.block(j * 0.71, t, 1.68, 0.42, 1.91 - 0.31 * Math.abs(j), 0.11, '#657f87');
  } else if (shed) {
    s.box(0, t + 1.73, 0, b.w * 0.78, 1.67, 2.65, '#839c9b');
    s.box(0, t + 3.4, 0, b.w * 0.81, 0.26, 3.53, iron);
    for (let i = -b.w * 0.38; i < b.w * 0.39; i += 1.41) s.box(i, t + 1.79, 0, 0.12, 1.66, 2.78, iron);
  } else {
    s.stack(-b.w * 0.28, 0, t, 3.6, '#8b523d');
    s.box(0, t - 0.49, b.d * 0.5 + 1, b.w + 0.65, 0.18, 2.12, '#547376');
  }
};
