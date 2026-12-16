import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 19.2) * 43758.5453;
  return s - Math.floor(s);
};

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile?: number,
): void => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p77-yard-grounds',
  name: 'Ballast, ash, mud',
  place: 'Chop gauge yard',
  footprint: { w: 20, d: 16 },
  build: (lib) => {
    const root = new THREE.Group();
    const ballastMat = lib.standard('rock', { tint: '#b7bcc1', roughness: 1, metalness: 0 });
    const sleeperMat = lib.standard('planks', { tint: '#4a4034', roughness: 0.94 });
    const railMat = lib.color('#2c2e30', { roughness: 0.45, metalness: 0.62 });
    const ashMat = lib.color('#141416', { roughness: 0.36, metalness: 0.24 });
    const clinker = lib.color('#1a1816', { roughness: 0.7, metalness: 0.12 });
    const clinkerRust = lib.color('#4a3028', { roughness: 0.8, metalness: 0.08 });
    const mudMat = lib.standard('dirt', { tint: '#ffffff', roughness: 0.97, vertexColors: true });
    const water = lib.color('#24302c', { roughness: 0.06, metalness: 0.55 });

    addBox(lib, root, ballastMat, 0, 0, 0, 20, 0.24, 6.62, 1.7);
    const sleeperY = 0.24;
    for (let x = 0.35; x < 19.5; x += 0.78) addBox(lib, root, sleeperMat, x, sleeperY, 2.35, 0.22, 0.1, 2.15, 1.15);
    const railA = new THREE.Mesh(lib.track(new THREE.BoxGeometry(19.2, 0.12, 0.07)), railMat);
    railA.position.set(10, sleeperY + 0.16, 2.72);
    railA.castShadow = true;
    railA.receiveShadow = true;
    root.add(railA);
    const railB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(19.2, 0.12, 0.07)), railMat);
    railB.position.set(10, sleeperY + 0.16, 4.22);
    railB.castShadow = true;
    railB.receiveShadow = true;
    root.add(railB);

    addBox(lib, root, ashMat, 0, 0, 6.58, 11.22, 0.11, 9.42);
    for (let i = 0; i < 16; i++) {
      const u = hash(i + 3);
      const v = hash(i + 40);
      const s = 0.16 + hash(i + 80) * 0.4;
      const x = 0.45 + u * 10.2;
      const z = 7.15 + v * 8.3;
      const mat = hash(i + 11) > 0.72 ? clinkerRust : clinker;
      addBox(lib, root, mat, x, 0.11, z, s, s * (0.35 + hash(i + 9) * 0.4), s * 0.75);
    }

    const mudW = 8.85;
    const mudD = 9.4;
    const mudX = 11.15;
    const mudZ = 6.6;
    const baseY = 0.12;
    const geo = new THREE.PlaneGeometry(mudW, mudD, 34, 36);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute('position');
    const colors = new Float32Array(pos.count * 3);
    const dry = new THREE.Color('#f3eee6');
    const damp = new THREE.Color('#3a322c');
    const grooveAt = (lx: number, lz: number): number => {
      const turn = Math.sin((lx + mudW / 2) * 0.62) * 1.25;
      const a = -1.35 + turn * 0.35;
      const b = 1.05 + turn;
      const g = (z0: number): number => Math.exp(-((lz - z0) ** 2) / 0.2);
      return g(a) + g(b);
    };
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const g = grooveAt(lx, lz);
      const n = Math.sin(lx * 3.4 + lz * 2.2) * 0.01;
      pos.setY(i, -0.1 * Math.min(1.15, g) + n);
      const c = dry.clone().lerp(damp, Math.min(1, g * 0.95));
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    pos.needsUpdate = true;
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mud = new THREE.Mesh(lib.track(geo), mudMat);
    mud.position.set(mudX + mudW / 2, baseY, mudZ + mudD / 2);
    mud.receiveShadow = true;
    mud.castShadow = true;
    root.add(mud);

    const puddleAt = (lx: number): { y: number; z: number } => {
      const turn = Math.sin((lx + mudW / 2) * 0.62) * 1.25;
      const lz = 1.05 + turn;
      return { y: baseY - 0.1 * Math.min(1.15, grooveAt(lx, lz)) + 0.012, z: mudZ + mudD / 2 + lz };
    };
    const placePuddle = (lx: number, radius: number, sx: number, sz: number): void => {
      const spot = puddleAt(lx);
      const puddleGeo = lib.track(new THREE.CircleGeometry(radius, 18));
      puddleGeo.rotateX(-Math.PI / 2);
      const puddle = new THREE.Mesh(puddleGeo, water);
      puddle.position.set(mudX + mudW / 2 + lx, spot.y, spot.z);
      puddle.scale.set(sx, 1, sz);
      puddle.receiveShadow = true;
      root.add(puddle);
    };
    placePuddle(0.45, 0.7, 1.35, 0.72);
    placePuddle(-1.6, 0.38, 1.15, 0.85);

    return root;
  },
};
