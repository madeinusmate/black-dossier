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
  tile = 0.4,
): void => {
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p163-drip-tray',
  name: 'Drip tray',
  place: 'Syria pump station',
  footprint: { w: 3.4, d: 2.8 },
  build: (lib) => {
    const group = new THREE.Group();
    const sand = lib.standard('dirt', { tint: '#e2d0ae', roughness: 0.97 });
    const stain = lib.color('#120e0c', { roughness: 0.55, metalness: 0.08 });
    const stainEdge = lib.color('#2a2218', { roughness: 0.72 });
    const rust = lib.color('#8a4a32', { roughness: 0.74, metalness: 0.42 });
    const rustDark = lib.color('#5c3020', { roughness: 0.8, metalness: 0.35 });
    const steel = lib.color('#8a8680', { roughness: 0.48, metalness: 0.64 });

    const ground = new THREE.Mesh(lib.track(worldUvPlane(3.2, 2.6, 1.3)), sand);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(1.7, 0.01, 1.4);
    group.add(ground);

    const blot = new THREE.Mesh(lib.track(worldUvPlane(2.45, 1.85, 0.8)), stain);
    blot.rotation.x = -Math.PI / 2;
    blot.position.set(1.75, 0.02, 1.45);
    group.add(blot);
    addBox(lib, group, stainEdge, 0.25, 0.02, 1.15, 0.7, 0.02, 0.85, 0.5);
    addBox(lib, group, stain, 2.55, 0.02, 0.45, 0.65, 0.02, 0.7, 0.4);
    addBox(lib, group, stainEdge, 1.55, 0.02, 2.15, 0.95, 0.02, 0.4, 0.4);
    addBox(lib, group, stain, 0.85, 0.02, 0.35, 0.8, 0.02, 0.45, 0.35);

    addBox(lib, group, rust, 1.2, 0.025, 1.02, 0.9, 0.025, 0.62, 0.25);
    addBox(lib, group, rustDark, 1.18, 0.04, 1.0, 0.94, 0.045, 0.03, 0.15);
    addBox(lib, group, rustDark, 1.18, 0.04, 1.62, 0.94, 0.045, 0.03, 0.15);
    addBox(lib, group, rustDark, 1.18, 0.04, 1.0, 0.03, 0.045, 0.65, 0.15);
    addBox(lib, group, rustDark, 2.08, 0.04, 1.0, 0.03, 0.045, 0.65, 0.15);
    addBox(lib, group, stain, 1.4, 0.05, 1.18, 0.5, 0.02, 0.32, 0.2);

    addBox(lib, group, steel, 0.28, 0, 1.2, 0.08, 0.9, 0.08, 0.15);
    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8)), steel);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0.95, 0.9, 1.28);
    group.add(pipe);
    const drop = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 8)), steel);
    drop.position.set(1.55, 0.72, 1.28);
    group.add(drop);
    addBox(lib, group, steel, 1.48, 0.78, 1.22, 0.14, 0.1, 0.12, 0.12);

    const wheel = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.09, 0.012, 6, 12)), steel);
    wheel.position.set(1.72, 0.84, 1.28);
    group.add(wheel);
    addBox(lib, group, stain, 1.53, 0.5, 1.26, 0.03, 0.12, 0.03, 0.08);

    const funnel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.03, 0.32, 10)), rust);
    funnel.position.set(1.55, 0.3, 1.28);
    group.add(funnel);
    const lip = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.15, 0.012, 6, 12)), rustDark);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(1.55, 0.46, 1.28);
    group.add(lip);

    return group;
  },
};
