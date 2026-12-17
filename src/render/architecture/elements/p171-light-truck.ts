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
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p171-light-truck',
  name: 'Light truck',
  place: 'Syria pump station',
  footprint: { w: 6.0, d: 3.3 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e3d1b0', roughness: 0.97 });
    const olive = lib.color('#5e6244', { roughness: 0.78, metalness: 0.12 });
    const oliveDark = lib.color('#3e422e', { roughness: 0.82, metalness: 0.1 });
    const dust = lib.color('#d2c0a0', { roughness: 0.92 });
    const tire = lib.color('#1c1c1a', { roughness: 0.86 });
    const steel = lib.color('#8a8680', { roughness: 0.48, metalness: 0.58 });
    const lamp = lib.color('#2a2c28', { roughness: 0.5, metalness: 0.45 });
    const lens = lib.color('#e6d8b0', { roughness: 0.3, emissive: '#e6c888', emissiveIntensity: 0.25 });
    const cable = lib.color('#161412', { roughness: 0.7 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#9aa494',
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.4,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(5.8, 3.1, 1.5)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(3.0, 0.01, 1.6);
    group.add(ground);

    const tireGeo = lib.track(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12));
    const hubGeo = lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 8));
    const addWheel = (x: number, z: number): void => {
      const wheel = new THREE.Mesh(tireGeo, tire);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.34, z);
      group.add(wheel);
      const hub = new THREE.Mesh(hubGeo, steel);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, 0.34, z);
      group.add(hub);
    };
    addWheel(1.45, 0.78);
    addWheel(1.45, 2.05);
    addWheel(4.05, 0.78);
    addWheel(4.05, 2.05);

    addBox(lib, group, steel, 0.7, 0.38, 0.85, 4.15, 0.08, 0.08, 0.2);
    addBox(lib, group, steel, 0.7, 0.38, 1.95, 4.15, 0.08, 0.08, 0.2);
    addBox(lib, group, oliveDark, 0.75, 0.52, 0.7, 2.15, 0.08, 1.48, 0.35);
    addBox(lib, group, olive, 0.75, 0.6, 0.68, 0.06, 0.42, 1.52, 0.3);
    addBox(lib, group, olive, 0.8, 0.6, 0.66, 2.05, 0.4, 0.06, 0.3);
    addBox(lib, group, olive, 0.8, 0.6, 2.16, 2.05, 0.4, 0.06, 0.3);
    addBox(lib, group, dust, 0.82, 0.6, 0.64, 1.9, 0.1, 0.04, 0.2);
    addBox(lib, group, sand, 1.1, 0.6, 0.85, 1.2, 0.06, 1.15, 0.4);

    addBox(lib, group, olive, 2.85, 0.52, 0.66, 1.35, 0.1, 1.56, 0.35);
    addBox(lib, group, oliveDark, 2.85, 0.62, 0.64, 0.06, 0.95, 1.6, 0.3);
    addBox(lib, group, olive, 2.9, 0.62, 0.64, 1.25, 0.42, 0.06, 0.25);
    addBox(lib, group, olive, 2.9, 1.22, 0.64, 1.25, 0.32, 0.06, 0.25);
    addBox(lib, group, glass, 3.15, 1.05, 0.62, 0.7, 0.28, 0.025, 0.15);
    addBox(lib, group, olive, 2.9, 0.62, 2.18, 1.25, 0.42, 0.06, 0.25);
    addBox(lib, group, olive, 2.9, 1.22, 2.18, 1.25, 0.32, 0.06, 0.25);
    addBox(lib, group, glass, 3.15, 1.05, 2.22, 0.7, 0.28, 0.025, 0.15);
    addBox(lib, group, olive, 2.9, 1.52, 0.66, 1.3, 0.07, 1.56, 0.3);
    addBox(lib, group, oliveDark, 4.15, 0.7, 0.72, 0.05, 0.78, 0.06, 0.12);
    addBox(lib, group, oliveDark, 4.15, 0.7, 2.1, 0.05, 0.78, 0.06, 0.12);
    addBox(lib, group, oliveDark, 4.15, 1.42, 0.72, 0.05, 0.08, 1.44, 0.12);
    addBox(lib, group, glass, 4.16, 0.85, 0.78, 0.03, 0.52, 1.32, 0.2);
    addBox(lib, group, dust, 2.92, 0.62, 0.62, 1.2, 0.12, 0.03, 0.15);

    addBox(lib, group, olive, 4.2, 0.62, 0.72, 0.95, 0.38, 1.44, 0.3);
    addBox(lib, group, oliveDark, 4.35, 0.95, 0.8, 0.7, 0.06, 1.28, 0.25);
    addBox(lib, group, steel, 5.15, 0.68, 0.85, 0.06, 0.28, 1.15, 0.12);
    addBox(lib, group, steel, 5.18, 0.74, 0.95, 0.02, 0.16, 0.03, 0.08);
    addBox(lib, group, steel, 5.18, 0.74, 1.15, 0.02, 0.16, 0.03, 0.08);
    addBox(lib, group, steel, 5.18, 0.74, 1.35, 0.02, 0.16, 0.03, 0.08);
    addBox(lib, group, steel, 5.18, 0.74, 1.55, 0.02, 0.16, 0.03, 0.08);
    addBox(lib, group, steel, 5.2, 0.32, 0.7, 0.12, 0.14, 1.5, 0.15);
    const lampL = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8)), lens);
    lampL.rotation.z = Math.PI / 2;
    lampL.position.set(5.22, 0.55, 0.95);
    group.add(lampL);
    const lampR = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 8)), lens);
    lampR.rotation.z = Math.PI / 2;
    lampR.position.set(5.22, 0.55, 1.9);
    group.add(lampR);

    addBox(lib, group, steel, 3.05, 1.6, 1.38, 0.1, 0.08, 0.16, 0.1);
    addBox(lib, group, lamp, 3.1, 1.64, 1.4, 1.75, 0.07, 0.08, 0.12);
    const dish = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.16, 0.1, 12)), lamp);
    dish.rotation.z = Math.PI / 2;
    dish.position.set(4.85, 1.78, 1.44);
    group.add(dish);
    const face = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 10)), lens);
    face.rotation.z = Math.PI / 2;
    face.position.set(4.91, 1.78, 1.44);
    group.add(face);

    addBox(lib, group, cable, 4.7, 1.55, 1.5, 0.05, 0.28, 0.05, 0.08);
    addBox(lib, group, cable, 3.4, 1.15, 2.18, 1.35, 0.045, 0.045, 0.08);
    addBox(lib, group, cable, 2.2, 0.7, 2.2, 1.25, 0.04, 0.045, 0.08);
    addBox(lib, group, cable, 1.55, 0.32, 2.22, 0.7, 0.04, 0.045, 0.08);

    addBox(lib, group, steel, 1.15, 0, 2.48, 0.48, 0.32, 0.3, 0.2);
    addBox(lib, group, oliveDark, 1.2, 0.32, 2.54, 0.38, 0.04, 0.18, 0.1);
    addBox(lib, group, steel, 1.28, 0.36, 2.58, 0.04, 0.05, 0.04, 0.06);
    addBox(lib, group, steel, 1.48, 0.36, 2.58, 0.04, 0.05, 0.04, 0.06);
    addBox(lib, group, dust, 1.15, 0, 2.46, 0.48, 0.06, 0.04, 0.1);

    return group;
  },
};
