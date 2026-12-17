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
  id: 'p532-name-plates',
  name: 'Name plates',
  place: 'Panmunjom',
  footprint: { w: 6.6, d: 2.7 },
  build: (lib) => {
    const root = new THREE.Group();
    const gravel = lib.standard('cobble', { tint: '#d5d0c4', roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#6b5340', roughness: 0.9 });
    const timberDark = lib.standard('planks', { tint: '#3c2c20', roughness: 0.94 });
    const paper = lib.color('#f3efe4', { roughness: 0.9 });
    const black = lib.color('#161616', { roughness: 0.5 });
    const wood = lib.color('#c4a05a', { roughness: 0.7 });
    const top = 0.76;

    addBox(lib, root, gravel, 0, 0, 0, 6.6, 0.04, 2.7, 0.75);
    addBox(lib, root, timber, 0.35, 0.68, 0.62, 5.9, 0.08, 1.45, 0.45);
    addBox(lib, root, timberDark, 0.35, 0.6, 0.62, 5.9, 0.08, 0.06, 0.25);
    addBox(lib, root, timberDark, 0.35, 0.6, 2.01, 5.9, 0.08, 0.06, 0.25);

    for (const x of [0.55, 3.05, 5.85]) {
      for (const z of [0.78, 1.85]) {
        addBox(lib, root, timberDark, x, 0, z, 0.07, 0.68, 0.07, 0.18);
      }
    }
    addBox(lib, root, timberDark, 0.6, 0.16, 0.8, 5.4, 0.045, 0.045, 0.2);

    for (let i = 0; i < 6; i++) {
      const card = new THREE.Mesh(lib.track(worldUvBox(0.22, 0.12, 0.01, 0.08)), paper);
      card.position.set(0.85 + i * 0.82, top + 0.055, 1.72 + (i === 3 ? 0.03 : 0));
      card.rotation.x = -0.22;
      card.castShadow = true;
      card.receiveShadow = true;
      root.add(card);
    }

    const mic = (x: number, z: number) => {
      addCyl(lib, root, black, x, top + 0.016, z, 0.042, 0.028, 8, 'y');
      addCyl(lib, root, black, x, top + 0.12, z, 0.01, 0.18, 6, 'y');
      addCyl(lib, root, black, x, top + 0.22, z + 0.02, 0.02, 0.08, 8, 'z');
    };
    mic(1.15, 1.15);
    mic(2.55, 1.18);
    mic(3.95, 1.14);
    mic(5.3, 1.17);

    addCyl(lib, root, black, 3.3, top + 0.02, 0.92, 0.011, 5.2, 6, 'x');
    addCyl(lib, root, black, 0.72, 0.42, 0.92, 0.011, 0.72, 6, 'y');

    const pencil = new THREE.Mesh(lib.track(worldUvBox(0.18, 0.012, 0.012, 0.05)), wood);
    pencil.position.set(5.85, top + 0.02, 1.35);
    pencil.rotation.y = 0.45;
    pencil.castShadow = true;
    root.add(pencil);
    const tip = new THREE.Mesh(lib.track(worldUvBox(0.025, 0.01, 0.01, 0.04)), black);
    tip.position.set(5.95, top + 0.02, 1.4);
    tip.rotation.y = 0.45;
    tip.castShadow = true;
    root.add(tip);

    return root;
  },
};
