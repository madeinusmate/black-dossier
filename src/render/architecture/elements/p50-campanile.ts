import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p50-campanile',
  name: 'Brick campanile',
  place: 'Venice',
  footprint: { w: 4.8, d: 4.8 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 2): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const stone = lib.color('#e4ddd0', { roughness: 0.84 });
    const stoneDark = lib.color('#c9c0b0', { roughness: 0.9 });
    const brick = lib.standard('brick', { tint: '#f0c0a0', roughness: 0.92 });
    const tiles = lib.standard('roof_tiles', { tint: '#d9a488', roughness: 0.86 });
    const bronze = lib.color('#8a6840', { roughness: 0.38, metalness: 0.62 });
    const clockFace = lib.color('#f3efe4', { roughness: 0.55 });
    const ink = lib.color('#1c1a17', { roughness: 0.5 });
    const recess = lib.color('#211c18', { roughness: 0.75 });

    const foot = 4.8;
    const shaft = 3.05;
    const ox = (foot - shaft) / 2;
    const oz = ox;
    const plinth = 3.72;
    const px = (foot - plinth) / 2;
    const shaftTop = 11.2;
    const belfryH = 2.48;
    const corniceH = 0.28;
    const pyrH = 1.72;
    const pyrBase = shaftTop + belfryH + corniceH;

    box(stoneDark, px, 0, px, plinth, 0.22, plinth);
    box(stone, px + 0.14, 0.22, px + 0.14, plinth - 0.28, 0.28, plinth - 0.28);
    box(brick, ox, 0.5, oz, shaft, shaftTop - 0.5, shaft, 2.2);
    box(stone, ox - 0.08, shaftTop - 0.16, oz - 0.08, shaft + 0.16, 0.16, shaft + 0.16);

    const doorW = 0.78;
    const doorX = ox + shaft / 2 - doorW / 2;
    box(recess, doorX, 0.55, oz + shaft - 0.2, doorW, 2.05, 0.22);
    box(stone, doorX - 0.12, 0.5, oz + shaft - 0.02, 0.12, 2.2, 0.14);
    box(stone, doorX + doorW, 0.5, oz + shaft - 0.02, 0.12, 2.2, 0.14);
    box(stone, doorX - 0.12, 2.55, oz + shaft - 0.02, doorW + 0.24, 0.28, 0.16);
    box(stoneDark, doorX + doorW / 2 - 0.1, 2.72, oz + shaft - 0.01, 0.2, 0.22, 0.1);

    const faceR = 0.42;
    const faceGeo = lib.track(new THREE.CylinderGeometry(faceR, faceR, 0.08, 20));
    faceGeo.rotateX(Math.PI / 2);
    const face = new THREE.Mesh(faceGeo, clockFace);
    face.position.set(ox + shaft / 2, 8.7, oz + shaft + 0.05);
    group.add(face);
    const rim = lib.track(new THREE.TorusGeometry(faceR, 0.035, 6, 20));
    const rimMesh = new THREE.Mesh(rim, stoneDark);
    rimMesh.position.set(ox + shaft / 2, 8.7, oz + shaft + 0.09);
    group.add(rimMesh);
    box(ink, ox + shaft / 2 - 0.025, 8.7, oz + shaft + 0.1, 0.05, 0.24, 0.03);
    box(ink, ox + shaft / 2, 8.66, oz + shaft + 0.11, 0.18, 0.035, 0.03);

    const opening = 1.58;
    const spring = 0.55;
    const rise = 0.79;
    const thick = 0.4;
    const pierW = (shaft - opening) / 2;
    const ySpring = shaftTop + spring;
    const crown = ySpring + rise;
    const top = shaftTop + belfryH;
    const archCourses = (x: number, z: number, alongX: boolean): void => {
      const courses = 8;
      const radius = (rise * rise + (opening / 2) * (opening / 2)) / (2 * rise);
      const cy = ySpring + rise - radius;
      for (let i = 0; i < courses; i++) {
        const y0 = ySpring + (rise * i) / courses;
        const h = rise / courses + 0.02;
        const half = Math.sqrt(Math.max(0, radius * radius - (y0 - cy) ** 2));
        const stoneW = opening / 2 - half;
        if (stoneW <= 0.03) continue;
        if (alongX) {
          box(brick, x, y0, z, stoneW, h, thick, 1.5);
          box(brick, x + opening - stoneW, y0, z, stoneW, h, thick, 1.5);
        } else {
          box(brick, x, y0, z, thick, h, stoneW, 1.5);
          box(brick, x, y0, z + opening - stoneW, thick, h, stoneW, 1.5);
        }
      }
    };
    const corner = (x: number, z: number): void => {
      box(brick, x, shaftTop, z, pierW, top - shaftTop, pierW, 1.6);
    };
    corner(ox, oz);
    corner(ox + shaft - pierW, oz);
    corner(ox, oz + shaft - pierW);
    corner(ox + shaft - pierW, oz + shaft - pierW);
    const mouthX = ox + pierW;
    const mouthZ = oz + pierW;
    box(brick, mouthX, shaftTop, oz, opening, spring, thick, 1.5);
    box(brick, mouthX, crown, oz, opening, top - crown, thick, 1.5);
    archCourses(mouthX, oz, true);
    box(brick, mouthX, shaftTop, oz + shaft - thick, opening, spring, thick, 1.5);
    box(brick, mouthX, crown, oz + shaft - thick, opening, top - crown, thick, 1.5);
    archCourses(mouthX, oz + shaft - thick, true);
    box(brick, ox, shaftTop, mouthZ, thick, spring, opening, 1.5);
    box(brick, ox, crown, mouthZ, thick, top - crown, opening, 1.5);
    archCourses(ox, mouthZ, false);
    box(brick, ox + shaft - thick, shaftTop, mouthZ, thick, spring, opening, 1.5);
    box(brick, ox + shaft - thick, crown, mouthZ, thick, top - crown, opening, 1.5);
    archCourses(ox + shaft - thick, mouthZ, false);

    box(stone, ox + 0.35, shaftTop + 0.02, oz + shaft / 2 - 0.08, shaft - 0.7, 0.12, 0.16);
    const beamY = shaftTop + spring + rise + 0.18;
    box(bronze, ox + 0.55, beamY, oz + shaft / 2 - 0.06, shaft - 1.1, 0.1, 0.12);

    const bellPts = [
      new THREE.Vector2(0.02, 0.58),
      new THREE.Vector2(0.08, 0.54),
      new THREE.Vector2(0.14, 0.44),
      new THREE.Vector2(0.26, 0.2),
      new THREE.Vector2(0.32, 0.05),
      new THREE.Vector2(0.27, 0),
    ];
    const bellGeo = lib.track(new THREE.LatheGeometry(bellPts, 12));
    const bell = new THREE.Mesh(bellGeo, bronze);
    bell.position.set(foot / 2, shaftTop + 0.72, foot / 2);
    group.add(bell);
    const clapper = lib.track(new THREE.SphereGeometry(0.06, 8, 6));
    const clapperMesh = new THREE.Mesh(clapper, ink);
    clapperMesh.position.set(foot / 2, shaftTop + 0.84, foot / 2);
    group.add(clapperMesh);

    box(brick, ox - 0.12, shaftTop + belfryH, oz - 0.12, shaft + 0.24, corniceH * 0.55, shaft + 0.24, 1.4);
    box(stone, ox - 0.22, shaftTop + belfryH + corniceH * 0.55, oz - 0.22, shaft + 0.44, corniceH * 0.45, shaft + 0.44);

    const baseW = shaft + 0.5;
    const radius = baseW / Math.SQRT2;
    const cone = lib.track(new THREE.ConeGeometry(radius, pyrH, 4));
    cone.rotateY(Math.PI / 4);
    const cap = new THREE.Mesh(cone, tiles);
    cap.position.set(foot / 2, pyrBase + pyrH / 2, foot / 2);
    group.add(cap);

    const ball = lib.track(new THREE.SphereGeometry(0.1, 10, 8));
    const ballMesh = new THREE.Mesh(ball, bronze);
    ballMesh.position.set(foot / 2, pyrBase + pyrH + 0.06, foot / 2);
    group.add(ballMesh);
    const spire = lib.track(new THREE.ConeGeometry(0.05, 0.36, 6));
    const spireMesh = new THREE.Mesh(spire, bronze);
    spireMesh.position.set(foot / 2, pyrBase + pyrH + 0.28, foot / 2);
    group.add(spireMesh);

    return group;
  },
};
