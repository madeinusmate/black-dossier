import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p405-piano-nobile-windows',
  name: 'Piano nobile windows',
  place: 'Vienna canal',
  footprint: { w: 5, d: 1.58 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p405-piano-nobile-windows';

    const plaster = lib.color('#e7dcc8', { roughness: 0.93 });
    const plasterDeep = lib.color('#d5c8b2', { roughness: 0.95 });
    const lime = lib.color('#ddd6c8', { roughness: 0.86 });
    const limeDark = lib.color('#c2bbae', { roughness: 0.9 });
    const white = lib.color('#f6f3ec', { roughness: 0.55 });
    const red = lib.color('#b4232c', { roughness: 0.48 });
    const iron = lib.color('#1c1e22', { roughness: 0.4, metalness: 0.74 });
    const glass = lib.color('#c5d4dc', { roughness: 0.12, metalness: 0.16 });

    const add = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const pierW = 0.48;
    const x0 = 0.08;
    const x1 = 4.44;
    const openX = x0 + pierW;
    const openW = x1 - openX;
    const zW = 0.16;
    const tW = 0.32;
    const front = zW + tW;

    add(plaster, x0, 0, zW, pierW, 6.4, tW);
    add(plaster, x1, 0, zW, pierW, 6.4, tW);
    add(plasterDeep, x0, 0, zW + tW - 0.04, 0.06, 6.4, 0.04);
    add(plasterDeep, x1 + pierW - 0.06, 0, zW + tW - 0.04, 0.06, 6.4, 0.04);
    add(limeDark, 0.06, 0, 0.1, 4.88, 0.34, 0.44);
    add(lime, openX, 0.34, zW, openW, 0.3, tW);
    add(plaster, openX, 1.74, zW, openW, 0.4, tW);
    add(plaster, openX, 4.62, zW, openW, 0.34, tW);
    add(plaster, openX, 5.86, zW, openW, 0.54, tW);
    add(lime, 0.04, 6.18, 0.08, 4.92, 0.12, 0.52);
    add(limeDark, 0.02, 6.3, 0.06, 4.96, 0.08, 0.58);
    add(lime, 0.06, 2.02, 0.12, 4.88, 0.08, 0.42);

    const opening = (y0: number, y1: number, cols: number, rows: number) => {
      const pad = 0.09;
      const gx = openX + pad;
      const gy = y0 + pad;
      const gw = openW - pad * 2;
      const gh = y1 - y0 - pad * 2;
      add(glass, gx, gy, zW + 0.06, gw, gh, 0.022);
      for (let c = 1; c < cols; c += 1) {
        add(iron, gx + (gw * c) / cols - 0.014, gy, zW + 0.045, 0.028, gh, 0.04);
      }
      for (let r = 1; r < rows; r += 1) {
        add(iron, gx, gy + (gh * r) / rows - 0.014, zW + 0.045, gw, 0.028, 0.04);
      }
      add(lime, openX, y0, front - 0.02, openW, 0.06, 0.09);
      add(lime, openX, y1 - 0.065, front - 0.02, openW, 0.07, 0.09);
      add(lime, openX, y0, front - 0.02, 0.07, y1 - y0, 0.08);
      add(lime, openX + openW - 0.07, y0, front - 0.02, 0.07, y1 - y0, 0.08);
      add(red, openX + 0.075, y0 + 0.07, front + 0.012, 0.022, y1 - y0 - 0.14, 0.016);
      add(red, openX + openW - 0.097, y0 + 0.07, front + 0.012, 0.022, y1 - y0 - 0.14, 0.016);
      add(white, openX + 0.098, y0 + 0.09, front + 0.02, 0.016, y1 - y0 - 0.18, 0.012);
      add(white, openX + openW - 0.114, y0 + 0.09, front + 0.02, 0.016, y1 - y0 - 0.18, 0.012);
    };

    opening(0.64, 1.74, 2, 2);
    opening(2.14, 4.62, 2, 3);
    opening(4.96, 5.86, 2, 2);

    const leaf = (x: number, y: number, h: number) => {
      add(white, x, y, front + 0.03, 0.36, h, 0.03);
      add(red, x, y, front + 0.058, 0.36, 0.018, 0.012);
      add(red, x, y + h - 0.018, front + 0.058, 0.36, 0.018, 0.012);
      add(iron, x, y + h * 0.2, front + 0.02, 0.03, 0.06, 0.04);
      add(iron, x, y + h * 0.72, front + 0.02, 0.03, 0.06, 0.04);
    };

    leaf(0.12, 0.72, 0.92);
    leaf(4.52, 0.72, 0.92);
    leaf(4.52, 2.28, 2.15);
    leaf(0.12, 5.04, 0.72);
    leaf(4.52, 5.04, 0.72);

    const ajar = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 2.15, 0.032)), white);
    const trim = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 2.15, 0.01)), red);
    trim.position.z = 0.02;
    ajar.add(trim);
    const hingeA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.03, 0.07, 0.04)), iron);
    hingeA.position.set(-0.185, 0.7, 0.02);
    ajar.add(hingeA);
    const hingeB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.03, 0.07, 0.04)), iron);
    hingeB.position.set(-0.185, -0.7, 0.02);
    ajar.add(hingeB);
    const yaw = -0.62;
    ajar.position.set(openX + 0.2 * Math.cos(yaw), 3.35, front + 0.04 - 0.2 * Math.sin(yaw));
    ajar.rotation.y = yaw;
    group.add(ajar);

    const slabY = 2.08;
    const slabZ = 0.4;
    const slabD = 0.76;
    add(lime, openX + 0.05, slabY, slabZ, openW - 0.1, 0.055, slabD);
    add(limeDark, openX + 0.1, slabY + 0.05, slabZ + 0.08, openW - 0.2, 0.015, slabD - 0.2);
    const fz = slabZ + slabD - 0.04;
    add(iron, openX + 0.12, slabY + 0.06, fz, openW - 0.24, 0.026, 0.022);
    add(iron, openX + 0.12, slabY + 0.9, fz, openW - 0.24, 0.03, 0.024);
    add(iron, openX + 0.12, slabY + 0.46, fz, openW - 0.24, 0.018, 0.016);
    for (let x = openX + 0.18; x < openX + openW - 0.2; x += 0.11) {
      add(iron, x, slabY + 0.06, fz + 0.002, 0.014, 0.86, 0.014);
    }
    add(iron, openX + 0.1, slabY + 0.06, slabZ + 0.06, 0.018, 0.88, slabD - 0.12);
    add(iron, openX + openW - 0.12, slabY + 0.06, slabZ + 0.06, 0.018, 0.88, slabD - 0.12);

    return group;
  },
};
