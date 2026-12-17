import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p411-fan-cobbles',
  name: 'Fan cobbles',
  place: 'Vienna canal',
  footprint: { w: 4.8, d: 4.8 },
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
    const mortar = lib.color('#3a3834', { roughness: 0.96 });
    const sett = lib.color('#6e6a64', { roughness: 0.9 });
    const settPale = lib.color('#8d8880', { roughness: 0.86 });
    const settDark = lib.color('#524e49', { roughness: 0.93 });
    const wet = lib.color('#3a3e42', { roughness: 0.22, metalness: 0.28 });
    const shine = lib.color('#1a2228', { roughness: 0.08, metalness: 0.62 });
    const iron = lib.color('#23262b', { roughness: 0.4, metalness: 0.78 });
    const rust = lib.color('#6a4030', { roughness: 0.62, metalness: 0.4 });

    addBox(mortar, 0.18, 0, 0.18, 4.44, 0.028, 4.44);

    const cx = 2.4;
    const cz = 2.4;
    const rings = [
      { r: 0.76, n: 12, len: 0.22, wid: 0.11, wet: true },
      { r: 1.02, n: 16, len: 0.24, wid: 0.11, wet: true },
      { r: 1.3, n: 20, len: 0.26, wid: 0.12, wet: false },
      { r: 1.58, n: 24, len: 0.26, wid: 0.12, wet: false },
      { r: 1.86, n: 28, len: 0.24, wid: 0.1, wet: false },
    ];
    rings.forEach((ring) => {
      for (let i = 0; i < ring.n; i += 1) {
        if (ring.r === 1.58 && i === 7) continue;
        const a = (i / ring.n) * Math.PI * 2 + ring.r * 0.15;
        const mx = cx + Math.cos(a) * ring.r;
        const mz = cz + Math.sin(a) * ring.r;
        const h = 0.05 + (i % 3) * 0.008;
        const mat = ring.wet ? wet : i % 4 === 0 ? settPale : i % 5 === 0 ? settDark : sett;
        const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(ring.len, h, ring.wid)), mat);
        mesh.position.set(mx, 0.028 + h / 2, mz);
        mesh.rotation.y = -a + ((i % 5) - 2) * 0.015;
        group.add(mesh);
        if (ring.wet && i % 2 === 0) {
          const cap = new THREE.Mesh(
            lib.track(new THREE.BoxGeometry(ring.len * 0.62, 0.01, ring.wid * 0.5)),
            shine,
          );
          cap.position.set(mx, 0.028 + h + 0.006, mz);
          cap.rotation.y = -a;
          group.add(cap);
        }
      }
    });

    for (let i = 0; i < 32; i += 1) {
      const a = (i / 32) * Math.PI * 2;
      const edge = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.2, 0.07, 0.12)), i % 3 === 0 ? settPale : settDark);
      edge.position.set(cx + Math.cos(a) * 2.12, 0.06, cz + Math.sin(a) * 2.12);
      edge.rotation.y = -a;
      group.add(edge);
    }

    const g = 1.96;
    const s = 0.88;
    addBox(iron, g, 0.07, g, s, 0.05, 0.05);
    addBox(iron, g, 0.07, g + s - 0.05, s, 0.05, 0.05);
    addBox(iron, g, 0.07, g, 0.05, 0.05, s);
    addBox(iron, g + s - 0.05, 0.07, g, 0.05, 0.05, s);
    addBox(rust, g - 0.02, 0.065, g - 0.02, 0.1, 0.03, 0.1);
    for (let i = 1; i <= 4; i += 1) {
      addBox(iron, g + 0.08, 0.078, g + i * 0.15, s - 0.16, 0.028, 0.028);
      addBox(iron, g + i * 0.15, 0.078, g + 0.08, 0.028, 0.028, s - 0.16);
    }
    addBox(iron, cx - 0.08, 0.09, cz - 0.08, 0.16, 0.02, 0.16);
    const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 12)), iron);
    collar.position.set(cx, 0.1, cz);
    group.add(collar);
    const hole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10)), mortar);
    hole.position.set(cx, 0.11, cz);
    group.add(hole);

    return group;
  },
};
