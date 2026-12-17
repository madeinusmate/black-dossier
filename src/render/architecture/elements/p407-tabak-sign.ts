import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p407-tabak-sign',
  name: 'Tabak sign',
  place: 'Vienna canal',
  footprint: { w: 1.75, d: 1.85 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p407-tabak-sign';

    const plaster = lib.color('#e6dcc8', { roughness: 0.93 });
    const lime = lib.color('#ddd4c4', { roughness: 0.88 });
    const limeDark = lib.color('#b7b0a2', { roughness: 0.9 });
    const red = lib.color('#c4232a', { roughness: 0.42, metalness: 0.08 });
    const white = lib.color('#f7f4ee', { roughness: 0.38, metalness: 0.06 });
    const iron = lib.color('#1b1d21', { roughness: 0.4, metalness: 0.72 });
    const glow = lib.color('#ffe2b8', { roughness: 0.22, emissive: '#ffb15e', emissiveIntensity: 1.55 });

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

    add(limeDark, 0.02, 0, 0.12, 0.32, 0.28, 1.62);
    add(lime, 0.04, 0.28, 0.16, 0.26, 0.16, 1.54);
    add(plaster, 0.08, 0.44, 0.22, 0.16, 2.1, 1.42);
    add(plaster, 0.06, 2.2, 0.3, 0.2, 0.18, 0.4);

    add(iron, 0.22, 1.7, 0.84, 0.78, 0.032, 0.032);
    add(iron, 0.22, 1.28, 0.84, 0.03, 0.44, 0.03);

    const brace = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.56, 0.026, 0.026)), iron);
    brace.position.set(0.48, 1.52, 0.84);
    brace.rotation.z = Math.atan2(0.32, 0.46);
    group.add(brace);

    add(red, 0.92, 1.2, 0.32, 0.045, 0.72, 1.18);
    add(white, 0.965, 1.24, 0.36, 0.016, 0.04, 1.1);
    add(white, 0.965, 1.84, 0.36, 0.016, 0.04, 1.1);
    add(white, 0.965, 1.24, 0.36, 0.016, 0.64, 0.045);
    add(white, 0.965, 1.24, 1.415, 0.016, 0.64, 0.045);
    add(white, 0.985, 1.46, 0.5, 0.02, 0.1, 0.26);
    add(white, 0.985, 1.44, 0.86, 0.02, 0.18, 0.1);
    add(white, 0.985, 1.58, 1.06, 0.02, 0.08, 0.24);

    const disc = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, 0.018, 12)), white);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(1.0, 1.66, 0.7);
    group.add(disc);

    add(iron, 0.7, 1.18, 0.86, 0.16, 0.025, 0.12);
    add(iron, 0.76, 1.2, 0.9, 0.02, 0.52, 0.02);
    const bulb = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.055, 10, 8)), glow);
    bulb.position.set(0.74, 1.12, 0.92);
    group.add(bulb);
    const socket = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.028, 0.034, 0.04, 8)), iron);
    socket.position.set(0.74, 1.175, 0.92);
    group.add(socket);

    return group;
  },
};
