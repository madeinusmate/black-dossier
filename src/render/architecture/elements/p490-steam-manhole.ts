import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p490-steam-manhole',
  name: 'Steam manhole',
  place: 'Moscow parade',
  footprint: { w: 6.4, d: 6.0 },
  build: (lib) => {
    const group = new THREE.Group();

    const addBox = (
      parent: THREE.Group,
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      parent.add(mesh);
      return mesh;
    };

    const addCyl = (mat: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 16) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const asphalt = lib.color('#3c4042', { roughness: 0.88 });
    const patch = lib.color('#4a4e50', { roughness: 0.8 });
    const wet = lib.color('#1c262c', { roughness: 0.16, metalness: 0.16 });
    const iron = lib.color('#4e5458', { roughness: 0.4, metalness: 0.64 });
    const ironDark = lib.color('#2e3336', { roughness: 0.48, metalness: 0.55 });
    const slot = lib.color('#121416', { roughness: 0.7 });
    const vapor = lib.color('#f7fafc', { roughness: 0.95, emissive: '#d5e4ee', emissiveIntensity: 0.16 });
    const vaporSoft = lib.color('#e7eef2', { roughness: 1 });

    const cx = 3.15;
    const cz = 2.95;

    addBox(group, asphalt, 0, 0, 0, 6.4, 0.045, 6.0);
    addBox(group, patch, cx - 1.25, 0.045, cz - 1.25, 2.5, 0.012, 2.5);
    addCyl(wet, cx, 0.057, cz, 1.2, 0.016, 20);
    addCyl(ironDark, cx, 0.074, cz, 0.42, 0.028, 16);
    addCyl(iron, cx, 0.1, cz, 0.36, 0.05, 16);
    addBox(group, ironDark, cx - 0.31, 0.15, cz - 0.028, 0.62, 0.018, 0.056);
    addBox(group, ironDark, cx - 0.028, 0.15, cz - 0.31, 0.056, 0.018, 0.62);
    addBox(group, slot, cx - 0.16, 0.155, cz - 0.03, 0.14, 0.012, 0.045);
    addBox(group, slot, cx + 0.04, 0.155, cz - 0.025, 0.12, 0.012, 0.04);
    addBox(group, iron, cx - 0.05, 0.15, cz + 0.18, 0.1, 0.02, 0.07);

    const puffs: Array<[number, number, number, number, boolean]> = [
      [0, 0.28, 0, 0.1, true],
      [0.04, 0.5, 0.03, 0.16, true],
      [0.1, 0.76, 0.06, 0.22, true],
      [0.16, 1.05, 0.08, 0.28, true],
      [0.24, 1.38, 0.1, 0.32, false],
      [0.32, 1.72, 0.14, 0.3, false],
      [0.4, 2.05, 0.16, 0.26, false],
      [0.48, 2.38, 0.2, 0.18, false],
      [0.22, 1.15, -0.12, 0.14, false],
      [0.36, 1.85, 0.28, 0.12, false],
    ];
    for (const [dx, y, dz, r, core] of puffs) {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(r, 8, 6)), core ? vapor : vaporSoft);
      mesh.position.set(cx + dx, y, cz + dz);
      mesh.scale.set(1, 1.35, 0.82);
      group.add(mesh);
    }

    return group;
  },
};
