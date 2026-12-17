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
  tile = 0.5,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p205-ifa-truck',
  name: 'IFA truck',
  place: 'East Berlin',
  footprint: { w: 8.4, d: 3.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const sett = lib.standard('cobble', { tint: '#8a8680', roughness: 0.97 });
    const olive = lib.color('#4a5336', { roughness: 0.62, metalness: 0.12 });
    const oliveDark = lib.color('#323828', { roughness: 0.7 });
    const timber = lib.standard('planks', { tint: '#6a543c', roughness: 0.9 });
    const coal = lib.color('#1c1a18', { roughness: 0.98 });
    const sack = lib.color('#c4b48a', { roughness: 0.92 });
    const tire = lib.color('#161616', { roughness: 0.9 });
    const iron = lib.color('#3a3e36', { roughness: 0.45, metalness: 0.55 });
    const glass = lib.track(new THREE.MeshStandardMaterial({
      color: '#b7c4bc',
      roughness: 0.12,
      metalness: 0.04,
      transparent: true,
      opacity: 0.4,
    }));
    const dust = lib.color('#2a2824', { roughness: 1 });

    addBox(lib, group, sett, 0.1, 0, 0.15, 8.15, 0.06, 3.15, 0.9);
    addBox(lib, group, olive, 0.85, 0.45, 0.85, 1.7, 0.7, 1.7, 0.5);
    addBox(lib, group, oliveDark, 0.95, 0.85, 0.95, 1.15, 0.7, 1.5, 0.4);
    addBox(lib, group, glass, 0.9, 0.95, 1.15, 0.04, 0.38, 1.05, 0.2);
    addBox(lib, group, olive, 2.4, 0.55, 1.05, 0.7, 0.45, 1.3, 0.4);
    addBox(lib, group, timber, 3.05, 0.7, 0.7, 4.5, 0.12, 2.05, 0.5);
    addBox(lib, group, timber, 3.1, 0.82, 0.72, 4.35, 0.7, 0.08, 0.4);
    addBox(lib, group, timber, 3.1, 0.82, 2.65, 4.35, 0.7, 0.08, 0.4);
    addBox(lib, group, timber, 7.35, 0.82, 0.78, 0.1, 0.55, 1.9, 0.3);
    addBox(lib, group, coal, 3.3, 0.82, 0.9, 3.6, 0.35, 1.6, 0.5);
    addBox(lib, group, dust, 3.2, 0.06, 0.55, 4.6, 0.03, 0.2, 0.2);
    addBox(lib, group, sack, 3.5, 1.15, 1.05, 0.45, 0.32, 0.38, 0.25);
    addBox(lib, group, sack, 4.05, 1.18, 1.4, 0.4, 0.28, 0.42, 0.25);
    addBox(lib, group, sack, 4.6, 1.12, 1.15, 0.38, 0.3, 0.34, 0.2);

    const wheel = lib.track(new THREE.CylinderGeometry(0.38, 0.38, 0.18, 10));
    for (const [x, z] of [[1.35, 0.78], [1.35, 2.55], [2.55, 0.78], [2.55, 2.55], [6.3, 0.72], [6.3, 2.6]] as const) {
      const mesh = new THREE.Mesh(wheel, tire);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, 0.42, z);
      group.add(mesh);
    }
    const spare = new THREE.Mesh(wheel, tire);
    spare.position.set(0.7, 1.05, 1.7);
    group.add(spare);
    addBox(lib, group, iron, 0.95, 0.32, 0.55, 0.7, 0.08, 0.35, 0.2);
    const bent = new THREE.Mesh(lib.track(worldUvBox(0.55, 0.06, 0.28, 0.2)), iron);
    bent.position.set(1.15, 0.28, 0.62);
    bent.rotation.z = 0.35;
    group.add(bent);

    return group;
  },
};
