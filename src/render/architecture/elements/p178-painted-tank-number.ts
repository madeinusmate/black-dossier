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

const R = 2.55;
const PX = 3.2;
const PZ = 0.55;
const THETA = 0.7;

const faceZ = (x: number): number => {
  const dx = x - PX;
  const under = R * R - dx * dx;
  return PZ + (under > 0.05 ? Math.sqrt(under) : R * 0.8);
};

export const element: ArchitectureElement = {
  id: 'p178-painted-tank-number',
  name: 'Painted tank number',
  place: 'Syria pump station',
  footprint: { w: 6.4, d: 4.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const steel = lib.color('#1a1c1e', { roughness: 0.46, metalness: 0.58 });
    const steelInner = lib.color('#121416', { roughness: 0.62, metalness: 0.4 });
    const white = lib.color('#f4f1ea', { roughness: 0.72 });
    const red = lib.color('#a3332c', { roughness: 0.5, metalness: 0.12 });
    const rust = lib.color('#8a3e22', { roughness: 0.78, metalness: 0.35 });
    const ladderMat = lib.color('#2a2c30', { roughness: 0.48, metalness: 0.55 });

    addBox(lib, group, sand, 0.15, 0, 0.12, 6.1, 0.04, 4.3, 0.8);

    const wall = new THREE.Mesh(
      lib.track(new THREE.CylinderGeometry(R, R, 3.4, 28, 1, true, -THETA, THETA * 2)),
      steel,
    );
    wall.position.set(PX, 1.7, PZ);
    group.add(wall);
    const inner = new THREE.Mesh(
      lib.track(new THREE.CylinderGeometry(R - 0.07, R - 0.07, 3.4, 28, 1, true, -THETA, THETA * 2)),
      steelInner,
    );
    inner.position.set(PX, 1.7, PZ);
    group.add(inner);

    const band = new THREE.Mesh(
      lib.track(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.24, 28, 1, true, -THETA, THETA * 2)),
      red,
    );
    band.position.set(PX, 2.55, PZ);
    group.add(band);

    for (let i = 0; i < 7; i += 1) {
      const t = -0.55 + i * (1.1 / 6);
      const rivet = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.035, 6, 5)), steel);
      rivet.position.set(PX + Math.sin(t) * (R + 0.04), 2.55, PZ + Math.cos(t) * (R + 0.04));
      group.add(rivet);
    }

    const z1 = faceZ(2.55) + 0.01;
    addBox(lib, group, white, 2.38, 0.78, z1, 0.16, 1.48, 0.04, 0.2);
    addBox(lib, group, white, 2.12, 2.05, z1, 0.42, 0.16, 0.04, 0.2);
    addBox(lib, group, white, 2.16, 0.78, z1, 0.5, 0.16, 0.04, 0.2);

    const z7 = faceZ(3.55) + 0.01;
    addBox(lib, group, white, 3.15, 2.12, z7, 0.78, 0.16, 0.04, 0.2);
    addBox(lib, group, white, 3.7, 1.78, z7, 0.16, 0.36, 0.04, 0.2);
    addBox(lib, group, white, 3.52, 1.44, z7, 0.16, 0.36, 0.04, 0.2);
    addBox(lib, group, white, 3.34, 1.1, z7, 0.16, 0.36, 0.04, 0.2);
    addBox(lib, group, white, 3.16, 0.78, z7, 0.16, 0.36, 0.04, 0.2);

    const edgeX = PX + Math.sin(-THETA) * R;
    const edgeZ = PZ + Math.cos(THETA) * R;
    for (let i = 0; i < 8; i += 1) {
      const bead = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.045, 6, 5)), rust);
      bead.position.set(edgeX - 0.02, 0.4 + i * 0.34, edgeZ);
      group.add(bead);
    }
    addBox(lib, group, rust, edgeX - 0.08, 0.15, edgeZ - 0.06, 0.16, 0.08, 0.2, 0.1);
    addBox(lib, group, rust, 1.7, 0.04, 2.15, 0.35, 0.02, 0.22, 0.1);

    const railZ = 2.95;
    addBox(lib, group, ladderMat, 4.22, 0.06, railZ, 0.06, 3.05, 0.05, 0.15);
    addBox(lib, group, ladderMat, 4.5, 0.06, railZ, 0.06, 3.05, 0.05, 0.15);
    for (let i = 0; i < 8; i += 1) {
      addBox(lib, group, ladderMat, 4.22, 0.32 + i * 0.34, railZ, 0.34, 0.04, 0.04, 0.1);
    }
    addBox(lib, group, ladderMat, 4.28, 1.3, railZ - 0.12, 0.05, 0.05, 0.16, 0.1);
    addBox(lib, group, ladderMat, 4.28, 2.3, railZ - 0.12, 0.05, 0.05, 0.16, 0.1);

    return group;
  },
};
