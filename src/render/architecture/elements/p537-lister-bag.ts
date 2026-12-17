import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox, worldUvPlane } from '../../materials';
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
  tile = 0.25,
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

const addPole = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 1.2, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p537-lister-bag',
  name: 'Lister bag',
  place: 'Panmunjom',
  footprint: { w: 2.6, d: 2.6 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#cfc8b8', roughness: 0.97 });
    const mud = lib.standard('dirt', { tint: '#5a4632', roughness: 1 });
    const timber = lib.standard('planks', { tint: '#6a5038', roughness: 0.9 });
    const canvas = lib.color('#5e663c', { roughness: 0.92 });
    const canvasDark = lib.color('#3f4628', { roughness: 0.94 });
    const brass = lib.color('#b08d45', { roughness: 0.35, metalness: 0.6 });
    const waterMat = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.75, color: '#6a5436' }),
    );
    waterMat.side = THREE.DoubleSide;

    addBox(lib, root, gravel, 0, 0, 0, 2.6, 0.03, 2.6, 0.55);
    addBox(lib, root, mud, 0.7, 0.03, 0.55, 1.15, 0.02, 0.9, 0.3);

    const apex: [number, number, number] = [1.3, 1.72, 1.22];
    const feet: Array<[number, number, number]> = [
      [0.38, 0.06, 0.42],
      [2.22, 0.06, 0.42],
      [1.3, 0.06, 2.15],
    ];
    for (const foot of feet) {
      addPole(lib, root, timber, foot[0], foot[1], foot[2], apex[0], apex[1], apex[2], 0.032);
    }

    addBox(lib, root, canvasDark, 1.22, 1.48, 1.14, 0.16, 0.22, 0.08, 0.12);
    addBox(lib, root, canvas, 0.98, 0.95, 0.98, 0.64, 0.52, 0.4, 0.22);
    addBox(lib, root, canvasDark, 1.02, 0.9, 1.02, 0.56, 0.08, 0.32, 0.15);
    addBox(lib, root, canvas, 1.08, 1.42, 1.08, 0.12, 0.28, 0.05, 0.12);
    addBox(lib, root, canvas, 1.4, 1.42, 1.08, 0.12, 0.28, 0.05, 0.12);

    const taps = [1.12, 1.3, 1.48];
    for (const x of taps) {
      addCyl(lib, root, brass, x, 0.84, 1.18, 0.018, 0.07, 6, 'y');
    }
    addCyl(lib, root, brass, 1.3, 0.78, 1.18, 0.012, 0.05, 6, 'y');
    const drop = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.018, 6, 5)), waterMat);
    drop.position.set(1.3, 0.62, 1.18);
    root.add(drop);
    const dropLow = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.014, 6, 5)), waterMat);
    dropLow.position.set(1.3, 0.42, 1.18);
    root.add(dropLow);

    const puddle = new THREE.Mesh(lib.track(worldUvPlane(0.28, 0.22, 0.15)), waterMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(1.3, 0.045, 1.18);
    puddle.receiveShadow = true;
    root.add(puddle);

    return root;
  },
};
