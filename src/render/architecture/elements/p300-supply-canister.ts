import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p300-supply-canister',
  name: 'Supply canister',
  place: 'Arctic station',
  footprint: { w: 6.6, d: 5.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const olive = lib.color('#556033', { roughness: 0.5, metalness: 0.38 });
    const oliveDark = lib.color('#3c4724', { roughness: 0.58, metalness: 0.32 });
    const cloth = lib.color('#f6f4ee', { roughness: 0.92 });
    const clothShade = lib.color('#e4e0d6', { roughness: 0.94 });
    const rock = lib.color('#7d7872', { roughness: 0.94 });
    const rockDark = lib.color('#5c5852', { roughness: 0.96 });
    const shroud = lib.color('#f3f1ea', { roughness: 0.7 });
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#d0dae6', { roughness: 0.95 });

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
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 4)), mat);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const tube = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.24, 0.24, 1.95, 12)), olive);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(2.6, 0.38, 2.2);
    group.add(tube);

    const capGeo = (rotZ: number, x: number): void => {
      const dome = new THREE.Mesh(
        lib.track(new THREE.SphereGeometry(0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)),
        olive,
      );
      dome.rotation.z = rotZ;
      dome.position.set(x, 0.38, 2.2);
      group.add(dome);
    };
    capGeo(-Math.PI / 2, 3.575);
    capGeo(Math.PI / 2, 1.625);

    box(oliveDark, 1.55, 0.025, 0.04, 1.85, 0.6, 2.18);
    box(oliveDark, 0.4, 0.16, 0.18, 2.35, 0.28, 2.28);
    lump(oliveDark, 2.55, 0.32, 2.4, 0.16, 0.08, 0.1);

    box(rockDark, 0.32, 0.36, 0.28, 4.35, 0, 2.68);
    box(rock, 0.4, 0.62, 0.34, 4.6, 0, 2.88);
    box(rockDark, 0.26, 0.3, 0.24, 4.92, 0, 3.12);

    const drape = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.75, 0.02, 0.42)), cloth);
    drape.rotation.z = -0.4;
    drape.position.set(4.15, 0.3, 2.55);
    group.add(drape);
    const caught = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 0.018, 0.32)), cloth);
    caught.rotation.y = 0.7;
    caught.position.set(4.82, 0.56, 3.05);
    group.add(caught);
    box(clothShade, 0.28, 0.02, 0.22, 4.45, 0.04, 2.85);
    box(cloth, 0.18, 0.025, 0.16, 4.7, 0.1, 3.15);
    box(clothShade, 0.22, 0.02, 0.14, 5.05, 0.36, 3.05);

    span(shroud, 0.006, [3.75, 0.42, 2.2], [4.2, 0.32, 2.55]);
    span(shroud, 0.006, [3.8, 0.4, 2.28], [4.75, 0.52, 3.02]);
    span(shroud, 0.005, [4.3, 0.28, 2.6], [4.85, 0.5, 3.08]);

    lump(snow, 1.55, 0, 2.2, 0.42, 0.26, 0.34);
    lump(shade, 3.3, 0, 1.35, 0.4, 0.14, 0.28);
    lump(snow, 5.6, 0, 1.2, 0.38, 0.12, 0.26);
    lump(shade, 5.7, 0, 4.3, 0.36, 0.14, 0.3);
    lump(snow, 1.2, 0, 4.2, 0.4, 0.16, 0.28);

    return group;
  },
};
