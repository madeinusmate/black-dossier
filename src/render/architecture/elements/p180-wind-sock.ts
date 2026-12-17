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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p180-wind-sock',
  name: 'Wind sock',
  place: 'Syria pump station',
  footprint: { w: 6.4, d: 4.0 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.color('#e4d2a8', { roughness: 0.98 });
    const concrete = lib.color('#b7b3a8', { roughness: 0.92 });
    const mastMat = lib.color('#1a1c1e', { roughness: 0.42, metalness: 0.62 });
    const hot = lib.color('#d4894a', { roughness: 0.82 });
    const faded = lib.color('#e7d2bc', { roughness: 0.88 });
    const bolt = lib.color('#3a3e42', { roughness: 0.4, metalness: 0.6 });

    addBox(lib, group, sand, 0.15, 0, 0.15, 6.05, 0.04, 3.7, 0.8);
    addBox(lib, group, concrete, 1.05, 0.04, 1.25, 0.95, 0.28, 0.95, 0.4);

    const mastX = 1.52;
    const mastZ = 1.72;
    const mast = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.065, 5, 10)), mastMat);
    mast.position.set(mastX, 0.32 + 2.5, mastZ);
    group.add(mast);
    const cap = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.07, 8, 6)), bolt);
    cap.position.set(mastX, 5.38, mastZ);
    group.add(cap);
    const bearing = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10)), bolt);
    bearing.rotation.z = Math.PI / 2;
    bearing.position.set(mastX + 0.08, 5.22, mastZ);
    group.add(bearing);

    const sock = new THREE.Group();
    sock.position.set(mastX + 0.16, 5.18, mastZ);
    const bands = [hot, faded, hot, faded];
    const specs = [
      { len: 0.42, r0: 0.26, r1: 0.2, droop: 0.08 },
      { len: 0.42, r0: 0.2, r1: 0.14, droop: 0.22 },
      { len: 0.4, r0: 0.14, r1: 0.09, droop: 0.4 },
      { len: 0.36, r0: 0.09, r1: 0.045, droop: 0.58 },
    ];
    let tipX = 0;
    let tipY = 0;
    specs.forEach((spec, i) => {
      const seg = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(spec.r1, spec.r0, spec.len, 12, 1, true)),
        bands[i] ?? hot,
      );
      seg.rotation.z = -Math.PI / 2 - spec.droop;
      seg.position.set(
        tipX + Math.cos(spec.droop) * spec.len * 0.5,
        tipY - Math.sin(spec.droop) * spec.len * 0.5,
        0,
      );
      sock.add(seg);
      tipX += Math.cos(spec.droop) * spec.len;
      tipY -= Math.sin(spec.droop) * spec.len;
    });
    const mouth = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.26, 0.025, 6, 16)), hot);
    mouth.rotation.y = Math.PI / 2;
    sock.add(mouth);
    const tail = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.045, 0.012, 5, 10)), faded);
    tail.rotation.y = Math.PI / 2;
    tail.position.set(tipX, tipY, 0);
    sock.add(tail);
    group.add(sock);

    const boltGeo = lib.track(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 6));
    [[1.2, 1.4], [1.85, 1.4], [1.2, 2.05], [1.85, 2.05]].forEach(([x, z]) => {
      const head = new THREE.Mesh(boltGeo, bolt);
      head.position.set(x ?? 0, 0.34, z ?? 0);
      group.add(head);
    });

    return group;
  },
};
