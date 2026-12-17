import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p306-dog-run-posts',
  name: 'Dog-run posts',
  place: 'Arctic station',
  footprint: { w: 5.8, d: 3.5 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const timber = lib.color('#6b5344', { roughness: 0.92 });
    const chewed = lib.color('#4a382c', { roughness: 0.96 });
    const steel = lib.color('#8d949a', { roughness: 0.38, metalness: 0.78 });
    const chain = lib.color('#6e757b', { roughness: 0.45, metalness: 0.7 });
    const bowl = lib.color('#5c564e', { roughness: 0.72, metalness: 0.4 });
    const bowlIn = lib.color('#3a342e', { roughness: 0.8, metalness: 0.25 });
    const snow = lib.color('#f2f5f8', { roughness: 0.96 });
    const beaten = lib.color('#d5dbd6', { roughness: 0.98 });
    const shade = lib.color('#c3ccd6', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.9 });
    const yellow = lib.track(
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.8, color: '#d2b43a', roughness: 0.16, metalness: 0.05 }),
    );

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const xs = [0.55, 1.7, 2.85, 4.0, 5.15];
    for (const x of xs) {
      const post = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.05, 0.06, 1.22, 7)), timber);
      post.position.set(x, 0.61, 1.55);
      group.add(post);
      put(chewed, 0.07, 0.08, 0.04, x - 0.03, 0.18, 1.5);
      const wrap = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.07, 0.008, 5, 8)), steel);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(x, 1.08, 1.55);
      group.add(wrap);
    }

    const cable = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.012, 0.012, 4.6, 6)), steel);
    cable.rotation.z = Math.PI / 2;
    cable.position.set(2.85, 1.08, 1.55);
    group.add(cable);

    const hang = (x: number) => {
      for (let i = 0; i < 12; i++) {
        const link = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.032, 0.007, 5, 8)), chain);
        link.position.set(x, 1.02 - i * 0.072, 1.55);
        link.rotation.x = i % 2 === 0 ? 0 : Math.PI / 2;
        group.add(link);
      }
      const outer = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.15, 0.14, 0.045, 10)), bowl);
      outer.position.set(x, 0.07, 1.7);
      group.add(outer);
      const inner = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.09, 0.02, 10)), bowlIn);
      inner.position.set(x, 0.09, 1.7);
      group.add(inner);
      const rim = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.145, 0.012, 5, 10)), bowl);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, 0.09, 1.7);
      group.add(rim);
      put(bowlIn, 0.06, 0.015, 0.04, x + 0.04, 0.09, 1.66);
    };
    hang(1.7);
    hang(2.85);
    hang(4.0);

    const iceAt: Array<[number, number]> = [
      [1.88, 1.92],
      [2.68, 1.88],
      [4.12, 1.96],
    ];
    for (const [x, z] of iceAt) {
      const patch = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.14, 0.16, 0.02, 8)), yellow);
      patch.position.set(x, 0.06, z);
      group.add(patch);
    }

    for (let i = 0; i < 8; i++) {
      const h = 0.03 + (i % 3) * 0.015;
      put(beaten, 0.55, h, 0.7, 0.4 + i * 0.62, 0, 1.35 + (i % 2) * 0.15);
    }
    const mounds: Array<[number, number, number, number, number]> = [
      [0.15, 0.15, 1.6, 0.7, 0.34],
      [2.4, 0.1, 1.8, 0.6, 0.22],
      [4.3, 0.18, 1.3, 0.65, 0.3],
      [0.2, 2.7, 2.0, 0.65, 0.28],
      [3.2, 2.75, 2.2, 0.55, 0.2],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.35, h * 0.3, d * 0.35, x + w * 0.3, h * 0.55, z + d * 0.25);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.3, 8, 6)), snow);
    nose.scale.set(1.5, 0.3, 0.7);
    nose.position.set(1.1, 0.12, 0.55);
    group.add(nose);

    return group;
  },
};
