import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile = 0.2,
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
  axis: 'x' | 'y' | 'z',
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p539-jerry-row',
  name: 'Jerry row',
  place: 'Panmunjom',
  footprint: { w: 3.3, d: 1.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#d0cbbd', roughness: 0.96 });
    const green = lib.standard('corrugated', { tint: '#3e4c2a', roughness: 0.62, metalness: 0.22 });
    const greenDark = lib.color('#2c3820', { roughness: 0.7, metalness: 0.15 });
    const ridge = lib.color('#4d5c34', { roughness: 0.55, metalness: 0.2 });
    const dab = lib.color('#c6b48a', { roughness: 0.8 });
    const dabDark = lib.color('#6a7848', { roughness: 0.75 });
    const cap = lib.color('#1e1e1c', { roughness: 0.5 });
    const tin = lib.color('#b7b8b0', { roughness: 0.35, metalness: 0.5 });
    const wet = lib.color('#3a2e22', { roughness: 0.55 });

    addBox(lib, root, gravel, 0, 0, 0, 3.3, 0.03, 1.5, 0.5);

    const cross = (cx: number, cy: number, cz: number) => {
      const a = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.012, 0.008, 0.05)), ridge);
      a.position.set(cx, cy, cz);
      a.rotation.z = 0.75;
      a.castShadow = true;
      root.add(a);
      const b = new THREE.Mesh(lib.track(worldUvBox(0.16, 0.012, 0.008, 0.05)), ridge);
      b.position.set(cx, cy, cz);
      b.rotation.z = -0.75;
      b.castShadow = true;
      root.add(b);
    };

    for (let i = 0; i < 5; i++) {
      const x = 0.22 + i * 0.58;
      const z = 0.38;
      const open = i === 2;
      addBox(lib, root, green, x, 0.03, z, 0.32, 0.44, 0.18, 0.18);
      addBox(lib, root, greenDark, x + 0.02, 0.1, z + 0.175, 0.015, 0.28, 0.012, 0.08);
      addBox(lib, root, greenDark, x + 0.15, 0.1, z + 0.175, 0.015, 0.28, 0.012, 0.08);
      addBox(lib, root, greenDark, x + 0.28, 0.1, z + 0.175, 0.015, 0.28, 0.012, 0.08);
      cross(x + 0.16, 0.26, z + 0.19);
      addBox(lib, root, greenDark, x + 0.08, 0.44, z + 0.04, 0.03, 0.08, 0.03, 0.08);
      addBox(lib, root, greenDark, x + 0.21, 0.44, z + 0.04, 0.03, 0.08, 0.03, 0.08);
      addBox(lib, root, greenDark, x + 0.08, 0.5, z + 0.04, 0.16, 0.03, 0.03, 0.08);
      if (open) {
        addCyl(lib, root, cap, x + 0.16, 0.48, z + 0.1, 0.035, 0.03, 8, 'y');
        addCyl(lib, root, tin, x + 0.16, 0.4, z + 0.28, 0.02, 0.16, 6, 'z');
        addBox(lib, root, cap, x + 0.42, 0.03, z + 0.05, 0.07, 0.025, 0.07, 0.08);
      } else {
        addCyl(lib, root, cap, x + 0.16, 0.5, z + 0.1, 0.028, 0.03, 8, 'y');
      }
    }

    addBox(lib, root, dab, 0.28, 0.22, 0.57, 0.05, 0.04, 0.012, 0.05);
    addBox(lib, root, dabDark, 0.36, 0.3, 0.57, 0.035, 0.03, 0.01, 0.05);
    addBox(lib, root, dab, 2.15, 0.18, 0.57, 0.045, 0.035, 0.012, 0.05);
    addBox(lib, root, dab, 2.7, 0.28, 0.56, 0.04, 0.05, 0.012, 0.05);
    addBox(lib, root, dabDark, 1.05, 0.16, 0.57, 0.04, 0.028, 0.01, 0.05);

    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.016, 6, 12)), wet);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.54, 0.04, 0.72);
    ring.receiveShadow = true;
    root.add(ring);

    return root;
  },
};
