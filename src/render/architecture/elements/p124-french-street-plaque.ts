import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const box = (
  lib: Parameters<ArchitectureElement['build']>[0],
  group: THREE.Group,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) => {
  const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
  return mesh;
};

export const element: ArchitectureElement = {
  id: 'p124-french-street-plaque',
  name: 'French street plaque',
  place: 'Algiers casbah',
  footprint: { w: 1.85, d: 1.7 },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#e7e0cc', { roughness: 0.94, metalness: 0.02 });
    const limeDark = lib.color('#cfc6ae', { roughness: 0.96, metalness: 0.02 });
    const limeBuild = lib.color('#f3efe2', { roughness: 0.9, metalness: 0.02 });
    const stone = lib.color('#b7b1a4', { roughness: 0.92, metalness: 0.04 });
    const blue = lib.color('#1a4f9c', { roughness: 0.32, metalness: 0.22 });
    const white = lib.color('#f7f8f6', { roughness: 0.28, metalness: 0.16 });
    const ink = lib.color('#163e78', { roughness: 0.4, metalness: 0.12 });
    const rust = lib.color('#8d4a28', { roughness: 0.74, metalness: 0.4 });
    const rustDark = lib.color('#5c3018', { roughness: 0.8, metalness: 0.35 });

    box(lib, group, lime, 0.32, 0, 0.18, 1.4, 2.2, 0.32);
    box(lib, group, limeDark, 0.18, 0, 0.18, 0.36, 2.2, 1.35);
    box(lib, group, stone, 0.18, 0, 0.18, 0.22, 0.35, 0.22);
    box(lib, group, limeDark, 0.32, 0.4, 0.48, 0.8, 0.55, 0.04);

    box(lib, group, blue, 0.72, 1.42, 0.5, 0.46, 0.28, 0.02);
    box(lib, group, white, 0.76, 1.46, 0.516, 0.38, 0.2, 0.01);
    box(lib, group, blue, 0.76, 1.54, 0.524, 0.38, 0.012, 0.006);

    box(lib, group, ink, 0.8, 1.58, 0.528, 0.05, 0.028, 0.006);
    box(lib, group, ink, 0.87, 1.582, 0.528, 0.08, 0.024, 0.006);
    box(lib, group, ink, 0.97, 1.578, 0.528, 0.035, 0.03, 0.006);
    box(lib, group, ink, 1.02, 1.584, 0.528, 0.07, 0.022, 0.006);
    box(lib, group, ink, 0.79, 1.5, 0.528, 0.065, 0.024, 0.006);
    box(lib, group, ink, 0.88, 1.498, 0.528, 0.04, 0.028, 0.006);
    box(lib, group, ink, 0.94, 1.502, 0.528, 0.09, 0.02, 0.006);
    box(lib, group, ink, 1.05, 1.496, 0.528, 0.045, 0.03, 0.006);

    box(lib, group, white, 0.88, 1.22, 0.5, 0.16, 0.12, 0.018);
    box(lib, group, blue, 0.9, 1.25, 0.516, 0.12, 0.06, 0.006);
    box(lib, group, ink, 0.93, 1.265, 0.522, 0.06, 0.03, 0.005);

    box(lib, group, rust, 0.73, 1.66, 0.518, 0.02, 0.02, 0.012);
    box(lib, group, rust, 1.14, 1.66, 0.518, 0.02, 0.02, 0.012);
    box(lib, group, rustDark, 0.732, 1.43, 0.518, 0.016, 0.016, 0.012);
    box(lib, group, rust, 1.142, 1.432, 0.518, 0.016, 0.016, 0.012);
    box(lib, group, rust, 0.734, 1.28, 0.5, 0.012, 0.14, 0.008);
    box(lib, group, rustDark, 1.145, 1.34, 0.5, 0.01, 0.08, 0.008);

    box(lib, group, limeBuild, 0.68, 1.38, 0.48, 0.54, 0.05, 0.06);
    box(lib, group, limeBuild, 0.7, 1.66, 0.49, 0.22, 0.08, 0.05);
    box(lib, group, lime, 1.08, 1.64, 0.49, 0.14, 0.1, 0.045);
    box(lib, group, limeBuild, 0.66, 1.46, 0.48, 0.08, 0.2, 0.055);
    box(lib, group, limeDark, 1.14, 1.48, 0.49, 0.07, 0.16, 0.04);
    box(lib, group, limeBuild, 0.84, 1.18, 0.49, 0.22, 0.05, 0.04);

    return group;
  },
};
