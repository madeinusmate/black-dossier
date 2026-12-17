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
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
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

const addRail = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  z: number,
  x1: number,
  y: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(x1 - x0, 0.11, 0.07)), mat);
  mesh.position.set((x0 + x1) / 2, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const clump = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
  h: number,
): void => {
  addBox(lib, parent, mat, x, 0.06, z, 0.05, h, 0.04);
  addBox(lib, parent, mat, x + 0.08, 0.06, z + 0.06, 0.035, h * 0.65, 0.03);
};

export const element: ArchitectureElement = {
  id: 'p432-turntable',
  name: 'Turntable',
  place: 'Chop gauge yard',
  footprint: { w: 18, d: 18 },
  build: (lib) => {
    const root = new THREE.Group();
    const cinder = lib.standard('dirt', { tint: '#3c3a36', roughness: 0.98 });
    const stone = lib.standard('concrete', { tint: '#7a756c', roughness: 0.92 });
    const stoneDark = lib.standard('concrete', { tint: '#5c5954', roughness: 0.94 });
    const sleeperMat = lib.standard('planks', { tint: '#2c2418', roughness: 0.94 });
    const grass = lib.standard('grass', { tint: '#6a7438', roughness: 0.96 });
    const weed = lib.standard('foliage', { tint: '#5e6834', roughness: 0.97 });
    const railMat = lib.color('#6b3e2e', { roughness: 0.72, metalness: 0.42 });
    const steel = lib.color('#5c6166', { roughness: 0.42, metalness: 0.62 });
    const pit = lib.color('#1a1816', { roughness: 0.96 });
    const dust = lib.standard('dirt', { tint: '#8a7a62', roughness: 1 });

    const cx = 9;
    const cz = 9;
    const zL = 8.35;
    const zR = 9.65;
    const railY = 0.22;

    addBox(lib, root, cinder, 0, 0, 0, 18, 0.06, 18, 1.8);
    addBox(lib, root, dust, 0.4, 0.06, 4.2, 1.6, 0.012, 1.1);
    const floor = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(5.55, 5.55, 0.05, 40)), pit);
    floor.position.set(cx, 0.09, cz);
    floor.receiveShadow = true;
    root.add(floor);

    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      if (Math.abs(Math.sin(a)) < 0.28) continue;
      const r = 6.0;
      const mesh = new THREE.Mesh(
        lib.track(worldUvBox(0.58, 0.5, 0.74, 0.55)),
        i % 3 === 0 ? stoneDark : stone,
      );
      mesh.position.set(cx + Math.cos(a) * r, 0.32, cz + Math.sin(a) * r);
      mesh.rotation.y = a;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    }

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      if (Math.abs(Math.sin(a)) < 0.45) continue;
      const r = 3.9;
      const patch = new THREE.Mesh(lib.track(worldUvBox(1.15, 0.045, 0.72, 0.7)), grass);
      patch.position.set(cx + Math.cos(a) * r, 0.14, cz + Math.sin(a) * r);
      patch.rotation.y = a;
      patch.receiveShadow = true;
      root.add(patch);
    }
    clump(lib, root, weed, 6.4, 6.6, 0.26);
    clump(lib, root, weed, 11.6, 6.3, 0.32);
    clump(lib, root, weed, 6.8, 12.1, 0.28);
    clump(lib, root, weed, 12.0, 11.7, 0.24);
    clump(lib, root, weed, 9.1, 12.6, 0.3);

    addBox(lib, root, steel, 3.5, 0.08, 8.12, 11.0, 0.1, 0.12);
    addBox(lib, root, steel, 3.5, 0.08, 9.76, 11.0, 0.1, 0.12);
    for (let x = 4.0; x < 14.2; x += 1.15) {
      addBox(lib, root, steel, x, 0.12, 8.05, 0.1, 0.06, 1.9);
    }
    addCyl(lib, root, steel, cx, 0.16, cz, 0.28, 0.16, 12, 'y');
    addRail(lib, root, railMat, 3.55, zL, 14.45, railY);
    addRail(lib, root, railMat, 3.55, zR, 14.45, railY);

    for (let x = 0.35; x < 2.3; x += 0.65) {
      addBox(lib, root, sleeperMat, x, 0.06, 7.85, 0.2, 0.1, 2.3, 1);
    }
    for (let x = 15.7; x < 17.5; x += 0.65) {
      addBox(lib, root, sleeperMat, x, 0.06, 7.85, 0.2, 0.1, 2.3, 1);
    }
    addRail(lib, root, railMat, 0.25, zL, 2.45, railY);
    addRail(lib, root, railMat, 0.25, zR, 2.45, railY);
    addRail(lib, root, railMat, 15.55, zL, 17.75, railY);
    addRail(lib, root, railMat, 15.55, zR, 17.75, railY);

    addBox(lib, root, steel, 14.35, 0.26, 8.9, 1.15, 0.08, 0.1);
    addBox(lib, root, steel, 14.55, 0.3, 8.82, 0.08, 0.55, 0.08);
    addBox(lib, root, stoneDark, 15.35, 0.2, 8.7, 0.35, 0.22, 0.5, 0.4);
    addBox(lib, root, steel, 15.42, 0.28, 8.88, 0.16, 0.08, 0.14);

    clump(lib, root, weed, 0.4, 6.2, 0.34);
    clump(lib, root, weed, 16.8, 12.4, 0.4);
    clump(lib, root, weed, 1.2, 14.6, 0.28);
    return root;
  },
};
