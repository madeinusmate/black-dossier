import { Front, iron, limestone, type Design } from './kit';

const clinker = '#b05c43',
  slate = '#556374',
  copper = '#609688';
export const berlin: Design = (s) => {
  const { b, top } = s,
    admin = b.id === 'bldg_admin',
    post = b.name === 'East Telegraph Office',
    tenement = b.style === 'mietskaserne',
    shed = b.style === 'rail_shed';
  const eaves = tenement ? top + 3.65 * (1 + Number(s.noise(7) > 0.55)) : top;
  const paint = admin
    ? clinker
    : tenement
      ? ['#e7c18c', '#bd8565', '#bebda6', '#d8b693'][Math.floor(s.noise(0) * 4)]!
      : shed
        ? '#985b46'
        : b.wallColor;
  const trim = shed ? '#766154' : admin ? '#e7b385' : limestone;
  s.frontage(eaves, paint, trim, shed ? 4 : 3.1, shed ? 2.35 : 1.42, (f, u, y, w, h) => {
    if (admin || post) {
      f.arch(u, y + h - 0.1, 0.46, w / 2, 0.21, trim);
      f.block(u - w / 2 - 0.33, y - 0.75, 0.38, 0.26, h + 1.68, 0.26, '#8a493b');
    } else if (tenement) {
      f.block(u, y + h + 0.16, 0.47, w + 0.53, 0.15, 0.43, trim);
      for (const k of [-1, 1]) f.block(u + k * w * 0.47, y + h + 0.02, 0.45, 0.13, 0.19, 0.27, trim);
    } else if (shed) f.block(u, y + 0.65, 0.44, w, 0.07, 0.07, iron);
  });
  const rise = Math.min(b.d * 0.32, admin ? 5.6 : 3.8);
  s.pitch(
    0,
    0,
    eaves + 0.27,
    b.w + 1.5,
    b.d + 1.5,
    rise,
    admin || post ? slate : b.roofColor,
    paint,
    b.roof === 'hip' ? Math.min(b.w * 0.24, b.d * 0.35) : 0,
  );
  if (shed) {
    s.box(0, eaves + rise - 0.65, 0, b.w * 0.76, 1.65, 2.1, '#759093');
    s.box(0, eaves + rise + 1, 0, b.w * 0.76 + 0.45, 0.26, 2.6, iron);
    for (let x = -b.w * 0.36; x < b.w * 0.38; x += 1.5) s.box(x, eaves + rise - 0.44, 0, 0.11, 1.48, 2.18, iron);
  } else {
    for (const k of [-1, 1]) s.stack(k * b.w * 0.31, k * b.d * 0.1, eaves, rise + 1.12, clinker);
  }
  if (tenement || admin || post) {
    for (const k of [-1, 1])
      for (let i = -Math.floor(b.w / 10); i <= Math.floor(b.w / 10); i++) {
        if ((admin || post) && Math.abs(i) < 2) continue;
        const z = k * b.d * 0.35,
          y = eaves + rise * 0.23;
        s.box(i * 4, y, z, 1.65, 1.54, 1.75, slate);
        s.box(i * 4, y + 0.17, z + k * 0.89, 1.12, 1.12, 0.08, '#a3bdbe');
        s.box(i * 4, y + 1.54, z, 1.94, 0.2, 2.1, iron);
      }
  }
  if (post) {
    // Copper telegraph cupola and porcelain insulators
    const y = eaves + rise;
    s.round(
      0,
      0,
      [
        [y - 2, 2.3],
        [y + 1.3, 2.3],
        [y + 1.5, 2.55],
        [y + 2, 2],
        [y + 2.8, 1.6],
        [y + 3.4, 0.5],
        [y + 4, 0],
      ],
      copper,
    );
    for (const x of [-3, 3]) {
      s.box(x, y, 0, 0.19, 5, 0.19, iron);
      for (const h of [3.5, 4.45]) {
        s.box(x, y + h, 0, 3, 0.12, 0.15, iron);
        for (const a of [-1.3, -0.7, 0.7, 1.3]) s.box(x + a, y + h, 0, 0.17, 0.3, 0.18, limestone);
      }
    }
  }
  if (!admin) return;
  // Adapt the Rathaus corner gable to the detention wing's central entry.
  const f = new Front(s, 0),
    t = eaves;
  for (let i = 0; i < 4; i++) {
    f.block(0, t - 0.28 + i * 1.28, -0.75, 10 - i * 2, 1.31, 3, clinker);
    f.block(0, t + 1 + i * 1.28, -0.75, 10.22 - i * 2, 0.14, 3.18, trim);
    for (const k of [-1, 1]) {
      const x = k * (4.8 - i),
        y = t + 1.05 + i * 1.28;
      f.block(x, 3, 0.73, 0.48, y - 2, 0.69, '#9d4836');
      s.round(
        x,
        f.depth + 0.73,
        [
          [y + 0.95, 0.49],
          [y + 2.28, 0],
        ],
        slate,
        4,
      );
    }
  }
  const cy = t + 1.68;
  for (let i = 0; i < 24; i++) {
    const p = (a: number, r: number) =>
      f.p(Math.cos((a * Math.PI) / 12) * r, cy + Math.sin((a * Math.PI) / 12) * r, 1.1);
    s.face([f.p(0, cy, 1.1), p(i, 1.52), p(i + 1, 1.52)], limestone);
    if (i % 2 === 0) s.face([p(i - 0.21, 1.25), p(i, 1.48), p(i + 0.21, 1.25)], iron);
  }
  f.block(0, cy, 1.14, 0.12, 1.11, 0.09, iron);
  f.block(0.41, cy, 1.14, 0.86, 0.11, 0.1, iron);
  s.round(
    0,
    f.depth - 2.6,
    [
      [t, 2.36],
      [t + 4.5, 2.36],
      [t + 5.4, 1.33],
      [t + 6.7, 1.33],
      [t + 7, 1.72],
      [t + 8, 0.78],
      [t + 12, 0],
    ],
    copper,
    8,
  );
};
