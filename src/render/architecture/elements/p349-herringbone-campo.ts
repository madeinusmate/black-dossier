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
  tile = 0.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p349-herringbone-campo',
  name: 'Herringbone campo',
  place: 'Venice',
  footprint: { w: 9, d: 8 },
  build: (lib) => {
    const group = new THREE.Group();
    const bed = lib.color('#3e3a36', { roughness: 0.98 });
    const brick = lib.color('#b55242', { roughness: 0.94 });
    const worn = lib.color('#6a3028', { roughness: 0.97 });
    const pale = lib.color('#e4dfd4', { roughness: 0.86 });

    addBox(lib, group, bed, 0.15, 0, 0.15, 8.7, 0.02, 7.7, 0.8);

    // A two-to-one brick laid in alternating L pairs. Each diagonal strip
    // advances by one brick width, with a flush stone surround at the edge.
    const pavers = new THREE.BoxGeometry(0.51, 0.04, 0.248);
    lib.track(pavers);
    const transforms: THREE.Matrix4[][] = [[], []];
    const pitch = 0.26;
    for (let row = -16; row < 16; row++) {
      for (let col = -32; col < 32; col++) {
        for (const vertical of [false, true]) {
          const x = (col + 2 * row + (vertical ? 2.5 : 1)) * pitch;
          const z = (-col + 2 * row + (vertical ? 1 : 0.5)) * pitch;
          const east = 4.5 + (x - z) * Math.SQRT1_2;
          const south = 4 + (x + z) * Math.SQRT1_2;
          if (east < 0.62 || east > 8.38 || south < 0.62 || south > 7.38) continue;
          const matrix = new THREE.Matrix4().makeRotationY(vertical ? Math.PI / 4 : -Math.PI / 4);
          matrix.setPosition(east, 0.042, south);
          transforms[(col * 3 + row) % 7 === 0 ? 1 : 0]!.push(matrix);
        }
      }
    }
    transforms.forEach((matrices, i) => {
      const blocks = new THREE.InstancedMesh(pavers, i ? worn : brick, matrices.length);
      matrices.forEach((matrix, index) => blocks.setMatrixAt(index, matrix));
      blocks.receiveShadow = true;
      group.add(blocks);
    });
    for (const x of [0.29, 8.41]) addBox(lib, group, pale, x, 0, 0.29, 0.3, 0.08, 7.42);
    for (const z of [0.29, 7.41]) addBox(lib, group, pale, 0.59, 0, z, 7.82, 0.08, 0.3);
    addBox(lib, group, pale, 4.14, 0, 3.64, 0.72, 0.08, 0.72);
    for (let i = 0; i < 5; i++) addBox(lib, group, bed, 4.25 + i * 0.11, 0.08, 3.74, 0.055, 0.01, 0.52);

    return group;
  },
};
