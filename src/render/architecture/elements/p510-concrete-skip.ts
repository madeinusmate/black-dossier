import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p510-concrete-skip',
  name: 'Concrete skip',
  place: 'Bratsk dam',
  footprint: { w: 3.3, d: 2.6 },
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

    const mud = lib.color('#5b4432', { roughness: 0.98 });
    const steel = lib.color('#8e9498', { roughness: 0.38, metalness: 0.68 });
    const steelDark = lib.color('#5c6266', { roughness: 0.46, metalness: 0.6 });
    const orange = lib.color('#e06a22', { roughness: 0.55, metalness: 0.12 });
    const orangeDark = lib.color('#c45418', { roughness: 0.62, metalness: 0.1 });
    const crust = lib.color('#b7b3ac', { roughness: 0.96 });
    const crustDark = lib.color('#8e8b84', { roughness: 0.98 });
    const skid = lib.color('#6a5438', { roughness: 0.9 });

    addBox(mud, 0, 0, 0, 3.3, 0.04, 2.6);
    addBox(skid, 0.72, 0.04, 0.72, 0.14, 0.46, 1.28);
    addBox(skid, 2.18, 0.04, 0.72, 0.14, 0.46, 1.28);
    addBox(steelDark, 0.72, 0.42, 0.78, 1.6, 0.08, 0.12);
    addBox(steelDark, 0.72, 0.42, 1.82, 1.6, 0.08, 0.12);

    addBox(steel, 0.8, 0.5, 0.56, 0.07, 1.02, 1.48);
    addBox(steel, 2.16, 0.5, 0.56, 0.07, 1.02, 1.48);
    addBox(steel, 0.8, 0.5, 0.56, 1.43, 1.02, 0.07);
    addBox(steel, 0.8, 0.5, 1.97, 1.43, 1.02, 0.07);
    addBox(steelDark, 0.86, 0.5, 0.7, 1.3, 0.06, 0.08);

    addBox(orange, 0.9, 0.56, 1.88, 1.18, 0.82, 0.06);
    addBox(orange, 0.88, 0.56, 0.74, 0.05, 0.82, 1.16);
    addBox(orangeDark, 2.08, 0.56, 0.74, 0.05, 0.82, 1.16);
    addBox(orangeDark, 0.92, 0.56, 0.74, 1.14, 0.05, 1.12);

    addBox(steelDark, 0.92, 0.06, 0.42, 1.16, 0.46, 0.07);
    addCyl(steel, 1.15, 0.52, 0.52, 0.035, 0.035, 0.1, 'x');
    addCyl(steel, 1.85, 0.52, 0.52, 0.035, 0.035, 0.1, 'x');
    addBox(steel, 1.4, 0.18, 0.36, 0.06, 0.16, 0.1);
    addBox(crustDark, 1.05, 0.08, 0.48, 0.35, 0.08, 0.12);

    addBox(crust, 0.78, 1.46, 0.6, 0.4, 0.1, 0.16);
    addBox(crustDark, 1.25, 1.48, 0.58, 0.55, 0.12, 0.18);
    addBox(crust, 1.9, 1.45, 0.62, 0.36, 0.09, 0.14);
    addBox(crust, 0.82, 1.44, 1.9, 0.7, 0.11, 0.16);
    addBox(crustDark, 1.6, 1.47, 1.92, 0.5, 0.13, 0.14);
    addBox(crust, 0.78, 1.46, 1.15, 0.12, 0.08, 0.4);
    addBox(crustDark, 2.12, 1.45, 1.05, 0.14, 0.1, 0.35);

    addBox(steelDark, 0.66, 1.15, 1.18, 0.22, 0.42, 0.28);
    addBox(steelDark, 2.08, 1.15, 1.18, 0.28, 0.42, 0.28);
    addCyl(steel, 0.72, 1.95, 1.32, 0.028, 0.028, 0.85, 'y');
    addCyl(steel, 2.3, 1.95, 1.32, 0.028, 0.028, 0.85, 'y');
    addCyl(steel, 1.51, 2.35, 1.32, 0.032, 0.032, 1.7, 'x');
    addCyl(steelDark, 0.78, 1.48, 1.32, 0.04, 0.04, 0.16, 'x');
    addCyl(steelDark, 2.24, 1.48, 1.32, 0.04, 0.04, 0.16, 'x');

    return group;
  },
};
