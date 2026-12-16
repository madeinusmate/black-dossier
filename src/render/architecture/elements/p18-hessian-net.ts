import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { hashNoise } from '../../materials';

const W = 12.6;
const D = 9.5;
const X0 = 0.42;
const X1 = 12.1;
const Z0 = 0.38;
const Z1 = 9.05;

const poles = [
  { x: 1.55, z: 1.58, h: 2.16 },
  { x: 1.6, z: 7.55, h: 2.02 },
  { x: 6.05, z: 1.42, h: 2.24 },
  { x: 5.9, z: 7.82, h: 1.58 },
  { x: 10.55, z: 1.58, h: 2.1 },
  { x: 10.78, z: 4.7, h: 2.26 },
  { x: 10.58, z: 7.58, h: 2.04 },
];

const drums = [
  { x: 3.35, z: 3.72, h: 0.9, r: 0.29, stack: false, color: '#5d634c' },
  { x: 4.28, z: 4.62, h: 0.9, r: 0.29, stack: true, color: '#6e5a40' },
  { x: 3.48, z: 5.48, h: 0.9, r: 0.29, stack: false, color: '#4e5644' },
  { x: 5.08, z: 3.62, h: 0.9, r: 0.29, stack: false, color: '#7a6248' },
  { x: 4.92, z: 5.38, h: 0.9, r: 0.29, stack: false, color: '#555e46' },
];

const bow = { x: 8.45, z: 4.82, y: 1.16, r: 0.55, half: 1.05 };

const clothHeight = (x: number, z: number): number => {
  let nearest = 99;
  let hSum = 0;
  let wSum = 0;
  for (const pole of poles) {
    const dist = Math.hypot(x - pole.x, z - pole.z);
    if (dist < nearest) nearest = dist;
    const w = 1 / (dist * dist + 0.32);
    hSum += pole.h * w;
    wSum += w;
  }
  let h = hSum / Math.max(0.001, wSum) - Math.min(1.55, nearest * 1.02);
  h = Math.max(0.08, h);

  for (const drum of drums) {
    const topY = drum.stack ? drum.h * 2 : drum.h;
    const dist = Math.hypot(x - drum.x, z - drum.z);
    if (dist < drum.r) h = Math.max(h, topY + 0.025);
    else if (dist < drum.r + 0.4) {
      const t = (dist - drum.r) / 0.4;
      h = Math.max(h, topY + 0.025 - t * t * 0.82);
    }
  }

  const dx = Math.abs(x - bow.x);
  const dz = Math.abs(z - bow.z);
  if (dx < bow.half + 0.5 && dz < bow.r + 0.35) {
    if (dx <= bow.half && dz < bow.r * 0.58) {
      const crown = bow.y + Math.sqrt(Math.max(0, bow.r * bow.r - dz * dz));
      h = Math.max(h, crown + 0.03);
    } else {
      const along = Math.max(0, dx - bow.half);
      const side = Math.max(0, dz - bow.r * 0.58);
      h = Math.max(h, bow.y + bow.r * 0.62 - along * 0.95 - side * 0.9);
    }
  }

  const edgeX = Math.min(x - X0, X1 - x);
  const edgeZ = Math.min(z - Z0, Z1 - z);
  const edge = Math.min(edgeX, edgeZ);
  if (edge < 0.88) {
    const t = 1 - edge / 0.88;
    const along = edgeX < edgeZ ? z : x;
    const drop = Math.sin(along * 2.15) ** 2;
    const edgeH = 0.045 + (1 - drop) * 0.46;
    const blend = t * t;
    h = h * (1 - blend) + edgeH * blend;
  }
  return Math.max(0.04, Math.min(2.45, h));
};

export const element: ArchitectureElement = {
  id: 'p18-hessian-net',
  name: 'Hessian camo net',
  place: 'Syria pump station',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const netMat = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#c6a56c',
        roughness: 0.96,
        metalness: 0,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const tan = lib.color('#c4a36a', { roughness: 0.94 });
    const green = lib.color('#6d7846', { roughness: 0.95 });
    const greenFade = lib.color('#8a8a5c', { roughness: 0.95 });
    const poleMat = lib.color('#8a6844', { roughness: 0.9 });
    const pegMat = lib.color('#5c4632', { roughness: 0.9 });
    const sandMat = lib.color('#e0c898', { roughness: 1 });
    const bowserMat = lib.color('#6a6844', { roughness: 0.78, metalness: 0.18 });
    const bowserRust = lib.color('#7a4a32', { roughness: 0.86, metalness: 0.2 });
    const rubber = lib.color('#242220', { roughness: 0.7, metalness: 0.15 });
    const steel = lib.color('#5c6062', { roughness: 0.45, metalness: 0.6 });

    const addSpan = (
      mat: THREE.Material,
      radius: number,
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
      if (len < 0.02) return;
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(radius, radius, len, 8)), mat);
      mesh.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const sx = 30;
    const sz = 22;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let iz = 0; iz <= sz; iz += 1) {
      for (let ix = 0; ix <= sx; ix += 1) {
        const x = X0 + ((X1 - X0) * ix) / sx;
        const z = Z0 + ((Z1 - Z0) * iz) / sz;
        positions.push(x, clothHeight(x, z), z);
        uvs.push(x / 0.8, z / 0.8);
      }
    }
    const row = sx + 1;
    for (let iz = 0; iz < sz; iz += 1) {
      for (let ix = 0; ix < sx; ix += 1) {
        const a = iz * row + ix;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const netGeo = new THREE.BufferGeometry();
    netGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    netGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    netGeo.setIndex(indices);
    netGeo.computeVertexNormals();
    group.add(new THREE.Mesh(lib.track(netGeo), netMat));

    const stripGeo = lib.track(new THREE.BoxGeometry(0.075, 1, 0.012));
    for (let iz = 0; iz < 12; iz += 1) {
      for (let ix = 0; ix < 16; ix += 1) {
        const x = X0 + 0.55 + ix * 0.7 + (hashNoise(ix, iz, 2) - 0.5) * 0.22;
        const z = Z0 + 0.6 + iz * 0.68 + (hashNoise(ix, iz, 3) - 0.5) * 0.22;
        if (x <= X0 + 0.2 || x >= X1 - 0.2 || z <= Z0 + 0.2 || z >= Z1 - 0.2) continue;
        const h = clothHeight(x, z);
        if (h < 0.48) continue;
        const hang = Math.min(0.16 + hashNoise(ix, iz, 4) * 0.48, h - 0.06);
        const stripe = hashNoise(ix, iz, 6);
        const mat = stripe > 0.62 ? green : stripe > 0.4 ? greenFade : tan;
        const strip = new THREE.Mesh(stripGeo, mat);
        strip.scale.y = hang;
        strip.position.set(x, h - hang / 2, z);
        strip.rotation.y = hashNoise(ix, iz, 7) * Math.PI;
        strip.rotation.z = (hashNoise(ix, iz, 8) - 0.5) * 0.35;
        group.add(strip);
      }
    }

    const poleGeo = lib.track(new THREE.CylinderGeometry(0.035, 0.045, 1, 6));
    for (const pole of poles) {
      const mesh = new THREE.Mesh(poleGeo, poleMat);
      mesh.scale.y = pole.h;
      mesh.position.set(pole.x, pole.h / 2, pole.z);
      group.add(mesh);
    }

    const pegSpan = Math.PI / 2.15;
    const pegGeo = lib.track(new THREE.CylinderGeometry(0.015, 0.022, 0.2, 5));
    const pileGeo = lib.track(new THREE.SphereGeometry(0.16, 6, 4));
    const placePeg = (x: number, z: number): void => {
      if (x < 0.15 || z < 0.12 || x > W - 0.15 || z > D - 0.12) return;
      const peg = new THREE.Mesh(pegGeo, pegMat);
      peg.position.set(x, 0.12, z);
      group.add(peg);
      const pile = new THREE.Mesh(pileGeo, sandMat);
      pile.scale.set(1.05, 0.2, 0.85);
      pile.position.set(x, 0.048, z);
      group.add(pile);
    };
    for (let n = 0; n < 12; n += 1) {
      const along = (n + 0.5) * pegSpan;
      if (along > X0 + 0.3 && along < X1 - 0.3) {
        placePeg(along, Z0);
        placePeg(along, Z1);
      }
      if (along > Z0 + 0.3 && along < Z1 - 0.3) {
        placePeg(X0, along);
        placePeg(X1, along);
      }
    }

    const addDrum = (x: number, z: number, y0: number, color: string): void => {
      const mat = lib.color(color, { roughness: 0.82, metalness: 0.12 });
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.29, 0.29, 0.9, 14)), mat);
      body.position.set(x, y0 + 0.45, z);
      group.add(body);
      for (const ribY of [0.18, 0.72]) {
        const rib = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.29, 0.02, 6, 14)), mat);
        rib.rotation.x = Math.PI / 2;
        rib.position.set(x, y0 + ribY, z);
        group.add(rib);
      }
      const lid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 14)), mat);
      lid.position.set(x, y0 + 0.9, z);
      group.add(lid);
    };
    for (const drum of drums) {
      addDrum(drum.x, drum.z, 0, drum.color);
      if (drum.stack) addDrum(drum.x, drum.z, 0.9, '#5a5040');
    }

    const tank = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(bow.r, bow.r, bow.half * 2, 16)), bowserMat);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(bow.x, bow.y, bow.z);
    group.add(tank);
    for (const end of [-1, 1]) {
      const cap = new THREE.Mesh(lib.track(new THREE.SphereGeometry(bow.r, 10, 8)), end < 0 ? bowserRust : bowserMat);
      cap.scale.set(0.42, 1, 1);
      cap.position.set(bow.x + end * bow.half, bow.y, bow.z);
      group.add(cap);
    }
    const hatch = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 8)), steel);
    hatch.rotation.x = Math.PI / 2;
    hatch.position.set(bow.x + 0.25, bow.y, bow.z + bow.r);
    group.add(hatch);

    const railGeo = lib.track(new THREE.BoxGeometry(bow.half * 2.05, 0.08, 0.08));
    for (const side of [-0.2, 0.2]) {
      const rail = new THREE.Mesh(railGeo, steel);
      rail.position.set(bow.x, 0.46, bow.z + side);
      group.add(rail);
    }
    for (const axleX of [-0.62, 0.68]) {
      addSpan(steel, 0.035, bow.x + axleX, 0.26, bow.z - 0.36, bow.x + axleX, 0.26, bow.z + 0.36);
      for (const side of [-0.3, 0.3]) {
        const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 10)), rubber);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(bow.x + axleX, 0.26, bow.z + side);
        group.add(wheel);
      }
    }
    const tongue = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.95, 0.06, 0.08)), steel);
    tongue.position.set(bow.x - bow.half - 0.4, 0.4, bow.z);
    group.add(tongue);
    const hitch = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.08, 0.016, 6, 10)), steel);
    hitch.position.set(bow.x - bow.half - 0.9, 0.4, bow.z);
    group.add(hitch);

    const gx = 22;
    const gz = 16;
    const sandPos: number[] = [];
    const sandUv: number[] = [];
    const sandIdx: number[] = [];
    for (let iz = 0; iz <= gz; iz += 1) {
      for (let ix = 0; ix <= gx; ix += 1) {
        const x = 0.2 + ((W - 0.4) * ix) / gx;
        const z = 0.15 + ((D - 0.3) * iz) / gz;
        const y = 0.03 + Math.sin(x * 1.4) * 0.012 + Math.cos(z * 1.7) * 0.01;
        sandPos.push(x, y, z);
        sandUv.push(x / 1.5, z / 1.5);
      }
    }
    const sandRow = gx + 1;
    for (let iz = 0; iz < gz; iz += 1) {
      for (let ix = 0; ix < gx; ix += 1) {
        const a = iz * sandRow + ix;
        const b = a + 1;
        const c = a + sandRow;
        const d = c + 1;
        sandIdx.push(a, c, b, b, c, d);
      }
    }
    const sandGeo = new THREE.BufferGeometry();
    sandGeo.setAttribute('position', new THREE.Float32BufferAttribute(sandPos, 3));
    sandGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sandUv, 2));
    sandGeo.setIndex(sandIdx);
    sandGeo.computeVertexNormals();
    const sandSheet = lib.standard('dirt', { tint: '#e6d2a4', roughness: 1, grayscale: true });
    group.add(new THREE.Mesh(lib.track(sandGeo), sandSheet));

    return group;
  },
};
