import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { fbm } from '../../materials';

const W = 18;
const D = 16;

const palms = [
  { x: 4.9, z: 5.3, h: 5.35, lean: 0.04, yaw: 0.4 },
  { x: 7.5, z: 7.0, h: 6.55, lean: -0.028, yaw: 1.3 },
  { x: 10.1, z: 4.9, h: 4.35, lean: 0.048, yaw: 2.2 },
  { x: 12.7, z: 7.3, h: 6.15, lean: 0.018, yaw: 0.75 },
  { x: 6.1, z: 9.35, h: 5.75, lean: -0.034, yaw: 2.7 },
  { x: 9.3, z: 9.85, h: 4.85, lean: 0.03, yaw: 1.9 },
  { x: 12.5, z: 10.15, h: 6.85, lean: -0.02, yaw: 3.4 },
];

const groundY = (x: number, z: number): number => {
  let y = 0.14 + (fbm(x * 0.33, z * 0.33, 4, 3) - 0.5) * 0.06;
  const cz = 11.35 + Math.sin(x * 0.42) * 0.38;
  if (x > 3.1 && x < 15.6) {
    const dist = Math.abs(z - cz);
    if (dist < 0.4) y -= (1 - (dist / 0.4) ** 2) * 0.13;
    else if (dist < 0.75) y += (1 - (dist - 0.4) / 0.35) * 0.04;
  }
  return Math.max(0.025, y);
};

export const element: ArchitectureElement = {
  id: 'p19-date-grove',
  name: 'Date grove',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const trunkMat = lib.color('#6d4c34', { roughness: 0.94 });
    const scarMat = lib.color('#8d6844', { roughness: 0.88 });
    const crownMat = lib.color('#5c4030', { roughness: 0.92 });
    const rachisMat = lib.color('#5a6a38', { roughness: 0.86 });
    const deadMat = lib.color('#8a6236', { roughness: 0.96 });
    const leafA = lib.color('#3e6a32', { roughness: 0.88 });
    const leafB = lib.color('#4f7a3a', { roughness: 0.88 });
    const dry = lib.color('#c2a15a', { roughness: 0.95 });
    const soil = lib.standard('dirt', {
      grayscale: true,
      tint: '#f0e0c0',
      roughness: 1,
      vertexColors: true,
    });
    const rockMat = lib.standard('rock', { tint: '#b0a898', roughness: 0.95 });

    const leafGeo = lib.track(new THREE.BoxGeometry(1, 1, 1));
    const scarGeo = lib.track(new THREE.OctahedronGeometry(1, 0));
    const bladeGeo = lib.track(new THREE.BoxGeometry(0.03, 0.22, 0.012));

    const addSpan = (
      parent: THREE.Object3D,
      mat: THREE.Material,
      r0: number,
      r1: number,
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
    ): void => {
      const dx = bx - ax;
      const dy = by - ay;
      const dz = bz - az;
      const len = Math.hypot(dx, dy, dz);
      if (len < 0.03) return;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(Math.max(0.006, r1), Math.max(0.006, r0), len, 5)), mat);
      mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      parent.add(mesh);
    };

    const placeLeaf = (
      parent: THREE.Object3D,
      mat: THREE.Material,
      origin: THREE.Vector3,
      dir: THREE.Vector3,
      side: THREE.Vector3,
      length: number,
      width: number,
    ): void => {
      const zAxis = dir.clone().add(new THREE.Vector3(0, -0.42, 0)).normalize();
      const yAxis = new THREE.Vector3().crossVectors(zAxis, side).normalize();
      const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      if (xAxis.lengthSq() < 1e-6 || yAxis.lengthSq() < 1e-6) return;
      const mesh = new THREE.Mesh(leafGeo, mat);
      const basis = new THREE.Matrix4().makeBasis(
        xAxis.multiplyScalar(width),
        yAxis.multiplyScalar(0.012),
        zAxis.multiplyScalar(length),
      );
      basis.setPosition(origin.clone().add(side.clone().normalize().multiplyScalar(width * 0.46)));
      mesh.matrix.copy(basis);
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    };

    const addPalm = (palm: (typeof palms)[number]): void => {
      const rig = new THREE.Group();
      rig.position.set(palm.x, 0.06, palm.z);
      rig.rotation.y = palm.yaw;
      rig.rotation.z = palm.lean;
      group.add(rig);

      const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.23, palm.h, 8)), trunkMat);
      trunk.position.y = palm.h / 2;
      rig.add(trunk);
      const flare = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.23, 0.34, 0.46, 8)), trunkMat);
      flare.position.y = 0.23;
      rig.add(flare);
      const hub = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.28, 8, 6)), crownMat);
      hub.scale.set(1.15, 0.72, 1.15);
      hub.position.y = palm.h - 0.02;
      rig.add(hub);

      const scars = Math.floor(palm.h / 0.21);
      for (let i = 0; i < scars; i += 1) {
        const y = 0.42 + i * 0.21;
        if (y > palm.h - 0.3) break;
        const ang = i * 2.399;
        const radius = 0.23 + (0.15 - 0.23) * (y / palm.h) + 0.015;
        const outward = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang));
        const scar = new THREE.Mesh(scarGeo, scarMat);
        const rolled = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4 + (i % 3) * 0.08);
        const aimed = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
        scar.quaternion.copy(aimed.multiply(rolled));
        scar.scale.set(0.05, 0.095, 0.018);
        scar.position.set(outward.x * radius, y, outward.z * radius);
        rig.add(scar);
      }

      const addFrond = (azimuth: number, spread: number, lift: number, drop: number, live: boolean, shorten: number): void => {
        const steps = live ? 5 : 4;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= steps; i += 1) {
          const t = (i / steps) * shorten;
          const radial = spread * t ** 0.86;
          const y = Math.max(0.28, palm.h + Math.sin(t * Math.PI) * lift - drop * t * t);
          pts.push(new THREE.Vector3(Math.cos(azimuth) * radial, y, Math.sin(azimuth) * radial));
        }
        for (let i = 0; i < pts.length - 1; i += 1) {
          const a = pts[i];
          const b = pts[i + 1];
          if (!a || !b) continue;
          const taper = 1 - i / steps;
          addSpan(rig, live ? rachisMat : deadMat, 0.01 + taper * 0.024, 0.008 + taper * 0.018, a.x, a.y, a.z, b.x, b.y, b.z);
          if (i < 1) continue;
          const dir = b.clone().sub(a);
          if (dir.lengthSq() < 1e-4) continue;
          dir.normalize();
          const side = new THREE.Vector3(-Math.sin(azimuth), -0.15, Math.cos(azimuth)).normalize();
          const mid = a.clone().lerp(b, 0.6);
          const len = (live ? 0.5 : 0.3) * (0.5 + 0.5 * Math.sin((i / steps) * Math.PI));
          const mat = live ? (i % 2 === 0 ? leafA : leafB) : deadMat;
          placeLeaf(rig, mat, mid, dir, side, len, live ? 0.15 : 0.1);
          placeLeaf(rig, mat, mid, dir, side.clone().negate(), len, live ? 0.15 : 0.1);
        }
      };

      for (let i = 0; i < 10; i += 1) {
        const azimuth = palm.yaw * 0.15 + i * 2.399;
        addFrond(azimuth, 2.2 + (i % 3) * 0.08, 0.72 + (i % 4) * 0.06, 1.75 + (i % 5) * 0.12, true, 1);
      }
      for (let i = 0; i < 4; i += 1) {
        addFrond(i * 1.57 + 0.4, 1.15, 0.16, 2.85 + i * 0.15, false, i === 2 ? 0.68 : 1);
      }
    };

    for (const palm of palms) addPalm(palm);

    const gx = 46;
    const gz = 40;
    const positions: number[] = [];
    const colors: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const dryCol = new THREE.Color('#d7c094');
    const bankCol = new THREE.Color('#c4a36c');
    const wetCol = new THREE.Color('#6d5338');
    for (let iz = 0; iz <= gz; iz += 1) {
      for (let ix = 0; ix <= gx; ix += 1) {
        const x = (W * ix) / gx;
        const z = (D * iz) / gz;
        const y = groundY(x, z);
        positions.push(x, y, z);
        uvs.push(x / 1.7, z / 1.7);
        const cz = 11.35 + Math.sin(x * 0.42) * 0.38;
        const dist = Math.abs(z - cz);
        const col = dryCol.clone();
        if (x > 3.1 && x < 15.6 && dist < 0.4) col.lerp(wetCol, 0.75);
        else if (x > 3.1 && x < 15.6 && dist < 0.8) col.lerp(bankCol, 0.45);
        colors.push(col.r, col.g, col.b);
      }
    }
    const row = gx + 1;
    for (let iz = 0; iz < gz; iz += 1) {
      for (let ix = 0; ix < gx; ix += 1) {
        const a = iz * row + ix;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    group.add(new THREE.Mesh(lib.track(geo), soil));

    const tufts = [
      [4.4, 5.0], [5.6, 5.8], [7.1, 6.4], [8.2, 7.4], [9.6, 5.2], [11.2, 4.6],
      [12.2, 6.8], [6.4, 8.8], [8.6, 9.4], [10.4, 10.2], [13.1, 9.6], [5.2, 9.6],
      [7.8, 10.6], [11.4, 11.0], [9.0, 11.2], [4.2, 7.2], [13.4, 7.8], [10.8, 8.4],
    ];
    for (const tuft of tufts) {
      const tx = tuft[0] ?? 0;
      const tz = tuft[1] ?? 0;
      const y = groundY(tx, tz);
      for (let b = 0; b < 3; b += 1) {
        const blade = new THREE.Mesh(bladeGeo, dry);
        blade.position.set(tx + (b - 1) * 0.04, y + 0.14, tz);
        blade.rotation.y = b * 1.05;
        blade.rotation.z = (b - 1) * 0.18;
        group.add(blade);
      }
    }

    const rockGeo = lib.track(new THREE.DodecahedronGeometry(0.12, 0));
    const rocks = [
      [4.2, 11.15, 0.9],
      [7.4, 11.55, 1.1],
      [12.8, 11.05, 0.75],
      [14.6, 11.7, 1.2],
      [9.8, 12.05, 0.8],
    ];
    for (const rock of rocks) {
      const mesh = new THREE.Mesh(rockGeo, rockMat);
      const s = rock[2] ?? 1;
      mesh.scale.set(s, s * 0.7, s * 1.05);
      mesh.position.set(rock[0] ?? 0, groundY(rock[0] ?? 0, rock[1] ?? 0) + 0.09, rock[1] ?? 0);
      mesh.rotation.y = s * 2;
      group.add(mesh);
    }

    return group;
  },
};
