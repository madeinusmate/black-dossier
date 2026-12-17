import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p528-oxygen-bottles',
  name: 'Oxygen bottles',
  place: 'Bratsk dam',
  footprint: { w: 3.4, d: 2.5 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const mud = lib.color('#3a2e24', { roughness: 0.98 });
    const wet = lib.color('#241c16', { roughness: 0.9 });
    const steel = lib.color('#6a7076', { roughness: 0.45, metalness: 0.6 });
    const steelDark = lib.color('#3e4448', { roughness: 0.52, metalness: 0.5 });
    const green = lib.color('#1e7a3a', { roughness: 0.42, metalness: 0.35 });
    const maroon = lib.color('#7a2434', { roughness: 0.42, metalness: 0.35 });
    const cap = lib.color('#1c1c1c', { roughness: 0.55, metalness: 0.4 });
    const brass = lib.color('#c6a15a', { roughness: 0.38, metalness: 0.65 });
    const chain = lib.color('#8a8e92', { roughness: 0.4, metalness: 0.7 });
    const hose = lib.color('#1a1a1a', { roughness: 0.72 });

    const box = (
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
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };

    box(mud, 0, 0, 0, 3.4, 0.05, 2.5);
    box(wet, 0.2, 0.05, 1.7, 1.1, 0.012, 0.4);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 12));
    const wheelL = new THREE.Mesh(wheelGeo, steelDark);
    wheelL.rotation.z = Math.PI / 2;
    wheelL.position.set(0.62, 0.25, 1.2);
    wheelL.castShadow = true;
    wheelL.receiveShadow = true;
    group.add(wheelL);
    const wheelR = new THREE.Mesh(wheelGeo, steelDark);
    wheelR.rotation.z = Math.PI / 2;
    wheelR.position.set(2.45, 0.25, 1.2);
    wheelR.castShadow = true;
    wheelR.receiveShadow = true;
    group.add(wheelR);

    const axle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8)), steel);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(1.53, 0.25, 1.2);
    axle.castShadow = true;
    group.add(axle);

    box(steel, 0.78, 0.32, 0.78, 1.55, 0.05, 0.85);
    box(steelDark, 0.82, 0.37, 0.82, 1.45, 0.04, 0.08);
    box(steelDark, 0.82, 0.37, 1.48, 1.45, 0.04, 0.08);
    box(steel, 0.9, 0.37, 1.55, 0.06, 0.7, 0.06);
    box(steel, 2.15, 0.37, 1.55, 0.06, 0.7, 0.06);
    box(steelDark, 0.9, 1.02, 1.55, 1.31, 0.05, 0.06);

    const bottle = (x: number, mat: THREE.Material) => {
      const body = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, 1.22, 14)), mat);
      body.position.set(x, 0.98, 1.15);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);
      const shoulder = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.11, 0.08, 12)), mat);
      shoulder.position.set(x, 1.63, 1.15);
      shoulder.castShadow = true;
      group.add(shoulder);
      const capMesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.075, 0.08, 0.11, 10)), cap);
      capMesh.position.set(x, 1.725, 1.15);
      capMesh.castShadow = true;
      group.add(capMesh);
      const knob = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6)), brass);
      knob.position.set(x, 1.8, 1.15);
      group.add(knob);
    };

    bottle(1.22, green);
    bottle(1.78, maroon);

    box(chain, 1.05, 0.95, 1.02, 0.04, 0.04, 0.28);
    box(chain, 1.95, 0.95, 1.02, 0.04, 0.04, 0.28);
    box(chain, 1.08, 0.95, 1.0, 0.9, 0.035, 0.04);
    box(chain, 1.08, 0.95, 1.28, 0.9, 0.035, 0.04);
    box(chain, 1.08, 0.85, 1.5, 0.08, 0.04, 0.2);
    box(chain, 1.9, 0.9, 1.48, 0.05, 0.04, 0.16);

    box(hose, 1.18, 1.74, 1.22, 0.08, 0.025, 0.36);
    box(hose, 1.2, 0.88, 1.54, 0.03, 0.88, 0.025);
    box(hose, 1.2, 0.4, 1.52, 1.15, 0.025, 0.03);
    box(hose, 2.32, 0.07, 0.55, 0.28, 0.36, 1.0);

    const coil = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.11, 0.016, 6, 12)), hose);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(2.55, 0.08, 0.62);
    coil.castShadow = true;
    coil.receiveShadow = true;
    group.add(coil);

    return group;
  },
};
