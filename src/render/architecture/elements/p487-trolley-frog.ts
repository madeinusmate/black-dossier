import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p487-trolley-frog',
  name: 'Trolley frog',
  place: 'Moscow parade',
  footprint: { w: 8.6, d: 7.9 },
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

    const asphalt = lib.color('#3a3e40', { roughness: 0.86 });
    const wet = lib.color('#242a2e', { roughness: 0.22, metalness: 0.12 });
    const concrete = lib.color('#8a8680', { roughness: 0.9 });
    const steel = lib.color('#8e949a', { roughness: 0.34, metalness: 0.72 });
    const steelDark = lib.color('#5a6066', { roughness: 0.4, metalness: 0.66 });
    const brass = lib.color('#c6a15e', { roughness: 0.3, metalness: 0.74 });
    const brassDark = lib.color('#8a6a32', { roughness: 0.38, metalness: 0.62 });
    const wire = lib.color('#6e5a40', { roughness: 0.4, metalness: 0.55 });
    const porcelain = lib.color('#f3efe6', { roughness: 0.42 });
    const porcelainGroove = lib.color('#d9d0c2', { roughness: 0.5 });
    const scorch = lib.color('#1a120e', { roughness: 0.7 });
    const spark = lib.color('#fff4d2', { roughness: 0.2, emissive: '#ffc14a', emissiveIntensity: 1.55 });

    addBox(group, asphalt, 0, 0, 0, 8.6, 0.04, 7.9);
    addBox(group, wet, 0.4, 0.04, 3.55, 7.8, 0.012, 0.62);
    addBox(group, wet, 3.95, 0.04, 0.4, 0.62, 0.012, 7.1);

    const poles: Array<[number, number]> = [
      [0.7, 3.85],
      [7.8, 3.85],
      [4.25, 0.65],
      [4.25, 7.15],
    ];
    for (const [x, z] of poles) {
      addBox(group, concrete, x - 0.24, 0, z - 0.24, 0.48, 0.28, 0.48);
      addCyl(steel, x, 0.28, z, 0.065, 6.05, 8);
      addCyl(steelDark, x, 6.33, z, 0.09, 0.07, 8);
    }

    addRod(steelDark, 0.7, 6.22, 3.85, 7.8, 6.22, 3.85, 0.01);
    addRod(steelDark, 4.25, 6.22, 0.65, 4.25, 6.22, 7.15, 0.01);
    addRod(wire, 1.05, 5.58, 3.85, 7.45, 5.58, 3.85, 0.012);
    addRod(wire, 4.25, 5.66, 1.0, 4.25, 5.66, 6.85, 0.012);

    const droppers: Array<[number, number]> = [
      [2.3, 3.85],
      [6.2, 3.85],
      [4.25, 2.2],
      [4.25, 5.5],
    ];
    for (const [x, z] of droppers) {
      const y0 = z === 3.85 ? 5.6 : 5.68;
      addRod(steel, x, y0, z, x, 6.2, z, 0.008);
    }

    const addInsulator = (x: number, y: number, z: number) => {
      addCyl(porcelain, x, y, z, 0.055, 0.035, 8);
      addCyl(porcelainGroove, x, y + 0.035, z, 0.04, 0.02, 8);
      addCyl(porcelain, x, y + 0.055, z, 0.05, 0.04, 8);
      addCyl(steelDark, x, y + 0.095, z, 0.02, 0.04, 6);
    };
    addInsulator(3.55, 5.42, 3.85);
    addInsulator(4.95, 5.42, 3.85);
    addInsulator(4.25, 5.5, 3.15);
    addInsulator(4.25, 5.5, 4.55);

    addBox(group, steelDark, 4.08, 5.46, 3.68, 0.34, 0.028, 0.34);
    addBox(group, brass, 4.0, 5.5, 3.825, 0.5, 0.032, 0.05);
    addBox(group, brass, 4.222, 5.545, 3.6, 0.055, 0.032, 0.5);
    addBox(group, steel, 4.02, 5.49, 3.8, 0.08, 0.05, 0.1);
    addBox(group, steel, 4.4, 5.49, 3.8, 0.08, 0.05, 0.1);
    addBox(group, steel, 4.2, 5.53, 3.62, 0.1, 0.045, 0.08);
    addBox(group, steel, 4.2, 5.53, 4.0, 0.1, 0.045, 0.08);
    addBox(group, brassDark, 4.16, 5.578, 3.8, 0.12, 0.02, 0.1);
    addBox(group, scorch, 4.18, 5.598, 3.82, 0.08, 0.012, 0.07);
    addBox(group, spark, 4.2, 5.612, 3.835, 0.035, 0.02, 0.03);
    addBox(group, spark, 4.23, 5.62, 3.86, 0.015, 0.012, 0.015);

    return group;
  },
};
