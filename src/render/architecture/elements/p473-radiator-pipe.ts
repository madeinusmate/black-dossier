import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p473-radiator-pipe',
  name: 'Radiator pipe',
  place: 'Moscow parade',
  footprint: { w: 3.8, d: 5.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const add = (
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
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    const court = lib.color('#6b5340', { roughness: 0.98 });
    const dust = lib.color('#7d654c', { roughness: 0.96 });
    const plaster = lib.color('#c6b8a2', { roughness: 0.9 });
    const plasterDark = lib.color('#a89880', { roughness: 0.92 });
    const pipe = lib.color('#8e9398', { roughness: 0.42, metalness: 0.62 });
    const pipeDark = lib.color('#5e646a', { roughness: 0.5, metalness: 0.5 });
    const bracket = lib.color('#3e444a', { roughness: 0.55, metalness: 0.48 });
    const rag = lib.color('#cbbfa6', { roughness: 0.95 });
    const ragDark = lib.color('#6e624c', { roughness: 0.98 });
    const stain = lib.color('#3a342c', { roughness: 0.96 });
    const wet = lib.color('#2a2622', { roughness: 0.72 });

    add(court, 0, 0, 0, 3.8, 0.05, 5.6);
    add(dust, 0.4, 0.05, 1.6, 1.4, 0.015, 2.2);
    add(plaster, 0.16, 0.05, 0.25, 0.34, 2.8, 5.1);
    add(plasterDark, 0.12, 0, 0.18, 0.46, 0.12, 5.24);
    add(plasterDark, 0.1, 2.78, 0.18, 0.48, 0.1, 5.24);

    add(pipe, 0.66, 2.42, 0.72, 0.2, 0.14, 3.7);
    const rises = [0.95, 2.35, 3.95];
    for (let i = 0; i < rises.length; i += 1) {
      const z = rises[i] ?? 0;
      add(pipe, 0.7, 0.1, z, 0.14, 2.4, 0.14);
      add(pipeDark, 0.67, 2.28, z - 0.02, 0.2, 0.1, 0.18);
      add(pipeDark, 0.67, 0.55, z - 0.02, 0.2, 0.06, 0.18);
      add(bracket, 0.48, 0.72, z + 0.02, 0.26, 0.045, 0.09);
      add(bracket, 0.48, 1.7, z + 0.02, 0.26, 0.045, 0.09);
      add(bracket, 0.46, 0.7, z + 0.03, 0.06, 0.09, 0.07);
      add(bracket, 0.46, 1.68, z + 0.03, 0.06, 0.09, 0.07);
    }

    add(rag, 0.62, 1.12, 2.16, 0.3, 0.46, 0.42);
    add(ragDark, 0.64, 1.02, 2.2, 0.26, 0.08, 0.34);
    add(rag, 0.78, 0.58, 2.48, 0.12, 0.58, 0.16);
    add(ragDark, 0.8, 0.52, 2.5, 0.08, 0.12, 0.12);

    add(stain, 0.48, 0.85, 2.36, 0.035, 1.15, 0.1);
    add(stain, 0.47, 0.28, 2.3, 0.04, 0.62, 0.2);
    add(wet, 0.5, 0.05, 2.22, 0.42, 0.02, 0.48);
    add(stain, 0.62, 0.05, 2.4, 0.18, 0.012, 0.22);

    return group;
  },
};
