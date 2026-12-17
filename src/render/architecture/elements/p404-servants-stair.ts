import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p404-servants-stair',
  name: "Servants' stair",
  place: 'Vienna canal',
  footprint: { w: 2.4, d: 5.55 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p404-servants-stair';

    const plaster = lib.color('#e6dcc8', { roughness: 0.94 });
    const stain = lib.color('#c9bba4', { roughness: 0.97 });
    const lime = lib.color('#ddd4c4', { roughness: 0.9 });
    const limeDark = lib.color('#b7b0a2', { roughness: 0.92 });
    const timber = lib.color('#7b5a3c', { roughness: 0.84 });
    const timberDark = lib.color('#4a3424', { roughness: 0.9 });
    const iron = lib.color('#1b1d21', { roughness: 0.4, metalness: 0.72 });
    const glass = lib.color('#6a726e', { roughness: 0.58, metalness: 0.08 });
    const soot = lib.color('#2c2e2a', { roughness: 0.92 });
    const zinc = lib.color('#9aa09c', { roughness: 0.42, metalness: 0.58 });
    const filthy = lib.color('#3d463f', { roughness: 0.28, metalness: 0.12 });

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
      group.add(mesh);
      return mesh;
    };

    const steps = 11;
    const rise = 0.17;
    const run = 0.3;
    const base = 0.05;
    const xT = 0.26;
    const sW = 1.62;
    const zT = 0.8;
    const topY = base + steps * rise;
    const topZ = zT + steps * run;

    add(limeDark, 0.04, 0, 0.04, 2.28, 0.045, 0.74);
    add(lime, 0.08, 0.04, 0.1, 2.05, 0.02, 0.58);

    add(plaster, 0, 0, 0, 0.16, 1.36, 5.42);
    add(plaster, 0, 2.3, 0, 0.16, 1.2, 5.42);
    add(plaster, 0, 1.36, 0, 0.16, 0.94, 2.02);
    add(plaster, 0, 1.36, 2.94, 0.16, 0.94, 2.48);
    add(plaster, 0, 0, 5.32, 2.2, 3.5, 0.12);
    add(stain, 0.16, 0.7, 2.08, 0.02, 0.66, 0.78);

    add(lime, 0.12, 1.32, 1.96, 0.12, 0.05, 1.02);
    add(iron, 0.02, 1.4, 2.04, 0.03, 0.86, 0.03);
    add(iron, 0.02, 1.4, 2.86, 0.03, 0.86, 0.03);
    add(iron, 0.02, 1.4, 2.04, 0.03, 0.03, 0.85);
    add(iron, 0.02, 2.23, 2.04, 0.03, 0.03, 0.85);
    add(glass, 0.045, 1.46, 2.12, 0.025, 0.74, 0.72);
    add(soot, 0.07, 1.46, 2.12, 0.012, 0.16, 0.7);
    add(stain, 0.07, 1.46, 2.55, 0.012, 0.22, 0.28);

    const crack = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.01, 0.58, 0.012)), soot);
    crack.position.set(0.09, 1.86, 2.48);
    crack.rotation.x = 0.62;
    group.add(crack);
    const crackB = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.01, 0.28, 0.01)), soot);
    crackB.position.set(0.095, 1.78, 2.62);
    crackB.rotation.x = -0.85;
    group.add(crackB);
    const shard = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.012, 0.07, 0.04)), glass);
    shard.position.set(0.14, 1.4, 2.36);
    shard.rotation.x = 0.45;
    shard.rotation.z = 0.25;
    group.add(shard);

    for (let i = 0; i < steps; i += 1) {
      const y = base + i * rise;
      const z = zT + i * run;
      add(timberDark, xT, y, z, sW, rise - 0.035, 0.028);
      add(timber, xT, y + rise - 0.04, z, sW, 0.04, run + 0.02);
      add(timberDark, xT, y + rise - 0.016, z, sW, 0.014, 0.03);
    }

    add(timber, xT, topY - 0.04, topZ, sW, 0.045, 1.18);
    add(timberDark, xT, topY - 0.16, topZ, 0.07, 0.12, 1.12);
    add(timberDark, xT + sW - 0.07, topY - 0.16, topZ, 0.07, 0.12, 1.12);

    const sy0 = 0.12;
    const sLen = Math.hypot(topY - sy0, topZ - zT);
    const stringer = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.05, 0.08, sLen)), timberDark);
    stringer.position.set(1.9, (sy0 + topY) / 2, (zT + topZ) / 2);
    stringer.rotation.x = -Math.atan2(topY - sy0, topZ - zT);
    group.add(stringer);

    const wallString = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.04, 0.07, sLen)), timberDark);
    wallString.position.set(0.2, (sy0 + topY) / 2, (zT + topZ) / 2);
    wallString.rotation.x = stringer.rotation.x;
    group.add(wallString);

    for (let i = 0; i <= steps; i += 2) {
      add(iron, 1.98, base + i * rise, zT + i * run - 0.015, 0.026, 0.86, 0.026);
    }
    add(iron, 1.98, topY, topZ - 0.02, 0.026, 0.86, 0.026);
    add(iron, 1.98, topY, 5.16, 0.03, 0.9, 0.03);

    const y0 = base + 0.86;
    const y1 = topY + 0.86;
    const railLen = Math.hypot(y1 - y0, topZ - zT);
    const rail = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.028, 0.028, railLen)), iron);
    rail.position.set(1.993, (y0 + y1) / 2, (zT + topZ) / 2);
    rail.rotation.x = -Math.atan2(y1 - y0, topZ - zT);
    group.add(rail);
    const low = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.02, 0.02, railLen)), iron);
    low.position.set(1.993, (y0 + y1) / 2 - 0.34, (zT + topZ) / 2);
    low.rotation.x = rail.rotation.x;
    group.add(low);
    add(iron, 1.98, topY + 0.84, topZ, 0.028, 0.028, 1.16);
    add(iron, 1.98, topY + 0.5, topZ, 0.02, 0.02, 1.16);

    const bucket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.11, 0.26, 10)), zinc);
    bucket.position.set(1.35, 0.18, 0.36);
    group.add(bucket);
    const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.158, 0.158, 0.02, 10)), iron);
    rim.position.set(1.35, 0.3, 0.36);
    group.add(rim);
    const fill = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 8)), filthy);
    fill.position.set(1.35, 0.26, 0.36);
    group.add(fill);
    add(iron, 1.33, 0.3, 0.2, 0.02, 0.12, 0.02);
    add(iron, 1.33, 0.3, 0.5, 0.02, 0.12, 0.02);
    add(iron, 1.33, 0.41, 0.2, 0.02, 0.02, 0.32);

    return group;
  },
};
