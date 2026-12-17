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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 7)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p247-rickshaw',
  name: 'Rickshaw',
  place: 'Hong Kong harbour',
  footprint: { w: 4.8, d: 2.05 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#555c59', roughness: 0.5, metalness: 0.06 });
    const bamboo = lib.standard('planks', { tint: '#d2a85a', roughness: 0.78 });
    const wood = lib.standard('planks', { tint: '#6b4a30', roughness: 0.88 });
    const red = lib.color('#b42322', { roughness: 0.42 });
    const gold = lib.color('#d4b15e', { roughness: 0.32, metalness: 0.66 });
    const zinc = lib.color('#c5cbc6', { roughness: 0.3, metalness: 0.7 });
    const hood = lib.track(new THREE.MeshStandardMaterial({
      color: '#141416',
      roughness: 0.78,
      side: THREE.DoubleSide,
    }));
    const cushion = lib.color('#7a1e24', { roughness: 0.72 });

    addBox(lib, group, concrete, 0, 0, 0.15, 4.8, 0.025, 1.75, 0.55);
    addRod(lib, group, bamboo, 0.08, 0.055, 0.48, 2.62, 0.58, 0.52, 0.032);
    addRod(lib, group, bamboo, 0.08, 0.055, 1.52, 2.62, 0.58, 1.48, 0.032);
    addBox(lib, group, bamboo, 0.06, 0.02, 0.46, 0.1, 0.07, 1.08, 0.2);
    addBox(lib, group, wood, 2.35, 0.5, 0.5, 0.85, 0.06, 1.02, 0.3);
    addBox(lib, group, wood, 3.05, 0.56, 0.48, 0.72, 0.1, 1.06, 0.3);
    addBox(lib, group, cushion, 3.08, 0.66, 0.55, 0.62, 0.06, 0.92, 0.2);
    addBox(lib, group, wood, 3.68, 0.66, 0.52, 0.07, 0.48, 0.98, 0.25);
    addBox(lib, group, wood, 2.95, 0.5, 0.46, 0.7, 0.28, 0.06, 0.2);
    addBox(lib, group, wood, 2.95, 0.5, 1.5, 0.7, 0.28, 0.06, 0.2);

    const canopy = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.58, 0.58, 1.02, 16, 1, true, 0, Math.PI)), hood);
    canopy.rotation.z = Math.PI / 2;
    canopy.position.set(3.32, 1.18, 1.0);
    group.add(canopy);
    addBox(lib, group, hood, 2.78, 1.05, 0.46, 0.08, 0.28, 1.08, 0.2);
    addBox(lib, group, hood, 3.7, 0.95, 0.5, 0.06, 0.42, 1.0, 0.2);

    const wheelAt = (z: number): void => {
      const wheel = new THREE.Group();
      wheel.position.set(3.28, 0.52, z);
      const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16)), red);
      tire.rotation.x = Math.PI / 2;
      wheel.add(tire);
      const hubCap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10)), gold);
      hubCap.rotation.x = Math.PI / 2;
      wheel.add(hubCap);
      for (let i = 0; i < 4; i++) {
        const spoke = new THREE.Mesh(lib.track(worldUvBox(0.02, 0.78, 0.02, 0.1)), zinc);
        spoke.rotation.z = (i * Math.PI) / 4;
        wheel.add(spoke);
      }
      group.add(wheel);
    };
    wheelAt(0.34);
    wheelAt(1.7);
    addRod(lib, group, zinc, 3.28, 0.52, 0.4, 3.28, 0.52, 1.64, 0.03);

    const bell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.05, 0.07, 8)), gold);
    bell.position.set(0.72, 0.22, 1.52);
    group.add(bell);
    const clapper = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.012, 6, 6)), zinc);
    clapper.position.set(0.72, 0.18, 1.52);
    group.add(clapper);
    addBox(lib, group, red, 3.15, 0.74, 0.95, 0.18, 0.04, 0.22, 0.1);

    return group;
  },
};
