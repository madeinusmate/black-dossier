import { Front, iron, limestone, type Design } from './kit';
export const kowloon: Design = (s) => {
  const { b, top } = s,
    shop = b.style === 'colonial_shophouse',
    godown = b.style === 'harbour_warehouse';
  const levels = shop ? 1 + Math.floor(s.noise(8) * 3) : 0;
  const t = top + levels * 3.8;
  const paint = ['#acc6ae', '#f2c594', '#d6d4ba', '#d59279'][Math.floor(s.noise(2) * 4)]!;
  s.frontage(
    t,
    shop ? paint : godown ? '#b06045' : '#868e8a',
    shop || godown ? limestone : iron,
    3.8,
    shop ? 2.22 : 1.85,
    (f, u, y, w, h) => {
      if (godown) {
        f.arch(u, y + h - 0.09, 0.47, w * 0.5, 0.22, limestone);
        f.block(u - w * 0.5 - 0.52, y - 0.86, 0.41, 0.39, h + 1.63, 0.45, '#95412d');
      } else if (shop) {
        for (const k of [-1, 1]) f.block(u + k * 0.59, y, 0.44, 0.09, h, 0.07, '#30504b');
      }
    },
  );
  if (godown) {
    const count = b.d > 20 ? 3 : b.d > 14 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const z = ((i + 0.5 - count / 2) * b.d) / count;
      s.pitch(0, z, t + 0.29, b.w + 1.46, b.d / count + 0.37, 2.2, '#72838a', '#b06045');
      s.box(0, t + 1.64, z, b.w * 0.8, 1.51, 2.45, '#a0bac2');
      for (let j = -b.w * 0.38; j < b.w * 0.4; j += 1.65) s.box(j, t + 1.85, z, 0.12, 1.34, 2.55, iron);
      s.box(0, t + 3.15, z, b.w * 0.82, 0.21, 3.12, iron);
    }
    return;
  }
  s.box(0, t, 0, b.w + 0.94, 0.3, b.d + 0.94, '#99958a');
  for (let i = 0; i < 4; i++) {
    const f = new Front(s, i);
    f.block(0, t + 0.3, 0.23, f.length + 0.66, 0.76, 0.24, shop ? paint : iron);
    f.block(0, t + 1.06, 0.23, f.length + 0.81, 0.12, 0.41, limestone);
  }
  if (!shop) return;
  const f = new Front(s, 0),
    accent = s.noise(3) > 0.5 ? '#a7322b' : '#24706c';
  for (let i = 0; i <= levels; i++) {
    const y = top + i * 3.8;
    f.block(0, y - 0.19, 1.12, b.w + 0.65, 0.22, 1.91, limestone);
    if (i === levels) break;
    f.block(0, y, 1.96, b.w + 0.41, 0.8, 0.18, paint);
    f.block(0, y + 0.79, 1.96, b.w + 0.53, 0.09, 0.26, iron);
    for (let j = -1; j <= 1; j++) f.block(j * (b.w / 2 - 0.22), y, 1.96, 0.26, 3.8, 0.29, limestone);
    for (let j = 0; j < 3; j++)
      f.block(
        -b.w * 0.29 + j * 0.76,
        y + 1.61,
        1.78,
        0.67,
        0.95 + j * 0.2,
        0.05,
        ['#dec095', '#86493f', '#64848a'][j]!,
      );
  }
  f.block(b.w * 0.35, 2.83, 2.18, 0.34, 4.2, 1.26, accent);
  for (let j = 0; j < 3; j++) f.block(b.w * 0.35, 3.32 + j * 1.23, 2.18, 0.39, 0.59, 0.58, '#edc269');
  const x = -b.w * 0.26,
    z = -b.d * 0.25;
  s.round(
    x,
    z,
    [
      [t + 0.3, 1.18],
      [t + 2.16, 1.18],
      [t + 2.55, 0],
    ],
    '#70675a',
  );
  for (const y of [t + 0.62, t + 1.88])
    s.round(
      x,
      z,
      [
        [y, 1.21],
        [y + 0.13, 1.21],
      ],
      iron,
    );
};
