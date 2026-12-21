import { Front, iron, type Design } from './kit';
const stone = '#f4e6cc',
  copper = '#6d9888';
export const vienna: Design = (s) => {
  const { b, top } = s,
    hall = b.style === 'ring_hall',
    palais = b.style === 'ringstrasse',
    cafe = b.id === 'bldg_cafe',
    bank = b.name === 'Postal Hall';
  const t = top + (hall ? 7.6 : palais || cafe ? 3.8 : 0);
  const wall = hall
    ? '#f6edda'
    : palais
      ? ['#efd39b', '#dca68a', '#bfcac1', '#dfc9bb'][Math.floor(s.noise(2) * 4)]!
      : b.wallColor;
  s.frontage(t, wall, stone, 3.45, 1.57, (f, u, y, w, h) => {
    if (y < 3 && cafe) {
      for (let i = 0; i < 6; i++) {
        const x = u - w * 0.75 + i * w * 0.3;
        s.face(
          [
            f.p(x, y + h, 0.46),
            f.p(x + w * 0.3, y + h, 0.46),
            f.p(x + w * 0.3, y + h - 0.62, 1.7),
            f.p(x, y + h - 0.62, 1.7),
          ],
          i % 2 ? stone : '#993c37',
        );
      }
    }
    if (!hall && !palais) return;
    if (y < 3) f.arch(u, y + h - 0.25, 0.46, w * 0.5, 0.19, stone);
    else if (!bank) {
      f.block(u, y + h + 0.16, 0.49, w + 0.6, 0.15, 0.41, stone);
      s.face(
        [f.p(u - w * 0.62, y + h + 0.22, 0.65), f.p(u + w * 0.62, y + h + 0.22, 0.65), f.p(u, y + h + 0.6, 0.65)],
        stone,
      );
      if (y < 7) {
        f.block(u, y - 0.31, 0.65, w + 0.58, 0.19, 0.8, stone);
        f.block(u, y + 0.42, 0.99, w + 0.51, 0.08, 0.09, iron);
        for (let i = -3; i <= 3; i++) f.block(u + i * 0.28, y - 0.12, 0.99, 0.05, 0.55, 0.06, iron);
      }
    }
    if (hall) f.block(u - w * 0.5 - 0.56, y - 0.82, 0.44, 0.32, h + 1.62, 0.35, stone);
  });
  if (bank) {
    s.box(0, t, 0, b.w + 0.85, 0.4, b.d + 0.85, stone);
    s.pitch(0, 0, t + 0.62, b.w * 0.8, b.d * 0.51, 1.56, '#a5c2c5', stone);
    for (const k of [-1, 1]) s.box(0, t, k * b.d * 0.5, b.w + 0.55, 0.98, 0.39, stone);
    return;
  }
  s.pitch(
    0,
    0,
    t + 0.26,
    b.w + 1.26,
    b.d + 1.26,
    3.65,
    hall ? '#626873' : s.noise(3) > 0.5 ? '#a35842' : '#797474',
    wall,
    Math.min(b.w * 0.23, b.d * 0.34),
  );
  for (const k of [-1, 1]) {
    s.stack(k * b.w * 0.26, -b.d * 0.15, t, 4.68, '#b68163');
    if (!hall) continue;
    const x = k * (b.w * 0.5 - 2.16),
      z = b.d * 0.5 - 2.12;
    s.round(
      x,
      z,
      [
        [t - 0.12, 2.4],
        [t + 1.8, 2.4],
        [t + 2.1, 2.74],
      ],
      stone,
      8,
    );
    s.round(
      x,
      z,
      [
        [t + 2.1, 2.74],
        [t + 2.5, 2.38],
        [t + 4, 2.12],
        [t + 5.21, 1.48],
        [t + 5.84, 0.48],
        [t + 6.55, 0.15],
        [t + 7.31, 0],
      ],
      copper,
      12,
    );
  }
  if (hall) {
    const f = new Front(s, 0);
    f.block(0, t - 0.19, 0.57, 11, 0.55, 0.79, stone);
    s.face([f.p(-5.45, t + 0.3, 0.9), f.p(5.45, t + 0.3, 0.9), f.p(0, t + 2.66, 0.9)], stone);
    s.face([f.p(-4.25, t + 0.56, 0.94), f.p(4.25, t + 0.56, 0.94), f.p(0, t + 2.22, 0.94)], '#c5a580');
    for (let i = -2; i <= 2; i++) f.block(i * 0.7, t + 0.62, 1, 0.35, 1 - Math.abs(i) * 0.22, 0.19, stone);
  }
};
