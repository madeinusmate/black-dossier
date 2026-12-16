import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const slopeZ = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  length: number,
  thick: number,
  y0: number,
  z0: number,
  y1: number,
  z1: number,
): void => {
  const dy = y1 - y0;
  const dz = z1 - z0;
  const span = Math.hypot(dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(length, thick, span, 1.3)), mat);
  mesh.position.set(x + length / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = -Math.atan2(dy, dz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addWheel = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  radius: number,
): void => {
  const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, 0.11, 14)), mat);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(x, y, z);
  wheel.castShadow = true;
  parent.add(wheel);
  const flange = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius + 0.04, radius + 0.04, 0.028, 12)), mat);
  flange.rotation.x = Math.PI / 2;
  flange.position.set(x, y, z);
  flange.castShadow = true;
  parent.add(flange);
};

export const element: ArchitectureElement = {
  id: 'p76-two-wagons',
  name: 'Two wagon bodies',
  place: 'Chop gauge yard',
  footprint: { w: 16, d: 10.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const sovietPaint = lib.color('#8a6246', { roughness: 0.78, metalness: 0.12 });
    const sovietInside = lib.color('#4e3a2c', { roughness: 0.9 });
    const euroPaint = lib.color('#5e4036', { roughness: 0.74, metalness: 0.1 });
    const euroRoof = lib.color('#3c3834', { roughness: 0.7, metalness: 0.18 });
    const euroDoor = lib.color('#6d4a3c', { roughness: 0.72 });
    const tarp = lib.color('#6a6756', { roughness: 0.9 });
    const chalk = lib.color('#e4dcc8', { roughness: 0.7 });
    const rust = lib.color('#7a3828', { roughness: 0.66, metalness: 0.2 });
    const heavyBogie = lib.color('#2e3338', { roughness: 0.5, metalness: 0.45 });
    const lightBogie = lib.color('#6a4c38', { roughness: 0.58, metalness: 0.32 });
    const wheelMat = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.55 });
    const railMat = lib.color('#2c2e30', { roughness: 0.42, metalness: 0.64 });
    const sleeperMat = lib.standard('planks', { tint: '#4a4034', roughness: 0.92 });
    const bed = lib.standard('rock', { tint: '#8e948e', roughness: 1 });
    const lane = lib.standard('dirt', { tint: '#6a5038', roughness: 0.98 });

    const railTop = 0.32;

    const soviet = new THREE.Group();
    soviet.name = 'soviet-open';
    const sx = 1.35;
    const sz = 5.85;
    const sl = 12.8;
    const sw = 3.05;
    const sFloor = 1.38;
    const sTop = 3.82;
    const sGauge = 1.72;
    const sCenter = sz + sw / 2;
    const sRailS = sCenter - sGauge / 2;
    const sRailN = sCenter + sGauge / 2;
    addBox(lib, soviet, bed, 0.4, 0, sCenter - 1.35, 15.2, 0.1, 2.7, 1.6);
    for (let x = 0.55; x < 15.3; x += 0.72) addBox(lib, soviet, sleeperMat, x, 0.1, sCenter - 1.15, 0.22, 0.1, 2.3, 1.1);
    const sRail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(14.8, 0.12, 0.07)), railMat);
    sRail.position.set(7.7, 0.26, sRailS);
    sRail.castShadow = true;
    soviet.add(sRail);
    const sRail2 = new THREE.Mesh(lib.track(new THREE.BoxGeometry(14.8, 0.12, 0.07)), railMat);
    sRail2.position.set(7.7, 0.26, sRailN);
    sRail2.castShadow = true;
    soviet.add(sRail2);

    addBox(lib, soviet, sovietInside, sx + 0.08, sFloor, sz + 0.08, sl - 0.16, 0.08, sw - 0.16);
    addBox(lib, soviet, sovietPaint, sx, sFloor, sz, sl, sTop - sFloor, 0.07);
    addBox(lib, soviet, sovietPaint, sx, sFloor, sz + sw - 0.07, sl, sTop - sFloor, 0.07);
    addBox(lib, soviet, sovietPaint, sx, sFloor, sz, 0.08, sTop - sFloor, sw);
    addBox(lib, soviet, sovietPaint, sx + sl - 0.08, sFloor, sz, 0.08, sTop - sFloor, sw);
    for (let x = sx + 0.35; x < sx + sl - 0.3; x += 1.45) {
      addBox(lib, soviet, heavyBogie, x, sFloor, sz - 0.06, 0.08, sTop - sFloor, 0.06);
      addBox(lib, soviet, heavyBogie, x, sFloor, sz + sw, 0.08, sTop - sFloor, 0.06);
    }
    addBox(lib, soviet, heavyBogie, sx + 0.15, sFloor - 0.22, sz + 0.12, sl - 0.3, 0.16, 0.1);
    addBox(lib, soviet, heavyBogie, sx + 0.15, sFloor - 0.22, sz + sw - 0.22, sl - 0.3, 0.16, 0.1);
    slopeZ(lib, soviet, tarp, sx + 0.15, 4.1, 0.04, sTop - 0.05, sz + 0.15, sTop - 0.42, sCenter);
    slopeZ(lib, soviet, tarp, sx + 0.15, 4.1, 0.04, sTop - 0.05, sz + sw - 0.15, sTop - 0.42, sCenter);
    addBox(lib, soviet, chalk, sx + 1.4, sTop - 0.7, sz + sw + 0.01, 0.22, 0.16, 0.02);
    addBox(lib, soviet, chalk, sx + 1.7, sTop - 0.72, sz + sw + 0.01, 0.16, 0.2, 0.02);
    addBox(lib, soviet, chalk, sx + 1.95, sTop - 0.66, sz + sw + 0.01, 0.28, 0.12, 0.02);
    addBox(lib, soviet, chalk, sx + 2.3, sTop - 0.74, sz + sw + 0.01, 0.12, 0.22, 0.02);

    const sWheelY = railTop + 0.47;
    const addSovietBogie = (cx: number): void => {
      for (const axle of [cx - 0.95, cx + 0.95]) {
        addWheel(lib, soviet, wheelMat, axle, sWheelY, sRailS, 0.47);
        addWheel(lib, soviet, wheelMat, axle, sWheelY, sRailN, 0.47);
        const axleBar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, sGauge - 0.2, 6)), heavyBogie);
        axleBar.rotation.x = Math.PI / 2;
        axleBar.position.set(axle, sWheelY, sCenter);
        soviet.add(axleBar);
      }
      addBox(lib, soviet, heavyBogie, cx - 1.25, sWheelY - 0.08, sRailS - 0.16, 2.5, 0.16, 0.1);
      addBox(lib, soviet, heavyBogie, cx - 1.25, sWheelY - 0.08, sRailN + 0.06, 2.5, 0.16, 0.1);
      addBox(lib, soviet, heavyBogie, cx - 0.18, sWheelY + 0.05, sRailS, 0.36, 0.14, sGauge);
    };
    addSovietBogie(sx + 2.25);
    addSovietBogie(sx + sl - 2.25);
    for (const endX of [sx - 0.22, sx + sl]) {
      addBox(lib, soviet, heavyBogie, endX, 1.12, sCenter - 0.72, 0.22, 0.28, 0.32);
      addBox(lib, soviet, heavyBogie, endX, 1.12, sCenter + 0.4, 0.22, 0.28, 0.32);
    }

    const euro = new THREE.Group();
    euro.name = 'european-van';
    const ex = 3.15;
    const ez = 1.2;
    const el = 8.05;
    const ew = 2.5;
    const eFloor = 1.18;
    const eWall = 2.48;
    const ePeak = 3.06;
    const eCenter = ez + ew / 2;
    const eGauge = 1.4;
    const eRailS = eCenter - eGauge / 2;
    const eRailN = eCenter + eGauge / 2;
    addBox(lib, euro, bed, 1.5, 0, eCenter - 1.05, 10.2, 0.1, 2.1, 1.6);
    for (let x = 1.7; x < 11.4; x += 0.68) addBox(lib, euro, sleeperMat, x, 0.1, eCenter - 0.95, 0.2, 0.1, 1.9, 1.1);
    const eRail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(9.6, 0.12, 0.07)), railMat);
    eRail.position.set(6.6, 0.26, eRailS);
    eRail.castShadow = true;
    euro.add(eRail);
    const eRail2 = new THREE.Mesh(lib.track(new THREE.BoxGeometry(9.6, 0.12, 0.07)), railMat);
    eRail2.position.set(6.6, 0.26, eRailN);
    eRail2.castShadow = true;
    euro.add(eRail2);

    addBox(lib, euro, euroPaint, ex, eFloor, ez, el, eWall - eFloor, ew);
    addBox(lib, euro, euroDoor, ex + 2.4, eFloor + 0.15, ez + ew - 0.02, 1.7, 1.55, 0.06);
    addBox(lib, euro, lightBogie, ex + 2.2, eFloor + 1.55, ez + ew - 0.04, 2.1, 0.06, 0.08);
    addBox(lib, euro, rust, ex + 5.4, eWall - 1.15, ez + ew + 0.005, 0.16, 1.05, 0.025);
    slopeZ(lib, euro, euroRoof, ex - 0.08, el + 0.16, 0.06, eWall, ez - 0.08, ePeak, eCenter);
    slopeZ(lib, euro, euroRoof, ex - 0.08, el + 0.16, 0.06, eWall, ez + ew + 0.08, ePeak, eCenter);
    addBox(lib, euro, euroRoof, ex + 0.4, ePeak - 0.02, eCenter - 0.12, 0.35, 0.16, 0.24);
    addBox(lib, euro, euroRoof, ex + el - 0.8, ePeak - 0.02, eCenter - 0.12, 0.35, 0.16, 0.24);
    addBox(lib, euro, lightBogie, ex + 0.1, eFloor - 0.16, ez + 0.1, el - 0.2, 0.12, 0.08);
    addBox(lib, euro, lightBogie, ex + 0.1, eFloor - 0.16, ez + ew - 0.18, el - 0.2, 0.12, 0.08);

    const eWheelY = railTop + 0.3;
    const addEuroBogie = (cx: number): void => {
      for (const axle of [cx - 0.55, cx + 0.55]) {
        addWheel(lib, euro, wheelMat, axle, eWheelY, eRailS, 0.3);
        addWheel(lib, euro, wheelMat, axle, eWheelY, eRailN, 0.3);
        const axleBar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, eGauge - 0.15, 6)), lightBogie);
        axleBar.rotation.x = Math.PI / 2;
        axleBar.position.set(axle, eWheelY, eCenter);
        euro.add(axleBar);
      }
      addBox(lib, euro, lightBogie, cx - 0.85, eWheelY - 0.02, eRailS - 0.12, 1.7, 0.1, 0.07);
      addBox(lib, euro, lightBogie, cx - 0.85, eWheelY - 0.02, eRailN + 0.05, 1.7, 0.1, 0.07);
      addBox(lib, euro, lightBogie, cx - 0.12, eWheelY + 0.08, eRailS + 0.04, 0.24, 0.1, eGauge - 0.08);
    };
    addEuroBogie(ex + 1.5);
    addEuroBogie(ex + el - 1.5);
    for (const endX of [ex - 0.1, ex + el + 0.1]) {
      const bufS = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 10)), lightBogie);
      bufS.rotation.z = Math.PI / 2;
      bufS.position.set(endX, 1.08, eCenter - 0.48);
      bufS.castShadow = true;
      euro.add(bufS);
      const bufN = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 10)), lightBogie);
      bufN.rotation.z = Math.PI / 2;
      bufN.position.set(endX, 1.08, eCenter + 0.48);
      bufN.castShadow = true;
      euro.add(bufN);
    }

    addBox(lib, root, lane, 0.3, 0, 3.85, 15.4, 0.04, 1.9, 1.8);
    root.add(soviet);
    root.add(euro);
    return root;
  },
};
