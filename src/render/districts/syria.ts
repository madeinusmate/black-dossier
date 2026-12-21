import { iron, type Design, type Point } from './kit';
const sand = '#eacb97',
  oxide = '#ad5434',
  zinc = '#8f9e98';
export const syria: Design = (s) => {
  const { b, top: y } = s,
    core = b.id.startsWith('bldg_pump'),
    plant = core || b.style === 'pump_hall',
    meter = b.name === 'Meter House';
  const accent = core ? [oxide, '#478487', '#cf9942'][Number(b.id.slice(-1)) - 1]! : oxide;
  s.frontage(
    y,
    plant ? '#e0d1af' : sand,
    plant ? accent : '#ab784e',
    plant ? 4 : 3,
    plant ? 2.42 : 1.14,
    (f, u, h, w, t) => {
      f.block(u, h + t + 0.12, 0.7, w + 0.49, 0.13, 0.87, plant ? zinc : '#876349');
      if (plant) for (let j = -1; j <= 1; j++) f.block(u + j * w * 0.25, h, 0.44, 0.06, t, 0.05, iron);
    },
  );
  s.box(0, y, 0, b.w + 1.4, 0.34, b.d + 1.4, sand);
  if (!plant) {
    for (const k of [-1, 1]) {
      s.box(k * b.w * 0.5, y + 0.34, 0, 0.33, 0.69, b.d + 0.34, sand);
      s.box(0, y + 0.34, k * b.d * 0.5, b.w, 0.69, 0.33, sand);
    }
    if (/Caravanserai|Garden/.test(b.name))
      s.round(
        0,
        0,
        [
          [y + 0.34, 2.5],
          [y + 1.2, 2.34],
          [y + 2.23, 1.6],
          [y + 2.71, 0],
        ],
        '#f3dbab',
      );
    return;
  }
  s.box(0, y + 0.34, 0, b.w * 0.82, 1.15, b.d * 0.38, '#6b888e');
  for (let i = -b.w * 0.4; i < b.w * 0.41; i += 1.42) s.box(i, y + 0.34, 0, 0.12, 1.16, b.d * 0.38 + 0.12, iron);
  s.pitch(0, 0, y + 1.64, b.w * 0.85, b.d * 0.46, 1.16, zinc, accent);
  const z = b.d * 0.34;
  for (const k of [-1, 1]) {
    const x = k * b.w * 0.31,
      h = core || meter ? 5.68 : 2.92;
    s.round(
      x,
      -z,
      [
        [y + 0.33, 0.73],
        [y + 1.12, 0.73],
        [y + 1.25, 0.46],
        [y + h, 0.46],
        [y + h, 0.32],
        [y + h - 0.32, 0.32],
      ],
      iron,
    );
    for (const a of [0.54, 1.24])
      s.round(
        x,
        -z,
        [
          [y + h - a, 0.49],
          [y + h - a + 0.29, 0.49],
        ],
        accent,
      );
    s.box(x, y + 0.32, z, 0.38, 1.13, 1.2, iron);
  }
  // Paired steel delivery lines in saddles with bolted flange collars.
  for (const k of [-0.33, 0.33]) {
    const p = (x: number, i: number, r: number): Point => [
      x,
      y + 1.4 + Math.sin((i * Math.PI) / 5) * r,
      z + k + Math.cos((i * Math.PI) / 5) * r,
    ];
    const tube = (a: number, c: number, r: number, color: string) => {
      for (let i = 0; i < 10; i++) s.face([p(a, i, r), p(c, i, r), p(c, i + 1, r), p(a, i + 1, r)], color);
    };
    tube(-b.w * 0.42, b.w * 0.42, 0.24, accent);
    for (let x = -b.w * 0.42; x < b.w * 0.42; x += 3) tube(x, x + 0.15, 0.32, iron);
  }
};
