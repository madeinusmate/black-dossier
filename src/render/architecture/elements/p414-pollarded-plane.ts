import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p414-pollarded-plane',
  name: 'Pollarded plane',
  place: 'Vienna canal',
  footprint: { w: 3.1, d: 3.1 },
  build: (lib) => {
    const group = new THREE.Group();
    const addBox = (
      mat: THREE.Material,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ): void => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };
    const sett = lib.color('#6f6b65', { roughness: 0.92 });
    const settPale = lib.color('#8e887e', { roughness: 0.86 });
    const settDark = lib.color('#514c47', { roughness: 0.95 });
    const dirt = lib.color('#6a5a40', { roughness: 0.98 });
    const bark = lib.color('#d7c4a2', { roughness: 0.9 });
    const barkPale = lib.color('#efe2cc', { roughness: 0.84 });
    const barkDark = lib.color('#b3976c', { roughness: 0.88 });
    const knot = lib.color('#7c6244', { roughness: 0.8 });
    const cut = lib.color('#c4a574', { roughness: 0.76 });
    const iron = lib.color('#26292e', { roughness: 0.38, metalness: 0.76 });
    const rust = lib.color('#6b4332', { roughness: 0.58, metalness: 0.42 });

    const cx = 1.55;
    const cz = 1.55;
    for (let ix = 0; ix < 14; ix += 1) {
      for (let iz = 0; iz < 14; iz += 1) {
        const x = 0.12 + ix * 0.2;
        const z = 0.12 + iz * 0.2;
        const dist = Math.hypot(x + 0.075 - cx, z + 0.075 - cz);
        if (dist < 1.12) continue;
        if (x + 0.15 > 2.98 || z + 0.15 > 2.98) continue;
        const mat = (ix + iz) % 5 === 0 ? settPale : (ix * 3 + iz) % 7 === 0 ? settDark : sett;
        const h = 0.04 + ((ix + iz) % 3) * 0.008;
        addBox(mat, x, 0, z, 0.15, h, 0.15);
      }
    }

    addBox(iron, cx - 0.98, 0.03, cz - 0.98, 1.96, 0.045, 0.06);
    addBox(iron, cx - 0.98, 0.03, cz + 0.92, 1.96, 0.045, 0.06);
    addBox(iron, cx - 0.98, 0.03, cz - 0.98, 0.06, 0.045, 1.96);
    addBox(iron, cx + 0.92, 0.03, cz - 0.98, 0.06, 0.045, 1.96);
    addBox(rust, cx - 1.0, 0.025, cz - 1.0, 0.14, 0.03, 0.14);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const len = 0.42;
      const bar = new THREE.Mesh(lib.track(new THREE.BoxGeometry(len, 0.035, 0.04)), iron);
      const r = 0.58 + len / 2;
      bar.position.set(cx + Math.cos(a) * r, 0.055, cz + Math.sin(a) * r);
      bar.rotation.y = -a;
      group.add(bar);
    }
    const ring = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 12)), iron);
    ring.position.set(cx, 0.06, cz);
    group.add(ring);
    const inner = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12)), dirt);
    inner.position.set(cx, 0.055, cz);
    group.add(inner);

    const soil = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.5, 0.52, 0.04, 10)), dirt);
    soil.position.set(cx, 0.04, cz);
    group.add(soil);
    addBox(barkDark, cx - 0.22, 0.04, cz - 0.36, 0.28, 0.1, 0.16);
    addBox(barkDark, cx + 0.08, 0.04, cz + 0.18, 0.22, 0.08, 0.2);
    addBox(bark, cx - 0.34, 0.05, cz - 0.08, 0.16, 0.12, 0.2);

    const lower = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.32, 0.46, 1.2, 8)), bark);
    lower.position.set(cx, 0.66, cz);
    group.add(lower);
    const upper = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.28, 0.34, 0.9, 8)), barkPale);
    upper.position.set(cx + 0.02, 1.66, cz - 0.01);
    group.add(upper);
    const fissure = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.04, 0.7, 0.03)), barkDark);
    fissure.position.set(cx + 0.18, 1.15, cz + 0.16);
    fissure.rotation.y = 0.4;
    group.add(fissure);
    addBox(barkDark, cx - 0.08, 0.9, cz + 0.22, 0.1, 0.55, 0.04);
    addBox(barkPale, cx - 0.26, 1.2, cz - 0.06, 0.05, 0.4, 0.08);

    const head = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.38, 0.3, 0.12, 8)), cut);
    head.position.set(cx, 2.14, cz);
    group.add(head);
    addBox(knot, cx + 0.16, 1.9, cz - 0.06, 0.3, 0.24, 0.26);
    addBox(knot, cx - 0.42, 1.88, cz + 0.02, 0.28, 0.22, 0.24);
    addBox(barkDark, cx - 0.08, 1.92, cz + 0.22, 0.26, 0.2, 0.28);
    addBox(knot, cx - 0.02, 1.9, cz - 0.46, 0.24, 0.22, 0.26);
    addBox(cut, cx + 0.08, 1.98, cz + 0.08, 0.2, 0.16, 0.18);
    addBox(bark, cx - 0.16, 2.02, cz - 0.18, 0.18, 0.14, 0.16);
    const scar = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.08, 0.1, 0.04, 7)), cut);
    scar.position.set(cx + 0.22, 2.18, cz + 0.08);
    group.add(scar);
    const scarB = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.08, 0.035, 7)), knot);
    scarB.position.set(cx - 0.12, 2.19, cz - 0.1);
    group.add(scarB);

    return group;
  },
};
