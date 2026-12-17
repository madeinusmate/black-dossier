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
  tile = 0.45,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p246-double-deck-tram',
  name: 'Double-deck tram',
  place: 'Hong Kong harbour',
  footprint: { w: 12.2, d: 3.4 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#4c5350', roughness: 0.46, metalness: 0.08 });
    const green = lib.color('#1c6b40', { roughness: 0.4, metalness: 0.08 });
    const greenDark = lib.color('#11472b', { roughness: 0.48, metalness: 0.06 });
    const cream = lib.color('#e7d7b0', { roughness: 0.55 });
    const ink = lib.color('#16181a', { roughness: 0.55 });
    const zinc = lib.color('#b7beb8', { roughness: 0.32, metalness: 0.74 });
    const red = lib.color('#a42328', { roughness: 0.46 });
    const gold = lib.color('#d4b15c', { roughness: 0.34, metalness: 0.62 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#b7ccc4',
      roughness: 0.12,
      metalness: 0.16,
      transparent: true,
      opacity: 0.42,
    }));
    const warm = lib.color('#f0d7a2', { roughness: 0.4, emissive: '#e8b15a', emissiveIntensity: 0.7 });
    const seat = lib.standard('planks', { tint: '#8a6844', roughness: 0.86 });

    addBox(lib, group, concrete, 0, 0, 0, 12.2, 0.04, 3.4, 0.7);
    addBox(lib, group, zinc, 0.25, 0.04, 0.95, 11.7, 0.05, 0.07, 0.2);
    addBox(lib, group, zinc, 0.25, 0.04, 2.38, 11.7, 0.05, 0.07, 0.2);
    for (let i = 0; i < 14; i++) addBox(lib, group, concrete, 0.4 + i * 0.84, 0.04, 0.8, 0.12, 0.04, 1.8, 0.4);

    const wheelAt = (x: number, z: number): void => {
      const hub = new THREE.Group();
      hub.position.set(x, 0.38, z);
      const tire = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14)), ink);
      tire.rotation.x = Math.PI / 2;
      hub.add(tire);
      const cap = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10)), zinc);
      cap.rotation.x = Math.PI / 2;
      hub.add(cap);
      group.add(hub);
    };
    wheelAt(2.55, 0.92);
    wheelAt(2.55, 2.48);
    wheelAt(9.45, 0.92);
    wheelAt(9.45, 2.48);
    addRod(lib, group, ink, 2.55, 0.38, 1.0, 2.55, 0.38, 2.4, 0.04);
    addRod(lib, group, ink, 9.45, 0.38, 1.0, 9.45, 0.38, 2.4, 0.04);

    addBox(lib, group, greenDark, 0.95, 0.42, 0.78, 10.3, 0.32, 1.84, 0.5);
    addBox(lib, group, concrete, 1.05, 0.28, 0.58, 10.1, 0.08, 0.22, 0.3);
    addBox(lib, group, concrete, 1.05, 0.28, 2.6, 10.1, 0.08, 0.22, 0.3);
    addBox(lib, group, green, 1.05, 0.74, 0.86, 10.1, 0.48, 1.68, 0.5);
    addBox(lib, group, green, 1.05, 1.9, 0.86, 10.1, 0.38, 1.68, 0.5);
    addBox(lib, group, cream, 1.15, 1.22, 0.78, 9.9, 0.08, 0.06, 0.15);
    addBox(lib, group, cream, 1.15, 1.82, 0.78, 9.9, 0.08, 0.06, 0.15);
    addBox(lib, group, cream, 1.15, 1.22, 2.56, 9.9, 0.08, 0.06, 0.15);
    addBox(lib, group, cream, 1.15, 1.82, 2.56, 9.9, 0.08, 0.06, 0.15);
    addBox(lib, group, glass, 1.2, 1.3, 0.76, 9.8, 0.5, 0.04, 0.25);
    addBox(lib, group, glass, 1.2, 1.3, 2.6, 9.8, 0.5, 0.04, 0.25);
    for (let i = 0; i < 11; i++) {
      addBox(lib, group, cream, 1.35 + i * 0.88, 1.28, 0.74, 0.05, 0.54, 0.06, 0.1);
      addBox(lib, group, cream, 1.35 + i * 0.88, 1.28, 2.6, 0.05, 0.54, 0.06, 0.1);
    }
    addBox(lib, group, greenDark, 0.9, 0.74, 0.86, 0.16, 1.54, 1.68, 0.4);
    addBox(lib, group, greenDark, 11.14, 0.74, 0.86, 0.16, 1.54, 1.68, 0.4);
    addBox(lib, group, glass, 0.84, 1.15, 1.15, 0.04, 0.7, 1.1, 0.25);
    addBox(lib, group, glass, 11.32, 1.15, 1.15, 0.04, 0.7, 1.1, 0.25);
    addBox(lib, group, warm, 0.8, 0.62, 1.05, 0.06, 0.16, 0.16, 0.1);
    addBox(lib, group, warm, 0.8, 0.62, 2.15, 0.06, 0.16, 0.16, 0.1);
    addBox(lib, group, red, 1.4, 0.86, 0.7, 2.4, 0.7, 0.05, 0.3);
    addBox(lib, group, gold, 1.55, 1.05, 0.66, 2.1, 0.08, 0.04, 0.1);
    addBox(lib, group, gold, 4.2, 0.9, 2.62, 3.2, 0.55, 0.05, 0.25);

    addBox(lib, group, greenDark, 1.1, 2.26, 0.9, 10.0, 0.1, 1.6, 0.4);
    addBox(lib, group, seat, 1.5, 2.36, 1.05, 9.2, 0.08, 0.38, 0.3);
    addBox(lib, group, seat, 1.5, 2.36, 1.95, 9.2, 0.08, 0.38, 0.3);
    addBox(lib, group, seat, 1.5, 2.44, 1.05, 9.2, 0.28, 0.08, 0.25);
    addBox(lib, group, seat, 1.5, 2.44, 2.25, 9.2, 0.28, 0.08, 0.25);
    addBox(lib, group, green, 1.05, 2.36, 0.88, 0.14, 1.7, 1.64, 0.35);
    addBox(lib, group, green, 11.01, 2.36, 0.88, 0.14, 1.7, 1.64, 0.35);
    for (let i = 0; i < 9; i++) {
      addBox(lib, group, zinc, 1.45 + i * 1.05, 2.36, 0.86, 0.05, 1.55, 0.05, 0.12);
      addBox(lib, group, zinc, 1.45 + i * 1.05, 2.36, 2.49, 0.05, 1.55, 0.05, 0.12);
    }
    addBox(lib, group, zinc, 1.4, 3.15, 0.84, 8.5, 0.04, 0.05, 0.1);
    addBox(lib, group, zinc, 1.4, 3.7, 0.84, 8.5, 0.04, 0.05, 0.1);
    addBox(lib, group, zinc, 1.4, 3.15, 2.51, 8.5, 0.04, 0.05, 0.1);
    addBox(lib, group, zinc, 1.4, 3.7, 2.51, 8.5, 0.04, 0.05, 0.1);
    addBox(lib, group, greenDark, 0.95, 4.08, 0.8, 10.3, 0.12, 1.8, 0.45);
    addBox(lib, group, zinc, 1.2, 4.2, 1.45, 8.8, 0.04, 0.08, 0.12);

    addBox(lib, group, cream, 0.62, 2.7, 1.05, 0.16, 0.62, 1.3, 0.2);
    addBox(lib, group, ink, 0.58, 2.86, 1.2, 0.03, 0.08, 0.95, 0.08);
    addBox(lib, group, ink, 0.58, 3.04, 1.28, 0.03, 0.06, 0.8, 0.08);
    addBox(lib, group, ink, 0.58, 2.78, 1.15, 0.03, 0.22, 0.16, 0.08);
    addBox(lib, group, cream, 11.4, 2.85, 1.25, 0.14, 0.42, 0.9, 0.15);
    addBox(lib, group, ink, 11.54, 2.96, 1.4, 0.03, 0.06, 0.6, 0.08);
    addBox(lib, group, gold, 0.7, 3.4, 1.5, 0.08, 0.28, 0.4, 0.12);

    addRod(lib, group, zinc, 0.4, 5.62, 1.7, 11.8, 5.62, 1.7, 0.012);
    addRod(lib, group, zinc, 6.15, 4.22, 1.7, 8.35, 5.62, 1.7, 0.025);
    addBox(lib, group, zinc, 5.95, 4.18, 1.52, 0.4, 0.08, 0.36, 0.12);
    const shoe = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.06, 0.012, 6, 10)), gold);
    shoe.rotation.y = Math.PI / 2;
    shoe.position.set(8.35, 5.62, 1.7);
    group.add(shoe);

    return group;
  },
};
