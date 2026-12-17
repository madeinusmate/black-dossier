import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p309-ice-anchor',
  name: 'Ice anchor',
  place: 'Arctic station',
  footprint: { w: 4.4, d: 3.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const ice = lib.color('#e5f3fa', { roughness: 0.12, metalness: 0.06 });
    const iceDeep = lib.color('#c5dcea', { roughness: 0.2, metalness: 0.05 });
    const metal = lib.color('#c5ced4', { roughness: 0.28, metalness: 0.84 });
    const metalDark = lib.color('#8e989e', { roughness: 0.4, metalness: 0.75 });
    const rope = lib.color('#6d5844', { roughness: 0.88 });
    const crack = lib.color('#1f78b4', { roughness: 0.22, metalness: 0.04 });
    const crackDark = lib.color('#0e4f80', { roughness: 0.3 });
    const snow = lib.color('#f5f8fb', { roughness: 0.96 });
    const shade = lib.color('#c8d3df', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const span = (mat: THREE.Material, r: number, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
      mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const slabs: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.85, 0.7, 1.5, 0.1, 1.3, ice],
      [2.2, 0.65, 1.3, 0.08, 1.15, iceDeep],
      [0.9, 1.9, 1.2, 0.11, 1.0, ice],
      [2.35, 2.0, 1.15, 0.09, 0.95, iceDeep],
      [1.4, 1.15, 1.6, 0.07, 0.7, ice],
    ];
    for (const [x, z, w, h, d, mat] of slabs) put(mat, w, h, d, x, 0, z);

    const shank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 8)), metal);
    shank.position.set(2.15, 0.18, 1.85);
    group.add(shank);
    for (let i = 0; i < 5; i++) {
      const thread = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.05, 0.01, 5, 10)), metalDark);
      thread.rotation.x = Math.PI / 2;
      thread.position.set(2.15, 0.06 + i * 0.028, 1.85);
      group.add(thread);
    }
    const washer = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.015, 10)), metalDark);
    washer.position.set(2.15, 0.34, 1.85);
    group.add(washer);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.012, 6, 12)), metal);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(2.15, 0.42, 1.85);
    group.add(ring);

    const cracks: Array<[number, number]> = [
      [0.15, 0.7],
      [0.9, 0.55],
      [1.7, 0.8],
      [2.5, 0.5],
      [3.3, 0.62],
    ];
    for (const [rot, len] of cracks) {
      const ray = new THREE.Mesh(lib.track(new THREE.BoxGeometry(len, 0.016, 0.028)), crack);
      ray.position.set(2.15, 0.115, 1.85);
      ray.rotation.y = rot;
      group.add(ray);
      const core = new THREE.Mesh(lib.track(new THREE.BoxGeometry(len * 0.85, 0.01, 0.012)), crackDark);
      core.position.set(2.15, 0.122, 1.85);
      core.rotation.y = rot;
      group.add(core);
    }

    span(rope, 0.012, 2.15, 0.42, 1.85, 2.55, 0.2, 2.05);
    span(rope, 0.012, 2.55, 0.2, 2.05, 3.05, 0.12, 2.35);
    span(rope, 0.012, 3.05, 0.12, 2.35, 3.35, 0.1, 2.55);
    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.1, 0.014, 5, 10)), rope);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(3.4, 0.1, 2.7);
    group.add(coil);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.1, 0.12, 1.0, 0.7, 0.36],
      [3.2, 0.1, 1.0, 0.65, 0.28],
      [0.12, 2.9, 1.5, 0.7, 0.32],
      [2.6, 3.05, 1.55, 0.55, 0.24],
      [0.15, 1.4, 0.55, 0.9, 0.2],
      [3.55, 1.5, 0.65, 1.1, 0.22],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.36, h * 0.28, d * 0.3, x + w * 0.28, h * 0.55, z + d * 0.22);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.28, 8, 6)), snow);
    nose.scale.set(1.3, 0.32, 0.75);
    nose.position.set(0.55, 0.12, 3.2);
    group.add(nose);

    return group;
  },
};
