import * as THREE from 'three';
import type { WallSegment } from '../../sim/types';
import type { MaterialLibrary } from '../materials';
import { Masonry } from '../masonry';
import { iron, type Design } from './kit';
const safety = '#db903e',
  concrete = '#bcbcb3';
export function damFace(lib: MaterialLibrary, parent: THREE.Group, w: WallSegment) {
  const m = new Masonry(),
    z = w.z1,
    h = w.height;
  const count = Math.round((w.x2 - w.x1) / 6),
    d = (w.x2 - w.x1) / count;
  for (let i = 0; i < count; i++) {
    const x = w.x1 + (i + 0.5) * d;
    m.box(x, -0.45, z, d - 0.08, h + 0.45, 1.39, i % 2 ? '#a5ada9' : concrete);
    m.box(x, h, z, d - 0.04, 0.35, 2.19, concrete);
    for (const k of [-1, 1]) {
      m.box(x + k * d * 0.43, 0, z + 0.83, 0.33, h, 0.48, '#828781');
      m.box(x + k * d * 0.43, h + 0.35, z + 0.91, 0.09, 1, 0.09, safety);
      if (i % 4 === 1) m.box(x + k * d * 0.29, h + 0.32, z, 0.11, 1.95, 0.12, iron);
    }
    for (const y of [0.85, 1.33]) m.box(x, h + y, z + 0.91, d, 0.07, 0.07, safety);
    for (const y of [1.34, 2.81, 4.23]) m.box(x, y, z + 0.71, d - 0.11, 0.065, 0.04, '#686d6a');
  }
  m.emit(lib, parent, lib.track(new THREE.MeshStandardMaterial({ vertexColors: true })));
}
export const bratsk: Design = (s) => {
  const { b, top: y } = s,
    hall = b.style === 'dam_hall',
    hoist = b.id === 'bldg_hoist';
  s.frontage(y, hall ? concrete : '#996648', hall ? iron : '#ecdcb4', 4, 2.53, (f, u, h, w, t) => {
    if (hall) f.block(u - w * 0.5 - 0.49, h - 0.72, 0.42, 0.33, t + 1.51, 0.56, concrete);
  });
  s.box(0, y, 0, b.w + 1.25, 0.35, b.d + 1.25, '#747c7c');
  if (hoist || b.name === 'Gantry') {
    for (const x of [-b.w * 0.36, b.w * 0.36]) {
      for (const z of [-b.d * 0.32, b.d * 0.32]) s.box(x, y, z, 0.33, 5, 0.33, safety);
      s.box(x, y + 5, 0, 0.47, 0.43, b.d * 0.77, safety);
    }
    s.box(0, y + 5.42, 0, b.w + 2, 0.73, 0.56, safety);
    s.box(0, y + 4.83, 0, 1.51, 0.65, 1.03, iron);
    s.box(0, y + 2, 0, 0.11, 3, 0.11, iron);
    s.box(0, y + 1.56, 0, 0.44, 0.55, 0.48, safety);
  } else if (/Cement|Gravel/.test(b.name)) {
    for (const x of [-b.w * 0.2, b.w * 0.2]) {
      const r = Math.min(2.31, b.w * 0.17);
      s.round(
        x,
        0,
        [
          [y + 0.35, r],
          [y + 5.81, r],
          [y + 6.53, 0],
        ],
        concrete,
      );
      for (const h of [1.1, 4.88])
        s.round(
          x,
          0,
          [
            [y + h, r + 0.04],
            [y + h + 0.3, r + 0.04],
          ],
          '#ae5440',
        );
    }
  } else if (hall) {
    for (const k of [-1, 1]) s.box(0, y + 0.35, k * b.d * 0.32, b.w, 0.29, 0.29, iron);
    for (let i = -b.w * 0.4; i < b.w * 0.42; i += 4.23) s.box(i, y + 0.34, 0, 2.26, 0.42, b.d * 0.46, '#6c858b');
  } else s.pitch(0, 0, y + 0.46, b.w + 1.42, b.d + 1.42, 2, '#778389', '#a88155');
};
