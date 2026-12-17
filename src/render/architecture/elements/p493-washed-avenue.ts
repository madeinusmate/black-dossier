import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p493-washed-avenue',
  name: 'Washed avenue',
  place: 'Moscow parade',
  footprint: { w: 16.4, d: 11.0 },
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
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 7)), mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx / len, dy / len, dz / len),
      );
      mesh.scale.x = 0.42;
      group.add(mesh);
      return mesh;
    };

    const joint = lib.color('#2a2c2c', { roughness: 0.9 });
    const dryA = lib.color('#8a8682', { roughness: 0.8 });
    const dryB = lib.color('#94887e', { roughness: 0.82 });
    const dryC = lib.color('#7e8488', { roughness: 0.78 });
    const pale = lib.color('#d2cdc2', { roughness: 0.96 });
    const wet = lib.color('#4e585c', { roughness: 0.24, metalness: 0.12 });
    const wetCore = lib.color('#2c383c', { roughness: 0.15, metalness: 0.18 });
    const sheen = lib.color('#8ea0a4', { roughness: 0.1, metalness: 0.22 });
    const kerb = lib.color('#9a948c', { roughness: 0.84 });
    const canvas = lib.color('#c2b48a', { roughness: 0.92 });
    const canvasDark = lib.color('#8d7c58', { roughness: 0.88 });
    const brass = lib.color('#b08a45', { roughness: 0.32, metalness: 0.7 });
    const gutter = lib.color('#1a2428', { roughness: 0.18, metalness: 0.12 });

    addBox(group, joint, 0, 0, 0, 16.4, 0.04, 11.0);
    addBox(group, kerb, 0.2, 0.04, 0.08, 16.0, 0.1, 0.18);
    addBox(group, kerb, 0.2, 0.04, 10.62, 16.0, 0.1, 0.2);
    addBox(group, gutter, 2.2, 0.05, 0.3, 8.5, 0.016, 0.12);

    const dry = [dryA, dryB, dryC];
    const pitch = 1.22;
    const slab = 1.15;
    const originX = 0.5;
    const originZ = 0.55;
    const fanZ = 5.4;
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 12; col += 1) {
        const x = originX + col * pitch;
        const z = originZ + row * pitch;
        const cx = x + slab / 2;
        const cz = z + slab / 2;
        const dx = cx - 1.55;
        const half = 0.28 + dx * 0.48;
        const inFan = dx > 0.35 && dx < 11.2 && Math.abs(cz - fanZ) < half;
        const core = inFan && Math.abs(cz - fanZ) < half * 0.4;
        let mat = dry[(col + row * 2) % 3] ?? pale;
        if (inFan) mat = core ? wetCore : wet;
        if (cx > 13.15 || cz < 1.35 || cz > 9.5) mat = pale;
        addBox(group, mat, x, 0.04, z, slab, 0.055, slab);
      }
    }

    for (let i = -4; i <= 4; i += 1) {
      const ray = new THREE.Group();
      addBox(ray, sheen, 0, 0, -0.07, 8.4, 0.012, 0.14);
      ray.position.set(1.45, 0.1, fanZ);
      ray.rotation.y = i * 0.09;
      group.add(ray);
    }

    const hose: Array<[number, number, number]> = [
      [0.38, 0.16, 2.55],
      [0.72, 0.16, 3.65],
      [1.05, 0.17, 4.65],
      [1.32, 0.18, 5.25],
    ];
    for (let i = 0; i < hose.length - 1; i += 1) {
      const a = hose[i] ?? [0, 0, 0];
      const b = hose[i + 1] ?? [0, 0, 0];
      const x1 = a[0] ?? 0;
      const y1 = a[1] ?? 0;
      const z1 = a[2] ?? 0;
      const x2 = b[0] ?? 0;
      const y2 = b[1] ?? 0;
      const z2 = b[2] ?? 0;
      addRod(i === 0 ? canvasDark : canvas, x1, y1, z1, x2, y2, z2, 0.05);
      addRod(brass, x2, y2, z2, x2 + 0.01, y2, z2, 0.062);
    }
    const nozzle = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.055, 0.2, 8)), brass);
    nozzle.rotation.z = -Math.PI / 2;
    nozzle.position.set(1.52, 0.2, fanZ);
    group.add(nozzle);
    addBox(group, canvas, 1.22, 0.14, 5.18, 0.12, 0.08, 0.16);

    return group;
  },
};
