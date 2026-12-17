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
  tile = 0.35,
): void => {
  if (w < 0.008 || h < 0.008 || d < 0.008) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addRod = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  radius: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 5)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p250-incense-coil',
  name: 'Incense coil',
  place: 'Hong Kong harbour',
  footprint: { w: 4.2, d: 3.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5b615e', roughness: 0.48, metalness: 0.06 });
    const tile = lib.standard('roof_tiles', { tint: '#8d4030', roughness: 0.82 });
    const red = lib.color('#8e2424', { roughness: 0.48 });
    const gold = lib.color('#d4b15e', { roughness: 0.3, metalness: 0.68 });
    const brass = lib.color('#b08a3e', { roughness: 0.28, metalness: 0.74 });
    const incense = lib.color('#6b4630', { roughness: 0.88 });
    const ash = lib.color('#b7b2a8', { roughness: 0.96 });
    const bamboo = lib.standard('planks', { tint: '#c9a25a', roughness: 0.8 });

    addBox(lib, group, concrete, 0.2, 0, 1.55, 3.8, 0.04, 1.5, 0.5);
    addBox(lib, group, red, 0.15, 2.72, 0.4, 3.9, 0.18, 0.24, 0.3);
    addBox(lib, group, gold, 0.15, 2.66, 0.36, 3.9, 0.05, 0.08, 0.12);
    for (let i = 0; i < 5; i++) {
      addBox(lib, group, tile, 0.1, 2.9 + i * 0.09, 0.28 + i * 0.32, 4.0, 0.08, 0.46, 0.35);
    }
    for (let i = 0; i < 7; i++) addBox(lib, group, red, 0.35 + i * 0.52, 2.9, 0.55, 0.08, 0.16, 1.5, 0.2);

    const cx = 2.1;
    const cz = 1.35;
    for (let i = 0; i < 6; i++) {
      const radius = 0.72 - i * 0.1;
      const geo = lib.track(new THREE.TorusGeometry(radius, 0.028, 6, 22, Math.PI * 1.6));
      geo.rotateX(Math.PI / 2);
      const coil = new THREE.Mesh(geo, incense);
      coil.position.set(cx, 2.15 - i * 0.018, cz);
      coil.rotation.y = i * 0.72;
      group.add(coil);
    }
    addRod(lib, group, gold, cx, 2.72, 0.62, cx, 2.2, cz, 0.008);
    addRod(lib, group, bamboo, cx - 0.15, 2.7, 0.7, cx - 0.1, 2.18, cz, 0.006);
    addRod(lib, group, bamboo, cx + 0.15, 2.7, 0.7, cx + 0.1, 2.18, cz, 0.006);

    const stand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.12, 0.7, 8)), red);
    stand.position.set(cx, 0.35, cz);
    group.add(stand);
    const bowl = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.2, 0.12, 12)), brass);
    bowl.position.set(cx, 0.76, cz);
    group.add(bowl);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.26, 0.018, 6, 14)), gold);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(cx, 0.82, cz);
    group.add(rim);
    const cone = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.16, 0.42, 8)), ash);
    cone.position.set(cx, 1.02, cz);
    group.add(cone);
    addBox(lib, group, ash, cx - 0.05, 0.84, cz - 0.02, 0.1, 0.04, 0.08, 0.08);

    return group;
  },
};
