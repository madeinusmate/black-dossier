import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p518-culvert',
  name: 'Culvert',
  place: 'Bratsk dam',
  footprint: { w: 6.4, d: 8.2 },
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
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 12)),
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

    const mud = lib.color('#5a4332', { roughness: 0.98 });
    const mudDark = lib.color('#3e2e22', { roughness: 1 });
    const bank = lib.color('#6a4e38', { roughness: 0.96 });
    const concrete = lib.color('#8c8982', { roughness: 0.9 });
    const concreteDark = lib.color('#6c6962', { roughness: 0.94 });
    const stain = lib.color('#7a6550', { roughness: 0.92 });
    const bore = lib.color('#2a241c', { roughness: 0.85 });
    const water = lib.track(new THREE.MeshStandardMaterial({transparent:true,opacity:0.7,color:'#6a4e32'}));

    addBox(mud, 0, 0, 0, 6.4, 0.05, 8.2);
    addBox(mudDark, 2.2, 0.04, 0.2, 1.9, 0.03, 1.0);
    addBox(concrete, 1.05, 0.05, 2.2, 4.3, 1.8, 0.42);
    addBox(concreteDark, 0.7, 0.05, 2.05, 0.4, 1.35, 1.15);
    addBox(concreteDark, 5.3, 0.05, 2.05, 0.4, 1.35, 1.15);
    addBox(concrete, 2.55, 0.05, 1.15, 1.2, 0.16, 2.6);
    addBox(stain, 1.2, 0.4, 2.55, 0.9, 0.55, 0.08);
    addBox(stain, 4.2, 0.7, 2.55, 0.7, 0.4, 0.08);

    addCyl(concrete, 3.15, 0.64, 2.5, 0.4, 0.4, 2.9, 'z');
    addCyl(bore, 3.15, 0.64, 3.93, 0.26, 0.26, 0.08, 'z');
    addCyl(bore, 3.15, 0.64, 1.08, 0.24, 0.24, 0.06, 'z');

    addBox(water, 2.45, 0.06, 0.25, 1.4, 0.05, 0.85);
    addBox(water, 2.85, 0.22, 3.85, 0.58, 0.05, 0.75);
    addBox(concreteDark, 1.85, 0.05, 3.9, 2.6, 0.05, 0.65);
    addBox(water, 1.55, 0.05, 4.45, 3.3, 0.08, 2.5);
    addBox(bank, 1.15, 0.05, 4.3, 0.4, 0.16, 2.75);
    addBox(bank, 4.85, 0.05, 4.3, 0.45, 0.18, 2.75);
    addBox(bank, 1.5, 0.05, 6.95, 3.4, 0.12, 0.5);
    addBox(mudDark, 2.4, 0.12, 4.7, 1.4, 0.015, 0.9);

    return group;
  },
};
