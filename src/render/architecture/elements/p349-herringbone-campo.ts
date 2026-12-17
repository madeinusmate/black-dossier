import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p349-herringbone-campo',
  name: 'Herringbone campo',
  place: 'Venice',
  footprint: { w: 9, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    const bed = lib.color('#3e3a36', { roughness: 0.98 });
    const brick = lib.color('#b55242', { roughness: 0.94 });
    const worn = lib.color('#6a3028', { roughness: 0.97 });
    const pale = lib.color('#e4dfd4', { roughness: 0.86 });

    addBox(lib, group, bed, 0.15, 0, 0.15, 8.7, 0.02, 7.7, 0.8);

    const ax0 = 1.15;
    const az0 = 1.05;
    const ax1 = 7.7;
    const az1 = 6.85;
    const beta = Math.atan2(az1 - az0, ax1 - ax0);
    const dirX = Math.cos(beta);
    const dirZ = Math.sin(beta);
    const perpX = -Math.sin(beta);
    const perpZ = Math.cos(beta);
    const abx = ax1 - ax0;
    const abz = az1 - az0;
    const ab2 = abx * abx + abz * abz;
    const distToDrain = (px: number, pz: number): number => {
      const t = Math.max(0, Math.min(1, ((px - ax0) * abx + (pz - az0) * abz) / ab2));
      const dx = px - (ax0 + abx * t);
      const dz = pz - (az0 + abz * t);
      return Math.hypot(dx, dz);
    };

    const L = 0.46;
    const W = 0.18;
    const spread = 0.42;
    const back = beta + Math.PI;
    const placeBrick = (apexX: number, apexZ: number, ang: number): void => {
      const cx = apexX + Math.cos(ang) * (L * 0.5);
      const cz = apexZ + Math.sin(ang) * (L * 0.5);
      const hx = (L * 0.5) * Math.abs(Math.cos(ang)) + (W * 0.5) * Math.abs(Math.sin(ang));
      const hz = (L * 0.5) * Math.abs(Math.sin(ang)) + (W * 0.5) * Math.abs(Math.cos(ang));
      if (cx - hx < 0.18 || cx + hx > 8.82 || cz - hz < 0.18 || cz + hz > 7.82) return;
      if (cx > 7.25 && cz > 6.05) return;
      const dist = distToDrain(cx, cz);
      if (dist < 0.22) return;
      const mat = dist < 0.78 ? worn : brick;
      const mesh = new THREE.Mesh(lib.track(worldUvBox(L, 0.05, W, 0.22)), mat);
      mesh.position.set(cx, 0.055, cz);
      mesh.rotation.y = -ang;
      group.add(mesh);
    };

    for (let i = 0; i < 16; i++) {
      for (let j = -6; j <= 6; j++) {
        const along = i * 0.52;
        const across = j * 0.66;
        const apexX = 1.35 + along * dirX + across * perpX;
        const apexZ = 1.15 + along * dirZ + across * perpZ;
        placeBrick(apexX, apexZ, back - spread);
        placeBrick(apexX, apexZ, back + spread);
      }
    }

    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const cx = ax0 + abx * t;
      const cz = az0 + abz * t;
      const stone = new THREE.Mesh(lib.track(worldUvBox(0.5, 0.032, 0.22, 0.2)), pale);
      stone.position.set(cx, 0.028, cz);
      stone.rotation.y = -beta;
      group.add(stone);
    }

    addBox(lib, group, pale, 0.55, 0, 0.42, 0.7, 0.04, 0.62, 0.3);
    addBox(lib, group, pale, 7.35, 0, 6.15, 1.25, 0.04, 1.2, 0.35);

    return group;
  },
};
