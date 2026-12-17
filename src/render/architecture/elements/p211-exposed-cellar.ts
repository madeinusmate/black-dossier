import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.55,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p211-exposed-cellar',
  name: 'Exposed cellar',
  place: 'East Berlin',
  footprint: { w: 8.6, d: 7.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#5c4a3a', roughness: 0.98 });
    const brick = lib.standard('brick', { tint: '#a34b3a', roughness: 0.92 });
    const vault = lib.standard('brick', { tint: '#8a3e32', roughness: 0.9 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#24302e',
      roughness: 0.16,
      metalness: 0.1,
      transparent: true,
      opacity: 0.75,
    }));
    const iron = lib.color('#3a342e', { roughness: 0.48, metalness: 0.55 });
    const scrap = lib.standard('plaster', { tint: '#ddd2c0', roughness: 0.94 });
    const weed = lib.standard('foliage', { tint: '#4a6234', roughness: 0.94 });
    const soot = lib.color('#1c1916', { roughness: 1 });

    const rim = new THREE.Mesh(lib.track(worldUvPlane(8.2, 7.0, 1.5)), earth);
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(4.3, 2.15, 3.7);
    group.add(rim);

    addBox(lib, group, brick, 1.15, 0.05, 1.05, 0.32, 2.15, 5.2, 0.6);
    addBox(lib, group, brick, 6.95, 0.05, 1.05, 0.32, 2.15, 5.2, 0.6);
    addBox(lib, group, brick, 1.4, 0.05, 1.05, 5.6, 2.15, 0.28, 0.6);
    addBox(lib, group, brick, 1.4, 0.05, 5.95, 5.6, 2.15, 0.28, 0.6);
    addBox(lib, group, earth, 0.15, 2.05, 0.2, 8.2, 0.2, 0.9, 0.8);
    addBox(lib, group, earth, 0.15, 2.05, 6.2, 8.2, 0.2, 1.0, 0.8);
    addBox(lib, group, earth, 0.15, 2.05, 1.0, 1.05, 0.2, 5.3, 0.8);
    addBox(lib, group, earth, 7.2, 2.05, 1.0, 1.2, 0.2, 5.3, 0.8);

    addBox(lib, group, soot, 1.55, 0.06, 1.45, 5.2, 0.08, 4.35, 0.8);
    addBox(lib, group, water, 1.7, 0.14, 1.6, 2.3, 0.06, 3.9, 0.6);
    addBox(lib, group, brick, 4.15, 0.12, 1.5, 0.22, 1.55, 4.2, 0.4);

    for (let i = 0; i < 4; i++) {
      const arch = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.7, 0.7, 2.3, 10, 1, false, 0, Math.PI)), vault);
      arch.rotation.z = Math.PI / 2;
      arch.rotation.y = Math.PI / 2;
      arch.position.set(2.85, 1.55, 1.85 + i * 1.05);
      group.add(arch);
    }

    addBox(lib, group, iron, 1.6, 1.35, 3.3, 5.1, 0.1, 0.12, 0.25);
    addBox(lib, group, scrap, 5.4, 0.2, 4.6, 0.45, 0.08, 0.35, 0.2);
    addBox(lib, group, scrap, 2.0, 0.18, 2.1, 0.28, 0.05, 0.4, 0.15);
    addBox(lib, group, weed, 6.4, 0.16, 1.7, 0.35, 0.22, 0.2, 0.15);
    addBox(lib, group, weed, 1.7, 2.2, 5.5, 0.4, 0.16, 0.25, 0.15);

    for (let i = 0; i < 6; i++) {
      addBox(lib, group, brick, 6.35, 0.15 + i * 0.28, 5.2 - i * 0.45, 0.7, 0.08, 0.32, 0.25);
    }
    addBox(lib, group, earth, 6.2, 2.1, 2.4, 0.9, 0.12, 3.4, 0.4);

    return group;
  },
};
