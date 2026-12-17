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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p165-cable-drum',
  name: 'Cable drum',
  place: 'Syria pump station',
  footprint: { w: 3.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e3d1b0', roughness: 0.97 });
    const wood = lib.standard('planks', { tint: '#c8b496', roughness: 0.88 });
    const woodDark = lib.color('#8d704c', { roughness: 0.9 });
    const steel = lib.color('#8a8680', { roughness: 0.46, metalness: 0.62 });
    const cable = lib.color('#141210', { roughness: 0.7, metalness: 0.15 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(3.6, 3.4, 1.4)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.9, 0.01, 1.75);
    group.add(ground);
    addBox(lib, group, sand, 1.15, 0, 0.85, 0.7, 0.05, 0.45, 0.4);

    const flangeGeo = lib.track(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 20));
    const near = new THREE.Mesh(flangeGeo, wood);
    near.rotation.x = Math.PI / 2;
    near.position.set(1.55, 0.78, 1.22);
    group.add(near);
    const far = new THREE.Mesh(flangeGeo, wood);
    far.rotation.x = Math.PI / 2;
    far.position.set(1.55, 0.78, 1.98);
    group.add(far);

    const barrel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.4, 0.68, 16)), woodDark);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(1.55, 0.78, 1.6);
    group.add(barrel);

    const bandGeo = lib.track(new THREE.TorusGeometry(0.75, 0.025, 6, 18));
    const bandNear = new THREE.Mesh(bandGeo, steel);
    bandNear.rotation.x = Math.PI / 2;
    bandNear.position.set(1.55, 0.78, 1.22);
    group.add(bandNear);
    const bandFar = new THREE.Mesh(bandGeo, steel);
    bandFar.rotation.x = Math.PI / 2;
    bandFar.position.set(1.55, 0.78, 1.98);
    group.add(bandFar);

    addBox(lib, group, woodDark, 0.88, 0.72, 1.15, 1.34, 0.1, 0.03, 0.35);
    addBox(lib, group, woodDark, 1.48, 0.12, 1.15, 0.12, 1.32, 0.03, 0.3);
    addBox(lib, group, woodDark, 0.95, 0.42, 1.16, 1.2, 0.08, 0.025, 0.25);
    addBox(lib, group, woodDark, 0.95, 1.05, 1.16, 1.2, 0.08, 0.025, 0.25);

    const axle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 8)), steel);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(1.55, 0.78, 1.6);
    group.add(axle);

    addBox(lib, group, steel, 1.51, 0, 1.16, 0.07, 1.62, 0.07, 0.1);

    addBox(lib, group, cable, 1.7, 0.55, 1.7, 0.08, 0.28, 0.08, 0.1);
    addBox(lib, group, cable, 1.75, 0.02, 1.85, 0.7, 0.06, 0.07, 0.1);
    addBox(lib, group, cable, 2.35, 0.02, 2.05, 0.65, 0.055, 0.06, 0.1);
    addBox(lib, group, cable, 2.9, 0.02, 2.35, 0.55, 0.05, 0.06, 0.1);
    addBox(lib, group, cable, 3.3, 0.02, 2.7, 0.28, 0.05, 0.08, 0.08);

    return group;
  },
};
