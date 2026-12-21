import * as THREE from 'three';
import { createRng } from '../../sim/rng';
import type { MaterialLibrary } from '../materials';

const stucco = ['#efba74', '#cf795b', '#f2dfbf', '#df9678', '#f1d09c', '#b95742', '#e8ac8f', '#ebdfc8'];
const shutters = ['#345552', '#385040', '#355249', '#663e36', '#485853', '#343e40', '#32595a', '#694338'];

function canvas(size: number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c.getContext('2d')!;
}

// Eight plaster colours × eight openings. Trim, reveals and shutters are
// painted at bay scale so the same texel density survives different lot widths.
function paintBays() {
  const ctx = canvas(2048);
  const rng = createRng(19661104);
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  for (let col = 0; col < 8; col++)
    for (let row = 0; row < 8; row++) {
      ctx.save();
      ctx.translate(col * 256, row * 256);
      ctx.beginPath();
      ctx.rect(0, 0, 256, 256);
      ctx.clip();
      rect(stucco[col]!, 0, 0, 256, 256);
      const wash = ctx.createLinearGradient(0, 0, 0, 256);
      wash.addColorStop(0, '#492a2059');
      wash.addColorStop(0.14, '#492a2009');
      wash.addColorStop(0.68, '#ffffff05');
      wash.addColorStop(1, '#453b3533');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 256, 256);
      for (let n = 0; n < 1100; n++) {
        rect(n % 2 ? '#52312412' : '#ffefd919', rng.next() * 256, rng.next() * 256, rng.range(1, 7), rng.range(1, 4));
      }
      const shop = row === 4,
        door = row === 3,
        gothic = row === 2;
      if (door || shop || row === 5) {
        for (let y = 190; y < 256; y += 22)
          for (let x = -(((y / 22) | 0) % 2) * 64; x < 256; x += 128) {
            rect('#655747', x, y, 128, 22);
            rect('#aca08b', x + 1, y + 1, 126, 20);
          }
      }
      if (row === 7) rect('#ffffff', 0, 0, 256, 256);
      else if (row !== 6) {
        const w = shop ? 185 : door ? 136 : gothic ? 103 : 88;
        const bottom = shop || door ? 256 : 204;
        const left = 128 - w / 2;
        const top = gothic ? 20 : door || shop ? 36 : 50;
        const arch = (pad: number, color: string) => {
          const l = left - pad,
            r = 256 - l;
          ctx.beginPath();
          ctx.moveTo(l, bottom);
          if (gothic) {
            ctx.lineTo(l, 96);
            ctx.quadraticCurveTo(l, 58, 128, top - pad);
            ctx.quadraticCurveTo(r, 58, r, 96);
          } else if (door || shop || row === 1) {
            ctx.lineTo(l, top + w / 2);
            ctx.arc(128, top + w / 2, w / 2 + pad, Math.PI, Math.PI * 2);
          } else {
            ctx.lineTo(l, top - pad);
            ctx.lineTo(r, top - pad);
          }
          ctx.lineTo(r, bottom);
          ctx.fillStyle = color;
          ctx.fill();
        };
        ctx.shadowColor = '#472b26ab';
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.shadowBlur = 5;
        arch(11, '#f1e1c5');
        ctx.shadowColor = 'transparent';
        arch(4, '#877864');
        arch(0, '#18252b');
        ctx.save();
        ctx.clip();
        const green = shutters[col]!;
        if (door) {
          rect('#573b2d', left, 111, w, 150);
          for (const x of [left + 5, 132])
            for (const y of [116, 188]) {
              rect('#936147', x, y, 56, 63);
              rect('#452e24', x + 3, y + 3, 50, 57);
              rect('#674332', x + 6, y + 7, 44, 50);
            }
          rect('#d59d4e', 119, 174, 6, 6);
        } else {
          const light = row === 1 && col % 3 === 0;
          const glass = ctx.createLinearGradient(0, 45, 0, 210);
          glass.addColorStop(0, light ? '#be7441' : '#172227');
          glass.addColorStop(1, light ? '#ffd487' : '#486061');
          ctx.fillStyle = glass;
          ctx.fillRect(left + 5, top + 8, w - 10, bottom - top - 12);
          for (let y = 95; y < bottom; y += 36) rect('#192624', left, y, w, 4);
          for (const x of shop ? [83, 128, 173] : [128]) rect('#1d2926', x - 2, top, 5, bottom);
          rect('#eee1b473', left + 10, top + 8, 4, bottom - top - 16);
        }
        ctx.restore();
        if (row === 0 || row === 5 || row === 1)
          for (const x of [left - 53, 256 - left + 12]) {
            rect('#49372d88', x + 4, 57, 42, 152);
            rect(green, x, 49, 41, 152);
            rect('#101e2077', x + 4, 55, 33, 138);
            for (let y = 57; y < 192; y += 6) rect(green, x + 5, y, 31, 4);
            for (const y of [63, 178]) rect('#151c1b', x, y, 12, 4);
          }
        if (!door && !shop) {
          rect('#53382677', left - 16, 210, w + 32, 10);
          rect('#ead9b8', left - 16, 202, w + 32, 9);
        }
        if (gothic) {
          ctx.strokeStyle = '#dbcaaa';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(128, 68, 15, 0, 2 * Math.PI);
          ctx.stroke();
          rect('#eadbc2', 125, 83, 6, 119);
        }
      }
      ctx.restore();
    }
  return ctx.canvas;
}

function paintCoppi() {
  const ctx = canvas(512),
    rng = createRng(1702);
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 16; j++) {
      const x = i * 25.6,
        y = j * 32;
      const glaze = ctx.createLinearGradient(x, 0, x + 25.6, 0);
      glaze.addColorStop(0, '#743e30');
      glaze.addColorStop(0.23, '#c3623e');
      glaze.addColorStop(0.53, '#f59c64');
      glaze.addColorStop(0.8, '#cd6941');
      glaze.addColorStop(1, '#8f432e');
      ctx.fillStyle = glaze;
      ctx.fillRect(x, y, 26, 33);
      ctx.fillStyle = 'rgba(65,30,19,' + rng.range(0, 0.26) + ')';
      ctx.fillRect(x, y, 26, 32);
      ctx.fillStyle = '#542819aa';
      ctx.fillRect(x, y, 26, 3);
      ctx.fillStyle = '#ffcd9477';
      ctx.fillRect(x, y + 29, 26, 2);
    }
  return ctx.canvas;
}

export function venetianSurfaces(lib: MaterialLibrary) {
  const make = (source: HTMLCanvasElement) => {
    const map = lib.track(new THREE.CanvasTexture(source));
    map.anisotropy = Math.min(8, lib.anisotropy);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return lib.track(
      new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88, side: THREE.DoubleSide }),
    );
  };
  return { stone: make(paintBays()), tile: make(paintCoppi()) };
}
