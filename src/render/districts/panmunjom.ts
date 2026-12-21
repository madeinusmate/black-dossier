import { timber, type Point, type Design } from './kit';

export const panmunjom: Design = (s) => {
  const { top: y, b } = s;
  const hall = b.id === 'bldg_recess',
    farm = /Farm|Orchard|Threshing/.test(b.name);
  if (hall || farm) {
    s.frontage(y, hall ? '#f4ebd5' : '#dec9a7', timber, 3.65, 1.85, (f, u, h, w, t) => {
      for (const sign of [-1, 1]) f.block(u + sign * w * 0.28, h, 0.43, 0.065, t, 0.05, timber);
      f.block(u - w * 0.5 - 0.42, 0, 0.39, 0.22, y, 0.25, timber);
    });
    s.pitch(0, 0, y + 0.37, b.w + 2.4, b.d + 2.4, 3.1, farm ? '#b29865' : '#88897f', '#eee5d1', farm ? 3 : 0);
    for (const k of [-1, 1]) {
      s.box(0, y - 0.12, k * (b.d / 2 + 0.94), b.w + 2.48, 0.32, 0.35, timber);
      for (let i = -b.w / 2; i < b.w / 2; i += 0.85)
        s.box(i, y - 0.21, k * (b.d / 2 + 0.72), 0.14, 0.23, 1.26, '#855942');
    }
    return;
  }
  const cloth = b.id.startsWith('bldg') ? '#ddd1a8' : s.noise(1) > 0.5 ? '#b7b289' : '#949374';
  s.frontage(y, cloth, '#706649', 4.3, 1.45, (f, u, h, w, t) => {
    f.block(u, h + t - 0.14, 0.48, w + 0.33, 0.27, 0.3, cloth);
    f.block(u - w / 2 - 0.32, 0, 0.38, 0.09, y, 0.11, timber);
  });
  const half = b.w / 2 + 0.72,
    depth = b.d / 2 + 0.75,
    peak = y + Math.min(3.3, b.d * 0.24),
    tip = half - 2.2;
  const n = Math.ceil(b.w / 2.2);
  for (const k of [-1, 1]) {
    const p = (i: number, t: number): Point => [
      ((2 * i) / n - 1) * (half - 2.2 * t),
      y + (peak - y) * t - 0.21 * Math.sin(t * Math.PI) - 0.09 * Math.sin(i * Math.PI) ** 2,
      k * depth * (1 - t),
    ];
    for (let i = 0; i < n; i++) {
      for (const j of [0, 0.5])
        for (const t of [0, 0.33, 0.66]) {
          const end = t === 0.66 ? 1 : t + 0.33;
          s.face([p(i + j, t), p(i + j + 0.5, t), p(i + j + 0.5, end), p(i + j, end)], i % 2 ? cloth : '#c2b994');
        }
      s.box(p(i + 0.5, 0)[0], y - 0.37, k * depth, (2 * half) / n, 0.38, 0.12, cloth);
    }
    s.face(
      [
        [k * half, y, depth],
        [k * half, y, -depth],
        [k * tip, peak, 0],
      ],
      cloth,
    );
    s.box(k * tip, y, 0, 0.14, peak - y + 0.46, 0.14, timber);
    s.box(k * half, y - 0.38, 0, 0.1, 0.38, 2 * depth, cloth);
  }
  s.box(0, peak - 0.05, 0, 2 * tip, 0.13, 0.16, '#796c4e');
};
