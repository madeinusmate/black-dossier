import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p312-lantern-row',
  name: 'Lantern row',
  place: 'Arctic station',
  footprint: { w: 4.6, d: 3.2 },
  build: (lib): THREE.Group => {
    const group = new THREE.Group();
    const timber = lib.color('#6a503c', { roughness: 0.9 });
    const timberDark = lib.color('#4a382c', { roughness: 0.94 });
    const iron = lib.color('#3c4146', { roughness: 0.4, metalness: 0.7 });
    const soot = lib.color('#1a1614', { roughness: 0.94 });
    const glass = lib.track(
      new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0.3,
        color: '#d5e4ec',
        roughness: 0.08,
        metalness: 0.06,
        side: THREE.DoubleSide,
      }),
    );
    const glow = lib.color('#ffb15a', { emissive: '#ff6a10', emissiveIntensity: 1.7, roughness: 0.35 });
    const warm = lib.color('#c47a3a', { emissive: '#ff7a20', emissiveIntensity: 0.35, roughness: 0.55 });
    const oil = lib.color('#140e0a', { roughness: 0.28, metalness: 0.38 });
    const snow = lib.color('#f4f7fb', { roughness: 0.96 });
    const shade = lib.color('#c8d3de', { roughness: 0.98 });
    const bright = lib.color('#fbfdff', { roughness: 0.88 });

    const put = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };
    const rod = (mat: THREE.Material, r: number, h: number, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, 8)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
    };

    rod(timberDark, 0.06, 0.98, 0.7, 0, 1.15);
    rod(timberDark, 0.06, 0.98, 0.7, 0, 1.7);
    rod(timberDark, 0.06, 0.98, 3.85, 0, 1.15);
    rod(timberDark, 0.06, 0.98, 3.85, 0, 1.7);
    put(timber, 3.4, 0.05, 0.62, 0.55, 0.96, 1.05);
    put(timberDark, 0.08, 0.16, 0.4, 0.85, 0.8, 1.16);
    put(timberDark, 0.08, 0.16, 0.4, 3.55, 0.8, 1.16);

    const lantern = (x: number, lit: boolean) => {
      const z = 1.36;
      rod(iron, 0.06, 0.03, x, 1.01, z);
      rod(soot, 0.048, 0.045, x, 1.04, z);
      const chimney = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.036, 0.042, 0.12, 8)), glass);
      chimney.position.set(x, 1.145, z);
      group.add(chimney);
      rod(soot, 0.046, 0.028, x, 1.205, z);
      const cap = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.05, 0.04, 8)), soot);
      cap.position.set(x, 1.253, z);
      group.add(cap);
      const bail = new THREE.Mesh(lib.track(new THREE.TorusGeometry(0.034, 0.004, 4, 8)), iron);
      bail.position.set(x, 1.29, z);
      group.add(bail);
      put(soot, 0.03, 0.012, 0.03, x - 0.015, 1.27, z - 0.015);
      if (lit) {
        const flame = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.018, 7, 6)), glow);
        flame.position.set(x, 1.13, z);
        group.add(flame);
        put(warm, 0.1, 0.008, 0.1, x - 0.05, 1.01, z - 0.05);
      }
    };
    lantern(1.2, false);
    lantern(2.3, true);
    lantern(3.4, false);

    put(oil, 0.22, 0.008, 0.14, 2.16, 1.01, 1.22);
    put(oil, 0.035, 0.1, 0.02, 2.28, 0.9, 1.03);
    put(oil, 0.06, 0.012, 0.04, 2.26, 0.88, 1.02);

    put(snow, 0.35, 0.06, 0.4, 0.6, 1.01, 1.15);
    put(bright, 0.2, 0.03, 0.18, 0.68, 1.06, 1.22);
    put(snow, 0.32, 0.05, 0.3, 3.55, 1.01, 1.18);

    const mounds: Array<[number, number, number, number, number]> = [
      [0.12, 0.15, 1.4, 0.7, 0.3],
      [3.1, 0.12, 1.3, 0.65, 0.22],
      [0.15, 2.15, 1.7, 0.8, 0.34],
      [2.6, 2.25, 1.75, 0.7, 0.2],
      [1.5, 0.2, 1.2, 0.4, 0.12],
    ];
    for (let i = 0; i < mounds.length; i++) {
      const mound = mounds[i];
      if (!mound) continue;
      const [x, z, w, d, h] = mound;
      put(i % 2 === 0 ? snow : shade, w, h, d, x, 0, z);
      put(bright, w * 0.35, h * 0.28, d * 0.28, x + w * 0.28, h * 0.55, z + d * 0.22);
    }
    const nose = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.28, 8, 6)), snow);
    nose.scale.set(1.4, 0.3, 0.75);
    nose.position.set(0.8, 0.11, 2.6);
    group.add(nose);

    return group;
  },
};
