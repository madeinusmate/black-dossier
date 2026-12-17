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
  tile = 0.35,
): void => {
  if (w < 0.005 || h < 0.005 || d < 0.005) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p364-trabant-row',
  name: 'Trabant row',
  place: 'Bornholmer',
  footprint: { w: 5.2, d: 11.6 },
  build: (lib) => {
    const group = new THREE.Group();
    const asphalt = lib.color('#2e3032', { roughness: 0.93 });
    const white = lib.color('#f2f0e8', { roughness: 0.58 });
    const rubber = lib.color('#1a1c1e', { roughness: 0.7 });
    const chrome = lib.color('#d5d8dc', { roughness: 0.22, metalness: 0.84 });
    const dark = lib.color('#2a2c2e', { roughness: 0.55, metalness: 0.4 });
    const plateMat = lib.color('#f4f1e4', { roughness: 0.6 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        color: '#b7c6c4',
        roughness: 0.08,
        metalness: 0.15,
        transparent: true,
        opacity: 0.4,
      }),
    );
    const lampMat = lib.color('#f3e7c4', { roughness: 0.3, emissive: '#e6d7a4', emissiveIntensity: 0.35 });
    const tail = lib.color('#9a2420', { roughness: 0.4 });
    const beige = lib.color('#e4d8bc', { roughness: 0.62 });
    const beigeRoof = lib.color('#cfc4a8', { roughness: 0.7 });
    const blue = lib.color('#c3d2de', { roughness: 0.6 });
    const blueRoof = lib.color('#a9bcc8', { roughness: 0.68 });
    const pale = lib.color('#d7dccf', { roughness: 0.62 });
    const paleRoof = lib.color('#b7bfb0', { roughness: 0.7 });

    addBox(lib, group, asphalt, 0, 0, 0, 5.2, 0.05, 11.6, 0.9);
    addBox(lib, group, white, 0.55, 0.052, 0.2, 0.1, 0.01, 11.2, 0.2);
    addBox(lib, group, white, 4.5, 0.052, 0.2, 0.1, 0.01, 11.2, 0.2);

    const tireGeo = lib.track(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 12));
    const hubGeo = lib.track(new THREE.CylinderGeometry(0.12, 0.12, 0.17, 8));
    const lampGeo = lib.track(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 10));
    const exhaustGeo = lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 6));

    const addCar = (oz: number, paint: THREE.Material, roof: THREE.Material): void => {
      const ox = 1.72;
      const wheels: Array<[number, number]> = [
        [0.02, 0.64],
        [1.48, 0.64],
        [0.02, 2.68],
        [1.48, 2.68],
      ];
      for (const [lx, lz] of wheels) {
        const tire = new THREE.Mesh(tireGeo, rubber);
        tire.rotation.z = Math.PI / 2;
        tire.position.set(ox + lx, 0.3, oz + lz);
        group.add(tire);
        const hub = new THREE.Mesh(hubGeo, chrome);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(ox + lx, 0.3, oz + lz);
        group.add(hub);
      }

      addBox(lib, group, paint, ox, 0.34, oz + 0.16, 1.5, 0.48, 3.08, 0.4);
      addBox(lib, group, roof, ox, 0.78, oz + 0.18, 1.5, 0.03, 3.02, 0.25);
      addBox(lib, group, paint, ox + 0.08, 0.8, oz + 0.88, 0.07, 0.44, 0.07, 0.12);
      addBox(lib, group, paint, ox + 1.35, 0.8, oz + 0.88, 0.07, 0.44, 0.07, 0.12);
      addBox(lib, group, paint, ox + 0.08, 0.8, oz + 2.02, 0.07, 0.44, 0.07, 0.12);
      addBox(lib, group, paint, ox + 1.35, 0.8, oz + 2.02, 0.07, 0.44, 0.07, 0.12);
      addBox(lib, group, roof, ox + 0.06, 1.22, oz + 0.84, 1.38, 0.08, 1.32, 0.25);

      addBox(lib, group, glass, ox + 0.16, 0.84, oz + 2.04, 1.18, 0.34, 0.025, 0.1);
      addBox(lib, group, glass, ox + 0.16, 0.84, oz + 0.88, 1.18, 0.32, 0.025, 0.1);
      addBox(lib, group, glass, ox + 0.055, 0.84, oz + 0.98, 0.02, 0.3, 1.0, 0.1);
      addBox(lib, group, glass, ox + 1.425, 0.84, oz + 0.98, 0.02, 0.3, 1.0, 0.1);

      addBox(lib, group, chrome, ox + 0.1, 0.38, oz + 3.22, 1.3, 0.09, 0.07, 0.12);
      addBox(lib, group, chrome, ox + 0.14, 0.38, oz + 0.08, 1.22, 0.08, 0.06, 0.12);
      addBox(lib, group, dark, ox + 0.52, 0.5, oz + 3.24, 0.46, 0.1, 0.02, 0.08);
      addBox(lib, group, plateMat, ox + 0.56, 0.4, oz + 3.28, 0.36, 0.09, 0.012, 0.08);
      addBox(lib, group, plateMat, ox + 0.6, 0.42, oz + 0.055, 0.3, 0.08, 0.012, 0.08);
      addBox(lib, group, tail, ox + 0.12, 0.52, oz + 0.14, 0.1, 0.07, 0.02, 0.08);
      addBox(lib, group, tail, ox + 1.28, 0.52, oz + 0.14, 0.1, 0.07, 0.02, 0.08);
      addBox(lib, group, dark, ox - 0.004, 0.46, oz + 1.35, 0.016, 0.3, 0.02, 0.08);
      addBox(lib, group, dark, ox + 1.488, 0.46, oz + 1.35, 0.016, 0.3, 0.02, 0.08);

      for (const lx of [0.28, 1.22]) {
        const lamp = new THREE.Mesh(lampGeo, lampMat);
        lamp.rotation.x = Math.PI / 2;
        lamp.position.set(ox + lx, 0.56, oz + 3.26);
        group.add(lamp);
      }
      const exhaust = new THREE.Mesh(exhaustGeo, dark);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(ox + 1.46, 0.24, oz + 1.55);
      group.add(exhaust);
      addBox(lib, group, paint, ox - 0.07, 0.96, oz + 1.95, 0.08, 0.05, 0.1, 0.1);
      addBox(lib, group, paint, ox + 1.49, 0.96, oz + 1.95, 0.08, 0.05, 0.1, 0.1);
    };

    addCar(0.32, beige, beigeRoof);
    addCar(4.02, blue, blueRoof);
    addCar(7.68, pale, paleRoof);

    return group;
  },
};
