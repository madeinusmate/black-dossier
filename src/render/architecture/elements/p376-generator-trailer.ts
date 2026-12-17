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
  tile = 0.35,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p376-generator-trailer',
  name: 'Generator trailer',
  place: 'Bornholmer',
  footprint: { w: 6.8, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.standard('concrete', { tint: '#2c2e32', roughness: 0.96, grayscale: true });
    const olive = lib.color('#55603a', { roughness: 0.74, metalness: 0.08 });
    const oliveDark = lib.color('#3d452c', { roughness: 0.8 });
    const galv = lib.color('#b7bcc0', { roughness: 0.36, metalness: 0.74 });
    const black = lib.color('#1a1c1e', { roughness: 0.62, metalness: 0.18 });
    const rubber = lib.color('#1e2124', { roughness: 0.9, metalness: 0.05 });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const oil = lib.color('#1a140e', { roughness: 0.35, metalness: 0.15 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(6.45, 3.25, 1.5)), asphalt);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(3.4, 0.008, 1.8);
    group.add(pad);

    addBox(lib, group, galv, 0.45, 0.46, 1.22, 3.15, 0.1, 0.1, 0.2);
    addBox(lib, group, galv, 0.45, 0.46, 2.15, 3.15, 0.1, 0.1, 0.2);
    addBox(lib, group, galv, 0.28, 0.46, 1.58, 0.95, 0.08, 0.12, 0.15);
    addBox(lib, group, galv, 0.55, 0.48, 1.22, 0.1, 0.08, 1.03, 0.15);
    const hitch = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.016, 5, 8)), galv);
    hitch.rotation.y = Math.PI / 2;
    hitch.position.set(0.32, 0.46, 1.64);
    group.add(hitch);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 12));
    const hubGeo = lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 8));
    for (const x of [1.7, 2.85]) {
      for (const z of [0.78, 2.68]) {
        const wheel = new THREE.Mesh(wheelGeo, rubber);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(x, 0.32, z);
        group.add(wheel);
        const hub = new THREE.Mesh(hubGeo, galv);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(x, 0.32, z);
        group.add(hub);
        addBox(lib, group, concrete, x - 0.42, 0.02, z - 0.1, 0.16, 0.12, 0.22, 0.2);
      }
    }

    addBox(lib, group, olive, 1.15, 0.56, 1.02, 2.35, 1.05, 1.4, 0.45);
    addBox(lib, group, oliveDark, 1.35, 0.72, 0.98, 0.035, 0.7, 0.05, 0.12);
    addBox(lib, group, oliveDark, 2.25, 0.72, 0.98, 0.035, 0.7, 0.05, 0.12);
    addBox(lib, group, oliveDark, 1.2, 1.6, 1.2, 2.2, 0.025, 0.04, 0.12);
    for (let i = 0; i < 5; i += 1) {
      addBox(lib, group, black, 1.42 + i * 0.18, 1.15, 0.96, 0.08, 0.14, 0.08, 0.1);
    }
    addBox(lib, group, galv, 3.46, 1.05, 1.58, 0.12, 0.16, 0.16, 0.1);
    const axleGeo = lib.track(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 8));
    for (const x of [1.7, 2.85]) {
      const axle = new THREE.Mesh(axleGeo, galv);
      axle.rotation.x = Math.PI / 2;
      axle.position.set(x, 0.32, 1.73);
      group.add(axle);
    }

    addBox(lib, group, galv, 1.55, 0.02, 1.28, 1.45, 0.03, 0.9, 0.2);
    addBox(lib, group, galv, 1.55, 0.02, 1.28, 1.45, 0.06, 0.03, 0.15);
    addBox(lib, group, galv, 1.55, 0.02, 2.15, 1.45, 0.06, 0.03, 0.15);
    addBox(lib, group, galv, 1.55, 0.02, 1.28, 0.03, 0.06, 0.9, 0.15);
    addBox(lib, group, galv, 2.97, 0.02, 1.28, 0.03, 0.06, 0.9, 0.15);
    addBox(lib, group, oil, 1.95, 0.05, 1.5, 0.7, 0.02, 0.48, 0.15);

    addBox(lib, group, black, 3.48, 1.05, 1.62, 0.35, 0.07, 0.07, 0.1);
    addBox(lib, group, black, 3.75, 0.04, 1.62, 0.07, 1.08, 0.07, 0.1);
    addBox(lib, group, black, 3.75, 0.04, 1.62, 0.9, 0.07, 0.07, 0.1);
    const loopGeo = lib.track(new THREE.TorusGeometry(0.32, 0.04, 6, 14));
    for (const y of [0.08, 0.16, 0.24]) {
      const loop = new THREE.Mesh(loopGeo, black);
      loop.rotation.x = Math.PI / 2;
      loop.position.set(4.85, y, 1.75);
      group.add(loop);
    }
    addBox(lib, group, black, 5.05, 0.04, 1.72, 1.4, 0.07, 0.07, 0.1);
    addBox(lib, group, black, 6.2, 0.04, 1.72, 0.08, 0.07, 0.55, 0.1);

    return group;
  },
};
