import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 19.2) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p96-camp-grounds',
  name: 'Gravel, paddy, needles',
  place: 'Panmunjom',
  footprint: { w: 24, d: 22 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p96-camp-grounds';

    const earth = lib.color('#5a4634', { roughness: 1, metalness: 0 });
    const gravel = lib.color('#e6e0d2', { roughness: 0.97, metalness: 0 });
    const gravelEdge = lib.color('#cfc4ae', { roughness: 1, metalness: 0 });
    const rake = lib.color('#b7ad99', { roughness: 1, metalness: 0 });
    const mud = lib.color('#243028', { roughness: 1, metalness: 0 });
    const cut = lib.color('#1a221c', { roughness: 0.95, metalness: 0 });
    const bundMat = lib.color('#6a5438', { roughness: 0.98, metalness: 0 });
    const water = lib.color('#6d8a88', { roughness: 0.16, metalness: 0.14 });
    const waterDeep = lib.color('#3e5554', { roughness: 0.22, metalness: 0.1 });
    const needleGround = lib.standard('dirt', { tint: '#6b4e34', roughness: 1, metalness: 0 });
    const needle = lib.color('#8a5c34', { roughness: 1, metalness: 0 });
    const needleDark = lib.color('#4e3422', { roughness: 1, metalness: 0 });
    const bark = lib.standard('rock', { tint: '#4a3828', roughness: 1, metalness: 0 });
    const leaf = lib.standard('foliage', { tint: '#2d4a2c', roughness: 0.96, metalness: 0 });
    const branchMat = lib.color('#5a4030', { roughness: 0.95, metalness: 0 });

    const place = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ): void => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      place(lib.track(new THREE.BoxGeometry(w, h, d)), mat, w, h, d, x, y, z);
    };

    // Three grounds meet at the camp edge: pale gravel, a cut paddy, needle earth.
    box(earth, 24, 0.03, 22, 0, 0, 0);
    box(gravel, 14.3, 0.07, 22, 0, 0.03, 0);
    box(gravelEdge, 0.55, 0.02, 21.4, 13.7, 0.1, 0.3);
    box(mud, 9.35, 0.03, 11.55, 14.55, 0.03, 0.15);
    box(needleGround, 9.35, 0.045, 9.55, 14.55, 0.03, 12.25);

    const rakeGeo = lib.track(new THREE.BoxGeometry(0.028, 0.012, 20.6));
    const rakeShort = lib.track(new THREE.BoxGeometry(0.028, 0.012, 9.4));
    for (let i = 0; i < 19; i++) {
      const x = 0.45 + i * 0.68;
      if (i % 5 === 3) {
        const a = new THREE.Mesh(rakeShort, rake);
        a.position.set(x + 0.04, 0.116, 0.55 + 9.4 / 2);
        group.add(a);
        const b = new THREE.Mesh(rakeShort, rake);
        b.position.set(x - 0.03, 0.116, 12.3 + 9.4 / 2);
        group.add(b);
      } else {
        const line = new THREE.Mesh(rakeGeo, rake);
        line.position.set(x, 0.116, 0.7 + 20.6 / 2);
        group.add(line);
      }
    }

    box(bundMat, 0.42, 0.2, 11.7, 14.5, 0.03, 0.1);
    box(bundMat, 9.2, 0.16, 0.36, 14.7, 0.03, 0.12);
    box(bundMat, 9.2, 0.16, 0.34, 14.7, 0.03, 11.35);
    box(bundMat, 0.36, 0.16, 11.2, 23.5, 0.03, 0.35);
    for (let i = 0; i < 3; i++) {
      const z = 1.55 + i * 3.15;
      box(cut, 8.15, 0.035, 1.45, 15.15, 0.055, z);
      box(waterDeep, 7.7, 0.02, 0.72, 15.35, 0.08, z + 0.36);
      box(water, 7.15, 0.015, 0.28, 15.6, 0.095, z + 0.55);
      if (i < 2) box(bundMat, 8.3, 0.07, 0.28, 15.05, 0.06, z + 1.7);
    }

    const flakeGeo = lib.track(new THREE.BoxGeometry(0.22, 0.012, 0.028));
    const scatter = (cx: number, cz: number, n: number, radius: number, seed: number): void => {
      for (let i = 0; i < n; i++) {
        const ang = hash(seed + i * 2) * Math.PI * 2;
        const dist = hash(seed + i * 2 + 1) * radius;
        const x = Math.min(23.55, Math.max(14.95, cx + Math.cos(ang) * dist));
        const z = Math.min(21.55, Math.max(12.55, cz + Math.sin(ang) * dist));
        const flake = new THREE.Mesh(flakeGeo, i % 4 === 0 ? needleDark : needle);
        flake.position.set(x, 0.08, z);
        flake.rotation.y = hash(seed + i * 5) * Math.PI;
        flake.scale.setScalar(0.7 + hash(seed + i * 7) * 0.8);
        group.add(flake);
      }
    };
    scatter(18.4, 16.6, 36, 2.3, 4);
    scatter(21.2, 18.8, 28, 2.0, 80);
    for (let i = 0; i < 40; i++) {
      const x = 15.1 + hash(200 + i) * 8.3;
      const z = 12.6 + hash(400 + i) * 8.8;
      const flake = new THREE.Mesh(flakeGeo, i % 3 === 0 ? needleDark : needle);
      flake.position.set(x, 0.08, z);
      flake.rotation.y = hash(600 + i) * Math.PI;
      group.add(flake);
    }

    const trunkGeo = lib.track(new THREE.CylinderGeometry(0.1, 0.18, 1, 7));
    const coneGeo = lib.track(new THREE.ConeGeometry(1, 1, 8));
    const addPine = (x: number, z: number, scale: number): void => {
      const trunkH = 2.15 * scale;
      const trunk = new THREE.Mesh(trunkGeo, bark);
      trunk.scale.set(scale, trunkH, scale);
      trunk.position.set(x, trunkH / 2, z);
      group.add(trunk);
      const tiers: Array<[number, number, number]> = [
        [1.55, 1.65, 1.85],
        [1.18, 1.45, 2.85],
        [0.78, 1.2, 3.75],
      ];
      for (const [radius, height, y] of tiers) {
        const cone = new THREE.Mesh(coneGeo, leaf);
        cone.scale.set(radius * scale, height * scale, radius * scale);
        cone.position.set(x, y * scale, z);
        group.add(cone);
      }
    };
    addPine(17.35, 15.7, 1);
    addPine(21.15, 18.85, 0.84);

    const branchGeo = lib.track(new THREE.BoxGeometry(1.15, 0.05, 0.07));
    const branchA = new THREE.Mesh(branchGeo, branchMat);
    branchA.position.set(18.15, 0.09, 16.35);
    branchA.rotation.y = 0.7;
    group.add(branchA);
    const branchB = new THREE.Mesh(branchGeo, branchMat);
    branchB.position.set(20.4, 0.09, 18.2);
    branchB.rotation.y = -0.45;
    group.add(branchB);

    return group;
  },
};
