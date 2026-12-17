import * as THREE from 'three';
import { worldUvBox, worldUvPlane, type MaterialLibrary } from '../../materials';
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
  tile = 0.3,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p378-corner-mirror',
  name: 'Corner mirror',
  place: 'Bornholmer',
  footprint: { w: 2.4, d: 2.2 },
  build: (lib) => {
    const group = new THREE.Group();
    const paving = lib.standard('concrete', { tint: '#a39e96', roughness: 0.94, grayscale: true });
    const concrete = lib.standard('concrete', { tint: '#8a8680', roughness: 0.94 });
    const rust = lib.color('#8a4e32', { roughness: 0.84, metalness: 0.32 });
    const rustDark = lib.color('#5c3424', { roughness: 0.8, metalness: 0.35 });
    const mirror = lib.track(new THREE.MeshStandardMaterial({
      color: '#d5dee4',
      roughness: 0.08,
      metalness: 0.88,
    }));
    const bolt = lib.color('#3a3c3e', { roughness: 0.45, metalness: 0.6 });

    const pad = new THREE.Mesh(lib.track(worldUvPlane(2.1, 1.9, 0.8)), paving);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(1.2, 0.008, 1.1);
    group.add(pad);

    addBox(lib, group, concrete, 0.22, 0.01, 0.82, 0.42, 0.14, 0.42, 0.25);
    const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.062, 1.92, 8)), rust);
    post.position.set(0.43, 1.1, 1.03);
    group.add(post);

    addBox(lib, group, rust, 0.4, 1.82, 0.98, 0.55, 0.06, 0.1, 0.15);
    addBox(lib, group, rustDark, 0.48, 1.55, 0.99, 0.42, 0.06, 0.08, 0.12);
    addBox(lib, group, rust, 0.78, 1.58, 0.99, 0.08, 0.28, 0.08, 0.12);

    const back = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16)), rustDark);
    back.rotation.z = Math.PI / 2;
    back.position.set(0.98, 1.98, 1.03);
    group.add(back);

    const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.3, 0.028, 6, 18)), rust);
    rim.rotation.y = Math.PI / 2;
    rim.position.set(1.02, 1.98, 1.03);
    group.add(rim);

    const glass = new THREE.Mesh(
      lib.track(new THREE.SphereGeometry(0.29, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42)),
      mirror,
    );
    glass.rotation.z = -Math.PI / 2;
    glass.position.set(0.95, 1.98, 1.03);
    group.add(glass);

    const boltGeo = lib.track(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6));
    for (const [y, z] of [[2.22, 1.03], [1.74, 1.03], [1.98, 1.26], [1.98, 0.8]] as Array<[number, number]>) {
      const nut = new THREE.Mesh(boltGeo, bolt);
      nut.rotation.z = Math.PI / 2;
      nut.position.set(0.95, y, z);
      group.add(nut);
    }

    return group;
  },
};
