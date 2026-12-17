import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addSeg = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dir = new THREE.Vector3(dx, dy, dz);
  const len = dir.length();
  dir.normalize();
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mesh.castShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p600-yoke-on-a-post',
  name: 'Yoke on a post',
  place: 'Cuba cane',
  footprint: { w: 4.8, d: 3.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const scuff = lib.standard('dirt', { tint: '#7a3428', roughness: 0.95 });
    const pale = lib.standard('planks', { tint: '#e6d3b0', roughness: 0.78 });
    const postMat = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });
    const chainMat = lib.color('#8a8e90', { roughness: 0.38, metalness: 0.68 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(4.5, 3.5, 1.1)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(2.4, 0.02, 1.9);
    ground.receiveShadow = true;
    root.add(ground);
    addBox(lib, root, scuff, 0.45, 0.02, 1.25, 0.7, 0.03, 0.55, 0.3);

    addBox(lib, root, postMat, 2.32, 0, 1.82, 0.22, 1.62, 0.22, 0.25);
    const peg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6)), chainMat);
    peg.rotation.z = Math.PI / 2;
    peg.position.set(2.62, 1.12, 1.93);
    peg.castShadow = true;
    root.add(peg);

    const samples: Array<[number, number, number]> = [];
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const a = ((160 - 140 * t) * Math.PI) / 180;
      const y = 0.2 + Math.sin(a) * 0.95 - (1 - t) * 0.12 + t * 0.28;
      samples.push([1.55 + Math.cos(a) * 0.95, y, 1.5 + t * 0.55]);
    }
    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i]!;
      const b = samples[i + 1]!;
      addSeg(lib, root, pale, a[0], a[1], a[2], b[0], b[1], b[2], i === 3 || i === 4 ? 0.085 : 0.07);
    }
    const tipA = samples[0]!;
    const tipB = samples[samples.length - 1]!;
    const capA = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 7, 6)), pale);
    capA.position.set(tipA[0], tipA[1], tipA[2]);
    capA.castShadow = true;
    root.add(capA);
    const capB = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.09, 7, 6)), pale);
    capB.position.set(tipB[0], tipB[1], tipB[2]);
    capB.castShadow = true;
    root.add(capB);

    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const sag = Math.sin(t * Math.PI) * 0.16;
      const x = 2.62 + (3.4 - 2.62) * t;
      const y = 1.12 + (0.12 - 1.12) * t - sag;
      const z = 1.93 + (2.45 - 1.93) * t;
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.012, 5, 8)), chainMat);
      link.position.set(x, y, z);
      link.rotation.y = i % 2 === 0 ? Math.PI / 2 : 0;
      link.rotation.x = i % 2 === 0 ? 0.4 : Math.PI / 2;
      link.castShadow = true;
      root.add(link);
    }

    return root;
  },
};
