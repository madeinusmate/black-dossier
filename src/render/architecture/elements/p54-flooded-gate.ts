import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p54-flooded-gate',
  name: 'Flooded water-gate',
  place: 'Venice',
  front: '-z',
  footprint: { w: 14, d: 11 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 2): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const stone = lib.color('#e3dccf', { roughness: 0.84 });
    const stoneDark = lib.color('#c9c0b0', { roughness: 0.9 });
    const slime = lib.color('#3b5943', { roughness: 0.98 });
    const brick = lib.standard('brick', { tint: '#e8b89a', roughness: 0.92 });
    const plaster = lib.standard('plaster', { tint: '#e7d5be', roughness: 0.94 });
    const jute = lib.color('#8d7a4e', { roughness: 0.96 });
    const juteDark = lib.color('#6f5d3b', { roughness: 0.97 });
    const plank = lib.standard('planks', { tint: '#8a6a42', roughness: 0.88 });
    const doorWood = lib.standard('planks', { tint: '#4a3b2c', roughness: 0.84 });
    const iron = lib.color('#3a4044', { roughness: 0.4, metalness: 0.7 });
    const pave = lib.standard('cobble', { tint: '#d8d2c4', roughness: 0.95 });
    const wet = lib.color('#b3ad9f', { roughness: 0.96 });

    const wallX = 1.35;
    const wallW = 10.15;
    const wallZ = 5.4;
    const wallT = 0.66;
    const wallH = 3.85;
    const doorX = 5.2;
    const doorW = 1.88;
    const threshY = 0.28;
    const doorTop = 3.12;
    const waterY = 1.12;
    const stepTop = 1.54;
    const stepZ = 3.2;
    const stepD = wallZ - stepZ;

    box(plaster, wallX, 0, wallZ, doorX - wallX, wallH, wallT, 2.4);
    box(plaster, doorX + doorW, 0, wallZ, wallX + wallW - doorX - doorW, wallH, wallT, 2.4);
    box(plaster, doorX, doorTop, wallZ, doorW, wallH - doorTop, wallT, 2.4);
    box(brick, wallX, 0, wallZ + wallT, 0.42, wallH, 2.4, 2);
    box(brick, wallX + wallW - 0.42, 0, wallZ + wallT, 0.42, wallH, 2.4, 2);

    box(stone, doorX - 0.16, 0, wallZ - 0.06, 0.16, doorTop + 0.08, wallT + 0.12);
    box(stone, doorX + doorW, 0, wallZ - 0.06, 0.16, doorTop + 0.08, wallT + 0.12);
    box(stoneDark, doorX - 0.16, doorTop, wallZ - 0.08, doorW + 0.32, 0.28, wallT + 0.16);
    box(stone, doorX - 0.08, threshY - 0.08, wallZ - 0.12, doorW + 0.16, 0.14, wallT + 0.36);

    box(slime, wallX, 0.48, wallZ - 0.05, doorX - wallX, waterY - 0.46, 0.07);
    box(slime, doorX + doorW, 0.48, wallZ - 0.05, wallX + wallW - doorX - doorW, waterY - 0.46, 0.07);
    box(slime, doorX - 0.14, 0.48, wallZ + 0.04, 0.08, waterY - 0.46, wallT - 0.08);
    box(slime, doorX + doorW + 0.06, 0.48, wallZ + 0.04, 0.08, waterY - 0.46, wallT - 0.08);
    box(slime, doorX, 0.2, wallZ - 0.02, doorW, 0.1, wallT);

    const hinge = new THREE.Group();
    hinge.position.set(doorX + 0.04, threshY, wallZ + wallT - 0.02);
    hinge.rotation.y = 0.72;
    const leafGeo = lib.track(worldUvBox(1.55, doorTop - threshY - 0.08, 0.07, 1.1));
    leafGeo.translate(0.775, (doorTop - threshY - 0.08) / 2, 0.035);
    const leaf = new THREE.Mesh(leafGeo, doorWood);
    hinge.add(leaf);
    const wetLeaf = lib.track(worldUvBox(1.55, waterY - threshY + 0.02, 0.04, 1));
    wetLeaf.translate(0.775, (waterY - threshY + 0.02) / 2, 0.09);
    hinge.add(new THREE.Mesh(wetLeaf, slime));
    group.add(hinge);

    const hingeGeo = lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 6));
    for (const hy of [0.7, 2.15]) {
      const pin = new THREE.Mesh(hingeGeo, iron);
      pin.position.set(doorX + 0.02, hy, wallZ + wallT - 0.02);
      group.add(pin);
    }
    const wedge = lib.track(worldUvBox(0.16, 0.1, 0.28, 0.6));
    const wedgeMesh = new THREE.Mesh(wedge, stoneDark);
    wedgeMesh.position.set(doorX + 1.15, 0.08, wallZ + wallT + 0.85);
    group.add(wedgeMesh);

    box(pave, 0.4, 0, 0.35, 13.2, stepTop, stepD - 0.05, 1.5);
    box(stone, 0.4, stepTop - 0.08, stepZ, 13.2, 0.08, 0.12);
    box(wet, doorX - 0.2, 0.04, wallZ, doorW + 0.4, 0.06, wallT);

    const bag = (x: number, y: number, z: number, rot: number, dark = false): void => {
      const geo = lib.track(worldUvBox(0.62, 0.28, 0.36, 0.8));
      const mesh = new THREE.Mesh(geo, dark ? juteDark : jute);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rot;
      group.add(mesh);
    };
    bag(5.55, stepTop + 0.16, 4.55, 0.08);
    bag(6.25, stepTop + 0.16, 4.62, -0.12);
    bag(6.9, stepTop + 0.16, 4.5, 0.18);
    bag(5.85, stepTop + 0.44, 4.58, 0.05, true);
    bag(6.55, stepTop + 0.44, 4.55, -0.08, true);
    bag(11.15, stepTop + 0.16, 4.35, 0.2);
    bag(11.75, stepTop + 0.16, 4.48, -0.1);
    bag(11.45, stepTop + 0.44, 4.4, 0.04, true);
    box(plank, 5.35, stepTop + 0.62, 4.42, 2.15, 0.07, 0.32, 1.1);
    box(plank, 10.95, stepTop + 0.6, 4.28, 1.15, 0.06, 0.28, 1.1);

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(13.3, 5.45));
    waterGeo.rotateX(-Math.PI / 2);
    const canal = new THREE.Mesh(waterGeo, waterMat);
    canal.position.set(7, waterY, wallZ + 5.45 / 2);
    group.add(canal);

    return group;
  },
};
