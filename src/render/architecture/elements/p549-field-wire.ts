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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.12)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  mesh.castShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p549-field-wire',
  name: 'Field wire',
  place: 'Panmunjom',
  footprint: { w: 12, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const path = lib.standard('dirt', { tint: '#8a6a4c', roughness: 0.98 });
    const edge = lib.standard('dirt', { tint: '#5a4030', roughness: 0.99 });
    const bark = lib.standard('planks', { tint: '#4a3828', roughness: 0.94 });
    const wire = lib.color('#141414', { roughness: 0.42, metalness: 0.35 });
    const tape = lib.color('#1a1a1a', { roughness: 0.72 });
    const lashMat = lib.color('#6a5a40', { roughness: 0.86 });

    addBox(lib, group, edge, 0.15, 0, 0.4, 11.7, 0.03, 2.05, 0.8);
    addBox(lib, group, path, 0.3, 0.03, 0.7, 11.4, 0.025, 1.35, 0.7);

    const twigGeo = lib.track(new THREE.CylinderGeometry(0.01, 0.016, 0.46, 5));
    const lashGeo = lib.track(new THREE.TorusGeometry(0.022, 0.004, 4, 8));
    const ties: Array<[number, number, number, number]> = [
      [1.05, 1.22, 0.42, 0.16],
      [2.7, 1.38, 0.5, -0.12],
      [4.35, 1.18, 0.38, 0.2],
      [7.55, 1.42, 0.48, -0.18],
      [9.25, 1.2, 0.4, 0.1],
      [10.85, 1.34, 0.52, -0.14],
    ];
    for (const [x, z, h, lean] of ties) {
      const twig = new THREE.Mesh(twigGeo, bark);
      twig.scale.set(1, h / 0.46, 1);
      twig.position.set(x, h / 2 + 0.04, z);
      twig.rotation.z = lean;
      twig.castShadow = true;
      group.add(twig);
      const fork = new THREE.Mesh(twigGeo, bark);
      fork.scale.set(0.7, 0.45, 0.7);
      fork.position.set(x + lean * 0.08, h * 0.72, z + 0.02);
      fork.rotation.z = lean + 0.7;
      fork.castShadow = true;
      group.add(fork);
      const lash = new THREE.Mesh(lashGeo, lashMat);
      lash.position.set(x, 0.22, z);
      lash.rotation.x = Math.PI / 2;
      group.add(lash);
    }

    const pts: Array<[number, number, number]> = [
      [0.4, 0.05, 1.32],
      [1.05, 0.24, 1.24],
      [1.85, 0.055, 1.3],
      [2.7, 0.26, 1.36],
      [3.5, 0.05, 1.28],
      [4.35, 0.23, 1.2],
      [5.15, 0.055, 1.3],
      [5.9, 0.12, 1.32],
      [6.55, 0.1, 1.36],
      [7.55, 0.25, 1.4],
      [8.4, 0.05, 1.3],
      [9.25, 0.24, 1.22],
      [10.05, 0.05, 1.32],
      [10.85, 0.27, 1.32],
      [11.6, 0.05, 1.28],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      addSpan(lib, group, wire, a[0], a[1], a[2], b[0], b[1], b[2], i === 7 ? 0.02 : 0.011);
    }

    const wrap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 8)), tape);
    wrap.position.set(6.22, 0.11, 1.34);
    wrap.rotation.z = Math.PI / 2;
    wrap.castShadow = true;
    group.add(wrap);
    addSpan(lib, group, wire, 6.18, 0.12, 1.34, 6.5, 0.045, 1.78, 0.011);

    return group;
  },
};
