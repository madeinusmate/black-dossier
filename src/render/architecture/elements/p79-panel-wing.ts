import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0,
): THREE.Mesh => {
  const geo = lib.track(tile > 0 ? worldUvBox(w, h, d, tile) : new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const pick = (mats: THREE.Material[], i: number): THREE.Material => mats[i % mats.length] ?? mats[0]!;

export const element: ArchitectureElement = {
  id: 'p79-panel-wing',
  name: 'Panel side wing',
  place: 'Moscow parade',
  footprint: { w: 12.6, d: 9.5 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p79-panel-wing';

    const panels = [
      lib.standard('concrete', { tint: '#c8c9c3', roughness: 0.95 }),
      lib.standard('concrete', { tint: '#b4b5af', roughness: 0.97 }),
      lib.standard('concrete', { tint: '#d4d5cf', roughness: 0.93 }),
      lib.standard('concrete', { tint: '#a3a49c', roughness: 0.98 }),
    ];
    const backingMat = lib.color('#3c4044', { roughness: 1 });
    const seamMat = lib.color('#23272b', { roughness: 1 });
    const glass = lib.color('#1a232c', { roughness: 0.15, metalness: 0.5 });
    const stain = lib.color('#6d675b', { roughness: 1 });
    const mullion = lib.color('#e2ded4', { roughness: 0.55 });
    const doorMat = lib.color('#3a342c', { roughness: 0.74 });
    const plaque = lib.color('#efe8da', { roughness: 0.68 });
    const slabMat = lib.standard('concrete', { tint: '#d2d3cd', roughness: 0.9 });
    const railMat = lib.color('#3a3e42', { roughness: 0.42, metalness: 0.58 });
    const roofMat = lib.standard('concrete', { tint: '#b7b8b2', roughness: 0.94 });

    const bodyX = 0.18;
    const bodyZ = 0.16;
    const bodyW = 12.24;
    const bodyD = 7.55;
    const thick = 0.2;
    const seam = 0.11;
    const floors = 5;
    const baysX = 4;
    const baysZ = 3;
    const panelH = 2.5;
    const totalH = floors * panelH + (floors - 1) * seam;
    const panelW = (bodyW - (baysX - 1) * seam) / baysX;
    const sideLen = bodyD - thick * 2;
    const panelD = (sideLen - (baysZ - 1) * seam) / baysZ;
    const frontFace = bodyZ + bodyD;

    addBox(lib, group, backingMat, bodyX + 0.1, 0, bodyZ + 0.1, bodyW - 0.2, totalH, bodyD - 0.2);

    const panelOnZ = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      face: 1 | -1,
      mat: THREE.Material,
      mode: 'window' | 'door',
      poke = 0,
    ): void => {
      const t = thick + (face === 1 ? poke : 0);
      const z0 = z;
      const outer = face === 1 ? z0 + t : z0;
      if (mode === 'door') {
        const doorW = Math.min(1.16, w * 0.42);
        const side = (w - doorW) / 2;
        const doorH = h * 0.84;
        addBox(lib, group, mat, x, y, z0, side, h, t, 1.4);
        addBox(lib, group, mat, x + w - side, y, z0, side, h, t, 1.4);
        addBox(lib, group, mat, x + side, y + doorH, z0, doorW, h - doorH, t, 1.4);
        const slabZ = face === 1 ? z0 + t - 0.09 : z0 + 0.04;
        addBox(lib, group, doorMat, x + side + 0.07, y + 0.04, slabZ, doorW - 0.14, doorH - 0.08, 0.05);
        const plaqueX = x + w - side + 0.14;
        if (plaqueX + 0.32 < x + w - 0.06) {
          const pz = face === 1 ? outer + 0.01 : outer - 0.03;
          addBox(lib, group, plaque, plaqueX, y + h * 0.52, pz, 0.3, 0.2, 0.02);
          addBox(lib, group, doorMat, plaqueX + 0.05, y + h * 0.55, pz + (face === 1 ? 0.02 : -0.012), 0.06, 0.12, 0.012);
          addBox(lib, group, doorMat, plaqueX + 0.15, y + h * 0.55, pz + (face === 1 ? 0.02 : -0.012), 0.08, 0.12, 0.012);
        }
        return;
      }
      const winW = Math.min(1.0, w * 0.36);
      const winH = Math.min(1.16, h * 0.44);
      const side = (w - winW) / 2;
      const sillH = h * 0.34;
      const headH = h - sillH - winH;
      addBox(lib, group, mat, x, y, z0, side, h, t, 1.4);
      addBox(lib, group, mat, x + w - side, y, z0, side, h, t, 1.4);
      addBox(lib, group, mat, x + side, y, z0, winW, sillH, t, 1.4);
      addBox(lib, group, mat, x + side, y + sillH + winH, z0, winW, headH, t, 1.4);
      const glassZ = face === 1 ? z0 + t - 0.09 : z0 + 0.045;
      addBox(lib, group, glass, x + side + 0.05, y + sillH + 0.05, glassZ, winW - 0.1, winH - 0.1, 0.035);
      const mullionZ = face === 1 ? outer - 0.025 : outer - 0.02;
      addBox(lib, group, mullion, x + w / 2 - 0.028, y + sillH, mullionZ, 0.056, winH, 0.035);
      const stainW = Math.min(0.52, winW * 0.5);
      const stainH = Math.min(0.58, sillH * 0.7);
      const stainZ = face === 1 ? outer + 0.006 : outer - 0.024;
      addBox(lib, group, stain, x + (w - stainW) / 2, y + sillH - stainH, stainZ, stainW, stainH, 0.016);
    };

    const panelOnX = (
      x: number,
      y: number,
      z: number,
      d: number,
      h: number,
      face: 1 | -1,
      mat: THREE.Material,
    ): void => {
      const winD = Math.min(0.92, d * 0.36);
      const winH = Math.min(1.16, h * 0.44);
      const side = (d - winD) / 2;
      const sillH = h * 0.34;
      const headH = h - sillH - winH;
      const outer = face === 1 ? x + thick : x;
      addBox(lib, group, mat, x, y, z, thick, h, side, 1.4);
      addBox(lib, group, mat, x, y, z + d - side, thick, h, side, 1.4);
      addBox(lib, group, mat, x, y, z + side, thick, sillH, winD, 1.4);
      addBox(lib, group, mat, x, y + sillH + winH, z + side, thick, headH, winD, 1.4);
      const glassX = face === 1 ? x + thick - 0.09 : x + 0.045;
      addBox(lib, group, glass, glassX, y + sillH + 0.05, z + side + 0.05, 0.035, winH - 0.1, winD - 0.1);
      const mullionX = face === 1 ? outer - 0.025 : outer - 0.02;
      addBox(lib, group, mullion, mullionX, y + sillH, z + d / 2 - 0.028, 0.035, winH, 0.056);
      const stainD = Math.min(0.48, winD * 0.5);
      const stainH = Math.min(0.58, sillH * 0.7);
      const stainX = face === 1 ? outer + 0.006 : outer - 0.022;
      addBox(lib, group, stain, stainX, y + sillH - stainH, z + (d - stainD) / 2, 0.016, stainH, stainD);
    };

    for (let f = 0; f < floors; f++) {
      const y = f * (panelH + seam);
      for (let b = 0; b < baysX; b++) {
        const x = bodyX + b * (panelW + seam);
        const mode = f === 0 && b === 1 ? 'door' : 'window';
        const poke = f === 3 && b === 2 ? 0.035 : 0;
        panelOnZ(x, y, frontFace - thick, panelW, panelH, 1, pick(panels, b + f), mode, poke);
        panelOnZ(x, y, bodyZ, panelW, panelH, -1, pick(panels, b + f + 1), 'window');
      }
      for (let b = 0; b < baysZ; b++) {
        const z = bodyZ + thick + b * (panelD + seam);
        panelOnX(bodyX + bodyW - thick, y, z, panelD, panelH, 1, pick(panels, b + f + 2));
        panelOnX(bodyX, y, z, panelD, panelH, -1, pick(panels, b + f + 3));
      }
    }

    const seamStrip = 0.045;
    for (let b = 0; b < baysX - 1; b++) {
      const sx = bodyX + (b + 1) * panelW + b * seam + (seam - seamStrip) / 2;
      addBox(lib, group, seamMat, sx, 0, frontFace - 0.075, seamStrip, totalH, 0.04);
      addBox(lib, group, seamMat, sx, 0, bodyZ + 0.03, seamStrip, totalH, 0.04);
    }
    for (let b = 0; b < baysZ - 1; b++) {
      const sz = bodyZ + thick + (b + 1) * panelD + b * seam + (seam - seamStrip) / 2;
      addBox(lib, group, seamMat, bodyX + bodyW - 0.075, 0, sz, 0.04, totalH, seamStrip);
      addBox(lib, group, seamMat, bodyX + 0.03, 0, sz, 0.04, totalH, seamStrip);
    }
    for (let f = 0; f < floors - 1; f++) {
      const sy = (f + 1) * panelH + f * seam + (seam - seamStrip) / 2;
      addBox(lib, group, seamMat, bodyX, sy, frontFace - 0.075, bodyW, seamStrip, 0.04);
      addBox(lib, group, seamMat, bodyX, sy, bodyZ + 0.03, bodyW, seamStrip, 0.04);
      addBox(lib, group, seamMat, bodyX + bodyW - 0.075, sy, bodyZ + thick, 0.04, seamStrip, sideLen);
      addBox(lib, group, seamMat, bodyX + 0.03, sy, bodyZ + thick, 0.04, seamStrip, sideLen);
    }

    const addBalcony = (bay: number, floor: number): void => {
      const x = bodyX + bay * (panelW + seam) + 0.08;
      const w = panelW - 0.16;
      const y = floor * (panelH + seam) + 0.06;
      const d = 1.16;
      addBox(lib, group, slabMat, x, y, frontFace, w, 0.12, d, 1.3);
      addBox(lib, group, railMat, x, y + 0.12, frontFace + d - 0.06, w, 0.04, 0.04);
      addBox(lib, group, railMat, x, y + 0.58, frontFace + d - 0.06, w, 0.04, 0.04);
      addBox(lib, group, railMat, x, y + 0.12, frontFace + 0.08, 0.04, 0.86, 0.04);
      addBox(lib, group, railMat, x + w - 0.04, y + 0.12, frontFace + 0.08, 0.04, 0.86, 0.04);
      addBox(lib, group, railMat, x, y + 0.12, frontFace + d - 0.08, 0.04, 0.86, 0.04);
      addBox(lib, group, railMat, x + w - 0.04, y + 0.12, frontFace + d - 0.08, 0.04, 0.86, 0.04);
      for (let i = 1; i <= 3; i++) {
        addBox(lib, group, railMat, x + (w * i) / 4, y + 0.12, frontFace + d - 0.08, 0.03, 0.5, 0.03);
      }
    };
    addBalcony(1, 1);
    addBalcony(2, 3);

    const doorBayX = bodyX + 1 * (panelW + seam);
    const doorW = Math.min(1.16, panelW * 0.42);
    const doorSide = (panelW - doorW) / 2;
    addBox(lib, group, slabMat, doorBayX + doorSide - 0.12, 0, frontFace, doorW + 0.24, 0.1, 0.62, 1.2);

    addBox(lib, group, roofMat, bodyX - 0.05, totalH, bodyZ - 0.05, bodyW + 0.1, 0.16, bodyD + 0.1, 2.2);
    const parapet = 0.28;
    addBox(lib, group, panels[1] ?? roofMat, bodyX + 0.08, totalH + 0.16, bodyZ + 0.08, bodyW - 0.16, parapet, 0.12, 1.3);
    addBox(lib, group, panels[1] ?? roofMat, bodyX + 0.08, totalH + 0.16, bodyZ + bodyD - 0.2, bodyW - 0.16, parapet, 0.12, 1.3);
    addBox(lib, group, panels[2] ?? roofMat, bodyX + 0.08, totalH + 0.16, bodyZ + 0.08, 0.12, parapet, bodyD - 0.16, 1.3);
    addBox(lib, group, panels[2] ?? roofMat, bodyX + bodyW - 0.2, totalH + 0.16, bodyZ + 0.08, 0.12, parapet, bodyD - 0.16, 1.3);
    addBox(lib, group, seamMat, bodyX + bodyW * 0.62, totalH + 0.16, bodyZ + bodyD * 0.42, 0.7, 0.42, 0.55);

    return group;
  },
};
