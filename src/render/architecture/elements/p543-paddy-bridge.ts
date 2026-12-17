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
  tile = 0.4,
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
  id: 'p543-paddy-bridge',
  name: 'Paddy bridge',
  place: 'Panmunjom',
  footprint: { w: 6.6, d: 4.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const mud = lib.standard('dirt', { tint: '#6a5436', roughness: 0.98 });
    const bank = lib.standard('dirt', { tint: '#5c4632', roughness: 1 });
    const plank = lib.color('#aeb2b0', { roughness: 0.78, metalness: 0.05 });
    const rope = lib.color('#c2b48a', { roughness: 0.85 });
    const timber = lib.standard('planks', { tint: '#5c4634', roughness: 0.9 });
    const rice = lib.standard('foliage', { tint: '#8aaa48', roughness: 0.88 });
    const riceDark = lib.standard('foliage', { tint: '#5e7a30', roughness: 0.9 });
    const waterMat = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.75, color: '#6a5436' }),
    );
    waterMat.side = THREE.DoubleSide;

    addBox(lib, root, bank, 0, 0, 0, 6.6, 0.2, 1.15, 0.5);
    addBox(lib, root, mud, 0, 0, 3.2, 6.6, 0.22, 1.6, 0.5);

    const water = new THREE.Mesh(lib.track(worldUvPlane(6.2, 2.45, 0.55)), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(3.3, 0.12, 2.15);
    water.receiveShadow = true;
    root.add(water);

    addBox(lib, root, plank, 2.35, 0.18, 0.4, 0.28, 0.06, 3.45, 0.25);
    addBox(lib, root, plank, 3.2, 0.18, 0.4, 0.28, 0.06, 3.45, 0.25);
    addBox(lib, root, timber, 2.42, 0.24, 0.55, 0.14, 0.03, 0.35, 0.15);
    addBox(lib, root, timber, 3.27, 0.24, 3.35, 0.14, 0.03, 0.3, 0.15);

    addCyl(lib, root, timber, 1.9, 0.5, 0.7, 0.035, 0.85, 6, 'y');
    addCyl(lib, root, timber, 1.9, 0.5, 3.65, 0.035, 0.85, 6, 'y');
    addCyl(lib, root, rope, 1.9, 0.82, 2.15, 0.012, 2.9, 6, 'z');

    for (let i = 0; i < 22; i++) {
      const x = 0.35 + (i % 11) * 0.56;
      const z = 4.05 + Math.floor(i / 11) * 0.28;
      const h = 0.38 + (i % 5) * 0.07;
      const mat = i % 2 === 0 ? rice : riceDark;
      addBox(lib, root, mat, x, 0.22, z, 0.025, h, 0.025, 0.1);
      addBox(lib, root, mat, x + 0.04, 0.22, z + 0.03, 0.02, h * 0.8, 0.02, 0.1);
    }

    return root;
  },
};
