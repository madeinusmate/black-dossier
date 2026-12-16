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

const barrelGeometry = (outerR: number, innerR: number, length: number): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI, false);
  shape.lineTo(-innerR, 0);
  shape.absarc(0, 0, innerR, Math.PI, 0, true);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: 18 });
  geo.translate(0, 0, -length / 2);
  geo.computeVertexNormals();
  return geo;
};

export const element: ArchitectureElement = {
  id: 'p80-metro-pavilion',
  name: 'Metro pavilion',
  place: 'Moscow parade',
  footprint: { w: 12, d: 13.2 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p80-metro-pavilion';

    const rough = lib.standard('rock', { tint: '#7d564c', roughness: 0.97 });
    const polished = lib.standard('rock', { tint: '#9a463f', roughness: 0.32, metalness: 0.14 });
    const vaultMat = lib.standard('rock', { tint: '#8a4e46', roughness: 0.62 });
    const stepMat = lib.standard('rock', { tint: '#c4b2a4', roughness: 0.48 });
    const dark = lib.color('#100e0e', { roughness: 1 });
    const bronze = lib.color('#3a322c', { roughness: 0.4, metalness: 0.62 });
    const letterMat = lib.color('#e4d2a4', { roughness: 0.45, metalness: 0.35 });
    const lampMetal = lib.color('#2a2c30', { roughness: 0.32, metalness: 0.72 });
    const globeMat = lib.color('#f4efe4', { roughness: 0.22, emissive: '#ffc98a', emissiveIntensity: 0.85 });
    const capMat = rough.clone();
    capMat.side = THREE.DoubleSide;
    lib.track(capMat);

    const deck = 0.92;
    const xL = 2.35;
    const xR = 9.65;
    const zB = 1.55;
    const zF = 7.25;
    const pier = 0.72;
    const ixL = xL + pier;
    const ixR = xR - pier;
    const span = ixR - ixL;
    const outerR = span / 2 + 0.18;
    const innerR = outerR - 0.4;
    const spring = deck + 2.2;
    const centerX = (xL + xR) / 2;

    addBox(lib, group, rough, 0.15, 0, 0.15, 11.7, 0.24, 12.9, 1.8);
    addBox(lib, group, rough, 0.4, 0.24, zF, 11.2, deck - 0.24, 13.2 - 1.45 - zF, 1.6);
    addBox(lib, group, stepMat, 0.55, 0.24, 13.2 - 1.4, 10.9, 0.28, 0.85, 1.5);
    addBox(lib, group, rough, 0.4, 0.24, 0.4, xL - 0.4, deck - 0.24, zF - 0.4, 1.6);
    addBox(lib, group, rough, xR, 0.24, 0.4, 12 - 0.4 - xR, deck - 0.24, zF - 0.4, 1.6);
    addBox(lib, group, rough, xL, 0.24, 0.4, xR - xL, deck - 0.24, zB - 0.4, 1.6);

    const pierH = spring + 0.06;
    const piers: Array<[number, number]> = [
      [xL, zF - pier],
      [xR - pier, zF - pier],
      [xL, zB],
      [xR - pier, zB],
    ];
    for (const [px, pz] of piers) {
      addBox(lib, group, rough, px, 0, pz, pier, pierH, pier, 1.3);
    }
    addBox(lib, group, polished, ixL - 0.08, deck, zF - 0.06, 0.14, 2.15, 0.16, 0.8);
    addBox(lib, group, polished, ixR - 0.06, deck, zF - 0.06, 0.14, 2.15, 0.16, 0.8);

    addBox(lib, group, rough, xL + 0.08, deck, zB + pier, 0.24, 0.42, zF - pier - (zB + pier), 1.2);
    addBox(lib, group, rough, xR - pier - 0.32, deck, zB + pier, 0.24, 0.42, zF - pier - (zB + pier), 1.2);

    addBox(lib, group, rough, xL, 0, zB, xR - xL, spring, pier, 1.4);
    addBox(lib, group, dark, centerX - 0.85, 0.08, zB + pier - 0.02, 1.7, 1.35, 0.08);

    const stairNear = zF - pier - 0.04;
    const stairFar = zB + pier + 0.55;
    const steps = 6;
    const rise = 0.12;
    const tread = (stairNear - stairFar) / steps;
    const stepX = ixL + 0.08;
    const stepW = ixR - ixL - 0.16;
    for (let i = 0; i < steps; i++) {
      const yTop = deck - (i + 1) * rise;
      const zFront = stairNear - i * tread;
      addBox(lib, group, i < 2 ? polished : stepMat, stepX, 0, zFront - tread, stepW, yTop, tread + 0.02, 1.1);
    }
    addBox(lib, group, dark, stepX, 0.04, zB + pier, stepW, 0.06, stairFar - (zB + pier));

    const vaultLength = zF - (zB + 0.42);
    const vaultCenterZ = (zF + zB + 0.42) / 2;
    const vault = new THREE.Mesh(lib.track(barrelGeometry(outerR, innerR, vaultLength)), vaultMat);
    vault.position.set(centerX, spring, vaultCenterZ);
    group.add(vault);

    const capGeo = lib.track(new THREE.CircleGeometry(outerR - 0.02, 22, 0, Math.PI));
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(centerX, spring, zB + 0.4);
    group.add(cap);

    const bandW = 5.7;
    const bandH = 0.32;
    const bandY = spring + 0.38;
    const bandZ = zF - 0.08;
    addBox(lib, group, polished, centerX - bandW / 2, bandY, bandZ, bandW, bandH, 0.16, 0.6);
    const glyphs = [0.16, 0.28, 0.18, 0.34, 0.2, 0.16, 0.26];
    let glyphX = centerX - 1.15;
    for (const gw of glyphs) {
      addBox(lib, group, letterMat, glyphX, bandY + 0.07, bandZ + 0.08, gw, 0.22, 0.04);
      glyphX += gw + 0.08;
    }

    const hangDoor = (hingeX: number, swing: number, dir: 1 | -1): void => {
      const hinge = new THREE.Group();
      hinge.position.set(hingeX, deck, zF);
      hinge.rotation.y = swing;
      const doorW = 1.02;
      const doorH = 2.18;
      const doorT = 0.09;
      const doorGeo = lib.track(new THREE.BoxGeometry(doorW, doorH, doorT));
      const door = new THREE.Mesh(doorGeo, bronze);
      door.position.set(dir * (doorW / 2), doorH / 2, doorT / 2);
      hinge.add(door);
      const pullGeo = lib.track(new THREE.BoxGeometry(0.04, 0.72, 0.05));
      const pull = new THREE.Mesh(pullGeo, letterMat);
      pull.position.set(dir * (doorW - 0.14), doorH * 0.48, doorT + 0.02);
      hinge.add(pull);
      group.add(hinge);
    };
    hangDoor(ixL, -1.25, 1);
    hangDoor(ixR, 1.25, -1);

    const addGlobe = (x: number, z: number): void => {
      addBox(lib, group, rough, x - 0.22, deck, z - 0.22, 0.44, 0.36, 0.44, 0.8);
      const postH = 1.42;
      const postGeo = lib.track(new THREE.CylinderGeometry(0.06, 0.08, postH, 8));
      const post = new THREE.Mesh(postGeo, lampMetal);
      post.position.set(x, deck + 0.36 + postH / 2, z);
      group.add(post);
      const globeGeo = lib.track(new THREE.SphereGeometry(0.3, 16, 12));
      const globe = new THREE.Mesh(globeGeo, globeMat);
      globe.position.set(x, deck + 0.36 + postH + 0.22, z);
      group.add(globe);
      const neckGeo = lib.track(new THREE.CylinderGeometry(0.1, 0.07, 0.12, 8));
      const neck = new THREE.Mesh(neckGeo, lampMetal);
      neck.position.set(x, deck + 0.36 + postH + 0.02, z);
      group.add(neck);
    };
    addGlobe(xL - 0.95, zF + 0.95);
    addGlobe(xR + 0.95, zF + 0.95);

    return group;
  },
};
