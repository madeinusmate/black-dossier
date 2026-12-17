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
  tile = 0.45,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addCyl = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  seg = 8,
): void => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
  mesh.position.set(x, y + h / 2, z);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p238-shelter-boats',
  name: 'Shelter boats',
  place: 'Hong Kong harbour',
  footprint: { w: 11.4, d: 7.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const green = lib.color('#2f6a52', { roughness: 0.72, metalness: 0.08 });
    const blue = lib.color('#2a4f72', { roughness: 0.7, metalness: 0.1 });
    const red = lib.color('#8a4030', { roughness: 0.74, metalness: 0.12 });
    const bamboo = lib.standard('planks', { tint: '#c6a25e', roughness: 0.86 });
    const clothA = lib.color('#e0d2b0', { roughness: 0.9 });
    const clothB = lib.color('#6e98a4', { roughness: 0.88 });
    const clothC = lib.color('#c4b49a', { roughness: 0.9 });
    const rubber = lib.color('#1a1a1a', { roughness: 0.85 });
    const rust = lib.standard('brick', { tint: '#8a4a32', roughness: 0.76, metalness: 0.35 });
    const zinc = lib.standard('corrugated', { tint: '#9aa09a', roughness: 0.5, metalness: 0.5 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#16362f',
      roughness: 0.16,
      metalness: 0.22,
      transparent: true,
      opacity: 0.92,
    }));

    const harbour = new THREE.Mesh(lib.track(worldUvPlane(11.0, 7.2, 1.4)), water);
    harbour.rotation.x = -Math.PI / 2;
    harbour.position.set(5.7, 0.2, 3.8);
    group.add(harbour);

    const hull = (
      x: number,
      z: number,
      len: number,
      beam: number,
      body: THREE.Material,
      cloth: THREE.Material,
      tires: number,
      cabin: number,
      pipe: boolean,
      awningY: number,
    ): void => {
      addBox(lib, group, body, x + len * 0.06, 0.02, z + beam * 0.16, len * 0.72, 0.32, beam * 0.68);
      addBox(lib, group, body, x + len * 0.62, 0.1, z + beam * 0.3, len * 0.32, 0.24, beam * 0.4);
      addBox(lib, group, body, x, 0.18, z + 0.1, len * 0.88, 0.28, 0.08);
      addBox(lib, group, body, x, 0.18, z + beam - 0.18, len * 0.88, 0.28, 0.08);
      addBox(lib, group, bamboo, x + len * 0.16, 0.46, z + 0.22, len * 0.52, 0.045, beam - 0.44);
      if (cabin > 0) addBox(lib, group, zinc, x + len * 0.22, 0.5, z + beam * 0.32, len * 0.28, cabin, beam * 0.36, 0.3);
      addBox(lib, group, bamboo, x + len * 0.24, 0.5, z + 0.32, 0.05, awningY, 0.05);
      addBox(lib, group, bamboo, x + len * 0.62, 0.5, z + beam - 0.38, 0.05, awningY, 0.05);
      addBox(lib, group, cloth, x + len * 0.18, 0.5 + awningY, z + 0.26, len * 0.5, 0.03, beam - 0.52);
      for (let t = 0; t < tires; t++) {
        const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10)), rubber);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(x + len * (0.22 + t * 0.2), 0.3, z + 0.04);
        group.add(tire);
      }
      if (pipe) {
        addCyl(lib, group, rust, x + len * 0.5, 0.52, z + beam * 0.5, 0.045, 0.72, 8);
        addCyl(lib, group, rust, x + len * 0.5, 1.22, z + beam * 0.5, 0.07, 0.05, 8);
      }
    };

    hull(0.45, 0.4, 6.3, 2.05, green, clothA, 3, 0.55, false, 0.7);
    hull(5.55, 2.95, 4.85, 1.7, blue, clothB, 2, 0.28, true, 0.48);
    hull(0.85, 5.2, 3.45, 1.4, red, clothC, 2, 0, false, 0.38);
    addBox(lib, group, bamboo, 1.35, 0.52, 5.55, 0.4, 0.22, 0.32, 0.2);

    return group;
  },
};
