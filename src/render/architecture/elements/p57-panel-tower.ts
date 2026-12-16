import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addUv = (
  group: THREE.Group,
  lib: MaterialLibrary,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
  tile = 1.7,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), material);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

const addCylinder = (
  group: THREE.Group,
  lib: MaterialLibrary,
  radius: number,
  length: number,
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh => {
  const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, length, 10)), material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p57-panel-tower',
  name: 'Panel observation tower',
  place: 'Bornholmer',
  footprint: { w: 8, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p57-panel-tower';

    const concrete = lib.standard('concrete', { tint: '#c9c6bc', roughness: 0.93 });
    const panelA = lib.standard('concrete', { tint: '#d2cfc4', roughness: 0.9 });
    const panelB = lib.standard('concrete', { tint: '#b7c0b0', roughness: 0.9 });
    const jointMat = lib.color('#23251f', { roughness: 0.96, metalness: 0.02 });
    const steel = lib.color('#5c645e', { roughness: 0.46, metalness: 0.64 });
    const frame = lib.color('#2a2e30', { roughness: 0.4, metalness: 0.72 });
    const doorMat = lib.color('#3c4638', { roughness: 0.62, metalness: 0.28 });
    const glass = lib.color('#8ec9d6', { roughness: 0.08, metalness: 0.28, emissive: '#164552', emissiveIntensity: 0.75 });
    const glow = lib.color('#fff3cc', { roughness: 0.3, metalness: 0.05, emissive: '#ffe09a', emissiveIntensity: 1.8 });

    const x0 = 2.55;
    const z0 = 2.15;
    const side = 2.6;
    const t = 0.12;
    const post = 0.11;
    const gap = 0.12;
    const rows = 4;
    const panelH = 2.06;
    const y0 = 0.24;
    const usable = side - post * 2;
    const panelW = (usable - gap) / 2;
    const shaftTop = y0 + rows * panelH + (rows - 1) * gap;
    const ringH = 0.26;
    const floorY = shaftTop + ringH;
    const floorH = 0.12;
    const glassY = floorY + floorH;
    const glassH = 1.68;
    const roofY = glassY + glassH;
    const roofH = 0.11;

    addUv(group, lib, 5.2, 0.1, 5.8, 1.4, 0, 1.15, concrete, 2.2);

    const postH = floorY - 0.1;
    const posts: Array<[number, number]> = [
      [x0, z0],
      [x0 + side - post, z0],
      [x0, z0 + side - post],
      [x0 + side - post, z0 + side - post],
    ];
    for (const [px, pz] of posts) {
      addBox(group, lib, post, postH, post, px, 0.1, pz, steel).name = 'post';
    }

    const faces: Array<{ id: string; axis: 'x' | 'z'; x: number; z: number }> = [
      { id: 'south', axis: 'x', x: x0 + post, z: z0 },
      { id: 'north', axis: 'x', x: x0 + post, z: z0 + side - t },
      { id: 'west', axis: 'z', x: x0, z: z0 + post },
      { id: 'east', axis: 'z', x: x0 + side - t, z: z0 + post },
    ];

    for (const face of faces) {
      for (let row = 0; row < rows; row += 1) {
        if (face.id === 'south' && row === 0) continue;
        const y = y0 + row * (panelH + gap);
        for (let col = 0; col < 2; col += 1) {
          const along = col * (panelW + gap);
          const mat = (row + col) % 2 === 0 ? panelA : panelB;
          if (face.axis === 'x') {
            addUv(group, lib, panelW, panelH, t, face.x + along, y, face.z, mat).name = 'panel';
          } else {
            addUv(group, lib, t, panelH, panelW, face.x, y, face.z + along, mat).name = 'panel';
          }
        }
      }
      for (let row = 0; row < rows - 1; row += 1) {
        const y = y0 + (row + 1) * panelH + row * gap;
        if (face.axis === 'x') {
          addBox(group, lib, usable, gap, t * 0.42, face.x, y, face.z + t * 0.3, jointMat).name = 'joint';
        } else {
          addBox(group, lib, t * 0.42, gap, usable, face.x + t * 0.3, y, face.z, jointMat).name = 'joint';
        }
      }
      const jointAlong = panelW;
      if (face.id === 'south') {
        const y = y0 + panelH + gap;
        const h = shaftTop - y;
        addBox(group, lib, gap, h, t * 0.42, face.x + jointAlong, y, face.z + t * 0.3, jointMat).name = 'joint';
      } else if (face.axis === 'x') {
        addBox(group, lib, gap, shaftTop - y0, t * 0.42, face.x + jointAlong, y0, face.z + t * 0.3, jointMat).name = 'joint';
      } else {
        addBox(group, lib, t * 0.42, shaftTop - y0, gap, face.x + t * 0.3, y0, face.z + jointAlong, jointMat).name = 'joint';
      }
    }

    const centerX = x0 + side / 2;
    const doorW = 0.9;
    const doorH = 2.02;
    const doorX = centerX - doorW / 2;
    const leftX = x0 + post;
    const leftW = doorX - 0.04 - leftX;
    const rightX = doorX + doorW + 0.04;
    const rightW = x0 + side - post - rightX;
    addUv(group, lib, leftW, panelH, t, leftX, y0, z0, panelA).name = 'panel';
    addUv(group, lib, rightW, panelH, t, rightX, y0, z0, panelB).name = 'panel';
    addBox(group, lib, 0.06, doorH, 0.08, doorX - 0.06, y0, z0 - 0.02, frame);
    addBox(group, lib, 0.06, doorH, 0.08, doorX + doorW, y0, z0 - 0.02, frame);
    addBox(group, lib, doorW + 0.12, 0.08, 0.1, doorX - 0.06, y0 + panelH - 0.02, z0 - 0.02, frame);

    const hinge = new THREE.Group();
    hinge.position.set(doorX, 0, z0);
    hinge.rotation.y = 0.58;
    const door = new THREE.Mesh(lib.track(new THREE.BoxGeometry(doorW, doorH, 0.045)), doorMat);
    door.position.set(doorW / 2, y0 + doorH / 2, -0.03);
    door.name = 'door';
    hinge.add(door);
    const handle = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.04, 0.14, 0.06)), steel);
    handle.position.set(doorW - 0.12, y0 + 1.02, -0.06);
    hinge.add(handle);
    const vision = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.18, 0.1, 0.02)), glass);
    vision.position.set(doorW / 2, y0 + 1.55, -0.035);
    hinge.add(vision);
    group.add(hinge);
    addBox(group, lib, 1.15, 0.08, 0.48, doorX - 0.12, 0.1, z0 - 0.52, concrete);

    const slitGeo = lib.track(new THREE.BoxGeometry(0.16, 0.48, 0.03));
    const placeSlit = (cx: number, cy: number, cz: number, rotY: number): void => {
      const slit = new THREE.Mesh(slitGeo, glass);
      slit.position.set(cx, cy, cz);
      slit.rotation.y = rotY;
      slit.name = 'slit';
      group.add(slit);
    };
    for (let row = 0; row < rows; row += 1) {
      const cy = y0 + row * (panelH + gap) + panelH * 0.58;
      if (row !== 0) placeSlit(centerX, cy, z0 - 0.01, 0);
      placeSlit(centerX, cy, z0 + side + 0.01, 0);
      placeSlit(x0 - 0.01, cy, z0 + side / 2, Math.PI / 2);
      placeSlit(x0 + side + 0.01, cy, z0 + side / 2, Math.PI / 2);
    }

    const cx = x0 + side / 2;
    const cz = z0 + side / 2;
    addCylinder(group, lib, 0.045, floorY - 0.2, cx, (floorY + 0.16) / 2, cz, steel).name = 'stair';
    const treadGeo = lib.track(new THREE.BoxGeometry(0.72, 0.05, 0.24));
    const treadN = 18;
    for (let i = 0; i < treadN; i += 1) {
      const ang = 0.55 + i * ((Math.PI * 2 * 1.7) / treadN);
      const y = 0.48 + i * ((floorY - 0.85) / (treadN - 1));
      const tread = new THREE.Mesh(treadGeo, steel);
      tread.position.set(cx + Math.cos(ang) * 0.36, y, cz + Math.sin(ang) * 0.36);
      tread.rotation.y = -ang;
      tread.name = 'stair';
      group.add(tread);
    }

    addBox(group, lib, side, ringH, 0.16, x0, shaftTop, z0, concrete).name = 'ring';
    addBox(group, lib, side, ringH, 0.16, x0, shaftTop, z0 + side - 0.16, concrete).name = 'ring';
    addBox(group, lib, 0.16, ringH, side, x0, shaftTop, z0, concrete).name = 'ring';
    addBox(group, lib, 0.16, ringH, side, x0 + side - 0.16, shaftTop, z0, concrete).name = 'ring';

    const fx = x0 - 0.5;
    const fz = z0 - 0.2;
    const fw = side + 1.15;
    const fd = side + 2.15;
    addUv(group, lib, fw, floorH, fd, fx, floorY, fz, concrete, 1.8).name = 'cabin-floor';

    const gx = x0 - 0.28;
    const gz = z0 + 0.12;
    const gw = side + 0.7;
    const gd = side + 0.85;
    const glassT = 0.03;
    const northZ = gz + gd - glassT;
    addBox(group, lib, gw, glassH, glassT, gx, glassY, gz, glass).name = 'cabin-glass';
    addBox(group, lib, gw, glassH, glassT, gx, glassY, northZ, glass).name = 'cabin-glass';
    addBox(group, lib, glassT, glassH, gd, gx, glassY, gz, glass).name = 'cabin-glass';
    addBox(group, lib, glassT, glassH, gd, gx + gw - glassT, glassY, gz, glass).name = 'cabin-glass';

    addBox(group, lib, gw + 0.08, 0.05, 0.05, gx - 0.04, glassY, gz - 0.02, frame);
    addBox(group, lib, gw + 0.08, 0.05, 0.05, gx - 0.04, glassY + glassH - 0.04, gz - 0.02, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx - 0.02, glassY, gz - 0.02, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx + gw - 0.03, glassY, gz - 0.02, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx + gw / 2 - 0.025, glassY, gz - 0.01, frame);
    addBox(group, lib, gw, 0.05, 0.05, gx, glassY + glassH * 0.48, gz - 0.01, frame);

    addBox(group, lib, gw + 0.1, 0.06, 0.06, gx - 0.05, glassY + glassH - 0.02, northZ - 0.02, frame);
    addBox(group, lib, 0.05, glassH, 0.06, gx - 0.02, glassY, northZ - 0.01, frame);
    addBox(group, lib, 0.05, glassH, 0.06, gx + gw - 0.03, glassY, northZ - 0.01, frame);
    addBox(group, lib, 0.05, glassH, 0.07, gx + gw / 2 - 0.025, glassY, northZ - 0.02, frame).name = 'mullion';
    addBox(group, lib, gw + 0.16, 0.07, 0.52, gx - 0.08, glassY + glassH - 0.02, northZ + 0.01, steel).name = 'visor';

    addBox(group, lib, 0.05, glassH, 0.05, gx - 0.02, glassY, gz, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx - 0.02, glassY, gz + gd - 0.05, frame);
    addBox(group, lib, 0.05, 0.05, gd, gx - 0.02, glassY + glassH * 0.5, gz, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx + gw - 0.03, glassY, gz, frame);
    addBox(group, lib, 0.05, glassH, 0.05, gx + gw - 0.03, glassY, gz + gd - 0.05, frame);
    addBox(group, lib, 0.05, 0.05, gd, gx + gw - 0.03, glassY + glassH * 0.5, gz, frame);

    const rx = fx - 0.1;
    const rz = fz - 0.08;
    const rw = fw + 0.2;
    const rd = northZ + 0.45 - rz;
    addUv(group, lib, rw, roofH, rd, rx, roofY, rz, concrete, 1.8).name = 'cabin-roof';

    const frontZ = fz + fd - 0.12;
    const railY = glassY;
    const railTop = railY + 0.9;
    for (let i = 0; i < 4; i += 1) {
      const x = fx + 0.28 + i * ((fw - 0.56) / 3);
      addBox(group, lib, 0.04, 0.9, 0.04, x, railY, frontZ, steel).name = 'rail';
    }
    addBox(group, lib, fw - 0.4, 0.04, 0.04, fx + 0.2, railTop, frontZ, steel).name = 'rail';
    addBox(group, lib, fw - 0.4, 0.035, 0.035, fx + 0.2, railY + 0.46, frontZ, steel).name = 'rail';
    const sideRailD = frontZ - (northZ + 0.05);
    addBox(group, lib, 0.04, 0.04, sideRailD, fx + 0.22, railTop, northZ + 0.05, steel).name = 'rail';
    addBox(group, lib, 0.04, 0.04, sideRailD, fx + fw - 0.26, railTop, northZ + 0.05, steel).name = 'rail';
    addBox(group, lib, 0.04, 0.9, 0.04, fx + 0.22, railY, northZ + 0.02, steel).name = 'rail';
    addBox(group, lib, 0.04, 0.9, 0.04, fx + fw - 0.26, railY, northZ + 0.02, steel).name = 'rail';

    const lampX = fx + fw / 2 - 0.09;
    addBox(group, lib, 0.06, 0.06, 0.38, lampX, railY + 0.72, frontZ, steel).name = 'lamp-mount';
    addBox(group, lib, 0.2, 0.14, 0.14, lampX - 0.07, railY + 0.66, frontZ + 0.34, frame).name = 'lamp-mount';
    addBox(group, lib, 0.14, 0.08, 0.03, lampX - 0.04, railY + 0.69, frontZ + 0.47, glow).name = 'lamp-mount';

    addBox(group, lib, 0.72, 0.04, 0.06, cx - 0.36, floorY + floorH, cz - 0.36, frame).name = 'hatch';
    addBox(group, lib, 0.72, 0.04, 0.06, cx - 0.36, floorY + floorH, cz + 0.3, frame).name = 'hatch';
    addBox(group, lib, 0.06, 0.04, 0.72, cx - 0.36, floorY + floorH, cz - 0.36, frame).name = 'hatch';
    addBox(group, lib, 0.06, 0.04, 0.72, cx + 0.3, floorY + floorH, cz - 0.36, frame).name = 'hatch';

    return group;
  },
};
