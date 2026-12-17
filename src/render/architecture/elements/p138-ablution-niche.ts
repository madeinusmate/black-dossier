import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p138-ablution-niche',
  name: 'Ablution niche',
  place: 'Algiers casbah',
  footprint: { w: 2.5, d: 1.9 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const box = (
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
    const cyl = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      r: number,
      h: number,
      seg = 10,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const plaster = lib.color('#f1ece3', { roughness: 0.9 });
    const plasterDim = lib.color('#e3dcd0', { roughness: 0.92 });
    const plasterDamp = lib.color('#c9cfc6', { roughness: 0.72 });
    const stone = lib.color('#c9bba4', { roughness: 0.9 });
    const stoneDark = lib.color('#a89880', { roughness: 0.93 });
    const worn = lib.color('#8f8474', { roughness: 0.88 });
    const floor = lib.color('#cfc4b0', { roughness: 0.84 });
    const floorWet = lib.color('#6d7874', { roughness: 0.28, metalness: 0.08 });
    const water = lib.color('#7f9894', { roughness: 0.18, metalness: 0.12 });
    const algae = lib.color('#2f6b42', { roughness: 0.7 });
    const algaePale = lib.color('#4e8a58', { roughness: 0.75 });
    const metal = lib.color('#b7b3ac', { roughness: 0.35, metalness: 0.62 });
    const metalDark = lib.color('#6e6a64', { roughness: 0.42, metalness: 0.5 });
    const chip = lib.color('#b7a890', { roughness: 0.95 });

    box(floor, 0, 0, 0, 2.5, 0.05, 1.9);
    box(floorWet, 0.55, 0.05, 0.12, 1.35, 0.012, 1.05);
    box(floorWet, 1.05, 0.06, 0.4, 0.42, 0.01, 0.7);
    box(algae, 1.12, 0.068, 0.72, 0.28, 0.01, 0.36);
    box(algaePale, 1.22, 0.072, 0.95, 0.14, 0.008, 0.22);

    box(plaster, 0.12, 0.05, 0.95, 0.5, 2.0, 0.78);
    box(plaster, 1.88, 0.05, 0.95, 0.5, 2.0, 0.78);
    box(plasterDim, 0.12, 1.78, 0.95, 2.26, 0.27, 0.78);
    box(plasterDamp, 0.58, 0.42, 1.48, 1.34, 1.22, 0.16);
    box(worn, 0.64, 0.42, 1.46, 1.22, 0.28, 0.04);

    box(stone, 0.52, 1.18, 1.02, 0.22, 0.08, 0.48);
    box(stone, 1.76, 1.18, 1.02, 0.22, 0.08, 0.48);

    const cx = 1.25;
    const cy = 1.08;
    const radius = 0.6;
    for (let i = 0; i <= 8; i += 1) {
      const angle = -1.12 + (i * 2.24) / 8;
      const stoneMesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.14, 0.22, 0.36)), plaster);
      stoneMesh.position.set(cx + Math.sin(angle) * radius, cy + Math.cos(angle) * radius, 1.2);
      stoneMesh.rotation.z = -angle;
      group.add(stoneMesh);
    }
    const chips: Array<[number, number, number]> = [
      [0.72, 1.28, 0.08],
      [1.7, 1.32, -0.1],
      [1.22, 1.7, 0.15],
      [0.9, 1.55, -0.2],
    ];
    chips.forEach(([x, y, rot]) => {
      const flake = box(chip, x, y, 0.98, 0.1, 0.06, 0.08);
      flake.rotation.z = rot;
    });

    box(stoneDark, 0.9, 0.05, 1.12, 0.7, 0.36, 0.38);
    box(stone, 0.78, 0.38, 1.02, 0.96, 0.28, 0.5);
    box(worn, 0.88, 0.64, 1.12, 0.76, 0.05, 0.32);
    box(water, 0.94, 0.63, 1.18, 0.64, 0.035, 0.22);
    cyl(stone, 1.25, 0.4, 1.26, 0.28, 0.22, 12);
    const bowl = cyl(water, 1.25, 0.58, 1.26, 0.2, 0.04, 12);
    bowl.scale.y = 0.6;

    cyl(metal, 1.25, 0.95, 1.4, 0.018, 0.32, 8);
    const spout = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8)), metal);
    spout.rotation.z = Math.PI / 2;
    spout.position.set(1.25, 1.02, 1.28);
    group.add(spout);
    box(metalDark, 1.2, 1.08, 1.36, 0.1, 0.025, 0.04);
    const handle = box(metal, 1.22, 1.1, 1.34, 0.06, 0.08, 0.02);
    handle.rotation.z = -0.4;
    box(floorWet, 1.2, 0.66, 1.22, 0.06, 0.22, 0.03);
    box(algae, 1.08, 0.72, 1.46, 0.32, 0.42, 0.03);
    box(algaePale, 1.16, 1.05, 1.47, 0.16, 0.28, 0.025);
    box(algae, 1.18, 1.28, 1.47, 0.08, 0.16, 0.02);

    box(stone, 0.16, 0.05, 0.22, 0.52, 0.4, 0.42);
    box(stoneDark, 0.2, 0.43, 0.28, 0.44, 0.045, 0.3);
    box(worn, 0.3, 0.47, 0.36, 0.22, 0.02, 0.16);
    box(plasterDim, 0.12, 0.05, 0.95, 0.08, 0.7, 0.5);

    return group;
  },
};
