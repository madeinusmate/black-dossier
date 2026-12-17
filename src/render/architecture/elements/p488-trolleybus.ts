import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p488-trolleybus',
  name: 'Trolleybus',
  place: 'Moscow parade',
  footprint: { w: 16.6, d: 7.2 },
  build: (lib) => {
    const group = new THREE.Group();

    const addBox = (
      parent: THREE.Group,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      parent.add(mesh);
      return mesh;
    };

    const addCyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      seg = 8,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const addRod = (
      mat: THREE.Material,
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      r: number,
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 6)), mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx / len, dy / len, dz / len),
      );
      group.add(mesh);
      return mesh;
    };

    const asphalt = lib.color('#32363a', { roughness: 0.78 });
    const wet = lib.color('#1c2428', { roughness: 0.18, metalness: 0.14 });
    const kerb = lib.color('#8e8880', { roughness: 0.86 });
    const walk = lib.color('#6a6e6a', { roughness: 0.9 });
    const red = lib.color('#c3121a', { roughness: 0.48, metalness: 0.08 });
    const redDark = lib.color('#8e1016', { roughness: 0.55, metalness: 0.06 });
    const roofMat = lib.color('#a01018', { roughness: 0.52 });
    const cream = lib.color('#f3ead8', { roughness: 0.55 });
    const glass = lib.color('#1a242c', { roughness: 0.1, metalness: 0.4 });
    const tire = lib.color('#1a1c1e', { roughness: 0.9 });
    const hub = lib.color('#c5c8cc', { roughness: 0.28, metalness: 0.72 });
    const chrome = lib.color('#d5d8dc', { roughness: 0.25, metalness: 0.7 });
    const poleMat = lib.color('#3a3e42', { roughness: 0.4, metalness: 0.55 });
    const wireMat = lib.color('#6a583c', { roughness: 0.38, metalness: 0.5 });
    const steel = lib.color('#8a9096', { roughness: 0.35, metalness: 0.68 });
    const brass = lib.color('#c6a15e', { roughness: 0.32, metalness: 0.7 });
    const lamp = lib.color('#fff1cc', { roughness: 0.28, emissive: '#ffe6a8', emissiveIntensity: 0.4 });
    const tail = lib.color('#ff3a2a', { roughness: 0.35, emissive: '#ff2a1a', emissiveIntensity: 0.35 });
    const ink = lib.color('#1c1a18', { roughness: 0.7 });
    const concrete = lib.color('#9a958c', { roughness: 0.9 });

    addBox(group, asphalt, 0, 0, 0, 16.6, 0.04, 7.2);
    addBox(group, wet, 1.1, 0.04, 1.9, 14.4, 0.012, 0.5);
    addBox(group, wet, 1.1, 0.04, 4.55, 14.4, 0.012, 0.5);
    addBox(group, wet, 4.6, 0.052, 5.2, 1.7, 0.016, 0.72);
    addBox(group, kerb, 0, 0.04, 0.12, 16.6, 0.12, 0.16);
    addBox(group, kerb, 0, 0.04, 6.05, 16.6, 0.12, 0.18);
    addBox(group, walk, 0, 0.1, 6.23, 16.6, 0.06, 0.97);

    const x0 = 2.6;
    const z0 = 2.32;
    const len = 11.2;
    const wid = 2.28;

    addBox(group, redDark, x0, 0.46, z0 + 0.08, len, 0.22, wid - 0.16);
    addBox(group, red, x0, 0.68, z0, len, 1.32, wid);
    addBox(group, cream, x0 + 0.15, 2.0, z0 + 0.02, len - 0.3, 0.08, wid - 0.04);
    addBox(group, red, x0, 2.08, z0, len, 0.82, wid);
    addBox(group, roofMat, x0 + 0.18, 2.9, z0 + 0.1, len - 0.36, 0.18, wid - 0.2);
    addBox(group, chrome, x0 + len - 0.02, 0.52, z0 + 0.2, 0.07, 0.14, wid - 0.4);
    addBox(group, chrome, x0 - 0.05, 0.52, z0 + 0.2, 0.07, 0.14, wid - 0.4);
    addBox(group, glass, x0 + len, 2.18, z0 + 0.34, 0.04, 0.6, wid - 0.68);
    addBox(group, glass, x0 - 0.03, 2.22, z0 + 0.48, 0.03, 0.48, wid - 0.96);
    addBox(group, cream, x0 + len + 0.01, 2.86, z0 + 0.58, 0.04, 0.24, 1.12);
    addBox(group, ink, x0 + len + 0.05, 2.91, z0 + 0.7, 0.02, 0.14, 0.12);
    addBox(group, ink, x0 + len + 0.05, 2.9, z0 + 0.9, 0.02, 0.16, 0.2);
    addBox(group, ink, x0 + len + 0.05, 2.93, z0 + 1.18, 0.02, 0.1, 0.14);
    addBox(group, ink, x0 + len + 0.05, 2.9, z0 + 1.4, 0.02, 0.12, 0.1);

    for (let i = 0; i < 5; i += 1) {
      const x = x0 + 0.9 + i * 1.42;
      addBox(group, glass, x, 2.18, z0 - 0.025, 1.12, 0.56, 0.03);
      addBox(group, glass, x, 2.18, z0 + wid - 0.005, 1.12, 0.56, 0.03);
    }
    addBox(group, glass, x0 + len - 1.7, 0.98, z0 + wid, 0.92, 1.45, 0.03);
    addBox(group, redDark, x0 + len - 1.28, 0.98, z0 + wid + 0.02, 0.04, 1.45, 0.02);

    addBox(group, lamp, x0 + len + 0.005, 1.08, z0 + 0.28, 0.035, 0.16, 0.24);
    addBox(group, lamp, x0 + len + 0.005, 1.08, z0 + wid - 0.52, 0.035, 0.16, 0.24);
    addBox(group, tail, x0 - 0.025, 1.12, z0 + 0.28, 0.03, 0.12, 0.18);
    addBox(group, tail, x0 - 0.025, 1.12, z0 + wid - 0.46, 0.03, 0.12, 0.18);
    addBox(group, cream, x0 + 4.4, 1.38, z0 + wid, 0.72, 0.2, 0.03);
    addBox(group, ink, x0 + 4.5, 1.42, z0 + wid + 0.03, 0.12, 0.12, 0.015);
    addBox(group, ink, x0 + 4.68, 1.41, z0 + wid + 0.03, 0.16, 0.14, 0.015);
    addBox(group, ink, x0 + 4.9, 1.43, z0 + wid + 0.03, 0.1, 0.1, 0.015);

    const wheelR = 0.44;
    const wheels: Array<[number, number, number]> = [
      [x0 + 1.75, z0 - 0.06, -1],
      [x0 + 1.75, z0 + wid + 0.06, 1],
      [x0 + len - 1.85, z0 - 0.06, -1],
      [x0 + len - 1.85, z0 + wid + 0.06, 1],
    ];
    for (const [axle, side, outward] of wheels) {
      const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(wheelR, wheelR, 0.18, 12)), tire);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(axle, 0.04 + wheelR, side);
      group.add(wheel);
      const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 8)), hub);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(axle, 0.04 + wheelR, side + outward * 0.1);
      group.add(cap);
    }

    const zA = 3.18;
    const zB = 3.78;
    addCyl(steel, x0 + 0.95, 3.08, zA, 0.055, 0.1, 8);
    addCyl(steel, x0 + 0.95, 3.08, zB, 0.055, 0.1, 8);
    addRod(poleMat, x0 + 0.95, 3.2, zA, x0 + 4.4, 5.8, zA, 0.028);
    addRod(poleMat, x0 + 0.95, 3.2, zB, x0 + 4.4, 5.8, zB, 0.028);
    addBox(group, brass, x0 + 4.28, 5.76, zA - 0.03, 0.18, 0.07, 0.06);
    addBox(group, brass, x0 + 4.28, 5.76, zB - 0.03, 0.18, 0.07, 0.06);

    addRod(wireMat, 1.05, 5.82, zA, 15.55, 5.82, zA, 0.011);
    addRod(wireMat, 1.05, 5.82, zB, 15.55, 5.82, zB, 0.011);

    for (const x of [0.9, 15.55]) {
      addBox(group, concrete, x - 0.16, 0.04, 0.34, 0.32, 0.18, 0.32);
      addBox(group, concrete, x - 0.16, 0.16, 6.36, 0.32, 0.14, 0.32);
      addCyl(steel, x, 0.22, 0.5, 0.055, 6.03, 8);
      addCyl(steel, x, 0.3, 6.52, 0.055, 5.95, 8);
      addRod(steel, x, 6.25, 0.5, x, 6.25, 6.52, 0.012);
      addRod(steel, x, 6.25, zA, x, 5.84, zA, 0.008);
      addRod(steel, x, 6.25, zB, x, 5.84, zB, 0.008);
    }

    return group;
  },
};
