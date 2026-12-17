import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p307-driftwood-rack',
  name: 'Driftwood rack',
  place: 'Arctic station',
  footprint: { w: 4.2, d: 3.4 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const silver = lib.color('#c5c8cc', { roughness: 0.86 });
    const silverDark = lib.color('#9aa0a6', { roughness: 0.9 });
    const wet = lib.color('#8e9398', { roughness: 0.7, metalness: 0.08 });
    const tar = lib.color('#141210', { roughness: 0.55, metalness: 0.12 });
    const stone = lib.color('#6e6a64', { roughness: 0.96 });
    const stoneDark = lib.color('#524e4a', { roughness: 0.98 });
    const snow = lib.color('#f3f6fa', { roughness: 0.96 });
    const shade = lib.color('#c7d1dc', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.9 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const logX = (mat: THREE.Material, r: number, len: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r * 0.92, len, 7)), mat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    const logZ = (mat: THREE.Material, r: number, len: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r * 0.95, r, len, 7)), mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, y, z);
      group.add(mesh);
    };

    const alongX = [0.95, 1.55, 2.15];
    const tones = [silver, silverDark, wet, silver];
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < alongX.length; i++) {
        const z = alongX[i] ?? 1.5;
        const mat = tones[(layer + i) % tones.length] ?? silver;
        logX(mat, 0.058, 2.25, 2.05, 0.08 + layer * 0.24, z);
      }
    }
    const alongZx = [1.1, 2.0, 2.9];
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < alongZx.length; i++) {
        const x = alongZx[i] ?? 2;
        const mat = tones[(layer + i + 1) % tones.length] ?? silverDark;
        logZ(mat, 0.055, 1.45, x, 0.2 + layer * 0.24, 1.55);
      }
    }

    put(tar, 0.55, 0.04, 0.12, 1.4, 0.1, 0.88);
    put(tar, 0.35, 0.03, 0.1, 1.7, 0.32, 0.9);
    put(tar, 0.08, 0.12, 0.06, 1.85, 0.08, 0.9);

    put(stone, 0.34, 0.16, 0.26, 1.7, 0.62, 1.35);
    put(stoneDark, 0.18, 0.1, 0.16, 1.88, 0.72, 1.48);
    put(stone, 0.14, 0.08, 0.12, 1.62, 0.66, 1.5);
    const cobble = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.1, 7, 6)), stoneDark);
    cobble.scale.set(1.2, 0.7, 1);
    cobble.position.set(1.95, 0.74, 1.42);
    group.add(cobble);

    put(snow, 0.45, 0.08, 0.35, 1.4, 0.02, 1.25);
    put(bright, 0.28, 0.05, 0.2, 1.85, 0.04, 1.7);
    put(shade, 0.3, 0.06, 0.22, 2.15, 0.02, 1.2);
    put(snow, 0.22, 0.04, 0.16, 1.55, 0.56, 1.7);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.15, 1.1, 0.7, 0.28],
      [3.0, 0.2, 1.0, 0.75, 0.34],
      [0.2, 2.5, 1.5, 0.7, 0.3],
      [2.6, 2.55, 1.35, 0.65, 0.22],
      [0.15, 1.1, 0.55, 1.0, 0.16],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.4, h * 0.32, d * 0.3, x + w * 0.25, h * 0.55, z + d * 0.25);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.26, 8, 6)), snow);
    nose.scale.set(1.3, 0.32, 0.8);
    nose.position.set(3.4, 0.1, 0.7);
    group.add(nose);

    return group;
  },
};
