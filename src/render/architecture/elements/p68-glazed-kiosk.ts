import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const put = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.8,
): void => {
  const geo = worldUvBox(w, h, d, tile);
  lib.track(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addHip = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  z: number,
  w: number,
  d: number,
  yEave: number,
  rise: number,
): void => {
  const yR = yEave + rise;
  const rx = x + w / 2;
  const rz = z + d / 2;
  const positions = [
    x + w, yEave, z, x, yEave, z, rx, yR, rz,
    x, yEave, z + d, x + w, yEave, z + d, rx, yR, rz,
    x, yEave, z, x, yEave, z + d, rx, yR, rz,
    x + w, yEave, z + d, x + w, yEave, z, rx, yR, rz,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  lib.track(geo);
  group.add(new THREE.Mesh(geo, mat));
};

export const element: ArchitectureElement = {
  id: 'p68-glazed-kiosk',
  name: 'Glazed kiosk',
  place: 'Vienna canal',
  footprint: { w: 5.2, d: 5.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p68-glazed-kiosk';
    const green = lib.color('#1b3a30', { roughness: 0.55, metalness: 0.08 });
    const cream = lib.color('#e7e0d0', { roughness: 0.72 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#d7ebe6',
      roughness: 0.05,
      metalness: 0.02,
      transparent: true,
      opacity: 0.2,
    }));
    const wood = lib.standard('planks', { tint: '#6b4e38', roughness: 0.75 });
    const paper = lib.color('#f3efe4', { roughness: 0.85 });
    const bottleGreen = lib.track(new THREE.MeshStandardMaterial({
      color: '#2f6a48',
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.72,
    }));
    const bottleAmber = lib.color('#8a5a28', { roughness: 0.28, metalness: 0.12 });
    const roofMat = lib.track(lib.color('#e6dfd0', { roughness: 0.7 }).clone());
    roofMat.side = THREE.DoubleSide;
    const pave = lib.standard('cobble', { tint: '#8d8882', roughness: 0.95 });
    const brass = lib.color('#b08d57', { roughness: 0.32, metalness: 0.68 });
    const lampMat = lib.color('#ffe1b0', { emissive: '#ff9a40', emissiveIntensity: 0.85, roughness: 0.4 });

    put(group, lib, pave, 0.25, 0, 0.25, 4.7, 0.06, 4.7, 1.1);

    const x0 = 1.4;
    const z0 = 1.3;
    const s = 2.3;
    const post = 0.08;
    put(group, lib, green, x0 - 0.08, 0.08, z0 - 0.08, s + 0.16, 0.16, s + 0.16, 0.5);
    put(group, lib, green, x0, 0.24, z0, post, 2.15, post, 0.3);
    put(group, lib, green, x0 + s - post, 0.24, z0, post, 2.15, post, 0.3);
    put(group, lib, green, x0, 0.24, z0 + s - post, post, 2.15, post, 0.3);
    put(group, lib, green, x0 + s - post, 0.24, z0 + s - post, post, 2.15, post, 0.3);

    put(group, lib, green, x0, 0.24, z0 + post, s, 0.62, 0.04, 0.4);
    put(group, lib, green, x0, 0.24, z0 + s - post - 0.04, s, 0.62, 0.04, 0.4);
    put(group, lib, green, x0, 0.24, z0, 0.04, 0.62, s, 0.4);
    put(group, lib, green, x0 + s - 0.04, 0.24, z0, 0.04, 0.62, s, 0.4);

    const gY = 0.86;
    const gH = 1.32;
    put(group, lib, glass, x0 + post, gY, z0 + s - 0.03, s - post * 2, gH, 0.025, 0.4);
    put(group, lib, glass, x0, gY, z0 + post, 0.025, gH, s - post * 2, 0.4);
    put(group, lib, glass, x0 + s - 0.025, gY, z0 + post, 0.025, gH, s - post * 2, 0.4);
    put(group, lib, green, x0 + post, gY + gH, z0, s - post * 2, 0.08, 0.06, 0.3);
    put(group, lib, green, x0, gY + gH, z0 + post, 0.06, 0.08, s - post * 2, 0.3);
    put(group, lib, green, x0 + s - 0.06, gY + gH, z0 + post, 0.06, 0.08, s - post * 2, 0.3);
    put(group, lib, green, x0 + post, gY + gH, z0 + s - 0.06, s - post * 2, 0.08, 0.06, 0.3);

    [0.55, 1.15, 1.75].forEach((u) => {
      put(group, lib, green, x0 + u, gY, z0 + s - 0.045, 0.035, gH, 0.04, 0.2);
      put(group, lib, green, x0 - 0.01, gY, z0 + u, 0.04, gH, 0.035, 0.2);
      put(group, lib, green, x0 + s - 0.03, gY, z0 + u, 0.04, gH, 0.035, 0.2);
    });

    put(group, lib, green, x0, 0.24, z0, s, 2.05, post, 0.4);
    put(group, lib, green, x0 + 0.7, 0.24, z0 - 0.02, 0.9, 1.85, 0.05, 0.3);
    put(group, lib, glass, x0 + 0.78, 1.15, z0 - 0.04, 0.74, 0.82, 0.02, 0.3);
    put(group, lib, brass, x0 + 1.5, 1.15, z0 - 0.06, 0.04, 0.08, 0.05, 0.2);

    put(group, lib, wood, x0 + 0.18, 0.95, z0 + 0.18, 1.9, 0.07, 0.48, 0.5);
    put(group, lib, wood, x0 + 0.22, 1.55, z0 + 0.22, 1.15, 0.04, 0.28, 0.4);
    const bottle = (x: number, z: number, h: number, mat: THREE.Material): void => {
      const geo = new THREE.CylinderGeometry(0.045, 0.05, h, 8);
      lib.track(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 1.02 + h / 2, z);
      group.add(mesh);
      const neck = new THREE.CylinderGeometry(0.018, 0.02, 0.06, 6);
      lib.track(neck);
      const neckMesh = new THREE.Mesh(neck, mat);
      neckMesh.position.set(x, 1.02 + h + 0.03, z);
      group.add(neckMesh);
    };
    bottle(1.75, 1.62, 0.22, bottleGreen);
    bottle(1.92, 1.7, 0.26, bottleAmber);
    bottle(2.1, 1.58, 0.18, bottleGreen);
    bottle(2.28, 1.68, 0.24, bottleAmber);
    bottle(1.84, 1.78, 0.16, bottleGreen);
    [0, 1, 2, 3].forEach((i) => {
      const sheet = new THREE.BoxGeometry(0.28, 0.012, 0.2);
      lib.track(sheet);
      const mesh = new THREE.Mesh(sheet, paper);
      mesh.position.set(2.55, 1.04 + i * 0.016, 1.62);
      mesh.rotation.y = i * 0.08;
      group.add(mesh);
    });
    put(group, lib, paper, 2.35, 1.58, 1.48, 0.32, 0.04, 0.22, 0.3);
    put(group, lib, paper, 2.7, 1.6, 1.52, 0.22, 0.08, 0.16, 0.3);

    const bulb = new THREE.SphereGeometry(0.06, 8, 8);
    lib.track(bulb);
    const bulbMesh = new THREE.Mesh(bulb, lampMat);
    bulbMesh.position.set(2.55, 2.05, 2.4);
    group.add(bulbMesh);

    addHip(group, lib, roofMat, 0.95, 0.85, 3.2, 3.2, 2.42, 0.72);
    put(group, lib, green, 0.95, 2.28, 0.85, 3.2, 0.08, 3.2, 0.5);
    put(group, lib, cream, 1.7, 2.55, 4.0, 1.5, 0.42, 0.06, 0.4);
    put(group, lib, green, 1.78, 2.66, 4.04, 1.34, 0.2, 0.03, 0.3);
    put(group, lib, cream, 1.95, 3.05, 2.35, 0.08, 0.22, 0.08, 0.2);
    put(group, lib, cream, 3.15, 3.05, 2.35, 0.08, 0.22, 0.08, 0.2);

    return group;
  },
};
