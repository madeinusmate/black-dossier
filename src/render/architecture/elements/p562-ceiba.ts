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
  tile = 0.7,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p562-ceiba',
  name: 'Ceiba',
  place: 'Cuba cane',
  footprint: { w: 18, d: 18 },
  build: (lib) => {
    const group = new THREE.Group();
    const earth = lib.standard('dirt', { tint: '#a84630', roughness: 0.98 });
    const earthDark = lib.color('#6e3022', { roughness: 0.97 });
    const bark = lib.color('#8c8882', { roughness: 0.9 });
    const barkDark = lib.color('#5e5a56', { roughness: 0.94 });
    const canopy = lib.color('#22412a', { roughness: 0.9 });
    const canopyLift = lib.color('#385739', { roughness: 0.88 });
    const litter = lib.color('#243628', { roughness: 0.95 });

    const cx = 9;
    const cz = 9;
    addBox(lib, group, earth, 0.4, 0, 0.4, 17.2, 0.06, 17.2, 1.6);
    addBox(lib, group, earthDark, 4.2, 0.06, 4.4, 9.4, 0.03, 9.2, 1.2);

    const swell = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(1.55, 2.05, 0.5, 12)), bark);
    swell.position.set(cx, 0.25, cz);
    group.add(swell);

    const trunk = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.95, 1.42, 7.6, 12)), bark);
    trunk.position.set(cx, 0.45 + 3.8, cz);
    group.add(trunk);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.15;
      const fissure = new THREE.Mesh(lib.track(worldUvBox(0.07, 4.4, 0.14, 0.45)), barkDark);
      fissure.position.set(cx + Math.sin(a) * 1.18, 3.5, cz + Math.cos(a) * 1.18);
      fissure.rotation.y = a;
      group.add(fissure);
    }

    for (let i = 0; i < 6; i++) {
      const fin = new THREE.Group();
      fin.position.set(cx, 0, cz);
      fin.rotation.y = (i / 6) * Math.PI * 2 + 0.35;
      const root = new THREE.Shape();
      root.moveTo(0.93, 0.05);
      root.lineTo(1.02, 4.6);
      root.quadraticCurveTo(1.82, 1.15, 3.85, 0.34);
      root.lineTo(4.1, 0.05);
      root.closePath();
      const plate = new THREE.Mesh(lib.track(new THREE.ExtrudeGeometry(root, {
        depth: 0.28, bevelEnabled: false, curveSegments: 5,
      })), bark);
      plate.position.z = -0.14;
      fin.add(plate);
      group.add(fin);
    }

    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      const reach = 3.4 + 0.46 * Math.sin(i * 4);
      const tip = new THREE.Vector3(Math.sin(a) * reach, 3.8 + Math.sin(i * 2), Math.cos(a) * reach);
      const limb = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.18, 0.6, tip.length(), 7)), bark);
      limb.position.copy(tip).multiplyScalar(0.5).add(new THREE.Vector3(cx, 6, cz));
      limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().normalize());
      group.add(limb);
      for (let j = 0; j < 2; j++) {
        const crown = new THREE.Mesh(lib.track(new THREE.DodecahedronGeometry(1, 1)), (i + j) % 3 ? canopyLift : canopy);
        crown.scale.set(2.8 - j * 0.25, 1.85 + 0.3 * Math.cos(i), 2.6);
        crown.position.copy(tip).multiplyScalar(j ? 0.52 : 1).add(new THREE.Vector3(cx, j ? 10.4 : 6.35, cz));
        crown.rotation.y = a;
        group.add(crown);
      }
    }

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const pad = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.34, 0.03, 6)), litter);
      pad.position.set(cx + Math.sin(a) * (2.4 + (i % 3) * 0.35), 0.1, cz + Math.cos(a) * (2.2 + (i % 2) * 0.4));
      group.add(pad);
    }

    return group;
  },
};
