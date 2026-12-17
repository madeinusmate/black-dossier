import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.4,
): void => {
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p358-dog-run',
  name: 'Dog run',
  place: 'Bornholmer',
  footprint: { w: 18.2, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const grass = lib.standard('grass', { tint: '#516838', roughness: 0.98 });
    const bare = lib.standard('dirt', { tint: '#6b5438', roughness: 1 });
    const worn = lib.color('#5a4630', { roughness: 1 });
    const concrete = lib.standard('concrete', { tint: '#8d8982', roughness: 0.94 });
    const steel = lib.color('#9aa0a6', { roughness: 0.34, metalness: 0.74 });
    const chainMat = lib.color('#6e7478', { roughness: 0.4, metalness: 0.68 });
    const bowlMat = lib.color('#c5c9cc', { roughness: 0.26, metalness: 0.8 });
    const water = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#6a8490',
        roughness: 0.12,
        metalness: 0.18,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );

    addBox(lib, group, grass, 0, 0, 0, 18.2, 0.04, 4.8, 0.8);
    addBox(lib, group, bare, 0.4, 0.035, 1.2, 17.4, 0.025, 2.35, 0.7);
    addBox(lib, group, worn, 1.1, 0.055, 1.85, 15.2, 0.012, 0.95, 0.55);
    addBox(lib, group, worn, 3.4, 0.06, 1.55, 4.2, 0.01, 0.7, 0.4);
    addBox(lib, group, worn, 10.2, 0.058, 2.35, 3.6, 0.01, 0.55, 0.4);

    const postX = [1.15, 8.6, 16.25];
    for (const x of postX) {
      addBox(lib, group, concrete, x - 0.1, 0.03, 2.05, 0.36, 0.1, 0.36, 0.3);
      addBox(lib, group, steel, x, 0.12, 2.16, 0.1, 1.7, 0.1, 0.2);
      addBox(lib, group, steel, x - 0.04, 1.72, 2.12, 0.18, 0.06, 0.18, 0.12);
    }
    addBox(lib, group, steel, 1.2, 1.74, 2.2, 15.1, 0.028, 0.028, 0.2);

    const linkGeo = lib.track(new THREE.TorusGeometry(0.038, 0.008, 5, 8));
    for (let i = 0; i < 30; i++) {
      const link = new THREE.Mesh(linkGeo, chainMat);
      link.position.set(6.45, 1.66 - i * 0.052, 2.22);
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }
    for (let i = 0; i < 6; i++) {
      const link = new THREE.Mesh(linkGeo, chainMat);
      link.position.set(6.35 + i * 0.07, 0.08, 2.35 + (i % 3) * 0.05);
      link.rotation.x = Math.PI / 2;
      link.rotation.z = i * 0.4;
      group.add(link);
    }
    const clip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.045, 0.01, 6, 10)), steel);
    clip.position.set(6.45, 1.7, 2.22);
    clip.rotation.x = Math.PI / 2;
    group.add(clip);

    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.11, 0.07, 14)), bowlMat);
    bowl.position.set(4.15, 0.09, 3.05);
    group.add(bowl);
    const fill = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12)), water);
    fill.position.set(4.15, 0.11, 3.05);
    group.add(fill);

    return group;
  },
};
