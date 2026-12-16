import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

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
  tile = 0,
): THREE.Mesh => {
  const geo = lib.track(tile > 0 ? worldUvBox(w, h, d, tile) : new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addWire = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  sag: number,
  radius: number,
): void => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(ax, ay, az),
    new THREE.Vector3((ax + bx) / 2, (ay + by) / 2 - sag, (az + bz) / 2),
    new THREE.Vector3(bx, by, bz),
  ]);
  const geo = lib.track(new THREE.TubeGeometry(curve, 8, radius, 5, false));
  group.add(new THREE.Mesh(geo, mat));
};

export const element: ArchitectureElement = {
  id: 'p82-trolley-wires',
  name: 'Trolleybus wires',
  place: 'Moscow parade',
  footprint: { w: 24, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p82-trolley-wires';

    const wallMat = lib.standard('plaster', { tint: '#cfc8b8', roughness: 0.93 });
    const trim = lib.standard('plaster', { tint: '#b7b0a0', roughness: 0.9 });
    const road = lib.standard('concrete', { tint: '#3a3c38', roughness: 0.97 });
    const lane = lib.standard('concrete', { tint: '#534c44', roughness: 0.98 });
    const kerb = lib.standard('concrete', { tint: '#8a8680', roughness: 0.92 });
    const glass = lib.color('#243038', { roughness: 0.18, metalness: 0.35 });
    const wireMat = lib.color('#1a1c20', { roughness: 0.32, metalness: 0.74 });
    const poleMat = lib.color('#3c4348', { roughness: 0.5, metalness: 0.42 });
    const ceramic = lib.color('#f1ece4', { roughness: 0.38 });
    const frogMat = lib.color('#8d9296', { roughness: 0.3, metalness: 0.72 });

    addBox(lib, group, wallMat, 4.5, 0, 0.15, 19.15, 8.15, 3.2, 2.2);
    addBox(lib, group, trim, 4.5, 7.85, 0.1, 19.15, 0.28, 3.35, 1.6);
    addBox(lib, group, wallMat, 0.2, 0, 0.15, 4.15, 9.35, 9.7, 2.2);
    addBox(lib, group, trim, 0.15, 9.05, 0.1, 4.25, 0.28, 9.85, 1.6);

    for (let i = 0; i < 6; i++) {
      const x = 6.1 + i * 2.55;
      addBox(lib, group, glass, x, 1.7, 3.22, 0.85, 1.15, 0.08);
      addBox(lib, group, glass, x, 4.55, 3.22, 0.85, 1.15, 0.08);
    }

    addBox(lib, group, road, 4.75, 0, 3.45, 18.85, 0.06, 12.15, 2.4);
    addBox(lib, group, lane, 0.35, 0, 10.15, 3.85, 0.05, 7.35, 2);
    addBox(lib, group, kerb, 4.35, 0, 10.05, 0.18, 0.14, 7.5, 1);

    const supports = [5.9, 10.7, 15.5, 20.3];
    const farFace = 3.35;
    const poleZ = 15.35;
    const pairs: Array<[number, number]> = [
      [6.45, 7.15],
      [10.85, 11.55],
    ];
    const contactY = 6.85;
    const messengerY = 7.48;
    const contactSag = 0.22;
    const messengerSag = 0.08;

    const poleGeo = lib.track(new THREE.CylinderGeometry(0.07, 0.09, 8.7, 8));
    const rosetteGeo = lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10));
    rosetteGeo.rotateX(Math.PI / 2);
    const innerGeo = lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8));
    innerGeo.rotateX(Math.PI / 2);

    for (const x of supports) {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, 8.7 / 2, poleZ);
      group.add(pole);
      addBox(lib, group, poleMat, x - 0.28, 0, poleZ - 0.28, 0.56, 0.18, 0.56);
      addBox(lib, group, poleMat, x - 0.06, 8.15, poleZ - 0.85, 0.12, 0.1, 0.9);
      const rose = new THREE.Mesh(rosetteGeo, ceramic);
      rose.position.set(x, messengerY + 0.15, farFace + 0.05);
      group.add(rose);
      const eye = new THREE.Mesh(innerGeo, wireMat);
      eye.position.set(x, messengerY + 0.15, farFace + 0.09);
      group.add(eye);
      addWire(lib, group, wireMat, x, messengerY + 0.22, farFace, x, messengerY + 0.22, poleZ, 0.14, 0.028);
    }

    const xEnd = supports[supports.length - 1] ?? 20.3;
    for (const pair of pairs) {
      const [zA, zB] = pair;
      const zMid = (zA + zB) / 2;
      for (let i = 0; i < supports.length - 1; i++) {
        const x0 = supports[i];
        const x1 = supports[i + 1];
        if (x0 === undefined || x1 === undefined) continue;
        addWire(lib, group, wireMat, x0, contactY, zA, x1, contactY, zA, contactSag, 0.032);
        addWire(lib, group, wireMat, x0, contactY, zB, x1, contactY, zB, contactSag, 0.032);
        addWire(lib, group, wireMat, x0, messengerY, zMid, x1, messengerY, zMid, messengerSag, 0.022);
        const mid = (x0 + x1) / 2;
        addBox(lib, group, wireMat, mid - 0.012, contactY - contactSag, zA - 0.012, 0.024, messengerY - messengerSag - (contactY - contactSag), 0.024);
        addBox(lib, group, wireMat, mid - 0.012, contactY - contactSag, zB - 0.012, 0.024, messengerY - messengerSag - (contactY - contactSag), 0.024);
      }
      for (const x of supports) {
        addBox(lib, group, wireMat, x - 0.012, contactY, zA - 0.012, 0.024, messengerY - contactY, 0.024);
        addBox(lib, group, wireMat, x - 0.012, contactY, zB - 0.012, 0.024, messengerY - contactY, 0.024);
      }
    }

    const branchY = contactY - 0.05;
    addWire(lib, group, wireMat, xEnd, branchY, 11.55, 22.15, branchY, 17.35, 0.16, 0.03);
    addWire(lib, group, wireMat, xEnd, branchY, 11.55 + 0.62, 22.75, branchY, 17.35, 0.16, 0.03);
    const endPole = new THREE.Mesh(poleGeo, poleMat);
    endPole.scale.set(1, 7.6 / 8.7, 1);
    endPole.position.set(22.55, 7.6 / 2, 17.15);
    group.add(endPole);
    addBox(lib, group, poleMat, 22.25, 7.15, 16.7, 0.7, 0.08, 0.1);

    const frog = addBox(lib, group, frogMat, xEnd - 0.28, contactY - 0.02, 11.42, 0.56, 0.05, 0.26);
    frog.rotation.y = Math.PI / 4;
    addBox(lib, group, frogMat, xEnd - 0.16, contactY + 0.04, 11.5, 0.32, 0.04, 0.18);

    return group;
  },
};
