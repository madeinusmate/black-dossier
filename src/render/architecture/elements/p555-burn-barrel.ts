import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

const addSpan = (
  lib: MaterialLibrary,
  group: THREE.Group,
  mat: THREE.Material,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  thick: number,
): void => {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  const mesh = new THREE.Mesh(lib.track(worldUvBox(len, thick, thick, 0.1)), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(dx / len, dy / len, dz / len),
  );
  mesh.castShadow = true;
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p555-burn-barrel',
  name: 'Burn barrel',
  place: 'Panmunjom',
  footprint: { w: 2.4, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const dirt = lib.standard('dirt', { tint: '#5c4634', roughness: 0.98 });
    const drumMat = lib.color('#1a1c1e', { roughness: 0.55, metalness: 0.48 });
    const soot = lib.color('#0c0c0e', { roughness: 0.9 });
    const rust = lib.color('#6a3a28', { roughness: 0.75, metalness: 0.3 });
    const ash = lib.color('#b7b3ac', { roughness: 0.96 });
    const ashDark = lib.color('#8e8a84', { roughness: 0.98 });
    const rod = lib.color('#5c6166', { roughness: 0.45, metalness: 0.55 });

    const cx = 1.12;
    const cz = 1.02;
    const pad = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.85, 0.95, 0.03, 18)), dirt);
    pad.position.set(cx, 0.015, cz);
    pad.receiveShadow = true;
    group.add(pad);

    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.37, 0.82, 16)), drumMat);
    drum.position.set(cx, 0.44, cz);
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);
    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.35, 0.018, 6, 18)), drumMat);
    rim.position.set(cx, 0.84, cz);
    rim.rotation.x = Math.PI / 2;
    rim.castShadow = true;
    group.add(rim);

    const holeGeo = lib.track(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 8));
    const rustGeo = lib.track(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 8));
    const up = new THREE.Vector3(0, 1, 0);
    for (let band = 0; band < 2; band++) {
      const y = band === 0 ? 0.32 : 0.58;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + band * 0.28;
        const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        if (i % 3 === 0) {
          const ring = new THREE.Mesh(rustGeo, rust);
          ring.position.set(cx + Math.cos(a) * 0.355, y, cz + Math.sin(a) * 0.355);
          ring.quaternion.setFromUnitVectors(up, dir);
          group.add(ring);
        }
        const hole = new THREE.Mesh(holeGeo, soot);
        hole.position.set(cx + Math.cos(a) * 0.365, y, cz + Math.sin(a) * 0.365);
        hole.quaternion.setFromUnitVectors(up, dir);
        group.add(hole);
      }
    }

    const mound = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.22, 10, 8)), ash);
    mound.scale.set(1, 0.45, 1);
    mound.position.set(cx, 0.9, cz);
    mound.castShadow = true;
    group.add(mound);
    const spill = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.16, 8, 6)), ashDark);
    spill.scale.set(1.15, 0.38, 0.9);
    spill.position.set(1.55, 0.07, 1.38);
    spill.receiveShadow = true;
    group.add(spill);
    const crumb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.06, 6, 5)), ash);
    crumb.scale.set(1.2, 0.4, 1);
    crumb.position.set(0.7, 0.04, 1.35);
    group.add(crumb);

    addSpan(lib, group, rod, 1.88, 0.05, 1.68, 1.28, 0.86, 1.12, 0.018);
    const tip = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.02, 6, 5)), soot);
    tip.position.set(1.28, 0.86, 1.12);
    group.add(tip);

    return group;
  },
};
