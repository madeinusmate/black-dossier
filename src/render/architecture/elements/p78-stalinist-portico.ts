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

export const element: ArchitectureElement = {
  id: 'p78-stalinist-portico',
  name: 'Stalinist portico',
  place: 'Moscow parade',
  footprint: { w: 18, d: 15 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p78-stalinist-portico';

    const stone = lib.standard('plaster', { tint: '#e6decc', roughness: 0.9 });
    const shadowWall = lib.standard('plaster', { tint: '#b3a890', roughness: 0.97 });
    const granite = lib.standard('rock', { tint: '#6a645b', roughness: 0.97 });
    const stepStone = lib.standard('rock', { tint: '#7d776c', roughness: 0.94 });
    const doorMat = lib.color('#120f0d', { roughness: 0.68 });
    const frameMat = lib.standard('plaster', { tint: '#ddd4c0', roughness: 0.84 });
    const soffitMat = lib.color('#2a2622', { roughness: 0.96 });
    const timber = lib.standard('planks', { tint: '#5c4030', roughness: 0.9 });
    const clothHem = lib.color('#c4161c', { roughness: 0.8 });
    const cloth = clothHem.clone();
    cloth.side = THREE.DoubleSide;
    lib.track(cloth);
    const roofMat = lib.standard('concrete', { tint: '#8d8982', roughness: 0.95 });

    const wallX = 0.5;
    const wallZ = 0.25;
    const wallW = 17;
    const wallD = 6.35;
    const wallH = 10.4;
    const wallFront = wallZ + wallD;

    addBox(lib, group, stone, wallX, 0, wallZ, wallW, wallH, wallD, 2.2);
    addBox(lib, group, roofMat, wallX + 0.4, wallH, wallZ + 0.35, wallW - 0.8, 0.16, wallD - 0.85, 2.4);

    const plinthH = 1.34;
    const plinthFront = 8.65;
    addBox(lib, group, granite, 0.18, 0, 0.12, 17.64, plinthH, plinthFront - 0.12, 1.8);

    addBox(lib, group, shadowWall, wallX + 0.7, plinthH, wallFront, wallW - 1.4, 6.5, 0.12, 2);

    const colXs = [2.05, 5.5, 8.95, 12.4, 15.85];
    const colZ = 7.82;
    const shaftR = 0.38;
    const shaftH = 5.85;
    const baseH = 0.36;
    const capH = 0.4;
    const shaftY = plinthH + baseH;
    const shaftGeo = lib.track(new THREE.CylinderGeometry(shaftR, shaftR * 1.05, shaftH, 12));
    const baseGeo = lib.track(new THREE.BoxGeometry(0.98, baseH, 0.98));
    const capGeo = lib.track(new THREE.BoxGeometry(1.08, capH, 1.08));
    const ringGeo = lib.track(new THREE.CylinderGeometry(0.52, 0.52, 0.11, 12));

    for (const cx of colXs) {
      const base = new THREE.Mesh(baseGeo, granite);
      base.position.set(cx, plinthH + baseH / 2, colZ);
      group.add(base);
      const shaft = new THREE.Mesh(shaftGeo, stone);
      shaft.position.set(cx, shaftY + shaftH / 2, colZ);
      group.add(shaft);
      const ring = new THREE.Mesh(ringGeo, stone);
      ring.position.set(cx, shaftY + shaftH - 0.02, colZ);
      group.add(ring);
      const cap = new THREE.Mesh(capGeo, stone);
      cap.position.set(cx, shaftY + shaftH + capH / 2, colZ);
      group.add(cap);
    }

    const corniceY = shaftY + shaftH + capH;
    addBox(lib, group, stone, 0.32, corniceY, wallFront - 0.15, 17.36, 0.28, 1.85, 1.6);
    const dentilGeo = lib.track(new THREE.BoxGeometry(0.2, 0.2, 0.26));
    for (let x = 0.62; x < 17.35; x += 0.5) {
      const dent = new THREE.Mesh(dentilGeo, stone);
      dent.position.set(x + 0.1, corniceY + 0.28 + 0.1, wallFront + 1.42);
      group.add(dent);
    }
    addBox(lib, group, stone, 0.14, corniceY + 0.46, wallFront - 0.4, 17.72, 0.46, 2.45, 1.5);
    addBox(lib, group, stone, 0.14, corniceY + 0.46, wallFront - 1.2, 0.52, 0.46, 1.25, 1.5);
    addBox(lib, group, stone, 17.34, corniceY + 0.46, wallFront - 1.2, 0.52, 0.46, 1.25, 1.5);

    const soffitD = colZ - shaftR - wallFront;
    addBox(lib, group, soffitMat, 1.2, corniceY - 0.08, wallFront, 15.6, 0.08, soffitD);

    const treads = 6;
    const rise = plinthH / (treads + 1);
    const stepD = 0.5;
    const stepX = 0.48;
    const stepW = 17.04;
    for (let i = 0; i < treads; i++) {
      const yTop = plinthH - (i + 1) * rise;
      const z0 = plinthFront + i * stepD;
      addBox(lib, group, stepStone, stepX, 0, z0, stepW, yTop, stepD + 0.015, 1.7);
    }
    const apronZ = plinthFront + treads * stepD;
    addBox(lib, group, granite, 0.3, 0, apronZ, 17.4, 0.07, 14.6 - apronZ, 1.8);

    for (let i = 0; i < colXs.length - 1; i++) {
      const left = colXs[i] ?? 0;
      const right = colXs[i + 1] ?? left;
      const cx = (left + right) / 2;
      const doorW = 1.26;
      const doorH = 4.05;
      const doorX = cx - doorW / 2;
      addBox(lib, group, doorMat, doorX, plinthH, wallFront + 0.16, doorW, doorH, 0.07);
      addBox(lib, group, frameMat, doorX - 0.12, plinthH, wallFront + 0.2, 0.12, doorH + 0.14, 0.12);
      addBox(lib, group, frameMat, doorX + doorW, plinthH, wallFront + 0.2, 0.12, doorH + 0.14, 0.12);
      addBox(lib, group, frameMat, doorX - 0.12, plinthH + doorH, wallFront + 0.2, doorW + 0.24, 0.16, 0.12);
    }

    const postX0 = colXs[0] ?? 2;
    const postX1 = colXs[colXs.length - 1] ?? 16;
    const frameZ = colZ + shaftR + 0.18;
    const frameY = 3.45;
    const frameH = 2.55;
    const railW = postX1 - postX0;
    addBox(lib, group, timber, postX0 - 0.07, frameY, frameZ, 0.14, frameH, 0.12, 1.2);
    addBox(lib, group, timber, postX1 - 0.07, frameY, frameZ, 0.14, frameH, 0.12, 1.2);
    addBox(lib, group, timber, postX0, frameY + frameH - 0.12, frameZ, railW, 0.12, 0.12, 1.2);
    addBox(lib, group, timber, postX0, frameY, frameZ, railW, 0.1, 0.12, 1.2);
    addBox(lib, group, clothHem, postX0 + 0.18, frameY + 0.12, frameZ + 0.08, railW - 0.36, 0.06, 0.03);

    const bannerW = railW - 0.42;
    const bannerH = frameH - 0.36;
    const bannerGeo = lib.track(new THREE.PlaneGeometry(bannerW, bannerH, 16, 6));
    const uvPos = bannerGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < uvPos.count; i++) {
      const px = uvPos.getX(i);
      const py = uvPos.getY(i);
      const nx = px / (bannerW / 2);
      const ny = (py + bannerH / 2) / bannerH;
      const sag = (1 - nx * nx) * (0.14 + (1 - ny) * 0.22);
      uvPos.setZ(i, sag);
    }
    uvPos.needsUpdate = true;
    bannerGeo.computeVertexNormals();
    const banner = new THREE.Mesh(bannerGeo, cloth);
    banner.position.set((postX0 + postX1) / 2, frameY + 0.12 + bannerH / 2, frameZ + 0.04);
    group.add(banner);

    return group;
  },
};
