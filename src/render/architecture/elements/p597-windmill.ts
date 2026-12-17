import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 0.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addBar = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  r: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dir = new THREE.Vector3(dx, dy, dz);
  const len = dir.length();
  dir.normalize();
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mesh.castShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p597-windmill',
  name: 'Windmill',
  place: 'Cuba cane',
  footprint: { w: 9.5, d: 11 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const steel = lib.color('#7a8288', { roughness: 0.4, metalness: 0.74 });
    const darkSteel = lib.color('#5c656b', { roughness: 0.45, metalness: 0.7 });
    const concrete = lib.standard('concrete', { tint: '#8e8e86', roughness: 0.92 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#3d4a48',
      roughness: 0.18,
      metalness: 0.06,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(9.1, 10.6, 1.5)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(4.75, 0.02, 5.5);
    ground.receiveShadow = true;
    root.add(ground);

    const yTop = 6.4;
    const bottom: Array<[number, number]> = [
      [3.15, 4.35],
      [4.85, 4.35],
      [3.15, 5.85],
      [4.85, 5.85],
    ];
    const top: Array<[number, number]> = [
      [3.55, 4.65],
      [4.45, 4.65],
      [3.55, 5.55],
      [4.45, 5.55],
    ];
    const corner = (id: number, y: number): [number, number, number] => {
      const t = y / yTop;
      const b = bottom[id]!;
      const p = top[id]!;
      return [b[0] + (p[0] - b[0]) * t, y, b[1] + (p[1] - b[1]) * t];
    };
    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
    ];
    for (let i = 0; i < 4; i++) {
      const a = corner(i, 0.04);
      const b = corner(i, yTop);
      addBar(lib, root, steel, a[0], a[1], a[2], b[0], b[1], b[2], 0.045);
    }
    const levels = [1.6, 3.2, 4.8, 6.4];
    for (const y of levels) {
      for (const [i, j] of edges) {
        const a = corner(i, y);
        const b = corner(j, y);
        addBar(lib, root, steel, a[0], a[1], a[2], b[0], b[1], b[2], 0.03);
      }
    }
    const bays = [0.1, 1.6, 3.2, 4.8];
    for (let n = 0; n < bays.length; n++) {
      const y0 = bays[n]!;
      const y1 = levels[n]!;
      for (const [i, j] of edges) {
        const a = corner(i, y0);
        const b = corner(j, y1);
        addBar(lib, root, darkSteel, a[0], a[1], a[2], b[0], b[1], b[2], 0.022);
      }
    }

    const hx = 4;
    const hy = 6.55;
    const hz = 3.7;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const blade = new THREE.Mesh(lib.track(worldUvBox(0.07, 1.28, 0.028, 0.15)), steel);
      blade.rotation.z = a;
      blade.position.set(hx - Math.sin(a) * 0.7, hy + Math.cos(a) * 0.7, hz);
      blade.castShadow = true;
      root.add(blade);
    }
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 10)), darkSteel);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(hx, hy, hz);
    hub.castShadow = true;
    root.add(hub);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(1.22, 0.018, 5, 24)), steel);
    rim.position.set(hx, hy, hz);
    rim.castShadow = true;
    root.add(rim);
    addBox(lib, root, darkSteel, 3.72, 6.28, 3.92, 0.56, 0.42, 0.48, 0.25);

    addBar(lib, root, steel, 4, 6.75, 4.2, 4, 6.75, 8.55, 0.035);
    addBar(lib, root, steel, 3.55, 6.75, 8.55, 4.45, 6.75, 8.55, 0.028);
    addBar(lib, root, steel, 3.55, 5.85, 8.55, 3.55, 7.15, 8.55, 0.028);
    addBar(lib, root, steel, 4.45, 5.85, 8.55, 4.45, 7.15, 8.55, 0.028);
    addBar(lib, root, steel, 3.55, 5.85, 8.55, 4.45, 5.85, 8.55, 0.028);
    addBar(lib, root, steel, 3.55, 7.15, 8.55, 4.45, 7.15, 8.55, 0.028);
    addBox(lib, root, steel, 3.62, 5.92, 8.52, 0.76, 1.16, 0.04, 0.3);

    addBox(lib, root, darkSteel, 3.72, 0.08, 4.85, 0.5, 0.42, 0.42, 0.25);
    addBar(lib, root, darkSteel, 4, 0.5, 5.05, 4, 6.3, 5.05, 0.025);
    addBar(lib, root, steel, 4.25, 0.28, 5.15, 6.55, 0.28, 6.35, 0.04);
    addBar(lib, root, steel, 6.55, 0.28, 6.35, 7.35, 1.15, 6.6, 0.04);

    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.7, 0.7, 1.12, 12)), concrete);
    tank.position.set(7.35, 0.56, 6.6);
    tank.castShadow = true;
    tank.receiveShadow = true;
    root.add(tank);
    const tankRim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.7, 0.04, 6, 14)), concrete);
    tankRim.rotation.x = Math.PI / 2;
    tankRim.position.set(7.35, 1.12, 6.6);
    root.add(tankRim);
    const tankWater = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 12)), water);
    tankWater.position.set(7.35, 0.95, 6.6);
    root.add(tankWater);

    return root;
  },
};
