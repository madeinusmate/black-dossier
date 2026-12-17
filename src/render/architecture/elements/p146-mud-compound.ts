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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  segments = 10,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(
    lib.track(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments)),
    mat,
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p146-mud-compound',
  name: 'Mud compound',
  place: 'Syria pump station',
  footprint: { w: 15.6, d: 14.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e4d2ae', roughness: 0.98 });
    const yard = lib.standard('dirt', { tint: '#d2bc90', roughness: 0.97 });
    const mud = lib.standard('plaster', { tint: '#a07848', roughness: 0.97 });
    const mudDark = lib.standard('dirt', { tint: '#6b4a30', roughness: 0.99 });
    const plaster = lib.standard('plaster', { tint: '#c4a06a', roughness: 0.94 });
    const straw = lib.color('#c6a45a', { roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#7a5434', roughness: 0.9 });
    const stick = lib.color('#6a4c32', { roughness: 0.92 });
    const shadow = lib.color('#3a2c22', { roughness: 0.98 });

    addBox(lib, group, sand, 0.25, 0, 0.25, 15.1, 0.04, 13.7, 1.8);
    addBox(lib, group, yard, 1.7, 0.04, 1.75, 10.3, 0.03, 9.2, 1.4);

    addBox(lib, group, mudDark, 0.95, 0.04, 1.05, 11.7, 0.28, 0.78, 0.7);
    addBox(lib, group, mudDark, 0.95, 0.04, 1.05, 0.78, 0.28, 10.5, 0.7);
    addBox(lib, group, mudDark, 0.95, 0.04, 10.85, 11.2, 0.28, 0.72, 0.7);
    addBox(lib, group, mudDark, 12.05, 0.04, 1.05, 0.72, 0.28, 9.2, 0.7);

    addBox(lib, group, mud, 1.15, 0.28, 1.22, 11.15, 1.32, 0.48, 0.8);
    addBox(lib, group, mud, 1.15, 0.28, 1.22, 0.48, 1.32, 10.15, 0.8);
    addBox(lib, group, mud, 1.15, 0.28, 10.9, 10.55, 1.32, 0.48, 0.8);
    addBox(lib, group, mud, 12.15, 0.28, 1.22, 0.48, 1.32, 8.85, 0.8);
    addBox(lib, group, plaster, 1.22, 0.7, 1.66, 10.9, 0.55, 0.04, 0.5);
    addBox(lib, group, mudDark, 4.2, 0.45, 1.18, 1.6, 0.7, 0.06, 0.3);
    addBox(lib, group, mudDark, 1.12, 0.5, 6.4, 0.06, 0.85, 1.4, 0.3);

    addCyl(lib, group, mud, 1.38, 0.95, 1.46, 0.42, 0.55, 1.7, 12);
    addCyl(lib, group, mud, 12.35, 0.9, 1.46, 0.38, 0.5, 1.55, 12);
    addCyl(lib, group, mud, 1.38, 0.95, 11.12, 0.4, 0.52, 1.65, 12);

    addCyl(lib, group, mudDark, 12.55, 0.2, 11.28, 1.38, 1.48, 0.32, 14);
    addCyl(lib, group, mud, 12.55, 0.765, 11.28, 1.05, 1.28, 1.45, 14);
    addCyl(lib, group, mud, 12.55, 1.94, 11.28, 0.82, 1.02, 0.9, 12);
    addCyl(lib, group, plaster, 12.55, 2.15, 11.28, 0.88, 0.94, 0.55, 12);
    addCyl(lib, group, mud, 12.55, 2.74, 11.28, 0.58, 0.78, 0.7, 12);
    addCyl(lib, group, mud, 12.55, 3.29, 11.28, 0.36, 0.5, 0.4, 10);
    addBox(lib, group, mudDark, 12.15, 1.4, 11.55, 0.18, 1.15, 0.08, 0.2);

    addBox(lib, group, mud, 1.85, 0.04, 1.7, 0.42, 2.16, 3.45, 0.6);
    addBox(lib, group, mud, 6.55, 0.04, 1.7, 0.42, 2.16, 3.45, 0.6);
    addBox(lib, group, mud, 1.85, 0.04, 4.78, 1.7, 2.16, 0.4, 0.55);
    addBox(lib, group, mud, 4.75, 0.04, 4.78, 2.22, 2.16, 0.4, 0.55);
    addBox(lib, group, mud, 3.55, 1.82, 4.78, 1.2, 0.38, 0.4, 0.4);
    addBox(lib, group, plaster, 1.9, 1.15, 2.08, 0.04, 0.7, 2.8, 0.35);
    addBox(lib, group, mudDark, 2.05, 2.12, 1.78, 4.7, 0.16, 3.25, 0.7);
    addBox(lib, group, straw, 1.85, 2.2, 1.08, 5.15, 0.07, 0.72, 0.25);
    addBox(lib, group, straw, 1.85, 2.18, 4.95, 5.15, 0.08, 0.34, 0.25);
    addBox(lib, group, straw, 1.72, 2.16, 1.7, 0.28, 0.08, 3.4, 0.2);
    addBox(lib, group, straw, 6.82, 2.16, 1.7, 0.28, 0.08, 3.4, 0.2);

    [3.68, 3.96, 4.24, 4.5].forEach((x) => {
      addBox(lib, group, timber, x, 0.06, 5.12, 0.22, 1.7, 0.05, 0.2);
    });
    addBox(lib, group, stick, 3.58, 0.9, 5.16, 1.22, 0.04, 0.03, 0.15);
    const lintel = addCyl(lib, group, stick, 4.15, 1.9, 5.08, 0.055, 0.07, 1.85, 6);
    lintel.rotation.z = Math.PI / 2;
    const lintel2 = addCyl(lib, group, timber, 4.2, 2.02, 5.16, 0.03, 0.04, 1.55, 5);
    lintel2.rotation.z = Math.PI / 2;
    addBox(lib, group, shadow, 3.62, 0.06, 4.86, 1.08, 1.72, 0.06, 0.2);

    const thatch: Array<[number, number, number, number]> = [
      [2.05, 2.28, 1.02, 0.9],
      [2.7, 2.32, 0.98, 0.5],
      [3.4, 2.26, 1.05, 1.1],
      [4.3, 2.3, 0.96, 0.4],
      [5.2, 2.27, 1.08, 0.8],
      [6.1, 2.31, 1.0, 0.6],
      [2.2, 2.26, 5.22, -0.7],
      [3.3, 2.3, 5.26, -0.4],
      [4.6, 2.24, 5.2, -0.9],
      [5.8, 2.29, 5.24, -0.5],
    ];
    thatch.forEach(([x, y, z, tilt]) => {
      const sprig = addCyl(lib, group, straw, x, y, z, 0.012, 0.02, 0.46, 4);
      sprig.rotation.x = tilt;
    });

    addBox(lib, group, mud, 1.62, 0.04, 6.35, 3.55, 1.92, 0.4, 0.55);
    addBox(lib, group, mud, 1.62, 0.04, 10.15, 3.55, 1.92, 0.4, 0.55);
    addBox(lib, group, mud, 4.78, 0.04, 6.35, 0.4, 1.92, 4.2, 0.55);
    addBox(lib, group, shadow, 4.7, 0.5, 7.7, 0.06, 0.7, 0.85, 0.25);
    addBox(lib, group, mudDark, 1.7, 1.9, 6.45, 3.35, 0.14, 3.95, 0.65);
    addBox(lib, group, straw, 1.02, 1.96, 6.35, 0.85, 0.07, 4.05, 0.2);
    addBox(lib, group, straw, 1.55, 1.98, 6.28, 3.7, 0.07, 0.28, 0.22);
    addBox(lib, group, straw, 1.55, 1.96, 10.28, 3.7, 0.07, 0.28, 0.22);
    addBox(lib, group, straw, 4.95, 1.96, 6.4, 0.26, 0.07, 3.9, 0.2);
    addCyl(lib, group, mud, 1.85, 1.05, 6.55, 0.28, 0.36, 1.95, 8);
    addCyl(lib, group, mud, 5.05, 1.0, 10.3, 0.26, 0.34, 1.85, 8);

    addCyl(lib, group, mudDark, 6.2, 0.28, 6.4, 0.22, 0.28, 0.42, 8);
    addCyl(lib, group, plaster, 5.85, 0.42, 6.55, 0.16, 0.18, 0.28, 8);
    addBox(lib, group, timber, 8.4, 0.04, 7.2, 0.08, 0.55, 0.08, 0.15);
    addBox(lib, group, straw, 8.15, 0.5, 7.05, 0.55, 0.06, 0.4, 0.2);

    return group;
  },
};
