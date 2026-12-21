// Run with the Vite server available at BD_URL. Uses the normal game renderer.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const views = [
  [1, 296, 218, 21],
  [2, 283, 231, 24],
  [3, 274, 211, 20],
  [4, 288, 220, 24],
  [5, 265, 168, 28],
  [6, 266, 193, 31],
  [7, 295, 179, 35],
  [8, 295, 215, 22],
  [9, 318, 210, 32],
  [10, 278, 206, 23],
  [11, 469, 46, 34],
  [11, 332, 241, 33, 'campo'],
  [12, 392, 204, 25],
  [13, 318, 222, 31],
];
const shots = views.map(([mission, x, z, zoom, label = mission]) =>
  `district-${label}=screen=mission&m=${mission}::focus:${x}:${z},zoom:${zoom}`
);
execFileSync(process.execPath, [fileURLToPath(new URL('./screenshot.mjs', import.meta.url)), ...shots], { stdio: 'inherit' });
