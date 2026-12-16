import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const W = 16.2;
const D = 14.6;
const PIPE_Y = 1.28;
const PIPE_R = 0.35;

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.5,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p16-pipeline',
  name: 'Pipeline on sleepers',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const steel = lib.color('#6a6f6c', { roughness: 0.46, metalness: 0.78 });
    const rust = lib.color('#7d4030', { roughness: 0.86, metalness: 0.24 });
    const valveMat = lib.color('#4c514e', { roughness: 0.38, metalness: 0.7 });
    const saddleMat = lib.standard('concrete', { tint: '#e2dcd0', roughness: 0.92 });
    const wallMat = lib.standard('concrete', { tint: '#b7b2a8', roughness: 0.9 });
    const stain = lib.standard('concrete', { tint: '#6e6a62', roughness: 0.95 });

    const addSpan = (
      mat: THREE.Material,
      radius: number,
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      segs = 14,
    ): void => {
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.02) return;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, segs)), mat);
      mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const addFlange = (x: number, z: number, alongX: boolean): void => {
      const ring = new THREE.Mesh(lib.track(new THREE.TorusGeometry(PIPE_R + 0.045, 0.028, 8, 16)), rust);
      ring.position.set(x, PIPE_Y, z);
      if (alongX) ring.rotation.y = Math.PI / 2;
      group.add(ring);
    };

    const addSaddle = (x: number, z: number, alongX: boolean): void => {
      const top = PIPE_Y - PIPE_R;
      addBox(group, lib, saddleMat, x - 0.46, 0, z - 0.4, 0.92, 0.14, 0.8, 0.8);
      addBox(group, lib, saddleMat, x - 0.3, 0.14, z - 0.24, 0.6, top - 0.16, 0.48, 0.7);
      const cheekY = top - 0.02;
      const cheekH = PIPE_R * 0.72;
      if (alongX) {
        addBox(group, lib, saddleMat, x - 0.36, cheekY, z - PIPE_R - 0.1, 0.72, cheekH, 0.1, 0.5);
        addBox(group, lib, saddleMat, x - 0.36, cheekY, z + PIPE_R, 0.72, cheekH, 0.1, 0.5);
      } else {
        addBox(group, lib, saddleMat, x - PIPE_R - 0.1, cheekY, z - 0.36, 0.1, cheekH, 0.72, 0.5);
        addBox(group, lib, saddleMat, x + PIPE_R, cheekY, z - 0.36, 0.1, cheekH, 0.72, 0.5);
      }
    };

    const zRun = 4.15;
    const joints = [0.85, 4.15, 7.55, 10.55];
    for (let i = 0; i < joints.length - 1; i += 1) {
      const a = joints[i] ?? 0;
      const b = joints[i + 1] ?? 0;
      addSpan(steel, PIPE_R, a, PIPE_Y, zRun, b, PIPE_Y, zRun);
      if (i > 0) {
        addSpan(rust, PIPE_R + 0.03, a - 0.07, PIPE_Y, zRun, a + 0.07, PIPE_Y, zRun, 12);
        addFlange(a, zRun, true);
      }
    }

    const elbowR = 1.12;
    const ecx = 10.55;
    const ecz = zRun + elbowR;
    const steps = 8;
    for (let i = 0; i < steps; i += 1) {
      const t0 = -Math.PI / 2 + (Math.PI / 2) * (i / steps);
      const t1 = -Math.PI / 2 + (Math.PI / 2) * ((i + 1) / steps);
      const mat = i === 3 || i === 6 ? rust : steel;
      const radius = mat === rust ? PIPE_R + 0.02 : PIPE_R;
      addSpan(
        mat,
        radius,
        ecx + Math.cos(t0) * elbowR,
        PIPE_Y,
        ecz + Math.sin(t0) * elbowR,
        ecx + Math.cos(t1) * elbowR,
        PIPE_Y,
        ecz + Math.sin(t1) * elbowR,
        12,
      );
    }

    const runX = ecx + elbowR;
    const zStart = ecz;
    const zEnd = 13.05;
    const zJoints = [zStart, 8.15, 10.7, zEnd];
    for (let i = 0; i < zJoints.length - 1; i += 1) {
      const a = zJoints[i] ?? 0;
      const b = zJoints[i + 1] ?? 0;
      addSpan(steel, PIPE_R, runX, PIPE_Y, a, runX, PIPE_Y, b);
      if (i > 0) {
        addSpan(rust, PIPE_R + 0.03, runX, PIPE_Y, a - 0.07, runX, PIPE_Y, a + 0.07, 12);
        addFlange(runX, a, false);
      }
    }

    addSaddle(2.3, zRun, true);
    addSaddle(5.8, zRun, true);
    addSaddle(9.05, zRun, true);
    addSaddle(11.35, 4.85, true);
    addSaddle(runX, 7.2, false);
    addSaddle(runX, 10.15, false);

    const wheelY = PIPE_Y + PIPE_R + 0.38;
    const valveX = 6.35;
    addSpan(valveMat, 0.045, valveX, PIPE_Y + PIPE_R - 0.04, zRun, valveX, wheelY, zRun, 8);
    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.24, 0.02, 8, 18)), valveMat);
    wheel.position.set(valveX, wheelY, zRun);
    group.add(wheel);
    const spokeGeo = lib.track(new THREE.BoxGeometry(0.44, 0.018, 0.018));
    for (let i = 0; i < 4; i += 1) {
      const spoke = new THREE.Mesh(spokeGeo, valveMat);
      spoke.position.set(valveX, wheelY, zRun);
      spoke.rotation.z = (i * Math.PI) / 4;
      group.add(spoke);
    }
    const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8)), valveMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(valveX, wheelY, zRun);
    group.add(hub);

    const wallX = 9.7;
    const wallZ = 12.72;
    const wallW = 4.9;
    const wallT = 0.42;
    const wallH = 3.45;
    const hole = 0.5;
    addBox(group, lib, stain, wallX - 0.08, 0, wallZ - 0.06, wallW + 0.16, 0.18, wallT + 0.12, 2);
    addBox(group, lib, wallMat, wallX, 0.18, wallZ, wallW, PIPE_Y - PIPE_R - hole - 0.18, wallT, 2);
    addBox(group, lib, wallMat, wallX, PIPE_Y + PIPE_R + hole, wallZ, wallW, wallH - (PIPE_Y + PIPE_R + hole), wallT, 2);
    addBox(group, lib, wallMat, wallX, PIPE_Y - PIPE_R - hole, wallZ, runX - hole - wallX, hole * 2, wallT, 2);
    addBox(
      group,
      lib,
      wallMat,
      runX + hole,
      PIPE_Y - PIPE_R - hole,
      wallZ,
      wallX + wallW - (runX + hole),
      hole * 2,
      wallT,
      2,
    );
    addSpan(steel, PIPE_R + 0.12, runX, PIPE_Y, wallZ - 0.22, runX, PIPE_Y, wallZ + 0.28, 14);
    addFlange(runX, wallZ - 0.2, false);

    return group;
  },
};
