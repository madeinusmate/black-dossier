import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p511-boot-wash',
  name: 'Boot wash',
  place: 'Bratsk dam',
  footprint: { w: 4.5, d: 2.05 },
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

    const mud = lib.color('#5a4330', { roughness: 0.99 });
    const mudDark = lib.color('#3c2c20', { roughness: 1 });
    const timber = lib.color('#7a5a38', { roughness: 0.9 });
    const timberDark = lib.color('#5e452c', { roughness: 0.93 });
    const smear = lib.color('#6a4e34', { roughness: 0.97 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.7,color:'#6a4e32'}));
    const handle = lib.color('#8d6a42', { roughness: 0.82 });
    const bristle = lib.color('#3a3428', { roughness: 0.95 });
    const steel = lib.color('#a0a6aa', { roughness: 0.32, metalness: 0.72 });
    const steelDark = lib.color('#5a6064', { roughness: 0.45, metalness: 0.6 });

    addBox(mud, 0, 0, 0, 4.5, 0.05, 2.05);
    addBox(mudDark, 0.2, 0.04, 0.35, 1.1, 0.03, 0.35);
    addBox(timberDark, 0.4, 0.06, 0.48, 3.15, 0.07, 0.92);
    addBox(timber, 0.35, 0.06, 0.4, 3.25, 0.4, 0.07);
    addBox(timber, 0.35, 0.06, 1.4, 3.25, 0.4, 0.07);
    addBox(timberDark, 0.35, 0.06, 0.4, 0.08, 0.4, 1.07);
    addBox(timber, 3.52, 0.12, 0.48, 0.08, 0.28, 0.92);
    addBox(smear, 0.5, 0.28, 0.38, 0.7, 0.1, 0.06);
    addBox(smear, 2.4, 0.32, 1.42, 0.55, 0.08, 0.05);
    addBox(water, 0.5, 0.15, 0.55, 2.95, 0.07, 0.76);

    addCyl(handle, 1.7, 0.5, 0.95, 0.028, 0.028, 1.35, 'z');
    addBox(bristle, 1.5, 0.22, 0.62, 0.38, 0.26, 0.32);
    addBox(bristle, 1.52, 0.2, 0.58, 0.04, 0.22, 0.04);
    addBox(bristle, 1.66, 0.2, 0.58, 0.04, 0.24, 0.04);
    addBox(bristle, 1.8, 0.2, 0.58, 0.04, 0.22, 0.04);
    addBox(handle, 1.58, 0.46, 0.7, 0.22, 0.04, 0.16);

    addBox(steelDark, 3.7, 0.02, 0.5, 0.62, 0.05, 0.9);
    addBox(mudDark, 3.78, 0.05, 0.58, 0.46, 0.03, 0.74);
    for (let i = 0; i < 6; i += 1) {
      addBox(steel, 3.76, 0.09, 0.58 + i * 0.13, 0.5, 0.02, 0.035);
    }
    addBox(steelDark, 3.74, 0.09, 0.52, 0.04, 0.04, 0.86);
    addBox(steelDark, 4.22, 0.09, 0.52, 0.04, 0.04, 0.86);
    addBox(water, 3.8, 0.07, 0.6, 0.42, 0.025, 0.7);

    return group;
  },
};
