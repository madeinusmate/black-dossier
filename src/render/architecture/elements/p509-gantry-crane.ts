import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p509-gantry-crane',
  name: 'Gantry crane',
  place: 'Bratsk dam',
  footprint: { w: 8.4, d: 6.6 },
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

    const mud = lib.color('#5c4634', { roughness: 0.98 });
    const mudDark = lib.color('#3f3024', { roughness: 1 });
    const concrete = lib.color('#8b8880', { roughness: 0.91 });
    const concreteDark = lib.color('#6a6760', { roughness: 0.94 });
    const stain = lib.color('#9a958c', { roughness: 0.88 });
    const sleeper = lib.color('#6d5234', { roughness: 0.9 });
    const railSteel = lib.color('#5e5856', { roughness: 0.4, metalness: 0.74 });
    const yellow = lib.color('#e0b21c', { roughness: 0.48, metalness: 0.32 });
    const yellowDark = lib.color('#b68a12', { roughness: 0.55, metalness: 0.28 });
    const chip = lib.color('#6a5a38', { roughness: 0.7, metalness: 0.2 });
    const cab = lib.color('#c99814', { roughness: 0.5, metalness: 0.3 });
    const glass = lib.color('#ffd8a8', { roughness: 0.18, emissive: '#ff9b3a', emissiveIntensity: 0.45 });
    const wheel = lib.color('#2c2e30', { roughness: 0.7, metalness: 0.4 });
    const hub = lib.color('#c5c8cc', { roughness: 0.32, metalness: 0.7 });
    const cable = lib.color('#1a1a1a', { roughness: 0.45, metalness: 0.5 });
    const hookSteel = lib.color('#8a9094', { roughness: 0.35, metalness: 0.7 });

    addBox(mud, 0, 0, 0, 8.4, 0.05, 6.6);
    addBox(concrete, 0.3, 0.05, 0.25, 7.8, 2.5, 2.72);
    addBox(concreteDark, 0.3, 0.4, 2.9, 7.8, 0.08, 0.07);
    addBox(concreteDark, 0.3, 1.35, 2.9, 7.8, 0.06, 0.07);
    addBox(concreteDark, 1.2, 0.7, 2.88, 0.1, 0.1, 0.1);
    addBox(concreteDark, 3.4, 1.6, 2.88, 0.1, 0.1, 0.1);
    addBox(concreteDark, 5.8, 0.95, 2.88, 0.1, 0.1, 0.1);
    addBox(stain, 3.3, 0.05, 3.15, 1.5, 0.03, 1.1);
    addBox(mudDark, 3.5, 0.05, 4.3, 0.9, 0.02, 0.7);

    for (let i = 0; i < 7; i += 1) {
      addBox(sleeper, 0.55 + i * 1.05, 2.55, 0.5, 0.2, 0.1, 2.15);
    }
    addBox(railSteel, 0.4, 2.65, 0.82, 7.5, 0.09, 0.08);
    addBox(railSteel, 0.4, 2.65, 2.22, 7.5, 0.09, 0.08);
    addBox(railSteel, 0.4, 2.74, 0.79, 7.5, 0.035, 0.14);
    addBox(railSteel, 0.4, 2.74, 2.19, 7.5, 0.035, 0.14);

    const bogies: Array<[number, number]> = [
      [2.05, 0.86],
      [2.7, 0.86],
      [2.05, 2.26],
      [2.7, 2.26],
      [5.35, 0.86],
      [6.0, 0.86],
      [5.35, 2.26],
      [6.0, 2.26],
    ];
    for (const [cx, cz] of bogies) {
      addCyl(wheel, cx, 2.935, cz, 0.16, 0.16, 0.07, 'z');
      addCyl(hub, cx, 2.935, cz, 0.05, 0.05, 0.08, 'z');
    }
    addBox(hookSteel, 1.85, 3.08, 0.78, 1.05, 0.08, 0.18);
    addBox(hookSteel, 1.85, 3.08, 2.16, 1.05, 0.08, 0.18);
    addBox(hookSteel, 5.15, 3.08, 0.78, 1.05, 0.08, 0.18);
    addBox(hookSteel, 5.15, 3.08, 2.16, 1.05, 0.08, 0.18);

    addBox(yellow, 2.22, 3.12, 0.74, 0.26, 2.4, 0.24);
    addBox(yellow, 2.22, 3.12, 2.12, 0.26, 2.4, 0.24);
    addBox(yellow, 5.52, 3.12, 0.74, 0.26, 2.4, 0.24);
    addBox(yellow, 5.52, 3.12, 2.12, 0.26, 2.4, 0.24);
    addBox(chip, 2.24, 3.4, 0.72, 0.08, 0.35, 0.03);
    for (let i = 0; i < 6; i += 1) {
      addBox(yellowDark, 2.28, 3.32 + i * 0.32, 0.68, 0.14, 0.03, 0.06);
    }
    addBox(yellowDark, 2.18, 5.42, 0.7, 3.64, 0.26, 0.28);
    addBox(yellowDark, 2.18, 5.42, 2.1, 3.64, 0.26, 0.28);
    addBox(yellow, 2.2, 5.58, 0.55, 0.28, 0.24, 4.15);
    addBox(yellow, 5.5, 5.58, 0.55, 0.28, 0.24, 4.15);
    addBox(yellowDark, 2.2, 5.58, 4.5, 3.58, 0.22, 0.2);

    addBox(cab, 2.7, 3.85, 1.02, 1.3, 1.18, 0.92);
    addBox(glass, 2.88, 4.42, 1.9, 0.9, 0.36, 0.04);
    addBox(glass, 3.96, 4.48, 1.22, 0.04, 0.32, 0.5);
    addBox(yellowDark, 2.7, 4.95, 1.02, 1.3, 0.06, 0.92);

    addBox(hookSteel, 2.42, 5.4, 3.5, 3.2, 0.12, 0.48);
    addCyl(hookSteel, 4.15, 5.32, 3.74, 0.11, 0.11, 0.08, 'x');
    addCyl(cable, 4.15, 3.2, 3.74, 0.016, 0.016, 4.05, 'y');
    addBox(hookSteel, 4.08, 1.05, 3.68, 0.12, 0.28, 0.1);
    addBox(hookSteel, 4.08, 0.96, 3.68, 0.12, 0.1, 0.36);
    addBox(hookSteel, 4.1, 1.06, 3.94, 0.08, 0.22, 0.08);
    addBox(yellow, 4.02, 1.22, 3.64, 0.22, 0.08, 0.16);

    return group;
  },
};
