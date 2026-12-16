import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const ROOF = { x0: 2.05, x1: 8.55, z0: 2.45, z1: 9.95, eave: 2.14, ridge: 3.96, thick: 0.52 };

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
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
): THREE.Mesh => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const roofSample = (x: number, z: number): { y: number; t: number } => {
  const { x0, x1, z0, z1, eave, ridge } = ROOF;
  const zHalf = (z1 - z0) / 2;
  const hip = zHalf * 0.86;
  const zDist = Math.min(z - z0, z1 - z);
  const xDist = Math.min(x - x0, x1 - x);
  const t = Math.max(0, Math.min(1, zDist / zHalf, xDist / hip));
  const u = (x - x0) / (x1 - x0);
  const sag = Math.sin(Math.PI * u) * 0.24 * t;
  const edge = Math.min(zDist, xDist);
  const droop = edge < 0.48 ? (1 - edge / 0.48) ** 2 * 0.22 : 0;
  const wobble = (edge < 0.7 ? 1 - edge / 0.7 : 0) * Math.sin(u * 10.5 + (z - z0) * 1.7) * 0.05;
  return { y: eave + (ridge - eave) * t - sag - droop + wobble, t };
};

const hipThatch = (): THREE.BufferGeometry => {
  const { x0, x1, z0, z1, thick } = ROOF;
  const nx = 18;
  const nz = 16;
  const cols = nx + 1;
  const rows = nz + 1;
  const grid = cols * rows;
  const positions = new Float32Array(grid * 2 * 3);
  const uvs = new Float32Array(grid * 2 * 2);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      const z = z0 + ((z1 - z0) * j) / nz;
      const sample = roofSample(x, z);
      const n = j * cols + i;
      const drop = thick * (0.56 + 0.62 * sample.t);
      positions[n * 3] = x;
      positions[n * 3 + 1] = sample.y;
      positions[n * 3 + 2] = z;
      const b = grid + n;
      positions[b * 3] = x;
      positions[b * 3 + 1] = sample.y - drop;
      positions[b * 3 + 2] = z;
      uvs[n * 2] = (x - x0) / 1.15;
      uvs[n * 2 + 1] = (z - z0) / 1.15;
      uvs[b * 2] = uvs[n * 2] ?? 0;
      uvs[b * 2 + 1] = uvs[n * 2 + 1] ?? 0;
    }
  }
  const idx: number[] = [];
  const id = (i: number, j: number): number => j * cols + i;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = id(i, j);
      const b = id(i + 1, j);
      const c = id(i, j + 1);
      const d = id(i + 1, j + 1);
      idx.push(a, c, b, b, c, d);
      idx.push(a + grid, b + grid, c + grid, b + grid, d + grid, c + grid);
    }
  }
  const skirt = (a: number, b: number): void => {
    idx.push(a, b, b + grid, a, b + grid, a + grid);
  };
  for (let i = 0; i < nx; i++) {
    skirt(id(i, 0), id(i + 1, 0));
    skirt(id(i + 1, nz), id(i, nz));
  }
  for (let j = 0; j < nz; j++) {
    skirt(id(0, j + 1), id(0, j));
    skirt(id(nx, j), id(nx, j + 1));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
};

const addFringe = (lib: MaterialLibrary, parent: THREE.Object3D, mat: THREE.Material): void => {
  const { x0, x1, z0, z1 } = ROOF;
  const geo = lib.track(new THREE.BoxGeometry(0.075, 1, 0.02));
  geo.translate(0, -0.5, 0);
  const spots: Array<{ x: number; z: number; rot: 'x' | 'z'; sign: number; n: number }> = [];
  const step = 0.12;
  for (let x = x0 + 0.08, n = 0; x < x1 - 0.06; x += step, n++) {
    spots.push({ x, z: z0, rot: 'x', sign: 1, n });
    spots.push({ x, z: z1, rot: 'x', sign: -1, n: n + 400 });
  }
  for (let z = z0 + 0.08, n = 0; z < z1 - 0.06; z += step, n++) {
    spots.push({ x: x0, z, rot: 'z', sign: -1, n: n + 800 });
    spots.push({ x: x1, z, rot: 'z', sign: 1, n: n + 1200 });
  }
  const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
  const dummy = new THREE.Object3D();
  spots.forEach((spot, i) => {
    const len = 0.18 + hash(spot.n) * 0.58;
    const tilt = 0.42 + hash(spot.n + 2) * 0.35;
    dummy.position.set(spot.x, roofSample(spot.x, spot.z).y - 0.02, spot.z);
    dummy.rotation.set(spot.rot === 'x' ? spot.sign * tilt : 0, 0, spot.rot === 'z' ? spot.sign * tilt : 0);
    dummy.scale.set(0.75 + hash(spot.n + 5) * 0.6, len, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

const addPost = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  z: number,
): void => {
  addBox(lib, parent, mat, x, 0, z, 0.16, 2.58, 0.16, 0.4);
};

export const element: ArchitectureElement = {
  id: 'p97-bohio',
  name: 'Bohío',
  place: 'Cuba cane',
  footprint: { w: 14, d: 12 },
  build: (lib) => {
    const root = new THREE.Group();
    const timber = lib.standard('planks', { tint: '#3c2c20', roughness: 0.9 });
    const bark = lib.standard('planks', { tint: '#6d4c34', roughness: 0.95 });
    const floor = lib.standard('dirt', { tint: '#8a6848', roughness: 1 });
    const pathMat = lib.standard('dirt', { tint: '#e07048', roughness: 1 });
    const thatch = lib.color('#9a7040', { roughness: 1, metalness: 0 });
    const thatchSkin = lib.track(thatch.clone());
    thatchSkin.side = THREE.DoubleSide;
    const fringeMat = lib.color('#c4a066', { roughness: 1, metalness: 0 });
    const potMat = lib.color('#7a4030', { roughness: 0.78 });
    const shirtMat = lib.color('#7f97a4', { roughness: 0.9 });

    addBox(lib, root, floor, 2.95, 0, 3.35, 4.7, 0.045, 3.7, 1.4);
    addBox(lib, root, floor, 2.8, 0, 7.15, 5.05, 0.04, 2.2, 1.4);
    addBox(lib, root, pathMat, 7.95, 0, 7.85, 5.45, 0.05, 1.25, 1.5);

    addPost(lib, root, timber, 2.8, 3.2);
    addPost(lib, root, timber, 7.64, 3.2);
    addPost(lib, root, timber, 2.8, 7.04);
    addPost(lib, root, timber, 7.64, 7.04);
    addPost(lib, root, timber, 2.8, 9.12);
    addPost(lib, root, timber, 7.64, 9.12);

    addBox(lib, root, bark, 2.96, 0, 3.2, 4.68, 1.52, 0.1, 0.7);
    addBox(lib, root, bark, 2.8, 0, 3.36, 0.1, 1.52, 3.68, 0.7);
    addBox(lib, root, bark, 7.7, 0, 3.36, 0.1, 0.78, 3.68, 0.7);
    addBox(lib, root, bark, 7.7, 1.22, 3.36, 0.1, 0.3, 3.68, 0.7);
    addBox(lib, root, bark, 7.7, 0.78, 3.36, 0.1, 0.44, 1.15, 0.7);
    addBox(lib, root, bark, 7.7, 0.78, 5.35, 0.1, 0.44, 1.69, 0.7);
    addBox(lib, root, timber, 2.9, 1.5, 3.16, 4.8, 0.08, 0.16, 0.5);
    addBox(lib, root, timber, 2.76, 1.5, 3.3, 0.16, 0.08, 3.8, 0.5);
    addBox(lib, root, timber, 7.66, 1.5, 3.3, 0.16, 0.08, 3.8, 0.5);

    addBox(lib, root, bark, 2.96, 0, 7.1, 1.5, 1.52, 0.1, 0.7);
    addBox(lib, root, bark, 5.52, 0, 7.1, 2.08, 1.52, 0.1, 0.7);
    addBox(lib, root, timber, 2.9, 1.5, 7.06, 4.75, 0.08, 0.16, 0.5);

    addBox(lib, root, timber, 3.15, 2.02, 7.15, 0.1, 0.1, 2.05, 0.45);
    addBox(lib, root, timber, 4.7, 2.02, 7.15, 0.1, 0.1, 2.05, 0.45);
    addBox(lib, root, timber, 6.15, 2.02, 7.15, 0.1, 0.1, 2.05, 0.45);
    addBox(lib, root, timber, 2.9, 2.08, 9.08, 4.9, 0.1, 0.12, 0.45);

    addBox(lib, root, timber, 3.1, 0.4, 7.5, 0.08, 0.4, 0.08, 0.3);
    addBox(lib, root, timber, 4.45, 0.4, 7.5, 0.08, 0.4, 0.08, 0.3);
    addBox(lib, root, timber, 3.1, 0.4, 7.82, 0.08, 0.4, 0.08, 0.3);
    addBox(lib, root, timber, 4.45, 0.4, 7.82, 0.08, 0.4, 0.08, 0.3);
    addBox(lib, root, timber, 3.02, 0.78, 7.46, 1.55, 0.07, 0.46, 0.55);
    addBox(lib, root, timber, 3.06, 0.92, 7.46, 1.48, 0.32, 0.05, 0.4);

    const pot = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10)), potMat);
    pot.position.set(6.35, 0.19, 7.62);
    pot.castShadow = true;
    root.add(pot);
    const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.19, 0.17, 0.06, 10)), potMat);
    rim.position.set(6.35, 0.35, 7.62);
    rim.castShadow = true;
    root.add(rim);

    addBox(lib, root, timber, 3.05, 1.86, 9.16, 4.55, 0.035, 0.035, 0.2);
    const shirt = addBox(lib, root, shirtMat, 4.85, 1.12, 9.08, 0.52, 0.72, 0.045);
    shirt.rotation.y = 0.18;
    shirt.rotation.z = 0.06;

    const shell = new THREE.Mesh(lib.track(hipThatch()), thatchSkin);
    shell.castShadow = true;
    shell.receiveShadow = true;
    root.add(shell);
    addFringe(lib, root, fringeMat);
    return root;
  },
};
