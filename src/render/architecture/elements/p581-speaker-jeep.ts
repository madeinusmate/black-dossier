import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.35,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg: number,
  axis: 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p581-speaker-jeep',
  name: 'Speaker jeep',
  place: 'Cuba cane',
  footprint: { w: 5.8, d: 3.4 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a1432e', roughness: 1 });
    const dust = lib.standard('dirt', { tint: '#c45a3c', roughness: 1 });
    const olive = lib.color('#556035', { roughness: 0.72, metalness: 0.18 });
    const oliveDark = lib.color('#3c4424', { roughness: 0.78, metalness: 0.16 });
    const steel = lib.color('#3a3e36', { roughness: 0.42, metalness: 0.62 });
    const hornMat = lib.color('#c5c8c4', { roughness: 0.4, metalness: 0.58 });
    const tire = lib.color('#1c1c1c', { roughness: 0.92 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#b7c4bc',
        roughness: 0.12,
        metalness: 0.05,
        transparent: true,
        opacity: 0.35,
      }),
    );
    const cable = lib.color('#141414', { roughness: 0.7 });

    addBox(lib, root, earth, 0, 0, 0, 5.8, 0.04, 3.4, 0.8);
    addBox(lib, root, dust, 0.7, 0.04, 0.55, 1.1, 0.02, 2.3, 0.4);
    addBox(lib, root, dust, 3.3, 0.04, 0.45, 1.5, 0.025, 2.5, 0.45);

    addBox(lib, root, oliveDark, 0.85, 0.42, 0.98, 3.45, 0.16, 1.45, 0.4);
    addBox(lib, root, olive, 0.78, 0.58, 1.05, 1.4, 0.4, 1.3, 0.35);
    addBox(lib, root, oliveDark, 2.05, 0.58, 1.0, 0.28, 0.72, 1.4, 0.3);
    addBox(lib, root, olive, 2.28, 0.58, 0.98, 1.85, 0.42, 0.08, 0.3);
    addBox(lib, root, olive, 2.28, 0.58, 2.34, 1.85, 0.42, 0.08, 0.3);
    addBox(lib, root, olive, 4.05, 0.58, 1.0, 0.08, 0.48, 1.4, 0.25);
    addBox(lib, root, dust, 0.78, 0.42, 1.05, 1.4, 0.12, 1.3, 0.3);
    addBox(lib, root, steel, 0.62, 0.4, 1.08, 0.14, 0.14, 1.24, 0.15);
    addBox(lib, root, oliveDark, 0.78, 0.62, 1.4, 0.06, 0.22, 0.6, 0.15);
    addCyl(lib, root, hornMat, 0.84, 0.78, 1.22, 0.07, 0.06, 10, 'z');
    addCyl(lib, root, hornMat, 0.84, 0.78, 2.18, 0.07, 0.06, 10, 'z');
    addBox(lib, root, steel, 2.18, 0.95, 1.08, 0.05, 0.48, 0.05, 0.1);
    addBox(lib, root, steel, 2.18, 0.95, 2.28, 0.05, 0.48, 0.05, 0.1);
    addBox(lib, root, steel, 2.18, 1.38, 1.08, 0.05, 0.05, 1.25, 0.1);
    addBox(lib, root, glass, 2.24, 1.0, 1.15, 0.03, 0.36, 1.1, 0.15);
    addBox(lib, root, oliveDark, 2.55, 0.62, 1.15, 0.42, 0.28, 0.4, 0.25);
    addBox(lib, root, oliveDark, 2.55, 0.62, 1.85, 0.42, 0.28, 0.4, 0.25);
    addBox(lib, root, olive, 3.15, 0.58, 1.15, 0.7, 0.16, 1.1, 0.3);

    addCyl(lib, root, tire, 1.3, 0.36, 0.86, 0.34, 0.18, 12, 'z');
    addCyl(lib, root, tire, 1.3, 0.36, 2.54, 0.34, 0.18, 12, 'z');
    addCyl(lib, root, tire, 3.75, 0.36, 0.86, 0.34, 0.18, 12, 'z');
    addCyl(lib, root, tire, 3.75, 0.36, 2.54, 0.34, 0.18, 12, 'z');

    addBox(lib, root, steel, 3.22, 0.74, 1.18, 0.08, 1.28, 0.08, 0.15);
    addBox(lib, root, steel, 3.22, 0.74, 2.14, 0.08, 1.28, 0.08, 0.15);
    addBox(lib, root, steel, 3.18, 1.94, 1.14, 0.1, 0.08, 1.12, 0.15);
    addBox(lib, root, steel, 2.55, 1.15, 1.18, 0.7, 0.06, 0.06, 0.12);

    const horn = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.48, 1.2, 14)), hornMat);
    horn.rotation.x = Math.PI;
    horn.position.set(3.26, 2.55, 1.7);
    horn.castShadow = true;
    horn.receiveShadow = true;
    root.add(horn);
    addCyl(lib, root, steel, 3.26, 3.12, 1.7, 0.16, 0.06, 12, 'y');

    addBox(lib, root, cable, 3.2, 1.15, 1.12, 0.04, 0.82, 0.04, 0.08);
    addBox(lib, root, cable, 3.2, 1.12, 0.7, 0.04, 0.04, 0.46, 0.08);
    addBox(lib, root, oliveDark, 2.95, 0.5, 0.48, 0.32, 0.22, 0.24, 0.2);
    addBox(lib, root, dust, 3.5, 0.46, 0.95, 0.55, 0.08, 0.12, 0.15);

    return root;
  },
};
