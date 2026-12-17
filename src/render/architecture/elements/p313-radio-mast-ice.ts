import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p313-radio-mast-ice',
  name: 'Radio mast ice',
  place: 'Arctic station',
  footprint: { w: 5.0, d: 4.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const steel = lib.color('#9aa3a8', { roughness: 0.32, metalness: 0.84 });
    const steelDark = lib.color('#5e666c', { roughness: 0.4, metalness: 0.75 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0.72,
        color: '#d7eef6',
        roughness: 0.06,
        metalness: 0.08,
      }),
    );
    const rime = lib.color('#f5f9fc', { roughness: 0.55 });
    const timber = lib.color('#6a5344', { roughness: 0.9 });
    const snow = lib.color('#f3f6fa', { roughness: 0.96 });
    const shade = lib.color('#c5d0dc', { roughness: 0.98 });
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

    put(steelDark, 0.28, 0.04, 0.28, 1.76, 0, 1.91);
    const core = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.026, 0.03, 3.65, 8)), steel);
    core.position.set(1.9, 1.865, 2.05);
    group.add(core);

    const sleeves: Array<[number, number, number]> = [
      [0.4, 0.5, 0.08],
      [0.95, 0.55, 0.11],
      [1.55, 0.55, 0.135],
      [2.15, 0.5, 0.1],
      [2.7, 0.4, 0.07],
    ];
    for (const [y, h, r] of sleeves) {
      const sleeve = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 0.92, h, 10)), ice);
      sleeve.position.set(1.74, y + h / 2, 2.05);
      group.add(sleeve);
      put(rime, 0.06, h * 0.7, r * 1.3, 1.74 - r - 0.02, y + h * 0.15, 2.05 - r * 0.4);
    }

    const arm = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.01, 0.01, 0.85, 6)), steel);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(1.9, 3.55, 2.05);
    group.add(arm);
    const armIce = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.02, 0.38, 7)), ice);
    armIce.rotation.z = Math.PI / 2;
    armIce.position.set(1.62, 3.55, 2.05);
    group.add(armIce);
    put(rime, 0.16, 0.04, 0.05, 1.48, 3.53, 2.02);

    const guy: Array<[number, number, number]> = [
      [1.9, 3.25, 2.05],
      [2.35, 2.5, 2.35],
      [2.8, 1.75, 2.65],
      [3.2, 1.05, 2.95],
      [3.6, 0.5, 3.25],
      [4.0, 0.2, 3.5],
      [4.35, 0.08, 3.72],
    ];
    for (let i = 0; i < guy.length - 1; i++) {
      const a = guy[i];
      const b = guy[i + 1];
      if (!a || !b) continue;
      span(steelDark, 0.008, a[0], a[1], a[2], b[0], b[1], b[2]);
    }

    put(steelDark, 0.22, 0.025, 0.16, 4.22, 0.02, 3.62);
    const pin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 6)), steel);
    pin.position.set(4.33, 0.06, 3.7);
    group.add(pin);
    const dead = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.045, 0.55, 6)), timber);
    dead.rotation.z = Math.PI / 2;
    dead.position.set(4.15, 0.06, 3.85);
    group.add(dead);
    put(ice, 0.18, 0.05, 0.12, 4.2, 0.04, 3.6);

    const mounds: Array<[number, number, number, number, number]> = [
      [1.15, 1.45, 1.1, 0.9, 0.32],
      [0.4, 0.4, 1.2, 0.9, 0.28],
      [2.4, 0.3, 1.3, 0.8, 0.2],
      [0.3, 2.8, 1.4, 1.1, 0.36],
      [3.3, 2.6, 1.4, 0.8, 0.18],
      [3.6, 3.9, 1.15, 0.35, 0.12],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.35, h * 0.28, d * 0.28, x + w * 0.25, h * 0.55, z + d * 0.2);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.34, 8, 6)), snow);
    nose.scale.set(1.2, 0.35, 1);
    nose.position.set(1.7, 0.14, 1.85);
    group.add(nose);

    return group;
  },
};
