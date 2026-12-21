import { iron, type Design } from './kit';
const snow = '#f1f7ff',
  orange = '#c45231';
export const arctic: Design = (s) => {
  const { b, top: y } = s,
    store = b.style === 'guardhouse';
  s.frontage(y, store ? '#934133' : '#718794', snow, 4.2, 1.3, (f, u, h, w, t) => {
    f.block(u, h + t + 0.08, 0.59, w + 0.6, 0.15, 0.67, snow);
    for (const k of [-1, 1]) f.block(u + k * (w / 2 + 0.24), h, 0.42, 0.26, t, 0.17, orange);
  });
  if (store) s.pitch(0, 0, y + 0.32, b.w + 1.53, b.d + 1.53, 2.7, snow, orange);
  else {
    s.box(0, y, 0, b.w + 1.36, 0.3, b.d + 1.36, iron);
    s.box(0, y + 0.3, 0, b.w + 1.46, 0.27, b.d + 1.46, snow);
    for (const k of [-1, 1]) {
      s.box(0, y + 0.57, k * b.d * 0.36, b.w * 0.91, 0.22, 0.84, '#dbe8ee');
      s.box(k * b.w * 0.29, y + 0.57, 0, 2.46, 0.84, 1.65, orange);
      s.box(k * b.w * 0.29, y + 1.41, 0, 2.75, 0.19, 1.89, snow);
      for (let i = 0; i < 4; i++) s.box(k * b.w * 0.29, y + 0.67 + i * 0.17, 0.84, 1.91, 0.085, 0.07, iron);
    }
  }
  const x = b.w * 0.34,
    z = -b.d * 0.25;
  s.round(
    x,
    z,
    [
      [y, 0.21],
      [y + 3.44, 0.21],
      [y + 3.44, 0.49],
      [y + 3.76, 0],
    ],
    iron,
  );
  for (let i = 0; i < 3; i++)
    s.round(
      x,
      z,
      [
        [y + 2 + i * 0.48, 0.22],
        [y + 2.25 + i * 0.48, 0.22],
      ],
      orange,
    );
};
