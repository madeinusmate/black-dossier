import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p513-bunk-light',
  name: 'Bunk light',
  place: 'Bratsk dam',
  front: '-z',
  footprint: { w: 5.8, d: 2.5 },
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
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const addCyl = (
      mat: THREE.Material,
      cx: number,
      cy: number,
      cz: number,
      rTop: number,
      rBot: number,
      height: number,
      axis: 'x' | 'y' | 'z',
    ) => {
      const mesh = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 8)),
        mat,
      );
      if (axis === 'x') mesh.rotation.z = Math.PI / 2;
      if (axis === 'z') mesh.rotation.x = Math.PI / 2;
      mesh.position.set(cx, cy, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    const mud = lib.color('#4e3a2a', { roughness: 0.98 });
    const logA = lib.color('#3a2e24', { roughness: 0.94 });
    const logB = lib.color('#2c241c', { roughness: 0.96 });
    const chink = lib.color('#6d5b42', { roughness: 0.95 });
    const frame = lib.color('#4a3828', { roughness: 0.88 });
    const dark = lib.color('#14110e', { roughness: 0.9 });
    const glow = lib.color('#ffd2a4', { roughness: 0.22, emissive: '#ff9a3a', emissiveIntensity: 0.95 });
    const shirt = lib.color('#d7d0c2', { roughness: 0.9 });
    const shirtDark = lib.color('#b7ad9c', { roughness: 0.92 });

    addBox(mud, 0, 0, 0, 5.8, 0.04, 2.5);
    addBox(dark, 2.4, 1.08, 0.52, 0.7, 0.5, 0.1);

    const layLog = (mat: THREE.Material, cy: number, cx: number, length: number) => {
      addCyl(mat, cx, cy, 0.72, 0.11, 0.11, length, 'x');
    };

    layLog(logA, 0.16, 2.9, 5.0);
    layLog(logB, 0.4, 2.9, 5.0);
    layLog(logA, 0.64, 2.9, 5.0);
    layLog(logB, 0.88, 2.9, 5.0);
    addBox(chink, 0.5, 0.26, 0.64, 4.8, 0.02, 0.14);
    addBox(chink, 0.5, 0.5, 0.64, 4.8, 0.02, 0.14);
    addBox(chink, 0.5, 0.74, 0.64, 4.8, 0.02, 0.14);

    for (const cy of [1.14, 1.38, 1.62]) {
      const mat = cy === 1.38 ? logA : logB;
      layLog(mat, cy, 1.34, 1.88);
      layLog(mat, cy, 4.275, 2.25);
    }

    addBox(frame, 2.28, 1.0, 0.64, 0.08, 0.66, 0.14);
    addBox(frame, 3.04, 1.0, 0.64, 0.08, 0.66, 0.14);
    addBox(frame, 2.28, 0.98, 0.6, 0.84, 0.08, 0.18);
    addBox(frame, 2.28, 1.58, 0.64, 0.84, 0.08, 0.14);
    addBox(glow, 2.4, 1.1, 0.68, 0.58, 0.44, 0.04);

    layLog(logA, 1.84, 2.9, 5.0);
    layLog(logB, 2.08, 2.9, 5.0);
    layLog(logA, 2.32, 2.9, 5.0);
    addBox(chink, 0.5, 1.94, 0.64, 4.8, 0.02, 0.14);
    addBox(chink, 0.5, 2.18, 0.64, 4.8, 0.02, 0.14);

    addBox(shirt, 2.82, 0.78, 0.92, 0.46, 0.82, 0.025);
    addBox(shirtDark, 2.78, 0.78, 0.9, 0.12, 0.7, 0.03);
    addBox(shirt, 3.18, 1.22, 0.9, 0.16, 0.28, 0.035);
    addBox(shirtDark, 2.96, 1.5, 0.9, 0.2, 0.08, 0.04);
    addBox(shirtDark, 2.86, 0.78, 0.9, 0.4, 0.08, 0.04);

    return group;
  },
};
