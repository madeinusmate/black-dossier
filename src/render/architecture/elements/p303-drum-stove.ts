import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p303-drum-stove',
  name: 'Drum stove',
  place: 'Arctic station',
  footprint: { w: 4.8, d: 3.8 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const board = lib.color('#6d5340', { roughness: 0.9 });
    const boardDark = lib.color('#4a382c', { roughness: 0.94 });
    const soot = lib.color('#1a1714', { roughness: 0.96 });
    const drum = lib.color('#141414', { roughness: 0.48, metalness: 0.42 });
    const hoop = lib.color('#2a2a2c', { roughness: 0.4, metalness: 0.62 });
    const iron = lib.color('#3a3e42', { roughness: 0.46, metalness: 0.68 });
    const mouth = lib.color('#0c0b0a', { roughness: 0.9 });
    const glow = lib.color('#ff6a1a', { emissive: '#ff4a00', emissiveIntensity: 1.55, roughness: 0.4 });
    const pipe = lib.color('#4a5156', { roughness: 0.42, metalness: 0.64 });
    const heat = lib.color('#6a4030', { roughness: 0.7, metalness: 0.3 });
    const snow = lib.color('#f3f6fa', { roughness: 0.96 });
    const shade = lib.color('#c9d3df', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const rod = (mat: THREE.Material, r: number, h: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    for (let i = 0; i < 7; i++) {
      put(i % 2 === 0 ? board : boardDark, 2.5, 0.06, 0.2, 1.15, 0, 0.85 + i * 0.24);
    }
    put(soot, 0.7, 0.012, 0.35, 1.7, 0.06, 1.35);
    put(soot, 0.45, 0.01, 0.55, 2.15, 0.06, 1.2);
    put(soot, 0.9, 0.01, 0.18, 1.9, 0.06, 1.85);
    put(soot, 0.28, 0.008, 0.4, 2.55, 0.06, 1.45);
    put(boardDark, 0.55, 0.01, 0.3, 2.7, 0.06, 1.55);

    const barrel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.36, 0.36, 1.05, 18)), drum);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(2.25, 0.42, 1.65);
    group.add(barrel);
    const hoopA = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.37, 0.018, 6, 16)), hoop);
    hoopA.rotation.y = Math.PI / 2;
    hoopA.position.set(1.95, 0.42, 1.65);
    group.add(hoopA);
    const hoopB = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.37, 0.018, 6, 16)), hoop);
    hoopB.rotation.y = Math.PI / 2;
    hoopB.position.set(2.55, 0.42, 1.65);
    group.add(hoopB);

    put(mouth, 0.03, 0.28, 0.24, 2.74, 0.28, 1.53);
    const hinge = new THREE.Group();
    hinge.position.set(2.78, 0.42, 1.51);
    hinge.rotation.y = -0.65;
    const door = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.028, 0.3, 0.26)), iron);
    door.position.set(0.02, 0, 0.13);
    hinge.add(door);
    const handle = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.02, 0.04, 0.08)), hoop);
    handle.position.set(0.04, -0.02, 0.2);
    hinge.add(handle);
    group.add(hinge);
    put(glow, 0.018, 0.26, 0.02, 2.755, 0.29, 1.54);
    put(glow, 0.018, 0.02, 0.22, 2.755, 0.27, 1.54);
    const ember = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), glow);
    ember.position.set(2.68, 0.42, 1.64);
    group.add(ember);

    rod(pipe, 0.042, 0.5, 2.25, 0.78, 1.65);
    const joint = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.05, 8, 6)), pipe);
    joint.position.set(2.25, 1.3, 1.65);
    group.add(joint);
    const run = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.038, 0.038, 0.7, 8)), pipe);
    run.rotation.z = Math.PI / 2;
    run.position.set(2.6, 1.3, 1.65);
    group.add(run);
    rod(pipe, 0.036, 0.28, 2.95, 1.3, 1.65);
    put(heat, 0.12, 0.08, 0.1, 2.19, 0.78, 1.6);
    put(soot, 0.08, 0.16, 0.08, 2.9, 1.42, 1.61);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.2, 1.15, 0.9, 0.38],
      [3.5, 0.15, 1.1, 0.85, 0.3],
      [0.2, 2.7, 1.6, 0.9, 0.46],
      [3.15, 2.55, 1.4, 1.0, 0.36],
      [1.2, 2.85, 1.5, 0.7, 0.22],
      [0.1, 1.2, 0.7, 1.2, 0.18],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.38, h * 0.32, d * 0.32, x + w * 0.3, h * 0.6, z + d * 0.28);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.32, 8, 6)), snow);
    nose.scale.set(1.4, 0.32, 0.7);
    nose.position.set(0.7, 0.12, 3.15);
    group.add(nose);
    put(snow, 1.4, 0.07, 0.14, 0.4, 0.2, 2.4);
    put(shade, 1.0, 0.05, 0.1, 0.6, 0.24, 2.62);

    return group;
  },
};
