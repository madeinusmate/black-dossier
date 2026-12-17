import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p491-tv-aerials',
  name: 'TV aerials',
  place: 'Moscow parade',
  footprint: { w: 9.6, d: 7.8 },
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

    const addCyl = (mat: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 8) => {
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
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dx / len, dy / len, dz / len),
      );
      group.add(mesh);
      return mesh;
    };

    const tar = lib.color('#2e3130', { roughness: 0.96 });
    const parapet = lib.color('#8a8680', { roughness: 0.88 });
    const brick = lib.color('#7a4638', { roughness: 0.84 });
    const alum = lib.color('#d0d6dc', { roughness: 0.28, metalness: 0.78 });
    const alumDark = lib.color('#9aa3ab', { roughness: 0.34, metalness: 0.7 });
    const black = lib.color('#1a1a1a', { roughness: 0.55 });
    const cable = lib.color('#161616', { roughness: 0.7 });

    addBox(group, tar, 0.4, 0, 0.35, 8.7, 0.3, 6.95);
    addBox(group, parapet, 0.4, 0.3, 0.35, 8.7, 0.42, 0.14);
    addBox(group, parapet, 0.4, 0.3, 7.16, 8.7, 0.42, 0.14);
    addBox(group, parapet, 0.4, 0.3, 0.35, 0.14, 0.42, 6.95);
    addBox(group, parapet, 8.96, 0.3, 0.35, 0.14, 0.42, 6.95);
    addBox(group, brick, 6.45, 0.3, 4.65, 0.74, 1.05, 0.74);
    addBox(group, parapet, 6.4, 1.35, 4.6, 0.84, 0.06, 0.84);

    addCyl(alumDark, 4.2, 0.3, 3.4, 0.045, 2.85, 8);
    addBox(group, alumDark, 4.02, 0.3, 3.22, 0.36, 0.04, 0.36);
    addCyl(alum, 6.82, 1.35, 5.02, 0.03, 0.28, 6);

    const addYagi = (yaw: number, tilt: number, x: number, y: number, z: number) => {
      const rig = new THREE.Group();
      const head = new THREE.Group();
      addBox(head, alum, 0.06, -0.012, -0.012, 1.02, 0.024, 0.024);
      addBox(head, alum, 0.08, -0.007, -0.38, 0.02, 0.014, 0.76);
      addBox(head, black, 0.26, -0.01, -0.02, 0.03, 0.02, 0.04);
      addBox(head, alum, 0.3, -0.006, -0.34, 0.016, 0.012, 0.3);
      addBox(head, alum, 0.3, -0.006, 0.04, 0.016, 0.012, 0.3);
      addBox(head, alum, 0.52, -0.006, -0.27, 0.014, 0.01, 0.54);
      addBox(head, alum, 0.72, -0.005, -0.23, 0.014, 0.01, 0.46);
      addBox(head, alum, 0.92, -0.005, -0.19, 0.012, 0.01, 0.38);
      head.rotation.z = tilt;
      rig.add(head);
      rig.rotation.y = yaw;
      rig.position.set(x, y, z);
      group.add(rig);
    };

    addYagi(0.4, 0.18, 4.2, 2.95, 3.4);
    addYagi(1.7, 0.08, 4.2, 2.25, 3.4);
    addYagi(2.85, 0.22, 4.2, 1.68, 3.4);
    addYagi(-1.05, 0.12, 6.82, 1.66, 5.02);

    addRod(cable, 4.2, 0.55, 3.4, 4.2, 0.36, 3.4, 0.012);
    addRod(cable, 4.2, 0.36, 3.4, 4.2, 0.36, 1.15, 0.012);
    addRod(cable, 4.2, 0.36, 1.15, 2.15, 0.36, 0.72, 0.012);
    addBox(group, black, 2.05, 0.32, 0.62, 0.16, 0.1, 0.14);
    addRod(alumDark, 4.2, 1.9, 3.4, 3.15, 0.36, 2.55, 0.008);
    addRod(alumDark, 4.2, 1.9, 3.4, 5.25, 0.36, 4.35, 0.008);

    return group;
  },
};
