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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  radius: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.04) return;
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 6)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p150-bowser-trailer',
  name: 'Bowser trailer',
  place: 'Syria pump station',
  footprint: { w: 7.8, d: 3.05 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e6d4b0', roughness: 0.98 });
    const steel = lib.color('#8a8680', { roughness: 0.72, metalness: 0.45 });
    const dusty = lib.standard('corrugated', { tint: '#b3aa9c', roughness: 0.88, metalness: 0.28 });
    const chassis = lib.color('#5c5854', { roughness: 0.7, metalness: 0.4 });
    const rubber = lib.color('#1c1a18', { roughness: 0.95 });
    const rust = lib.color('#8a4a2e', { roughness: 0.86, metalness: 0.25 });
    const red = lib.color('#c4332c', { roughness: 0.45, metalness: 0.35 });
    const hose = lib.color('#2a2824', { roughness: 0.9 });

    addBox(lib, group, sand, 0.1, 0, 0.12, 7.55, 0.03, 2.8, 1.2);

    addBox(lib, group, chassis, 1.55, 0.34, 0.85, 4.85, 0.1, 1.35, 0.35);
    addBox(lib, group, chassis, 1.6, 0.28, 0.78, 4.7, 0.08, 0.08, 0.2);
    addBox(lib, group, chassis, 1.6, 0.28, 2.18, 4.7, 0.08, 0.08, 0.2);
    addBox(lib, group, steel, 1.7, 0.44, 0.95, 0.12, 0.16, 1.15, 0.2);

    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.68, 0.68, 3.25, 18)), dusty);
    tank.rotation.z = Math.PI / 2;
    tank.scale.set(0.74, 1, 1);
    tank.position.set(4.15, 0.943, 1.52);
    group.add(tank);
    const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 18)), rust);
    band.rotation.z = Math.PI / 2;
    band.scale.set(0.74, 1, 1);
    band.position.set(3.55, 0.943, 1.52);
    group.add(band);
    addBox(lib, group, steel, 3.92, 1.42, 1.4, 0.22, 0.18, 0.22, 0.15);
    addBox(lib, group, chassis, 3.96, 1.58, 1.46, 0.12, 0.07, 0.12, 0.1);

    const valve = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.022, 6, 12)), red);
    valve.position.set(4.55, 1.0, 2.22);
    group.add(valve);
    addBox(lib, group, red, 4.5, 0.95, 2.18, 0.1, 0.1, 0.06, 0.08);
    addBox(lib, group, steel, 4.48, 0.92, 2.08, 0.14, 0.05, 0.12, 0.1);

    const reel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12)), steel);
    reel.rotation.x = Math.PI / 2;
    reel.position.set(6.45, 0.78, 1.52);
    group.add(reel);
    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.16, 0.045, 6, 12)), hose);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(6.45, 0.78, 1.52);
    group.add(coil);
    addSpan(lib, group, hose, 6.55, 0.7, 1.7, 6.9, 0.08, 2.15, 0.03);
    addBox(lib, group, chassis, 6.15, 0.4, 1.28, 0.55, 0.28, 0.08, 0.15);
    addBox(lib, group, chassis, 6.15, 0.4, 1.68, 0.55, 0.28, 0.08, 0.15);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.4, 0.4, 0.16, 14));
    const hubGeo = lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 8));
    const placeWheel = (x: number, z: number, flat: boolean): void => {
      const wheel = new THREE.Mesh(wheelGeo, rubber);
      wheel.rotation.x = Math.PI / 2;
      const squash = flat ? 0.48 : 1;
      const y = 0.03 + 0.4 * squash;
      wheel.scale.z = squash;
      wheel.position.set(x, y, z);
      group.add(wheel);
      const hub = new THREE.Mesh(hubGeo, steel);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(x, y, z);
      group.add(hub);
    };
    placeWheel(2.45, 0.4, false);
    placeWheel(2.45, 2.62, true);
    placeWheel(5.55, 0.4, true);
    placeWheel(5.55, 2.62, false);
    addSpan(lib, group, chassis, 2.45, 0.43, 0.5, 2.45, 0.222, 2.52, 0.035);
    addSpan(lib, group, chassis, 5.55, 0.222, 0.5, 5.55, 0.43, 2.52, 0.035);

    addSpan(lib, group, chassis, 1.65, 0.4, 0.95, 0.38, 0.07, 1.52, 0.04);
    addSpan(lib, group, chassis, 1.65, 0.4, 2.1, 0.38, 0.07, 1.52, 0.04);
    addSpan(lib, group, chassis, 0.55, 0.1, 1.35, 0.32, 0.08, 1.68, 0.025);
    const hitch = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.022, 6, 12)), rust);
    hitch.rotation.x = Math.PI / 2;
    hitch.position.set(0.32, 0.045, 1.52);
    group.add(hitch);
    addBox(lib, group, sand, 0.18, 0.03, 1.28, 0.35, 0.02, 0.48, 0.2);

    return group;
  },
};
