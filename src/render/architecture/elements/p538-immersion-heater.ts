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
  tile = 0.22,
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
  id: 'p538-immersion-heater',
  name: 'Immersion heater',
  place: 'Panmunjom',
  footprint: { w: 2.2, d: 1.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#c8c2b4', roughness: 0.97 });
    const mud = lib.standard('dirt', { tint: '#4a3828', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6b5340', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#3e2e22', roughness: 0.94 });
    const soot = lib.color('#1c1b19', { roughness: 0.88 });
    const sootLip = lib.color('#2a2724', { roughness: 0.8 });
    const brass = lib.color('#c4a15a', { roughness: 0.32, metalness: 0.65 });
    const tin = lib.color('#c5c6c2', { roughness: 0.35, metalness: 0.55 });
    const fire = lib.color('#ff6a1a', { roughness: 0.5, emissive: '#ff4a00', emissiveIntensity: 0.85 });

    addBox(lib, root, gravel, 0, 0, 0, 2.2, 0.03, 1.8, 0.5);
    addBox(lib, root, mud, 0.4, 0.03, 0.35, 1.3, 0.02, 0.95, 0.3);

    addBox(lib, root, timber, 0.32, 0, 0.38, 1.4, 0.08, 0.7, 0.25);
    addBox(lib, root, timberDark, 0.32, 0.08, 0.38, 0.08, 0.28, 0.7, 0.18);
    addBox(lib, root, timberDark, 1.64, 0.08, 0.38, 0.08, 0.28, 0.7, 0.18);
    addBox(lib, root, timber, 0.4, 0.28, 0.42, 1.24, 0.06, 0.62, 0.22);
    addBox(lib, root, timberDark, 0.48, 0.16, 0.48, 1.08, 0.12, 0.06, 0.15);
    addBox(lib, root, soot, 0.55, 0.34, 0.55, 0.35, 0.015, 0.28, 0.1);

    addCyl(lib, root, soot, 0.78, 0.55, 0.72, 0.16, 0.42, 10, 'y');
    addCyl(lib, root, sootLip, 0.78, 0.75, 0.72, 0.165, 0.04, 10, 'y');
    const glow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), fire);
    glow.position.set(0.78, 0.7, 0.72);
    root.add(glow);
    const coal = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.04, 6, 5)), fire);
    coal.position.set(0.74, 0.7, 0.76);
    root.add(coal);

    const arc = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.012, 6, 14, Math.PI * 1.15)), brass);
    arc.position.set(1.05, 0.92, 0.72);
    arc.rotation.y = Math.PI / 2;
    arc.rotation.z = 0.4;
    arc.castShadow = true;
    root.add(arc);

    addCyl(lib, root, tin, 1.42, 0.42, 0.7, 0.065, 0.11, 10, 'y');
    addCyl(lib, root, tin, 1.42, 0.48, 0.7, 0.07, 0.015, 10, 'y');
    const handle = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.045, 0.008, 5, 8, Math.PI)), tin);
    handle.position.set(1.5, 0.44, 0.7);
    handle.rotation.y = Math.PI / 2;
    handle.castShadow = true;
    root.add(handle);

    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.007, 5, 8)), brass);
      ring.position.set(1.42, 0.4 + i * 0.035, 0.7);
      ring.rotation.x = Math.PI / 2;
      ring.castShadow = true;
      root.add(ring);
    }

    return root;
  },
};
