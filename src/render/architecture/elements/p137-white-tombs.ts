import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p137-white-tombs',
  name: 'White tombs',
  place: 'Algiers casbah',
  footprint: { w: 5.8, d: 4.4 },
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
      rt: number,
      rb: number,
      h: number,
      seg = 8,
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(rt, rb, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    const earth = lib.color('#c4ad86', { roughness: 0.98 });
    const earthDark = lib.color('#a89068', { roughness: 0.97 });
    const riser = lib.color('#8f7758', { roughness: 0.96 });
    const lime = lib.color('#f6f3ec', { roughness: 0.9 });
    const limeWarm = lib.color('#ece6d8', { roughness: 0.92 });
    const limeCool = lib.color('#f3f1ea', { roughness: 0.88 });
    const limeChip = lib.color('#d5cfc2', { roughness: 0.94 });
    const ridge = lib.color('#fbf9f4', { roughness: 0.86 });
    const grit = lib.color('#b7a78c', { roughness: 0.98 });
    const stone = lib.color('#b3a48c', { roughness: 0.96 });
    const stoneDark = lib.color('#7d7264', { roughness: 0.97 });
    const stonePale = lib.color('#d2c6b0', { roughness: 0.94 });
    const wash = lib.color('#e7e1d4', { roughness: 0.93 });
    const grassA = lib.color('#c2a45a', { roughness: 0.95 });
    const grassB = lib.color('#8d7840', { roughness: 0.96 });
    const grassC = lib.color('#d4bc78', { roughness: 0.94 });
    const bark = lib.color('#5c4632', { roughness: 0.94 });
    const barkDark = lib.color('#3e2e22', { roughness: 0.96 });
    const leaf = lib.color('#3e4c30', { roughness: 0.9 });
    const leafPale = lib.color('#5a6840', { roughness: 0.9 });
    const leafDark = lib.color('#2c3824', { roughness: 0.92 });

    box(earth, 0, 0, 0, 5.8, 0.07, 1.25);
    box(riser, 0, 0.07, 1.08, 5.8, 0.16, 0.1);
    box(earthDark, 0, 0.07, 1.12, 5.8, 0.18, 1.2);
    box(riser, 0, 0.25, 2.18, 5.8, 0.14, 0.1);
    box(earth, 0, 0.2, 2.22, 5.8, 0.18, 1.15);
    box(riser, 0, 0.38, 3.22, 5.8, 0.12, 0.1);
    box(earthDark, 0, 0.32, 3.26, 5.8, 0.18, 1.14);

    const tomb = (
      x: number,
      z: number,
      len: number,
      wid: number,
      h: number,
      base: number,
      body: THREE.Material,
      head: 'w' | 'e',
    ) => {
      box(grit, x - 0.05, base - 0.015, z - 0.04, len + 0.1, 0.025, wid + 0.08);
      box(body, x, base, z, len, h, wid);
      box(limeChip, x + 0.06, base + h * 0.55, z + 0.04, len - 0.12, 0.02, 0.03);
      box(lime, x + 0.05, base + h, z + 0.06, len - 0.1, 0.045, wid - 0.12);
      box(ridge, x + 0.14, base + h + 0.04, z + wid * 0.34, len - 0.32, 0.07, wid * 0.3);
      const hx = head === 'w' ? x + 0.02 : x + len - 0.12;
      box(body, hx, base + h, z + 0.05, 0.1, 0.13, wid - 0.1);
      box(limeCool, hx + 0.015, base + h + 0.12, z + 0.09, 0.07, 0.05, wid - 0.18);
    };

    tomb(0.22, 0.18, 1.82, 0.64, 0.3, 0.07, lime, 'w');
    tomb(2.22, 0.32, 1.12, 0.5, 0.26, 0.07, limeWarm, 'e');
    tomb(3.52, 0.14, 1.95, 0.68, 0.36, 0.07, limeCool, 'w');
    tomb(0.4, 1.32, 1.48, 0.56, 0.28, 0.25, lime, 'e');
    tomb(0.55, 2.4, 1.72, 0.6, 0.32, 0.38, limeWarm, 'w');
    tomb(2.7, 2.52, 1.48, 0.54, 0.27, 0.38, lime, 'e');

    const chip = box(stoneDark, 3.62, 0.3, 0.2, 0.16, 0.1, 0.14);
    chip.rotation.y = 0.4;
    chip.rotation.z = 0.2;

    const stones: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [0.18, 0.5, 3.42, 0.62, 0.36, 0.42, stone],
      [0.78, 0.5, 3.5, 0.48, 0.42, 0.36, stoneDark],
      [1.28, 0.5, 3.38, 0.7, 0.3, 0.5, stonePale],
      [1.95, 0.5, 3.55, 0.4, 0.46, 0.34, stone],
      [2.38, 0.5, 3.4, 0.66, 0.34, 0.48, wash],
      [3.05, 0.5, 3.58, 0.52, 0.4, 0.32, stoneDark],
      [3.55, 0.5, 3.36, 0.58, 0.28, 0.46, stonePale],
      [0.28, 0.84, 3.48, 0.5, 0.32, 0.38, stonePale],
      [0.85, 0.9, 3.4, 0.58, 0.26, 0.44, stone],
      [1.48, 0.78, 3.52, 0.44, 0.38, 0.3, stoneDark],
      [2.02, 0.92, 3.44, 0.72, 0.24, 0.4, wash],
      [2.78, 0.82, 3.36, 0.46, 0.36, 0.48, stone],
      [3.28, 0.76, 3.5, 0.62, 0.3, 0.34, stonePale],
      [0.45, 1.16, 3.46, 0.4, 0.28, 0.36, stoneDark],
      [1.05, 1.14, 3.4, 0.55, 0.22, 0.32, stone],
      [1.85, 1.14, 3.52, 0.36, 0.34, 0.28, stonePale],
      [2.45, 1.12, 3.38, 0.48, 0.2, 0.4, wash],
      [3.15, 1.04, 3.48, 0.34, 0.26, 0.3, stoneDark],
    ];
    stones.forEach(([x, y, z, w, h, d, mat]) => {
      box(mat, x, y, z, w, h, d);
    });
    const loose = box(stone, 4.05, 0.5, 3.4, 0.28, 0.22, 0.34);
    loose.rotation.y = 0.5;
    loose.rotation.z = 0.15;

    const tufts: Array<[number, number, number, number, number, THREE.Material]> = [
      [0.12, 0.07, 0.9, 0.18, 0.35, grassA],
      [0.2, 0.07, 0.08, 0.14, -0.4, grassB],
      [2.05, 0.07, 0.22, 0.2, 0.25, grassC],
      [3.35, 0.07, 0.55, 0.16, -0.3, grassA],
      [5.45, 0.07, 0.4, 0.22, 0.2, grassB],
      [1.85, 0.25, 1.2, 0.17, 0.45, grassC],
      [3.55, 0.25, 1.55, 0.15, -0.2, grassA],
      [4.7, 0.25, 1.35, 0.21, 0.3, grassB],
      [0.18, 0.38, 2.28, 0.16, -0.35, grassA],
      [2.35, 0.38, 2.25, 0.19, 0.22, grassC],
      [4.35, 0.38, 2.7, 0.14, -0.28, grassB],
      [4.55, 0.5, 3.35, 0.2, 0.4, grassA],
      [5.45, 0.38, 3.05, 0.15, -0.15, grassC],
      [0.15, 0.5, 3.85, 0.18, 0.3, grassB],
      [1.7, 0.25, 1.95, 0.13, 0.5, grassA],
      [5.15, 0.07, 1.05, 0.17, -0.42, grassC],
    ];
    tufts.forEach(([x, y, z, h, lean, mat]) => {
      const blade = box(mat, x, y, z, 0.018, h, 0.04);
      blade.rotation.z = lean;
      const cross = box(mat, x + 0.01, y, z - 0.01, 0.016, h * 0.85, 0.035);
      cross.rotation.y = 0.9;
      cross.rotation.z = -lean * 0.6;
    });

    cyl(bark, 5.22, 0.48, 3.72, 0.07, 0.11, 1.65, 7);
    cyl(barkDark, 5.22, 0.48, 3.72, 0.045, 0.06, 0.4, 6);
    const limbA = box(bark, 5.05, 1.9, 3.62, 0.46, 0.07, 0.07);
    limbA.rotation.z = 0.55;
    limbA.rotation.y = -0.4;
    const limbB = box(barkDark, 5.15, 1.95, 3.55, 0.38, 0.06, 0.06);
    limbB.rotation.z = -0.4;
    limbB.rotation.y = 0.7;
    const dead = box(barkDark, 5.28, 1.7, 3.8, 0.28, 0.035, 0.04);
    dead.rotation.z = 1.1;
    box(leafDark, 4.72, 2.05, 3.4, 0.55, 0.32, 0.48);
    box(leaf, 5.05, 2.15, 3.55, 0.5, 0.38, 0.42);
    box(leafPale, 4.9, 2.35, 3.7, 0.42, 0.28, 0.38);
    box(leaf, 5.25, 2.2, 3.35, 0.38, 0.3, 0.4);
    box(leafDark, 5.15, 2.45, 3.58, 0.32, 0.22, 0.3);
    box(leafPale, 4.85, 2.0, 3.85, 0.36, 0.24, 0.28);
    box(earthDark, 4.95, 0.48, 3.5, 0.5, 0.06, 0.42);

    return group;
  },
};
