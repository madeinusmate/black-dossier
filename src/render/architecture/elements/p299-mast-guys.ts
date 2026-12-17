import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p299-mast-guys',
  name: 'Mast guys',
  place: 'Arctic station',
  footprint: { w: 8.4, d: 8.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const steel = lib.color('#9aa3a8', { roughness: 0.34, metalness: 0.78 });
    const wire = lib.color('#c5ced4', { roughness: 0.28, metalness: 0.84 });
    const timber = lib.color('#6d4c32', { roughness: 0.9 });
    const timberDark = lib.color('#3e2a1c', { roughness: 0.92 });
    const ceramic = lib.color('#e6dfd4', { roughness: 0.42 });
    const cap = lib.color('#6e5838', { roughness: 0.48, metalness: 0.35 });
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#cdd8e6', { roughness: 0.96 });

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const span = (mat: THREE.Material, r: number, a: [number, number, number], b: [number, number, number]): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const guy = (a: [number, number, number], b: [number, number, number]): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const dir = new THREE.Vector3(dx / len, dy / len, dz / len);
      const t = 0.4;
      const px = a[0] + dx * t;
      const py = a[1] + dy * t;
      const pz = a[2] + dz * t;
      const spool = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.14, 8)), ceramic);
      spool.position.set(px, py, pz);
      spool.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      group.add(spool);
      const ribAt = (along: number): void => {
        const rib = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.052, 0.012, 6, 10)), cap);
        rib.position.set(px + dir.x * along, py + dir.y * along, pz + dir.z * along);
        rib.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        group.add(rib);
      };
      ribAt(-0.05);
      ribAt(0.05);
      const end = (along: number): [number, number, number] => [
        px + dir.x * along,
        py + dir.y * along,
        pz + dir.z * along,
      ];
      span(wire, 0.007, a, end(-0.1));
      span(wire, 0.007, end(0.1), b);
    };

    const mast = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.07, 3.2, 8)), steel);
    mast.position.set(4.2, 1.6, 3.95);
    group.add(mast);
    box(steel, 0.42, 0.05, 0.42, 3.99, 0.02, 3.74);
    box(steel, 0.16, 0.08, 0.16, 4.12, 3.16, 3.87);
    for (let i = 0; i < 6; i++) box(steel, 0.14, 0.03, 0.08, 4.24, 0.45 + i * 0.4, 3.91);

    const head: [number, number, number] = [4.2, 3.08, 3.95];
    const eyes: Array<[number, number, number]> = [
      [1.2, 0.5, 1.22],
      [7.05, 0.48, 1.38],
      [4.1, 0.52, 6.95],
    ];
    const eye0 = eyes[0];
    const eye1 = eyes[1];
    const eye2 = eyes[2];
    if (eye0) guy(eye0, head);
    if (eye1) guy(eye1, head);
    if (eye2) guy(eye2, head);

    box(timber, 0.85, 0.16, 0.22, 0.5, 0.02, 1.08);
    box(timberDark, 0.1, 0.46, 0.1, 1.08, 0.02, 1.16);
    const ringA = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.012, 6, 10)), steel);
    ringA.position.set(1.2, 0.5, 1.22);
    group.add(ringA);
    lump(snow, 0.95, 0, 1.25, 0.42, 0.18, 0.32);

    box(timber, 0.22, 0.16, 0.8, 6.9, 0.02, 0.95);
    box(timberDark, 0.1, 0.44, 0.1, 6.98, 0.02, 1.32);
    const ringB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.012, 6, 10)), steel);
    ringB.position.set(7.05, 0.48, 1.38);
    group.add(ringB);
    lump(shade, 7.0, 0, 1.4, 0.4, 0.16, 0.34);

    box(timber, 0.9, 0.16, 0.22, 3.6, 0.02, 6.78);
    box(timberDark, 0.1, 0.48, 0.1, 4.02, 0.02, 6.88);
    const ringC = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.055, 0.012, 6, 10)), steel);
    ringC.position.set(4.1, 0.52, 6.95);
    group.add(ringC);
    lump(snow, 4.15, 0, 6.85, 0.4, 0.18, 0.3);

    lump(shade, 4.2, 0, 3.95, 0.45, 0.2, 0.4);
    lump(snow, 2.2, 0, 5.4, 0.4, 0.14, 0.32);
    lump(shade, 6.2, 0, 5.6, 0.38, 0.12, 0.28);

    return group;
  },
};
