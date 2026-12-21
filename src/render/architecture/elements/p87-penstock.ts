import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const box = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  tile = 2,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p87-penstock',
  name: 'Penstock',
  place: 'Bratsk dam',
  footprint: { w: 22, d: 16 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p87-penstock';

    const concrete = lib.standard('concrete', { tint: '#8a8d86', roughness: 0.93 });
    const fresh = lib.standard('concrete', { tint: '#5e6560', roughness: 0.9 });
    const joint = lib.color('#3c423e', { roughness: 0.98, metalness: 0 });
    const seep = lib.standard('concrete', { tint: '#1c2622', roughness: 1 });
    const steel = lib.color('#7d8380', { roughness: 0.46, metalness: 0.74 });
    const steelDark = lib.color('#4e5554', { roughness: 0.5, metalness: 0.68 });
    const rust = lib.color('#8a4c30', { roughness: 0.72, metalness: 0.38 });
    const dark = lib.color('#121412', { roughness: 0.92, metalness: 0 });
    const yellow = lib.color('#d2ae3a', { roughness: 0.55, metalness: 0.08 });
    const ink = lib.color('#161616', { roughness: 0.7, metalness: 0.05 });

    const face = new THREE.Group();
    face.position.set(11, 6.03, 6.2);
    face.rotation.x = -0.46;
    group.add(face);

    box(lib, face, concrete, 14, 12.2, 2.1, -7, -6.1, -1.05);
    for (let i = -2; i <= 2; i += 1) {
      box(lib, face, i > 0 ? fresh : joint, 14.08, 0.11, 0.16, -7.04, i * 2.25 - 0.05, 1.02, 1);
    }
    box(lib, face, seep, 0.7, 4.6, 0.05, -1.5, -5.4, 1.08, 1);

    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.55, 1.55, 10.5, 22)), steel);
    pipe.position.set(0.1, 0.2, 2.78);
    face.add(pipe);

    const ringGeo = lib.track(new THREE.CylinderGeometry(1.73, 1.73, 0.16, 20));
    for (const y of [-3.9, -2.2, -0.4, 1.4, 3.1, 4.6]) {
      const ring = new THREE.Mesh(ringGeo, steelDark);
      ring.position.set(0.1, y, 2.78);
      face.add(ring);
    }

    const rustBand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.64, 1.64, 0.85, 20)), rust);
    rustBand.position.set(0.1, -4.15, 2.78);
    face.add(rustBand);

    const sleeve = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.8, 1.8, 0.42, 20)), steel);
    sleeve.position.set(0.1, 1.15, 2.78);
    face.add(sleeve);

    const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.95, 1.95, 0.32, 20)), concrete);
    collar.position.set(0.1, -4.55, 2.78);
    face.add(collar);

    box(lib, face, dark, 3.7, 2.35, 3.15, -1.75, -7.2, 0.95);
    box(lib, face, fresh, 0.48, 2.85, 2.4, -2.15, -7.1, 0.95);
    box(lib, face, fresh, 0.48, 2.85, 2.4, 1.72, -7.1, 0.95);
    box(lib, face, fresh, 4.4, 0.4, 2.2, -2.15, -7.15, 0.95);
    box(lib, face, fresh, 4.4, 2.05, 3.3, -2.1, 4.15, 0.85);

    for (const y of [-3.3, -0.7, 2.15]) {
      box(lib, face, concrete, 2.7, 0.62, 1.2, -1.25, y, 1.02, 1.2);
    }

    box(lib, face, yellow, 0.04, 1.02, 0.76, 1.7, 1.08, 2.4, 0.4);
    box(lib, face, ink, 0.02, 0.74, 0.07, 1.76, 1.18, 2.95, 0.2);
    box(lib, face, ink, 0.02, 0.07, 0.46, 1.76, 1.5, 2.52, 0.2);
    box(lib, face, ink, 0.02, 0.36, 0.07, 1.76, 1.55, 2.5, 0.2);

    box(lib, face, dark, 0.9, 2.02, 0.08, 4.6, -4.4, 1.08, 0.4);
    box(lib, face, steelDark, 0.08, 1.05, 0.08, 5.65, -4.35, 1.12, 0.3);
    box(lib, face, joint, 0.08, 0.08, 0.35, 4.55, -2.32, 1.12, 0.3);

    return group;
  },
};
