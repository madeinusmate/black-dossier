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
  id: 'p534-star-jeep',
  name: 'Star jeep',
  place: 'Panmunjom',
  footprint: { w: 4.9, d: 2.5 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#c8c2b4', roughness: 0.97 });
    const mud = lib.standard('dirt', { tint: '#5a4030', roughness: 1 });
    const mudWet = lib.color('#3e2e22', { roughness: 0.95 });
    const olive = lib.standard('corrugated', { tint: '#4a5328', roughness: 0.7, metalness: 0.2 });
    const canvas = lib.color('#6a7344', { roughness: 0.92 });
    const rubber = lib.color('#1c1c1c', { roughness: 0.9 });
    const white = lib.color('#f7f7f4', { roughness: 0.45 });
    const steel = lib.color('#8d9296', { roughness: 0.4, metalness: 0.65 });
    const axleY = 0.32;

    addBox(lib, root, gravel, 0, 0, 0, 4.9, 0.03, 2.5, 0.7);
    addBox(lib, root, mud, 0.7, 0.03, 0.35, 3.5, 0.025, 1.85, 0.45);

    const wheel = (x: number, z: number) => {
      addCyl(lib, root, rubber, x, axleY, z, 0.32, 0.18, 10, 'z');
      addCyl(lib, root, steel, x, axleY, z, 0.08, 0.2, 8, 'z');
      addBox(lib, root, mud, x - 0.36, 0.08, z - 0.16, 0.72, 0.24, 0.32, 0.2);
      addBox(lib, root, olive, x - 0.34, 0.46, z - 0.18, 0.68, 0.22, 0.36, 0.22);
      addBox(lib, root, mudWet, x - 0.22, 0.03, z - 0.2, 0.44, 0.02, 0.4, 0.2);
    };
    wheel(1.28, 0.58);
    wheel(1.28, 1.92);
    wheel(3.5, 0.58);
    wheel(3.5, 1.92);
    addCyl(lib, root, steel, 1.28, axleY, 1.25, 0.025, 1.15, 6, 'z');
    addCyl(lib, root, steel, 3.5, axleY, 1.25, 0.025, 1.15, 6, 'z');

    addBox(lib, root, mud, 1.0, 0.12, 0.74, 2.6, 0.2, 0.98, 0.35);
    addBox(lib, root, mudWet, 0.82, 0.02, 0.42, 0.08, 0.3, 0.32, 0.15);
    addBox(lib, root, mudWet, 0.82, 0.02, 1.76, 0.08, 0.3, 0.32, 0.15);
    addBox(lib, root, mudWet, 3.15, 0.16, 0.4, 0.55, 0.16, 0.16, 0.15);
    addBox(lib, root, mudWet, 3.15, 0.16, 1.94, 0.55, 0.16, 0.16, 0.15);

    addBox(lib, root, olive, 0.95, axleY, 0.76, 2.15, 0.06, 0.94, 0.3);
    addBox(lib, root, olive, 1.7, 0.38, 0.74, 1.25, 0.4, 0.07, 0.25);
    addBox(lib, root, olive, 1.7, 0.38, 1.66, 1.25, 0.4, 0.07, 0.25);
    addBox(lib, root, olive, 0.9, 0.38, 0.74, 0.08, 0.52, 0.98, 0.25);
    addBox(lib, root, olive, 2.9, 0.7, 0.72, 1.22, 0.08, 1.02, 0.3);
    addBox(lib, root, olive, 4.05, 0.4, 0.8, 0.05, 0.28, 0.86, 0.15);
    addBox(lib, root, steel, 4.18, 0.22, 0.64, 0.12, 0.12, 1.18, 0.2);
    addCyl(lib, root, steel, 4.16, 0.5, 0.86, 0.07, 0.06, 8, 'x');
    addCyl(lib, root, steel, 4.16, 0.5, 1.6, 0.07, 0.06, 8, 'x');

    const star = new THREE.Group();
    star.position.set(3.45, 0.792, 1.23);
    const arms: Array<[number, number]> = [
      [0.48, 0],
      [0.48, Math.PI / 2],
      [0.36, Math.PI / 4],
      [0.36, -Math.PI / 4],
    ];
    for (const [len, rot] of arms) {
      const arm = new THREE.Mesh(lib.track(worldUvBox(len, 0.016, 0.075, 0.08)), white);
      arm.rotation.y = rot;
      arm.castShadow = true;
      star.add(arm);
    }
    root.add(star);

    addBox(lib, root, canvas, 0.95, 1.18, 0.68, 1.8, 0.05, 1.1, 0.4);
    addBox(lib, root, canvas, 0.98, 0.84, 0.68, 1.7, 0.34, 0.03, 0.35);
    addBox(lib, root, canvas, 0.98, 0.84, 1.75, 1.7, 0.34, 0.03, 0.35);
    addBox(lib, root, canvas, 0.95, 0.78, 0.7, 0.04, 0.42, 1.06, 0.3);
    addBox(lib, root, canvas, 1.15, 0.42, 0.88, 0.42, 0.07, 0.7, 0.25);

    const screen = new THREE.Group();
    screen.position.set(2.78, 0.78, 1.23);
    screen.rotation.z = 0.3;
    addBox(lib, screen, olive, -0.03, 0, -0.48, 0.05, 0.46, 0.05, 0.15);
    addBox(lib, screen, olive, -0.03, 0, 0.43, 0.05, 0.46, 0.05, 0.15);
    addBox(lib, screen, olive, -0.03, 0.42, -0.48, 0.05, 0.045, 0.96, 0.15);
    root.add(screen);

    const steer = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.12, 0.012, 6, 10)), steel);
    steer.rotation.y = Math.PI / 2;
    steer.position.set(2.4, 0.96, 0.98);
    steer.castShadow = true;
    root.add(steer);

    return root;
  },
};
