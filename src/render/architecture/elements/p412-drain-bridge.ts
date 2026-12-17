import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p412-drain-bridge',
  name: 'Drain bridge',
  place: 'Vienna canal',
  footprint: { w: 3.4, d: 2.6 },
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
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const granite = lib.color('#8a847b', { roughness: 0.9 });
    const granitePale = lib.color('#b1a89b', { roughness: 0.84 });
    const graniteDark = lib.color('#5e5953', { roughness: 0.94 });
    const worn = lib.color('#7a6554', { roughness: 0.88 });
    const street = lib.color('#6a655e', { roughness: 0.95 });
    const slot = lib.color('#0c0e10', { roughness: 0.72 });
    const wet = lib.color('#1a2226', { roughness: 0.1, metalness: 0.35 });
    const stain = lib.color('#6e4a32', { roughness: 0.7, metalness: 0.2 });

    addBox(street, 0.02, 0, 0.02, 1.28, 0.16, 2.56);
    addBox(street, 2.1, 0, 0.02, 1.26, 0.16, 2.56);
    addBox(graniteDark, 0.08, 0.16, 0.08, 1.16, 0.035, 0.7);
    addBox(granite, 0.15, 0.16, 0.86, 1.05, 0.04, 0.72);
    addBox(granitePale, 0.1, 0.16, 1.66, 1.12, 0.03, 0.78);
    addBox(granite, 2.18, 0.16, 0.12, 1.08, 0.04, 0.8);
    addBox(graniteDark, 2.22, 0.16, 1.02, 1.02, 0.032, 0.66);
    addBox(granitePale, 2.16, 0.16, 1.76, 1.1, 0.038, 0.7);

    addBox(graniteDark, 1.28, 0, 0.02, 0.1, 0.14, 2.56);
    addBox(graniteDark, 2.02, 0, 0.02, 0.1, 0.14, 2.56);
    addBox(wet, 1.4, 0, 0.08, 0.6, 0.045, 2.44);
    addBox(slot, 1.48, 0.04, 0.72, 0.46, 0.145, 1.16);
    addBox(wet, 1.52, 0.045, 0.2, 0.36, 0.012, 0.4);
    addBox(wet, 1.52, 0.045, 2.0, 0.36, 0.012, 0.42);

    addBox(granite, 1.22, 0.08, 0.68, 0.22, 0.12, 1.22);
    addBox(graniteDark, 1.96, 0.08, 0.68, 0.22, 0.12, 1.22);
    addBox(granitePale, 1.12, 0.18, 0.66, 1.18, 0.14, 0.36);
    addBox(worn, 1.16, 0.18, 1.04, 1.08, 0.11, 0.34);
    addBox(granite, 1.1, 0.18, 1.4, 1.22, 0.15, 0.4);
    addBox(graniteDark, 1.2, 0.18, 1.82, 1.02, 0.12, 0.22);
    addBox(stain, 1.18, 0.29, 0.7, 0.28, 0.02, 0.22);
    addBox(stain, 1.9, 0.28, 1.55, 0.24, 0.018, 0.18);
    addBox(granitePale, 1.55, 0.3, 1.18, 0.28, 0.045, 0.22);

    addBox(graniteDark, 1.18, 0.3, 0.58, 1.08, 0.1, 0.12);
    addBox(graniteDark, 1.2, 0.3, 1.9, 1.02, 0.09, 0.12);
    addBox(worn, 1.08, 0.3, 0.62, 0.14, 0.08, 1.28);
    addBox(granite, 2.18, 0.3, 0.64, 0.12, 0.07, 1.22);
    addBox(granitePale, 1.48, 0.32, 0.56, 0.22, 0.06, 0.1);
    addBox(graniteDark, 0.4, 0.16, 1.2, 0.55, 0.025, 0.08);
    addBox(graniteDark, 2.45, 0.16, 1.15, 0.6, 0.02, 0.07);

    return group;
  },
};
