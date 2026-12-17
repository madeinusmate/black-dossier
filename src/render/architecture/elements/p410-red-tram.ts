import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p410-red-tram',
  name: 'Red tram',
  place: 'Vienna canal',
  footprint: { w: 9, d: 2.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const addBox = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const red = lib.color('#c1121f', { roughness: 0.52, metalness: 0.08 });
    const redDark = lib.color('#7c1018', { roughness: 0.6, metalness: 0.06 });
    const redDeep = lib.color('#4a0c10', { roughness: 0.68 });
    const cream = lib.color('#f3efe4', { roughness: 0.46 });
    const glass = lib.color('#151c22', { roughness: 0.16, metalness: 0.42 });
    const steel = lib.color('#3c4146', { roughness: 0.34, metalness: 0.84 });
    const sleeper = lib.color('#5a4330', { roughness: 0.92 });
    const ballast = lib.color('#8b8578', { roughness: 0.97 });
    const black = lib.color('#141618', { roughness: 0.62, metalness: 0.28 });
    const lamp = lib.color('#f3e2a4', {
      roughness: 0.28,
      metalness: 0.12,
      emissive: '#c9a24a',
      emissiveIntensity: 0.45,
    });
    const digitMat = lib.color('#f7f4ee', { roughness: 0.4 });
    const plate = lib.color('#101214', { roughness: 0.55, metalness: 0.35 });

    addBox(ballast, 0.2, 0, 0.38, 8.6, 0.04, 1.95);
    for (let i = 0; i < 9; i += 1) {
      addBox(sleeper, 0.48 + i * 0.92, 0.02, 0.55, 0.16, 0.045, 1.6);
    }
    addBox(steel, 0.22, 0.06, 0.72, 8.55, 0.05, 0.08);
    addBox(steel, 0.22, 0.06, 1.9, 8.55, 0.05, 0.08);
    addBox(steel, 0.22, 0.1, 0.735, 8.55, 0.012, 0.05);
    addBox(steel, 0.22, 0.1, 1.915, 8.55, 0.012, 0.05);

    const addWheel = (x: number, z: number): void => {
      const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 10)), black);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.27, z);
      group.add(wheel);
      const flange = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.195, 0.195, 0.018, 10)), steel);
      flange.rotation.x = Math.PI / 2;
      flange.position.set(x, 0.27, z + 0.03);
      group.add(flange);
    };
    ([1.85, 6.9] as const).forEach((axle) => {
      addWheel(axle, 0.76);
      addWheel(axle, 1.94);
      addBox(black, axle - 0.04, 0.24, 0.78, 0.08, 0.07, 1.12);
    });

    addBox(black, 1.2, 0.32, 0.86, 6.4, 0.1, 0.98);
    addBox(redDeep, 0.72, 0.4, 0.76, 7.5, 0.36, 1.18);
    addBox(red, 0.6, 0.74, 0.66, 7.75, 0.5, 1.38);
    addBox(cream, 0.66, 1.22, 0.58, 7.62, 0.56, 1.54);
    addBox(red, 0.62, 1.76, 0.68, 7.7, 0.38, 1.34);
    addBox(redDark, 0.78, 2.12, 0.8, 7.38, 0.1, 1.1);
    addBox(redDeep, 0.9, 2.2, 1.15, 1.4, 0.08, 0.42);
    addBox(red, 0.48, 0.52, 0.7, 0.24, 1.62, 1.3);
    addBox(red, 8.28, 0.52, 0.7, 0.24, 1.62, 1.3);
    addBox(cream, 0.46, 1.24, 0.78, 0.06, 0.5, 1.14);
    addBox(glass, 0.42, 1.3, 0.9, 0.05, 0.38, 0.9);
    addBox(glass, 8.48, 1.3, 0.9, 0.05, 0.38, 0.9);

    const nearWindows = [0.9, 1.72, 2.52, 4.48, 5.42, 6.32, 7.18];
    const farWindows = [0.9, 1.72, 2.52, 3.32, 5.58, 6.42, 7.18];
    nearWindows.forEach((x) => {
      addBox(glass, x, 1.3, 0.5, 0.6, 0.4, 0.08);
      addBox(redDark, x + 0.58, 1.26, 0.5, 0.035, 0.48, 0.07);
    });
    farWindows.forEach((x) => {
      addBox(glass, x, 1.3, 2.12, 0.6, 0.4, 0.08);
      addBox(redDark, x + 0.58, 1.26, 2.13, 0.035, 0.48, 0.07);
    });
    addBox(glass, 3.22, 0.5, 0.48, 0.92, 1.22, 0.1);
    addBox(redDark, 3.18, 0.46, 0.46, 0.06, 1.3, 0.08);
    addBox(redDark, 4.08, 0.46, 0.46, 0.06, 1.3, 0.08);
    addBox(black, 3.32, 0.28, 0.36, 0.72, 0.1, 0.16);
    addBox(glass, 4.38, 0.5, 2.12, 0.92, 1.22, 0.1);
    addBox(black, 4.48, 0.28, 2.16, 0.72, 0.1, 0.16);

    addBox(black, 0.16, 0.4, 0.98, 0.18, 0.16, 0.74);
    addBox(black, 8.58, 0.4, 0.98, 0.2, 0.16, 0.74);
    addBox(lamp, 0.28, 0.6, 0.82, 0.1, 0.12, 0.16);
    addBox(lamp, 0.28, 0.6, 1.72, 0.1, 0.12, 0.16);
    addBox(redDeep, 8.5, 0.58, 0.84, 0.08, 0.1, 0.14);
    addBox(redDeep, 8.5, 0.58, 1.72, 0.08, 0.1, 0.14);

    addBox(plate, 0.4, 1.8, 0.96, 0.08, 0.36, 0.62);
    const stampDigit = (rows: readonly string[], z: number): void => {
      const s = 0.046;
      const g = 0.007;
      rows.forEach((row, iy) => {
        [...row].forEach((ch, ix) => {
          if (ch !== '#') return;
          addBox(digitMat, 0.345, 1.84 + (rows.length - 1 - iy) * (s + g), z + ix * (s + g), 0.055, s, s);
        });
      });
    };
    stampDigit(['###', '..#', '..#', '..#', '..#'], 1.02);
    stampDigit(['.#.', '##.', '.#.', '.#.', '.#.'], 1.28);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.026, 0.034, 1.02, 8)), steel);
    pole.position.set(4.55, 2.73, 1.35);
    group.add(pole);
    addBox(black, 4.38, 2.18, 1.2, 0.34, 0.08, 0.3);
    addBox(steel, 3.45, 3.18, 1.32, 1.85, 0.028, 0.04);
    addBox(steel, 3.4, 3.12, 1.29, 0.14, 0.1, 0.1);
    addBox(steel, 5.15, 3.18, 1.3, 0.08, 0.06, 0.08);
    addBox(redDark, 4.2, 2.08, 1.22, 0.7, 0.06, 0.26);

    return group;
  },
};
