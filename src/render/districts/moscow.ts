import { Front, iron, type Design } from './kit';
const stone = '#e8d5ab',
  red = '#ac2925',
  copper = '#5a726e';
export const moscow: Design = (s) => {
  const { b, top } = s,
    hall = b.id === 'bldg_hall',
    civic = b.style === 'stalinist';
  const t = top + (hall ? 3.9 : civic ? 3.9 * (1 + Number(s.noise(4) > 0.34)) : 0);
  const paint = hall ? '#b46049' : civic ? (s.noise(5) > 0.47 ? '#e7c892' : '#d6b9a0') : '#a89d87';
  s.frontage(t, paint, stone, hall ? 4.5 : 3.5, hall ? 2.38 : 1.65, (f, u, y, w, h) => {
    if (!hall && !civic) return;
    f.block(u - w / 2 - 0.56, y - 0.83, 0.4, 0.44, h + 1.74, 0.4, stone);
    f.block(u, y + h + 0.18, 0.49, w + 0.55, 0.19, 0.42, stone);
    if (y < 3) f.arch(u, y + h - 0.28, 0.54, w * 0.51, 0.21, stone);
  });
  s.box(0, t, 0, b.w + 1.67, 0.44, b.d + 1.67, stone);
  s.box(0, t + 0.44, 0, b.w + 0.31, 0.18, b.d + 0.31, '#777978');
  for (const k of [-1, 1]) {
    s.box(0, t + 0.62, (k * b.d) / 2, b.w + 0.42, 0.62, 0.34, stone);
    s.box((k * b.w) / 2, t + 0.62, 0, 0.34, 0.62, b.d, stone);
  }
  if (!hall) {
    if (civic) {
      s.pitch(0, 0, t + 0.89, b.w - 0.46, b.d - 0.46, 2.16, copper, stone, b.w * 0.25);
      for (const k of [-1, 1]) s.stack(k * b.w * 0.31, 0, t + 0.6, 3.14, '#b09071');
    } else for (const k of [-1, 1]) s.box(k * b.w * 0.21, t + 0.62, 0, b.w * 0.2, 0.53, b.d * 0.64, '#6c8389');
    return;
  }
  // Telegraph wing above the signals office and clerks. A tall aerial
  // identifies the west end from either side of the block.
  s.pitch(-17, 0, t + 0.91, 63, b.d - 2, 3.45, copper, stone, 8);
  for (const x of [-40, -24, -8, 8]) {
    s.box(x, t + 2.42, 0, 3.6, 2.56, 4.41, stone);
    s.box(x, t + 4.96, 0, 4, 0.42, 4.8, iron);
  }
  for (const x of [21, 32, 43]) {
    s.box(x, t + 0.62, 0, 8.6, 1.95, 33, '#70929c');
    s.box(x, t + 2.57, 0, 9.16, 0.22, 34, iron);
    for (let z = -16; z < 17; z += 2.6) s.box(x, t + 0.63, z, 8.83, 1.96, 0.17, iron);
  }
  for (const side of [0, 2]) {
    const f = new Front(s, side),
      center = side === 0 ? -17 : 17;
    f.block(center, t + 0.39, 0.64, 19, 0.76, 1.02, stone);
    s.face([f.p(center - 9.5, t + 1.14, 1.1), f.p(center + 9.5, t + 1.14, 1.1), f.p(center, t + 4.9, 1.1)], stone);
    for (const k of [-1, 1]) {
      f.block(center + k * 8, 3.44, 0.97, 1.81, t - 2.71, 0.09, red);
      f.block(center + k * 8, t - 0.69, 1.04, 1.26, 0.18, 0.08, '#efc04d');
    }
    for (let j = -3; j <= 3; j++) f.block(center + j * 2, t - 4, 0.88, 0.53, 4.45, 0.63, stone);
  }
  for (const k of [-1, 1]) {
    s.box(-31 + k * 2, t + 3, 0, 0.19, 8.11, 0.19, iron);
    for (let i = 0; i < 4; i++) s.box(-31 + k * 2, t + 6 + i * 1.45, 0, 0.22, 0.29, 4.46 - i * 0.6, iron);
  }
};
