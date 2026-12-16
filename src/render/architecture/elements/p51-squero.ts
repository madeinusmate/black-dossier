import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const pointedHole = (left: number, opening: number, spring: number, rise: number, segs: number): THREE.Path => {
  const path = new THREE.Path();
  const right = left + opening;
  path.moveTo(right, 0);
  path.lineTo(right, spring);
  for (let i = 1; i < segs; i++) {
    const t = 1 - i / segs;
    const k = 1 - Math.abs(2 * t - 1) ** 0.55;
    path.lineTo(left + opening * t, spring + rise * k);
  }
  path.lineTo(left, spring);
  path.lineTo(left, 0);
  path.closePath();
  return path;
};

export const element: ArchitectureElement = {
  id: 'p51-squero',
  name: 'Squero shed',
  place: 'Venice',
  footprint: { w: 24, d: 18 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 1.4): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const span = (a: THREE.Vector3, b: THREE.Vector3, thick: number, mat: THREE.Material): void => {
      const dir = b.clone().sub(a);
      const len = dir.length();
      const unit = dir.clone().normalize();
      const geo = lib.track(new THREE.BoxGeometry(thick, len, thick));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(a).addScaledVector(unit, len / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
      group.add(mesh);
    };

    const tar = lib.standard('planks', { tint: '#2c2824', roughness: 0.86 });
    const board = lib.standard('planks', { tint: '#3a342c', roughness: 0.9 });
    const hullWood = lib.standard('planks', { tint: '#7a5a3c', roughness: 0.84 });
    const paleWood = lib.color('#c2ad8c', { roughness: 0.8 });
    const stone = lib.color('#e7e1d4', { roughness: 0.84 });
    const stoneDark = lib.color('#cfc6b6', { roughness: 0.9 });
    const slime = lib.color('#3c5a44', { roughness: 0.97 });
    const brick = lib.standard('brick', { tint: '#f0c2a4', roughness: 0.92 });
    const tiles = lib.standard('roof_tiles', { tint: '#e2b098', roughness: 0.88 });
    const iron = lib.color('#3e4448', { roughness: 0.4, metalness: 0.66 });
    const recess = lib.color('#171512', { roughness: 0.74 });

    const shedX = 1.15;
    const shedZ = 0.65;
    const shedW = 10.2;
    const shedD = 6.15;
    const floorY = 0.96;
    const eaves = 3.05;
    const ridge = 4.25;
    const waterY = 0.84;
    const post = 0.16;

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(23.2, 11.15));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(12, waterY, 12.05);
    group.add(water);

    box(board, shedX, 0.9, shedZ, shedW, 0.08, shedD - 0.45, 1.2);
    box(tar, shedX, 0, shedZ, 0.18, eaves, shedD);
    box(tar, shedX + shedW - 0.18, 0, shedZ, 0.18, eaves, shedD);
    box(tar, shedX, 0, shedZ, shedW, eaves, 0.16);
    for (let i = 0; i < 8; i++) {
      box(tar, shedX + 0.35 + i * 1.22, 0.15, shedZ + 0.16, 0.08, eaves - 0.2, 0.06);
    }

    const postsX = [shedX + 0.1, shedX + shedW / 2 - 0.08, shedX + shedW - 0.26];
    for (const px of postsX) box(tar, px, 0, shedZ + shedD - post, post, eaves, post);
    box(tar, shedX, eaves - 0.18, shedZ + shedD - 0.2, shedW, 0.18, 0.2);

    const gableSteps = 4;
    for (const gx of [shedX, shedX + shedW - 0.18]) {
      for (let i = 0; i < gableSteps; i++) {
        const t1 = (i + 1) / gableSteps;
        const z0 = shedZ + (shedD / 2) * (i / gableSteps);
        const z1 = shedZ + (shedD / 2) * t1;
        const h = (ridge - eaves) * t1;
        box(tar, gx, eaves, z0, 0.18, h, z1 - z0);
        const nz0 = shedZ + shedD - (shedD / 2) * t1;
        const nz1 = shedZ + shedD - (shedD / 2) * (i / gableSteps);
        box(tar, gx, eaves, nz0, 0.18, h, nz1 - nz0);
      }
    }

    const midZ = shedZ + shedD / 2;
    const slopeLen = Math.hypot(shedD / 2, ridge - eaves);
    const ang = Math.atan2(ridge - eaves, shedD / 2);
    const northRoof = lib.track(new THREE.BoxGeometry(shedW + 0.45, 0.08, slopeLen));
    const northMesh = new THREE.Mesh(northRoof, board);
    northMesh.position.set(shedX + shedW / 2, (eaves + ridge) / 2, (midZ + shedZ + shedD + 0.28) / 2);
    northMesh.rotation.x = ang;
    group.add(northMesh);
    const southRoof = lib.track(new THREE.BoxGeometry(shedW + 0.45, 0.08, slopeLen));
    const southMesh = new THREE.Mesh(southRoof, board);
    southMesh.position.set(shedX + shedW / 2, (eaves + ridge) / 2, (midZ + shedZ - 0.15) / 2);
    southMesh.rotation.x = -ang;
    group.add(southMesh);
    box(tar, shedX - 0.05, ridge - 0.04, midZ - 0.08, shedW + 0.1, 0.1, 0.16);

    for (let i = 0; i < 4; i++) {
      const x = shedX + 1.3 + i * 2.2;
      span(new THREE.Vector3(x, eaves, shedZ + 0.2), new THREE.Vector3(x, ridge, midZ), 0.1, tar);
      span(new THREE.Vector3(x, eaves, shedZ + shedD - 0.15), new THREE.Vector3(x, ridge, midZ), 0.1, tar);
    }

    const slipN = 6;
    for (let i = 0; i < slipN; i++) {
      const z = shedZ + shedD - 0.15 + i * 0.42;
      const y = 0.9 - i * 0.13;
      box(board, shedX + 3.15, Math.max(0.06, y), z, 3.8, 0.08, 0.38);
    }

    const len = 6.35;
    const pts: THREE.Vector2[] = [];
    const samples = 18;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const taper = Math.sin(Math.PI * t) ** 0.62;
      pts.push(new THREE.Vector2(0.46 * taper, (t ** 0.92) * len));
    }
    const hullGeo = lib.track(new THREE.LatheGeometry(pts, 14));
    hullGeo.rotateX(Math.PI / 2);
    hullGeo.scale(1, 0.52, 1);
    const hull = new THREE.Mesh(hullGeo, hullWood);
    hull.position.set(shedX + shedW / 2, 1.38, shedZ + 0.85);
    group.add(hull);
    box(paleWood, shedX + shedW / 2 - 0.42, 1.22, shedZ + 0.95, 0.84, 0.06, len * 0.72);
    box(iron, shedX + shedW / 2 - 0.04, 1.45, shedZ + 0.85 + len - 0.05, 0.08, 0.7, 0.08);
    box(iron, shedX + shedW / 2 - 0.22, 1.95, shedZ + 0.85 + len - 0.02, 0.44, 0.05, 0.08);
    box(iron, shedX + shedW / 2 - 0.16, 1.78, shedZ + 0.85 + len - 0.02, 0.32, 0.04, 0.06);
    for (const tz of [1.7, 3.4]) {
      box(tar, shedX + shedW / 2 - 0.7, floorY, shedZ + tz, 0.16, 0.42, 0.5);
      box(tar, shedX + shedW / 2 + 0.54, floorY, shedZ + tz, 0.16, 0.42, 0.5);
      box(tar, shedX + shedW / 2 - 0.7, floorY + 0.38, shedZ + tz, 1.4, 0.1, 0.5);
    }

    box(board, shedX + 0.4, floorY + 0.02, shedZ + 0.4, 1.6, 0.75, 0.55);
    box(iron, shedX + 0.55, floorY + 0.8, shedZ + 0.55, 0.7, 0.06, 0.08);
    const bucket = lib.track(new THREE.CylinderGeometry(0.16, 0.14, 0.28, 8));
    const bucketMesh = new THREE.Mesh(bucket, iron);
    bucketMesh.position.set(shedX + 1.5, floorY + 0.16, shedZ + 1.3);
    group.add(bucketMesh);
    const oar = lib.track(new THREE.BoxGeometry(0.08, 1.7, 0.05));
    const oarMesh = new THREE.Mesh(oar, paleWood);
    oarMesh.position.set(shedX + 0.45, 1.35, shedZ + 2.4);
    oarMesh.rotation.z = 0.22;
    group.add(oarMesh);
    for (let i = 0; i < 4; i++) {
      const curl = lib.track(new THREE.TorusGeometry(0.11 + (i % 2) * 0.04, 0.018, 4, 8, Math.PI * 1.35));
      const curlMesh = new THREE.Mesh(curl, paleWood);
      curlMesh.position.set(shedX + 2.2 + i * 0.7, floorY + 0.14, shedZ + 1.5 + (i % 3) * 0.45);
      curlMesh.rotation.x = 0.6 + i * 0.2;
      curlMesh.rotation.z = i * 0.8;
      group.add(curlMesh);
    }

    const palX = 13.15;
    const palZ = 11.55;
    const palW = 10.1;
    const palD = 5.35;
    const palSpring = waterY;
    const palRise = 1.15;
    const palSlab = 2.35;
    const palTop = 5.55;
    const palPier = 0.7;
    const palOpen = (palW - palPier * 4) / 3;
    const arcade = (z: number, depth: number): void => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(palW, 0);
      shape.lineTo(palW, palSlab);
      shape.lineTo(0, palSlab);
      shape.closePath();
      for (let i = 0; i < 3; i++) shape.holes.push(pointedHole(palPier + i * (palPier + palOpen), palOpen, palSpring, palRise, 12));
      const geo = lib.track(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }));
      const mesh = new THREE.Mesh(geo, stone);
      mesh.position.set(palX, 0, z);
      group.add(mesh);
    };
    arcade(palZ + palD - 0.5, 0.5);
    arcade(palZ, 0.48);
    box(stone, palX, 0, palZ, 0.48, palSlab, palD);
    box(stone, palX + palW - 0.48, 0, palZ, 0.48, palSlab, palD);
    box(stoneDark, palX - 0.04, palSlab - 0.08, palZ - 0.04, palW + 0.08, 0.16, palD + 0.08);
    box(brick, palX, palSlab + 0.08, palZ, 0.42, palTop - palSlab - 0.08, palD, 2);
    box(brick, palX + palW - 0.42, palSlab + 0.08, palZ, 0.42, palTop - palSlab - 0.08, palD, 2);
    box(brick, palX, palSlab + 0.08, palZ, palW, palTop - palSlab - 0.08, 0.42, 2);
    box(brick, palX, palSlab + 0.08, palZ + palD - 0.42, palW, palTop - palSlab - 0.08, 0.42, 2);
    for (let i = 0; i < 4; i++) {
      const wx = palX + 1.1 + i * 2.15;
      box(stone, wx, palSlab + 0.85, palZ + palD - 0.04, 0.7, 1.25, 0.1);
      box(recess, wx + 0.08, palSlab + 0.95, palZ + palD - 0.28, 0.54, 1.05, 0.08);
    }
    for (let i = 0; i < 3; i++) {
      const px = palX + palPier + i * (palPier + palOpen);
      box(slime, px + 0.04, 0.4, palZ + palD - 0.02, palPier - 0.08, waterY - 0.36, 0.08);
    }
    box(tiles, palX + 0.45, palTop, palZ + 0.4, palW - 0.9, 0.14, palD - 0.8, 1.6);
    box(stone, palX + 0.2, palTop + 0.1, palZ + 0.15, palW - 0.4, 0.42, 0.28);
    box(stone, palX + 0.2, palTop + 0.1, palZ + palD - 0.43, palW - 0.4, 0.42, 0.28);
    box(wetStone(lib), palX + 0.55, 0.06, palZ + 0.55, palW - 1.1, 0.06, palD - 1.1);

    return group;
  },
};

const wetStone = (lib: MaterialLibrary): THREE.Material => lib.color('#b7b1a3', { roughness: 0.95 });
