import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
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
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addBar = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  thick: number,
): void => {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(thick, len, thick)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addPipe = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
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
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 8)), mat);
  mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p71-water-tower',
  name: 'Water tower',
  place: 'Chop gauge yard',
  footprint: { w: 8.8, d: 8.8 },
  build: (lib) => {
    const root = new THREE.Group();
    const steel = lib.color('#4a5056', { roughness: 0.48, metalness: 0.58 });
    const rust = lib.color('#6a4034', { roughness: 0.72, metalness: 0.35 });
    const bowl = lib.color('#7a3a32', { roughness: 0.58, metalness: 0.42 });
    const stain = lib.color('#3e2420', { roughness: 0.7, metalness: 0.28 });
    const pad = lib.standard('concrete', { tint: '#7a776e', roughness: 0.95 });
    const deckMat = lib.color('#5a5852', { roughness: 0.7, metalness: 0.35 });

    const cx = 4.4;
    const cz = 4.4;
    const legS = 0.58;
    const legH = 12;
    const origins: Array<[number, number]> = [
      [1.28, 1.28],
      [6.94, 1.28],
      [1.28, 6.94],
      [6.94, 6.94],
    ];

    const addLeg = (x: number, z: number): void => {
      const t = 0.05;
      const bays = 4;
      const bay = legH / bays;
      addBox(lib, root, pad, x - 0.16, 0, z - 0.16, legS + 0.32, 0.12, legS + 0.32, 1.4);
      for (const [ox, oz] of [
        [0, 0],
        [legS, 0],
        [0, legS],
        [legS, legS],
      ] as const) {
        addBox(lib, root, steel, x + ox, 0.12, z + oz, t, legH - 0.12, t);
      }
      for (let i = 0; i <= bays; i++) {
        const y = 0.12 + i * bay;
        addBar(lib, root, steel, x, y, z, x + legS, y, z, t);
        addBar(lib, root, steel, x, y, z + legS, x + legS, y, z + legS, t);
        addBar(lib, root, steel, x, y, z, x, y, z + legS, t);
        addBar(lib, root, steel, x + legS, y, z, x + legS, y, z + legS, t);
      }
      for (let i = 0; i < bays; i++) {
        const y0 = 0.2 + i * bay;
        const y1 = 0.12 + (i + 1) * bay - 0.06;
        addBar(lib, root, steel, x, y0, z, x + legS, y1, z, t * 0.7);
        addBar(lib, root, steel, x + legS, y0, z, x, y1, z, t * 0.7);
        addBar(lib, root, steel, x, y0, z + legS, x + legS, y1, z + legS, t * 0.7);
        addBar(lib, root, steel, x + legS, y0, z + legS, x, y1, z + legS, t * 0.7);
        addBar(lib, root, steel, x, y0, z, x, y1, z + legS, t * 0.7);
        addBar(lib, root, steel, x, y0, z + legS, x, y1, z, t * 0.7);
        addBar(lib, root, steel, x + legS, y0, z, x + legS, y1, z + legS, t * 0.7);
        addBar(lib, root, steel, x + legS, y0, z + legS, x + legS, y1, z, t * 0.7);
      }
    };
    for (const [x, z] of origins) addLeg(x, z);

    const face = (
      ax: number,
      az: number,
      bx: number,
      bz: number,
    ): void => {
      addBar(lib, root, steel, ax, 0.6, az, bx, 5.8, bz, 0.06);
      addBar(lib, root, steel, bx, 0.6, bz, ax, 5.8, az, 0.06);
      addBar(lib, root, steel, ax, 6.1, az, bx, 11.55, bz, 0.06);
      addBar(lib, root, steel, bx, 6.1, bz, ax, 11.55, az, 0.06);
      addBar(lib, root, steel, ax, 11.85, az, bx, 11.85, bz, 0.11);
    };
    face(1.57, 1.57, 7.23, 1.57);
    face(1.57, 7.23, 7.23, 7.23);
    face(1.57, 1.57, 1.57, 7.23);
    face(7.23, 1.57, 7.23, 7.23);

    addBox(lib, root, deckMat, 1.05, 11.95, 1.05, 6.7, 0.1, 0.78);
    addBox(lib, root, deckMat, 1.05, 11.95, 6.97, 6.7, 0.1, 0.78);
    addBox(lib, root, deckMat, 1.05, 11.95, 1.83, 0.78, 0.1, 5.14);
    addBox(lib, root, deckMat, 6.97, 11.95, 1.83, 0.78, 0.1, 5.14);
    const railY = 12.55;
    addBox(lib, root, steel, 1.12, railY, 1.02, 6.5, 0.05, 0.04);
    addBox(lib, root, steel, 1.12, 12.28, 1.02, 6.5, 0.04, 0.04);
    addBox(lib, root, steel, 1.12, railY, 7.72, 6.5, 0.05, 0.04);
    addBox(lib, root, steel, 1.12, 12.28, 7.72, 6.5, 0.04, 0.04);
    addBox(lib, root, steel, 1.02, railY, 1.9, 0.04, 0.05, 1.85);
    addBox(lib, root, steel, 1.02, 12.28, 1.9, 0.04, 0.04, 1.85);
    addBox(lib, root, steel, 1.02, railY, 4.75, 0.04, 0.05, 2.15);
    addBox(lib, root, steel, 1.02, 12.28, 4.75, 0.04, 0.04, 2.15);
    addBox(lib, root, steel, 7.74, railY, 1.9, 0.04, 0.05, 5.0);
    addBox(lib, root, steel, 7.74, 12.28, 1.9, 0.04, 0.04, 5.0);
    for (let x = 1.35; x < 7.5; x += 0.85) addBox(lib, root, steel, x, 12.05, 1.0, 0.04, 0.58, 0.04);
    for (let x = 1.35; x < 7.5; x += 0.85) addBox(lib, root, steel, x, 12.05, 7.74, 0.04, 0.58, 0.04);
    for (let z = 2.05; z < 6.9; z += 0.85) {
      if (z > 3.85 && z < 4.7) continue;
      addBox(lib, root, steel, 1.0, 12.05, z, 0.04, 0.58, 0.04);
      addBox(lib, root, steel, 7.74, 12.05, z, 0.04, 0.58, 0.04);
    }

    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(2.28, 2.28, 2.55, 22)), bowl);
    tank.position.set(cx, 14.2, cz);
    tank.castShadow = true;
    tank.receiveShadow = true;
    root.add(tank);
    const hopper = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(2.28, 0.42, 0.85, 22)), stain);
    hopper.position.set(cx, 12.5, cz);
    hopper.castShadow = true;
    root.add(hopper);
    const cap = new THREE.Mesh(lib.track(new THREE.ConeGeometry(2.46, 1.12, 22)), bowl);
    cap.position.set(cx, 16.03, cz);
    cap.castShadow = true;
    root.add(cap);
    const vent = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 8)), steel);
    vent.position.set(cx, 16.7, cz);
    vent.castShadow = true;
    root.add(vent);
    for (const y of [13.15, 14.15, 15.15]) {
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(2.32, 0.035, 6, 28)), rust);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(cx, y, cz);
      ring.castShadow = true;
      root.add(ring);
    }
    for (const angle of [0.55, 0.95, 2.4]) {
      const streak = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.14, 1.55, 0.04)), stain);
      streak.position.set(cx + Math.cos(angle) * 2.32, 13.7, cz + Math.sin(angle) * 2.32);
      streak.rotation.y = -angle;
      streak.castShadow = true;
      root.add(streak);
    }

    for (let y = 0.35; y < 12.05; y += 0.32) addBox(lib, root, steel, 0.62, y, 4.02, 0.42, 0.035, 0.045);
    addBox(lib, root, steel, 0.58, 0.12, 3.98, 0.05, 12.0, 0.055);
    addBox(lib, root, steel, 1.0, 0.12, 3.98, 0.05, 12.0, 0.055);

    addPipe(lib, root, rust, cx, 12.08, cz, 7.28, 11.55, 7.28, 0.11);
    addPipe(lib, root, rust, 7.28, 11.55, 7.28, 7.28, 0.35, 7.28, 0.11);
    addPipe(lib, root, rust, 7.28, 0.55, 7.28, 8.15, 0.55, 7.28, 0.08);
    const valve = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.022, 6, 14)), steel);
    valve.position.set(7.55, 0.85, 7.28);
    valve.castShadow = true;
    root.add(valve);

    return root;
  },
};
