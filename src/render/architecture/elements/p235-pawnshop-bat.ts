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
  tile = 0.4,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p235-pawnshop-bat',
  name: 'Pawnshop bat',
  place: 'Hong Kong harbour',
  footprint: { w: 4.8, d: 2.5 },
  build: (lib) => {
    const group = new THREE.Group();
    const concrete = lib.standard('concrete', { tint: '#5c635f', roughness: 0.96 });
    const plaster = lib.standard('plaster', { tint: '#8a8174', roughness: 0.9 });
    const rust = lib.standard('brick', { tint: '#7a4632', roughness: 0.75, metalness: 0.35 });
    const black = lib.color('#141210', { roughness: 0.52, metalness: 0.12 });
    const gold = lib.color('#e0b44a', { roughness: 0.36, metalness: 0.68 });
    const dark = lib.color('#0c0b0a', { roughness: 0.95 });
    const bulb = lib.color('#ffe1b0', { roughness: 0.25, emissive: '#ffb15a', emissiveIntensity: 1.6 });
    const iron = lib.color('#3e3934', { roughness: 0.48, metalness: 0.7 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(4.5, 2.3, 0.8)), concrete);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(2.4, 0.01, 1.25);
    group.add(pad);

    addBox(lib, group, plaster, 0.25, 0, 0.15, 1.45, 3.25, 0.32, 0.55);
    addBox(lib, group, plaster, 2.95, 0, 0.15, 1.6, 3.25, 0.32, 0.55);
    addBox(lib, group, plaster, 1.7, 2.28, 0.15, 1.25, 0.97, 0.32, 0.4);
    addBox(lib, group, plaster, 1.7, 0, 0.15, 1.25, 0.14, 0.32, 0.3);
    addBox(lib, group, dark, 1.82, 0.14, 0.22, 1.02, 2.08, 0.16, 0.3);
    addBox(lib, group, concrete, 1.78, 0, 0.42, 1.1, 0.1, 0.55, 0.3);
    addBox(lib, group, rust, 1.7, 2.2, 0.38, 1.25, 0.08, 0.12, 0.15);

    addBox(lib, group, iron, 2.22, 2.48, 0.4, 0.08, 0.08, 0.9, 0.12);
    addBox(lib, group, rust, 2.18, 2.42, 0.4, 0.16, 0.08, 0.16, 0.1);
    const brace = new THREE.Mesh(lib.track(worldUvBox(0.05, 0.55, 0.05, 0.12)), iron);
    brace.position.set(2.05, 2.25, 0.85);
    brace.rotation.x = 0.7;
    group.add(brace);

    for (let i = 0; i < 10; i++) {
      const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.034, 0.008, 6, 8)), iron);
      link.position.set(2.26, 2.4 - i * 0.07, 1.22);
      link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
      group.add(link);
    }

    const sign = new THREE.Group();
    sign.position.set(2.26, 1.52, 1.24);
    group.add(sign);

    const body = new THREE.Mesh(lib.track(worldUvBox(0.42, 0.5, 0.04, 0.2)), black);
    sign.add(body);
    const wingL = new THREE.Mesh(lib.track(worldUvBox(0.56, 0.2, 0.036, 0.2)), black);
    wingL.position.set(-0.4, 0.04, 0);
    wingL.rotation.z = 0.6;
    sign.add(wingL);
    const wingR = new THREE.Mesh(lib.track(worldUvBox(0.56, 0.2, 0.036, 0.2)), black);
    wingR.position.set(0.4, 0.04, 0);
    wingR.rotation.z = -0.6;
    sign.add(wingR);
    const earL = new THREE.Mesh(lib.track(worldUvBox(0.1, 0.16, 0.03, 0.1)), black);
    earL.position.set(-0.1, 0.32, 0);
    earL.rotation.z = 0.4;
    sign.add(earL);
    const earR = new THREE.Mesh(lib.track(worldUvBox(0.1, 0.16, 0.03, 0.1)), black);
    earR.position.set(0.1, 0.32, 0);
    earR.rotation.z = -0.4;
    sign.add(earR);

    const gBody = new THREE.Mesh(lib.track(worldUvBox(0.28, 0.34, 0.012, 0.15)), gold);
    gBody.position.set(0, 0, 0.026);
    sign.add(gBody);
    const gWingL = new THREE.Mesh(lib.track(worldUvBox(0.4, 0.1, 0.01, 0.12)), gold);
    gWingL.position.set(-0.36, 0.05, 0.026);
    gWingL.rotation.z = 0.6;
    sign.add(gWingL);
    const gWingR = new THREE.Mesh(lib.track(worldUvBox(0.4, 0.1, 0.01, 0.12)), gold);
    gWingR.position.set(0.36, 0.05, 0.026);
    gWingR.rotation.z = -0.6;
    sign.add(gWingR);
    const coin = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.016, 14)), gold);
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, -0.02, 0.04);
    sign.add(coin);
    const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.04, 0.008, 6, 8)), iron);
    ring.position.set(0, 0.3, 0.02);
    sign.add(ring);

    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.055, 10, 8)), bulb);
    lamp.position.set(2.55, 2.32, 1.05);
    group.add(lamp);
    addBox(lib, group, iron, 2.52, 2.36, 0.95, 0.06, 0.08, 0.06, 0.08);

    return group;
  },
};
