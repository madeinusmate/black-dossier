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
  tile = 0.6,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addGarment = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  pin: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
): void => {
  const body = new THREE.Mesh(lib.track(worldUvBox(w, h, 0.035, 0.25)), mat);
  body.position.set(x, y - h / 2, z);
  body.castShadow = true;
  parent.add(body);
  const shoulder = new THREE.Mesh(lib.track(worldUvBox(w + 0.12, 0.1, 0.04, 0.2)), mat);
  shoulder.position.set(x, y - 0.04, z);
  shoulder.castShadow = true;
  parent.add(shoulder);
  const peg = new THREE.Mesh(lib.track(worldUvBox(0.06, 0.1, 0.05, 0.1)), pin);
  peg.position.set(x, y + 0.02, z);
  parent.add(peg);
};

export const element: ArchitectureElement = {
  id: 'p593-finca-line',
  name: 'Finca line',
  place: 'Cuba cane',
  footprint: { w: 11, d: 7 },
  build: (lib) => {
    const root = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a35238', roughness: 0.97 });
    const plaster = lib.standard('plaster', { tint: '#efe4d2', roughness: 0.9 });
    const timber = lib.standard('planks', { tint: '#6a4b34', roughness: 0.88 });
    const tin = lib.standard('corrugated', { tint: '#d5d9dd', roughness: 0.36, metalness: 0.66 });
    const ropeMat = lib.color('#c2b498', { roughness: 0.9 });
    const pin = lib.color('#c2a36a', { roughness: 0.8 });
    const blue = lib.color('#6a8aaa', { roughness: 0.85 });
    const cream = lib.color('#e6e0d4', { roughness: 0.82 });
    const red = lib.color('#a33b3b', { roughness: 0.84 });
    const water = lib.track(new THREE.MeshStandardMaterial({
      color: '#6a7a78',
      roughness: 0.16,
      metalness: 0.08,
    }));

    const ground = new THREE.Mesh(lib.track(worldUvPlane(10.6, 6.6, 1.4)), earth);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(5.5, 0.02, 3.5);
    ground.receiveShadow = true;
    root.add(ground);

    addBox(lib, root, plaster, 0.3, 0, 1.55, 0.16, 2.45, 2.5, 0.5);
    addBox(lib, root, plaster, 0.3, 0, 1.55, 1.35, 2.45, 0.16, 0.5);
    addBox(lib, root, timber, 1.5, 0, 2.7, 0.18, 2.5, 0.18, 0.3);
    addBox(lib, root, tin, 0.18, 2.4, 1.4, 1.7, 0.05, 2.8, 0.4);
    addBox(lib, root, timber, 0.45, 1.15, 1.62, 0.55, 0.7, 0.04, 0.3);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 6)), timber);
    pole.position.set(9.35, 1.2, 4.15);
    pole.castShadow = true;
    root.add(pole);
    addBox(lib, root, timber, 9.22, 2.05, 4.02, 0.26, 0.08, 0.26, 0.2);

    const x0 = 1.68;
    const y0 = 2.18;
    const z0 = 2.88;
    const x1 = 9.35;
    const y1 = 2.08;
    const z1 = 4.15;
    const steps = 9;
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const sag = (t: number): number => Math.sin(t * Math.PI) * 0.32;
      const ax = x0 + (x1 - x0) * t0;
      const bx = x0 + (x1 - x0) * t1;
      const ay = y0 + (y1 - y0) * t0 - sag(t0);
      const by = y0 + (y1 - y0) * t1 - sag(t1);
      const az = z0 + (z1 - z0) * t0;
      const bz = z0 + (z1 - z0) * t1;
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const dir = new THREE.Vector3(dx, dy, dz);
      const len = dir.length();
      dir.normalize();
      const seg = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, len, 4)), ropeMat);
      seg.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      seg.castShadow = true;
      root.add(seg);
    }

    const hang = (t: number): [number, number, number] => {
      const sag = Math.sin(t * Math.PI) * 0.32;
      return [
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t - sag,
        z0 + (z1 - z0) * t,
      ];
    };
    const a = hang(0.28);
    const b = hang(0.52);
    const c = hang(0.74);
    addGarment(lib, root, blue, pin, a[0], a[1], a[2], 0.48, 0.62);
    addGarment(lib, root, cream, pin, b[0], b[1], b[2], 0.7, 0.5);
    addGarment(lib, root, red, pin, c[0], c[1], c[2], 0.42, 0.7);

    const basin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.4, 0.3, 0.22, 10)), tin);
    basin.position.set(7.7, 0.13, 1.45);
    basin.castShadow = true;
    basin.receiveShadow = true;
    root.add(basin);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.39, 0.025, 6, 12)), tin);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(7.7, 0.24, 1.45);
    root.add(rim);
    const wash = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10)), water);
    wash.position.set(7.7, 0.16, 1.45);
    root.add(wash);
    addBox(lib, root, tin, 7.22, 0.16, 1.38, 0.08, 0.1, 0.14, 0.15);
    addBox(lib, root, tin, 8.1, 0.16, 1.38, 0.08, 0.1, 0.14, 0.15);

    return root;
  },
};
