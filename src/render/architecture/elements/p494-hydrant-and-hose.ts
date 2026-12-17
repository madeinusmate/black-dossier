import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p494-hydrant-and-hose',
  name: 'Hydrant and hose',
  place: 'Moscow parade',
  footprint: { w: 5.6, d: 6.4 },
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

    const addCyl = (mat: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 10) => {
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
      flat = false,
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx / len, dy / len, dz / len),
      );
      if (flat) mesh.scale.x = 0.45;
      group.add(mesh);
      return mesh;
    };

    const slab = lib.color('#8a8680', { roughness: 0.9 });
    const slabDark = lib.color('#6e6a64', { roughness: 0.92 });
    const joint = lib.color('#3a3c3a', { roughness: 0.95 });
    const red = lib.color('#c5161c', { roughness: 0.48, metalness: 0.18 });
    const redDark = lib.color('#7a2420', { roughness: 0.62, metalness: 0.14 });
    const iron = lib.color('#5c6268', { roughness: 0.4, metalness: 0.62 });
    const brass = lib.color('#d4b15e', { roughness: 0.3, metalness: 0.72 });
    const canvas = lib.color('#c2b07a', { roughness: 0.92 });
    const canvasWet = lib.color('#8a7a52', { roughness: 0.8 });
    const steel = lib.color('#9aa0a4', { roughness: 0.34, metalness: 0.7 });
    const water = lib.color('#1a2428', { roughness: 0.14, metalness: 0.2 });
    const chain = lib.color('#4a4e52', { roughness: 0.45, metalness: 0.6 });

    addBox(group, joint, 0, 0, 0, 5.6, 0.04, 6.4);
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const mat = (col + row) % 2 === 0 ? slab : slabDark;
        addBox(group, mat, 0.12 + col * 1.08, 0.04, 0.12 + row * 1.02, 1.0, 0.035, 0.94);
      }
    }

    const hx = 1.85;
    const hz = 2.05;
    addBox(group, slabDark, hx - 0.38, 0.075, hz - 0.38, 0.76, 0.06, 0.76);
    addCyl(redDark, hx, 0.135, hz, 0.2, 0.07, 12);
    addCyl(red, hx, 0.205, hz, 0.13, 0.58, 12);
    addCyl(redDark, hx, 0.42, hz, 0.15, 0.07, 12);
    addCyl(red, hx, 0.785, hz, 0.09, 0.12, 10);
    addCyl(iron, hx, 0.905, hz, 0.035, 0.06, 6);
    for (const [dx, dz] of [[0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]] as Array<[number, number]>) {
      addCyl(iron, hx + dx, 0.135, hz + dz, 0.018, 0.03, 6);
    }

    addRod(redDark, hx, 0.58, hz, hx - 0.26, 0.58, hz, 0.045);
    addRod(brass, hx - 0.26, 0.58, hz, hx - 0.34, 0.58, hz, 0.058);
    addRod(brass, hx, 0.58, hz, hx, 0.58, hz + 0.3, 0.05);
    addRod(chain, hx - 0.1, 0.38, hz - 0.08, 2.4, 0.18, 1.7, 0.008);
    addRod(chain, 2.4, 0.18, 1.7, 3.05, 0.12, 1.48, 0.008);
    addRod(chain, 3.05, 0.12, 1.48, 3.12, 0.11, 1.42, 0.008);

    const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.035, 10)), brass);
    cap.position.set(3.15, 0.1, 1.42);
    group.add(cap);
    addCyl(iron, 3.15, 0.115, 1.42, 0.025, 0.02, 6);

    addBox(group, steel, 3.78, 0.085, 1.95, 0.06, 0.03, 0.28);
    addBox(group, steel, 3.96, 0.085, 1.95, 0.06, 0.03, 0.28);
    addBox(group, steel, 3.78, 0.085, 2.16, 0.24, 0.035, 0.08);
    addBox(group, steel, 3.86, 0.08, 2.24, 0.08, 0.03, 0.62);

    const cx = 3.45;
    const cz = 4.4;
    const rad = 0.3;
    const lead: Array<[number, number, number]> = [
      [hx, 0.58, hz + 0.3],
      [2.15, 0.14, 2.9],
      [2.7, 0.12, 3.6],
      [cx + rad, 0.11, cz],
    ];
    for (let i = 0; i < lead.length - 1; i += 1) {
      const a = lead[i] ?? [0, 0, 0];
      const b = lead[i + 1] ?? [0, 0, 0];
      const x1 = a[0] ?? 0;
      const y1 = a[1] ?? 0;
      const z1 = a[2] ?? 0;
      const x2 = b[0] ?? 0;
      const y2 = b[1] ?? 0;
      const z2 = b[2] ?? 0;
      addRod(i > 1 ? canvasWet : canvas, x1, y1, z1, x2, y2, z2, 0.042, true);
    }

    const turns = 8;
    let endX = cx + rad;
    let endY = 0.11;
    let endZ = cz;
    for (let i = 0; i < turns; i += 1) {
      const a1 = ((i + 1) / turns) * Math.PI * 1.65;
      const x2 = cx + Math.cos(a1) * rad;
      const y2 = 0.11 + (i + 1) * 0.012;
      const z2 = cz + Math.sin(a1) * rad;
      addRod(canvasWet, endX, endY, endZ, x2, y2, z2, 0.04, true);
      endX = x2;
      endY = y2;
      endZ = z2;
    }
    addRod(canvasWet, endX, endY, endZ, 4.05, 0.1, 5.15, 0.04, true);

    const puddle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.38, 0.46, 0.02, 14)), water);
    puddle.position.set(4.15, 0.09, 5.35);
    group.add(puddle);
    addBox(group, water, hx - 0.35, 0.078, hz - 0.15, 0.7, 0.012, 0.85);

    return group;
  },
};
