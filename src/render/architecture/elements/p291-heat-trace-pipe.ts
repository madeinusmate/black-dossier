import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

const n01 = (i: number, seed = 0): number => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const element: ArchitectureElement = {
  id: 'p291-heat-trace-pipe',
  name: 'Heat-trace pipe',
  place: 'Arctic station',
  footprint: { w: 10.6, d: 4.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const lag = lib.color('#d2c4a8', { roughness: 0.86 });
    const lagBand = lib.color('#b7a88c', { roughness: 0.84 });
    const steel = lib.color('#8e979c', { roughness: 0.38, metalness: 0.72 });
    const post = lib.color('#5e666c', { roughness: 0.46, metalness: 0.6 });
    const timber = lib.color('#6a4a30', { roughness: 0.9 });
    const trace = lib.color('#241c16', { roughness: 0.7 });
    const steam = lib.color('#e7eef2', { roughness: 0.4, emissive: '#d5e6ee', emissiveIntensity: 0.6 });
    const stain = lib.color('#6b4a2e', { roughness: 0.97 });
    const stainDark = lib.color('#3e2a1c', { roughness: 0.98 });
    const snow = lib.color('#f4f7fb', { roughness: 0.94 });
    const shade = lib.color('#c9d5e4', { roughness: 0.96 });
    const ice = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.55, color: '#b9d4e6', roughness: 0.15 }),
    );

    const box = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const lump = (mat: THREE.Material, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.SphereGeometry(1, 8, 6)), mat);
      mesh.scale.set(rx, ry, rz);
      mesh.position.set(cx, cy + ry, cz);
      group.add(mesh);
    };

    const span = (mat: THREE.Material, r: number, a: [number, number, number], b: [number, number, number]): void => {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz);
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 5)), mat);
      mesh.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
      group.add(mesh);
    };

    const pipeY = 1.12;
    const pipeZ = 2.25;
    const lay = (mat: THREE.Material, x: number, len: number, r: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, len, 10)), mat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(x + len / 2, pipeY, pipeZ);
      group.add(mesh);
    };

    lay(lag, 0.55, 4.7, 0.13);
    lay(lag, 5.9, 4.05, 0.13);
    lay(steel, 5.22, 0.7, 0.058);
    lay(steel, 5.4, 0.28, 0.09);
    for (let i = 0; i < 7; i++) {
      const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.138, 0.138, 0.06, 8)), lagBand);
      band.rotation.z = Math.PI / 2;
      const x = i < 4 ? 1.1 + i * 1.05 : 6.4 + (i - 4) * 1.1;
      band.position.set(x, pipeY, pipeZ);
      group.add(band);
    }

    const posts = [1.45, 3.55, 7.15, 9.05];
    for (let i = 0; i < posts.length; i++) {
      const x = posts[i] ?? 0;
      const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.05, 1.02, 7)), post);
      pole.position.set(x, 0.53, pipeZ);
      group.add(pole);
      box(post, 0.28, 0.04, 0.28, x - 0.14, 0.02, pipeZ - 0.14);
      box(timber, 0.22, 0.08, 0.16, x - 0.11, 1.0, pipeZ - 0.08);
    }

    span(trace, 0.012, [5.05, 1.18, 2.12], [5.35, 1.28, 2.38]);
    span(trace, 0.012, [5.35, 1.28, 2.38], [5.7, 1.16, 2.12]);
    span(trace, 0.012, [5.7, 1.16, 2.12], [5.95, 1.22, 2.36]);

    const hang = (x: number, z: number, len: number): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.03 + len * 0.04, len, 5)), ice);
      mesh.rotation.x = Math.PI;
      mesh.position.set(x, pipeY - 0.07 - len / 2, z);
      group.add(mesh);
    };
    hang(5.32, 2.2, 0.22);
    hang(5.48, 2.32, 0.4);
    hang(5.6, 2.18, 0.3);
    hang(5.74, 2.28, 0.18);
    hang(5.55, 2.36, 0.34);

    const puffs: Array<[number, number, number, number]> = [
      [5.5, 1.32, 2.25, 0.1],
      [5.68, 1.55, 2.38, 0.16],
      [5.4, 1.72, 2.12, 0.12],
      [5.78, 1.95, 2.32, 0.18],
      [5.55, 2.18, 2.22, 0.11],
    ];
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      if (!p) continue;
      const puff = new THREE.Mesh(lib.track(new THREE.SphereGeometry(p[3], 7, 6)), steam);
      puff.position.set(p[0], p[1], p[2]);
      group.add(puff);
    }

    lump(stain, 5.55, 0, 2.7, 0.38, 0.08, 0.28);
    lump(stainDark, 5.85, 0, 3.15, 0.32, 0.06, 0.22);
    lump(stain, 6.15, 0, 3.55, 0.28, 0.05, 0.2);
    box(stainDark, 0.55, 0.03, 0.18, 5.4, 0.02, 2.55);
    box(stain, 0.35, 0.025, 0.14, 5.9, 0.02, 3.35);

    for (let i = 0; i < 8; i++) {
      const x = 0.7 + i * 1.15;
      lump(i % 2 === 0 ? snow : shade, x, 0, 0.7 + n01(i, 1) * 0.5, 0.4, 0.14 + n01(i, 2) * 0.22, 0.32);
      lump(i % 2 === 0 ? shade : snow, x + 0.2, 0, 3.7 + n01(i, 3) * 0.4, 0.36, 0.12 + n01(i, 4) * 0.2, 0.3);
    }
    lump(snow, 1.45, 0, 2.25, 0.35, 0.28, 0.3);

    return group;
  },
};
