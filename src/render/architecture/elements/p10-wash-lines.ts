import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 13.8;
const D = 7.4;

export const element: ArchitectureElement = {
  id: 'p10-wash-lines',
  name: 'Wash lines',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const roofLime = lib.color('#f7f2e6', { roughness: 0.9 });
    const lane = lib.standard('cobble', { tint: '#d7cebc', roughness: 0.95 });
    const ropeMat = lib.color('#2a2624', { roughness: 0.8 });
    const postMat = lib.color('#5c4636', { roughness: 0.84 });
    const clothWhite = lib.track(new THREE.MeshStandardMaterial({ color: '#e4dccf', roughness: 0.96, side: THREE.DoubleSide }));
    const clothBlue = lib.track(new THREE.MeshStandardMaterial({ color: '#8ea4b0', roughness: 0.94, side: THREE.DoubleSide }));
    const clothRed = lib.track(new THREE.MeshStandardMaterial({ color: '#a85448', roughness: 0.94, side: THREE.DoubleSide }));
    const clothFade = lib.track(new THREE.MeshStandardMaterial({ color: '#d5d0c4', roughness: 0.97, side: THREE.DoubleSide }));

    const leftTop = 3.24;
    const rightTop = 3.56;
    addBox(group, lib, lime, 0, 0, 0, 4.5, leftTop - 0.16, 0.4);
    addBox(group, lib, lime, 0, 0, D - 0.4, 4.5, leftTop - 0.16, 0.4);
    addBox(group, lib, lime, 0, 0, 0.4, 0.4, leftTop - 0.16, D - 0.8);
    addBox(group, lib, lime, 4.1, 0, 0.4, 0.4, leftTop - 0.16, D - 0.8);
    addBox(group, lib, roofLime, 0.08, leftTop - 0.16, 0.08, 4.34, 0.16, D - 0.16);
    addBox(group, lib, lime, 0.1, leftTop, 0.1, 4.3, 0.9, 0.18);
    addBox(group, lib, lime, 0.1, leftTop, D - 0.28, 4.3, 0.9, 0.18);
    addBox(group, lib, lime, 0.1, leftTop, 0.28, 0.18, 0.9, D - 0.56);
    addBox(group, lib, lime, 4.22, leftTop, 0.28, 0.18, 0.9, D - 0.56);

    addBox(group, lib, lime, 9.2, 0, 0.3, 4.6, rightTop - 0.16, 0.38);
    addBox(group, lib, lime, 9.2, 0, 6.85, 4.6, rightTop - 0.16, 0.38);
    addBox(group, lib, lime, 13.42, 0, 0.68, 0.38, rightTop - 0.16, 6.17);
    addBox(group, lib, lime, 9.2, 0, 0.68, 0.38, rightTop - 0.16, 6.17);
    addBox(group, lib, roofLime, 9.28, rightTop - 0.16, 0.38, 4.42, 0.16, 6.4);
    addBox(group, lib, lime, 9.3, rightTop, 0.4, 4.35, 0.88, 0.18);
    addBox(group, lib, lime, 9.3, rightTop, 6.6, 4.35, 0.88, 0.18);
    addBox(group, lib, lime, 13.45, rightTop, 0.58, 0.18, 0.88, 6.02);
    addBox(group, lib, lime, 9.22, rightTop, 0.58, 0.18, 0.88, 3.15);
    addBox(group, lib, lime, 8.7, 0, 4.65, 0.52, rightTop - 0.16, 0.7);
    addBox(group, lib, lime, 8.7, rightTop, 4.65, 0.52, 0.88, 0.7);

    addBox(group, lib, lane, 4.5, 0.03, 0, 4.7, 0.06, D, 1.2);

    const lines: Array<{ z: number; x0: number; x1: number; y0: number; y1: number; sag: number }> = [
      { z: 1.45, x0: 4.32, x1: 9.32, y0: leftTop + 1.15, y1: rightTop + 1.08, sag: 0.34 },
      { z: 3.15, x0: 4.32, x1: 9.32, y0: leftTop + 1.05, y1: rightTop + 0.98, sag: 0.62 },
      { z: 5.0, x0: 4.32, x1: 8.82, y0: leftTop + 1.12, y1: rightTop + 1.02, sag: 0.46 },
    ];

    const yOn = (line: (typeof lines)[number], t: number): number => {
      const base = line.y0 + (line.y1 - line.y0) * t;
      return base - Math.sin(Math.PI * t) * line.sag;
    };

    for (const line of lines) {
      addBox(group, lib, postMat, line.x0 - 0.05, line.y0 - 0.45, line.z - 0.05, 0.1, 0.5, 0.1, 0.3);
      addBox(group, lib, postMat, line.x1 - 0.05, line.y1 - 0.45, line.z - 0.05, 0.1, 0.5, 0.1, 0.3);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        pts.push(new THREE.Vector3(line.x0 + (line.x1 - line.x0) * t, yOn(line, t), line.z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(lib.track(new THREE.TubeGeometry(curve, 18, 0.018, 5, false)), ropeMat);
      group.add(tube);
    }

    const hang = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, yaw: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.PlaneGeometry(w, h)), mat);
      mesh.position.set(x, y - h / 2, z);
      mesh.rotation.y = yaw;
      mesh.rotation.x = 0.06;
      group.add(mesh);
    };

    const first = lines[0];
    const second = lines[1];
    const third = lines[2];
    if (first && second && third) {
      hang(clothWhite, first.x0 + (first.x1 - first.x0) * 0.28, yOn(first, 0.28), first.z, 0.72, 0.95, 0.12);
      hang(clothBlue, first.x0 + (first.x1 - first.x0) * 0.62, yOn(first, 0.62), first.z + 0.02, 0.58, 0.8, -0.18);
      hang(clothFade, second.x0 + (second.x1 - second.x0) * 0.22, yOn(second, 0.22), second.z, 0.85, 1.05, 0.08);
      hang(clothRed, second.x0 + (second.x1 - second.x0) * 0.55, yOn(second, 0.55), second.z - 0.02, 0.5, 0.9, 0.22);
      hang(clothWhite, third.x0 + (third.x1 - third.x0) * 0.4, yOn(third, 0.4), third.z, 0.66, 0.78, -0.1);
      hang(clothBlue, third.x0 + (third.x1 - third.x0) * 0.72, yOn(third, 0.72), third.z + 0.03, 0.48, 1.0, 0.16);
    }

    return group;
  },
};
