import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p52-ponte',
  name: 'Single-arch ponte',
  place: 'Venice',
  footprint: { w: 16, d: 12 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 2): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const stone = lib.color('#e5dfd2', { roughness: 0.84 });
    const worn = lib.color('#d4cbb8', { roughness: 0.94 });
    const worn2 = lib.color('#c9bea8', { roughness: 0.96 });
    const key = lib.color('#b7ad9a', { roughness: 0.8 });
    const brick = lib.standard('brick', { tint: '#e7b89a', roughness: 0.9 });
    const slime = lib.color('#3e5c46', { roughness: 0.97 });
    const iron = lib.color('#3a4044', { roughness: 0.38, metalness: 0.72 });
    const cobble = lib.standard('cobble', { tint: '#d5cfc2', roughness: 0.95 });

    const quay = 1.58;
    const steps = 8;
    const run = 0.42;
    const rise = 0.21;
    const crestW = 1.8;
    const spanLen = steps * run * 2 + crestW;
    const x0 = (16 - spanLen) / 2;
    const walkZ = 4.05;
    const walkD = 3.55;
    const waterY = 1.02;
    const archSpan = 4.5;
    const archRise = 1.85;
    const archLeft = (spanLen - archSpan) / 2;
    const spring = 1.02;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0, quay);
    let x = 0;
    let y = quay;
    for (let i = 0; i < steps; i++) {
      x += run;
      shape.lineTo(x, y);
      y += rise;
      shape.lineTo(x, y);
    }
    shape.lineTo(x + crestW, y);
    x += crestW;
    for (let i = 0; i < steps; i++) {
      y -= rise;
      shape.lineTo(x, y);
      x += run;
      shape.lineTo(x, y);
    }
    shape.lineTo(x, 0);
    shape.closePath();

    const hole = new THREE.Path();
    const left = archLeft;
    const right = archLeft + archSpan;
    const cx = (left + right) / 2;
    const R = (archRise * archRise + (archSpan / 2) * (archSpan / 2)) / (2 * archRise);
    const cy = spring + archRise - R;
    const a0 = Math.atan2(spring - cy, right - cx);
    const a1 = Math.atan2(spring - cy, left - cx);
    hole.moveTo(right, 0.04);
    hole.lineTo(right, spring);
    for (let i = 1; i < 18; i++) {
      const a = a0 + (a1 - a0) * (i / 18);
      hole.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    }
    hole.lineTo(left, spring);
    hole.lineTo(left, 0.04);
    hole.closePath();
    shape.holes.push(hole);

    const geo = lib.track(new THREE.ExtrudeGeometry(shape, { depth: walkD, bevelEnabled: false }));
    const bridge = new THREE.Mesh(geo, stone);
    bridge.position.set(x0, 0, walkZ);
    group.add(bridge);

    const crestTop = quay + steps * rise;
    const parapet = (tx: number, top: number, tread: number): void => {
      box(brick, x0 + tx, top, walkZ - 0.3, tread, 0.88, 0.3, 1.4);
      box(brick, x0 + tx, top, walkZ + walkD, tread, 0.88, 0.3, 1.4);
      const slab = (Math.round(tx / run) + steps) % 2 === 0 ? worn : worn2;
      box(slab, x0 + tx + 0.03, top, walkZ + 0.08, Math.max(0.08, tread - 0.06), 0.035, walkD - 0.16, 1.2);
    };
    for (let i = 0; i < steps; i++) {
      parapet(i * run, quay + i * rise, run);
      parapet(steps * run + crestW + i * run, crestTop - (i + 1) * rise, run);
    }
    parapet(steps * run, crestTop, crestW);

    const crownY = spring + archRise;
    box(key, x0 + cx - 0.18, crownY - 0.42, walkZ + walkD - 0.06, 0.36, 0.5, 0.16);
    box(key, x0 + cx - 0.18, crownY - 0.42, walkZ - 0.1, 0.36, 0.5, 0.16);

    box(slime, x0 + 0.1, waterY - 0.16, walkZ + walkD - 0.04, archLeft - 0.25, 0.24, 0.08);
    box(slime, x0 + archLeft + archSpan + 0.1, waterY - 0.16, walkZ + walkD - 0.04, spanLen - archLeft - archSpan - 0.2, 0.24, 0.08);

    const ringGeo = lib.track(new THREE.TorusGeometry(0.13, 0.02, 6, 12));
    const ringA = new THREE.Mesh(ringGeo, iron);
    ringA.position.set(x0 + archLeft * 0.55, waterY + 0.38, walkZ + walkD + 0.06);
    group.add(ringA);
    const ringB = new THREE.Mesh(ringGeo.clone(), iron);
    lib.track(ringB.geometry);
    ringB.position.set(x0 + archLeft + archSpan + (spanLen - archLeft - archSpan) * 0.45, waterY + 0.38, walkZ + walkD + 0.06);
    group.add(ringB);

    box(stone, 0, 0, 0, x0 + 0.35, quay, 12);
    box(stone, x0 + spanLen - 0.35, 0, 0, 16 - (x0 + spanLen - 0.35), quay, 12);
    box(cobble, 0.15, quay, 0.15, x0 + 0.05, 0.08, 11.7, 1.6);
    box(cobble, x0 + spanLen - 0.15, quay, 0.15, 16 - (x0 + spanLen) - 0.05, 0.08, 11.7, 1.6);
    box(slime, x0 + 0.28, waterY - 0.18, 0.2, 0.1, 0.28, 11.6);
    box(slime, x0 + spanLen - 0.38, waterY - 0.18, 0.2, 0.1, 0.28, 11.6);

    const waterMat = lib.track(new THREE.MeshStandardMaterial({ color: '#6e8c86', transparent: true, opacity: 0.72, roughness: 0.15 }));
    const waterGeo = lib.track(new THREE.PlaneGeometry(spanLen + 0.4, 11.4));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.set(x0 + spanLen / 2, waterY, 6);
    group.add(water);

    return group;
  },
};
