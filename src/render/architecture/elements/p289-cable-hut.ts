import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p289-cable-hut',
  name: 'Cable hut',
  place: 'Arctic station',
  footprint: { w: 9, d: 7.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const timber = lib.color('#6b4630', { roughness: 0.88 });
    const timberDark = lib.color('#3a2618', { roughness: 0.92 });
    const lead = lib.color('#7d8286', { roughness: 0.42, metalness: 0.62 });
    const cableMat = lib.color('#1c1c1a', { roughness: 0.62, metalness: 0.28 });
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#c5d3e4', { roughness: 0.96 });
    const trench = lib.color('#2a3238', { roughness: 0.97 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const span = (mat: THREE.Material, r: number, a: [number, number, number], b: [number, number, number]): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const hx = 2.85;
    const hz = 2.25;
    const hw = 3.36;
    const hd = 2.64;
    const hh = 1.72;
    const plankW = 0.21;
    const step = 0.24;

    box(timberDark, 0.12, hh + 0.06, 0.12, hx - 0.02, 0, hz - 0.02);
    box(timberDark, 0.12, hh + 0.06, 0.12, hx + hw - 0.1, 0, hz - 0.02);
    box(timberDark, 0.12, hh + 0.06, 0.12, hx - 0.02, 0, hz + hd - 0.1);
    box(timberDark, 0.12, hh + 0.06, 0.12, hx + hw - 0.1, 0, hz + hd - 0.1);

    for (let i = 0; i < 14; i++) {
      const px = hx + i * step;
      const mat = i % 3 === 0 ? timberDark : timber;
      box(mat, plankW, hh, 0.07, px, 0, hz + hd - 0.08);
      const sideZ = hz + i * step;
      if (i < 11) {
        box(i % 2 === 0 ? timber : timberDark, 0.07, hh, plankW, hx, 0, sideZ);
        box(i % 2 === 0 ? timberDark : timber, 0.07, hh, plankW, hx + hw - 0.07, 0, sideZ);
      }
      const doorL = hx + 1.15;
      const doorR = hx + 1.95;
      if (px + plankW < doorL || px > doorR) box(mat, plankW, hh, 0.07, px, 0, hz);
      else box(mat, plankW, 0.28, 0.07, px, 1.44, hz);
    }

    box(timberDark, 0.78, 1.4, 0.05, hx + 1.18, 0.02, hz + 0.06);
    box(lead, 0.04, 0.08, 0.03, hx + 1.78, 0.78, hz + 0.1);

    for (let i = 0; i < 4; i++) {
      const rise = i * 0.15;
      box(timberDark, hw + 0.36, 0.08, 0.4, hx - 0.18, 1.7 + rise, hz - 0.14 + i * 0.34);
      box(timberDark, hw + 0.36, 0.08, 0.4, hx - 0.18, 2.15 - rise, hz + hd * 0.5 + i * 0.34);
      const snowH = 0.1 + n01(i, 2) * 0.16;
      lump(snow, hx + 0.7 + n01(i, 3) * 1.6, 1.8 + rise, hz + 0.05 + i * 0.34, 0.42, snowH, 0.28);
      lump(shade, hx + 1.8 + n01(i, 4) * 1.1, 2.24 - rise, hz + hd * 0.55 + i * 0.32, 0.36, 0.08 + n01(i, 5) * 0.12, 0.24);
    }
    box(timber, hw + 0.2, 0.1, 0.28, hx - 0.1, 2.28, hz + hd * 0.5 - 0.06);
    lump(snow, hx + hw * 0.45, 2.38, hz + hd * 0.52, 0.7, 0.16, 0.34);
    lump(shade, hx + hw * 0.72, 2.36, hz + hd * 0.48, 0.4, 0.1, 0.22);
    lump(snow, hx + 0.55, 1.78, hz + 0.15, 0.32, 0.14, 0.22);

    const icicle = (x: number, z: number, len: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.035, len, 5)), ice);
      mesh.rotation.x = Math.PI;
      mesh.position.set(x, 1.72 - len / 2, z);
      group.add(mesh);
    };
    icicle(hx + 0.4, hz - 0.02, 0.22);
    icicle(hx + 1.6, hz - 0.04, 0.34);
    icicle(hx + 2.8, hz + hd + 0.08, 0.26);

    box(trench, 2.45, 0.06, 0.42, 0.25, 0.02, 3.25);
    for (let i = 0; i < 5; i++) {
      lump(snow, 0.45 + i * 0.48, 0, 2.85, 0.28, 0.16 + n01(i, 6) * 0.18, 0.22);
      lump(shade, 0.4 + i * 0.5, 0, 3.95, 0.26, 0.14 + n01(i, 7) * 0.2, 0.24);
      if (i % 2 === 0) box(ice, 0.18, 0.05, 0.12, 0.5 + i * 0.45, 0.06, 3.38);
    }

    const entry: [number, number, number] = [hx + 0.02, 1.14, 3.48];
    span(cableMat, 0.026, [0.45, 0.1, 3.42], [1.15, 0.18, 3.4]);
    span(cableMat, 0.026, [1.15, 0.18, 3.4], [1.9, 0.48, 3.46]);
    span(cableMat, 0.026, [1.9, 0.48, 3.46], entry);

    const sleeve = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.065, 0.065, 0.32, 8)), lead);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(hx - 0.02, 1.14, 3.48);
    group.add(sleeve);
    const collar = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.078, 0.016, 6, 12)), lead);
    collar.position.set(hx - 0.12, 1.14, 3.48);
    collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
    group.add(collar);
    box(lead, 0.08, 0.08, 0.08, hx + 0.02, 1.08, 3.44);

    lump(snow, 1.2, 0, 1.3, 0.55, 0.22, 0.4);
    lump(shade, 7.4, 0, 1.1, 0.6, 0.28, 0.45);
    lump(snow, 7.6, 0, 6.2, 0.7, 0.24, 0.5);
    lump(shade, 1.5, 0, 6.3, 0.5, 0.18, 0.35);
    lump(snow, hx + hw + 0.45, 0, hz + 0.4, 0.4, 0.2, 0.32);

    return group;
  },
};
