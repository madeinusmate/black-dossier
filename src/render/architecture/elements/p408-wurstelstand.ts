import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p408-wurstelstand',
  name: 'Wurstelstand',
  place: 'Vienna canal',
  footprint: { w: 4, d: 3.6 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p408-wurstelstand';

    const lime = lib.color('#ddd4c4', { roughness: 0.9 });
    const sett = lib.color('#8d8982', { roughness: 0.94 });
    const steel = lib.color('#c5c9cc', { roughness: 0.32, metalness: 0.68 });
    const steelDark = lib.color('#8a9096', { roughness: 0.4, metalness: 0.6 });
    const red = lib.color('#c4232a', { roughness: 0.5 });
    const redDeep = lib.color('#8e1a20', { roughness: 0.55 });
    const white = lib.color('#f4f1ea', { roughness: 0.48 });
    const iron = lib.color('#1b1d21', { roughness: 0.42, metalness: 0.7 });
    const brass = lib.color('#c6a25a', { roughness: 0.32, metalness: 0.74 });
    const rubber = lib.color('#2a241c', { roughness: 0.9 });
    const dark = lib.color('#2c2824', { roughness: 0.88 });
    const warm = lib.color('#ffd2a4', { roughness: 0.28, emissive: '#ffaa55', emissiveIntensity: 1.15 });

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

    const rod = (mat: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 10) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(r, r, h, seg)), mat);
      mesh.position.set(x, y + h / 2, z);
      group.add(mesh);
      return mesh;
    };

    add(sett, 0.15, 0, 0.15, 3.7, 0.04, 3.3);
    add(lime, 0.9, 0.04, 1.05, 2.2, 0.03, 1.6);

    const cartX = 1.15;
    const cartY = 0.38;
    const cartZ = 1.28;
    const cartW = 1.85;
    const cartH = 0.82;
    const cartD = 1.22;
    const ux = cartX + cartW / 2;
    const uz = cartZ + cartD * 0.72;

    add(steel, cartX, cartY, cartZ, cartW, cartH, cartD);
    add(steelDark, cartX, cartY + cartH, cartZ - 0.04, cartW, 0.04, cartD + 0.08);
    add(red, cartX - 0.01, cartY + 0.18, cartZ - 0.01, cartW + 0.02, 0.08, 0.02);
    add(white, cartX - 0.01, cartY + 0.26, cartZ - 0.015, cartW + 0.02, 0.045, 0.02);
    add(redDeep, cartX + 0.08, cartY + 0.46, cartZ - 0.01, 0.7, 0.22, 0.02);
    add(dark, cartX + 0.32, cartY + 0.22, cartZ - 0.012, 1.12, 0.4, 0.03);

    const beta = 0.72;
    const leafL = 0.42;
    const hingeY = cartY + cartH;
    const lid = new THREE.Mesh(lib.track(new THREE.BoxGeometry(1.08, 0.032, leafL)), steel);
    lid.position.set(
      cartX + 0.88,
      hingeY + Math.sin(beta) * (leafL / 2),
      cartZ - Math.cos(beta) * (leafL / 2),
    );
    lid.rotation.x = beta - Math.PI;
    group.add(lid);
    add(iron, cartX + 0.34, cartY + cartH - 0.02, cartZ - 0.02, 0.04, 0.04, 0.04);
    add(iron, cartX + 1.36, cartY + cartH - 0.02, cartZ - 0.02, 0.04, 0.04, 0.04);

    const lamp = new THREE.Mesh(lib.track(new THREE.SphereGeometry(0.045, 8, 8)), warm);
    lamp.position.set(cartX + 0.88, cartY + 0.48, cartZ + 0.12);
    group.add(lamp);

    const wheelX = [cartX + 0.28, cartX + cartW - 0.28];
    const wheelZ = [cartZ + 0.18, cartZ + cartD - 0.18];
    for (let i = 0; i < wheelX.length; i += 1) {
      for (let j = 0; j < wheelZ.length; j += 1) {
        const wheel = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10)), rubber);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wheelX[i] ?? 0, 0.16, wheelZ[j] ?? 0);
        group.add(wheel);
        const hub = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, 0.07, 8)), steelDark);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wheelX[i] ?? 0, 0.16, wheelZ[j] ?? 0);
        group.add(hub);
      }
    }

    rod(iron, ux, cartY + cartH, uz, 0.035, 1.02, 8);
    add(red, ux - 0.16, 2.24, uz - 0.16, 0.32, 0.05, 0.32);

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const panel = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.46, 0.03, 1.12)), red);
      panel.position.set(ux + Math.sin(a) * 0.5, 2.18, uz + Math.cos(a) * 0.5);
      panel.rotation.y = a;
      group.add(panel);
      const stripe = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.4, 0.016, 0.16)), white);
      stripe.position.set(ux + Math.sin(a) * 0.92, 2.2, uz + Math.cos(a) * 0.92);
      stripe.rotation.y = a;
      group.add(stripe);
    }

    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const flap = new THREE.Mesh(
        lib.track(new THREE.BoxGeometry(0.14, 0.16, 0.07)),
        i % 2 === 0 ? red : white,
      );
      flap.position.set(ux + Math.sin(a) * 1.02, 2.05, uz + Math.cos(a) * 1.02);
      flap.rotation.y = a;
      group.add(flap);
    }

    const bx = 0.42;
    const bz = 3.28;
    const bottle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.09, 0.12, 0.58, 10)), iron);
    bottle.position.set(bx, 0.29, bz);
    group.add(bottle);
    const collar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.06, 0.08, 8)), brass);
    collar.position.set(bx, 0.62, bz);
    group.add(collar);
    add(brass, bx - 0.02, 0.66, bz - 0.02, 0.04, 0.06, 0.04);
    add(rubber, bx + 0.04, 0.4, bz - 0.12, 0.03, 0.03, 0.55);

    const sx = 3.55;
    const sz = 0.48;
    rod(iron, sx, 0.04, sz, 0.02, 0.44, 6);
    const seat = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.16, 0.16, 0.035, 10)), steelDark);
    seat.position.set(sx, 0.5, sz);
    group.add(seat);
    add(iron, sx - 0.12, 0.08, sz - 0.012, 0.24, 0.016, 0.024);
    add(iron, sx - 0.012, 0.08, sz - 0.12, 0.024, 0.016, 0.24);
    add(red, sx - 0.1, 0.515, sz - 0.1, 0.2, 0.012, 0.2);

    return group;
  },
};
