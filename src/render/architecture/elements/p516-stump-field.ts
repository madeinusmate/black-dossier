import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p516-stump-field',
  name: 'Stump field',
  place: 'Bratsk dam',
  footprint: { w: 13.5, d: 8.6 },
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
    ) => {
      const mesh = new THREE.Mesh(lib.track(new THREE.BoxGeometry(w, h, d)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };
    const addCyl = (
      mat: THREE.Material,
      cx: number,
      cy: number,
      cz: number,
      rTop: number,
      rBot: number,
      height: number,
      axis: 'x' | 'y' | 'z',
    ) => {
      const mesh = new THREE.Mesh(
        lib.track(new THREE.CylinderGeometry(rTop, rBot, height, 8)),
        mat,
      );
      if (axis === 'x') mesh.rotation.z = Math.PI / 2;
      if (axis === 'z') mesh.rotation.x = Math.PI / 2;
      mesh.position.set(cx, cy, cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    const mud = lib.color('#5b4634', { roughness: 0.98 });
    const track = lib.color('#4a3828', { roughness: 0.97 });
    const rut = lib.color('#2e241c', { roughness: 1 });
    const ridge = lib.color('#6a5038', { roughness: 0.96 });
    const bark = lib.color('#8d7356', { roughness: 0.92 });
    const cut = lib.color('#e4d5bc', { roughness: 0.84 });
    const saw = lib.color('#c4b096', { roughness: 0.8 });
    const chip = lib.color('#a97444', { roughness: 0.95 });
    const chipDark = lib.color('#6e4e2c', { roughness: 0.97 });
    const grass = lib.color('#5a7432', { roughness: 0.96 });

    addBox(mud, 0, 0, 0, 13.5, 0.05, 8.6);
    addBox(track, 0, 0.04, 3.5, 13.5, 0.045, 2.2);
    addBox(rut, 0, 0.08, 3.82, 13.5, 0.03, 0.3);
    addBox(rut, 0, 0.08, 5.05, 13.5, 0.03, 0.32);
    addBox(ridge, 0.3, 0.08, 4.32, 12.9, 0.035, 0.4);

    const rows = [1.2, 2.4, 6.6, 7.55];
    const cols = [1.35, 3.4, 5.6, 7.9, 10.3, 12.15];
    for (let r = 0; r < rows.length; r += 1) {
      for (let c = 0; c < cols.length; c += 1) {
        const h = 0.26 + ((r * 3 + c * 5) % 7) * 0.07;
        const rad = 0.22 + ((r + c * 2) % 5) * 0.03;
        const x = cols[c] ?? 0;
        const z = rows[r] ?? 0;
        addCyl(bark, x, h / 2, z, rad * 0.9, rad, h, 'y');
        addCyl(cut, x, h + 0.02, z, rad * 0.78, rad * 0.78, 0.04, 'y');
        if ((r + c) % 4 === 0) {
          addBox(saw, x - rad * 0.35, h + 0.035, z - 0.015, rad * 0.7, 0.012, 0.03);
        }
      }
    }

    const chips: Array<[number, number, number, number, number]> = [
      [1.7, 1.55, 0.18, 0.04, 0.1],
      [1.9, 2.15, 0.1, 0.03, 0.14],
      [3.85, 1.45, 0.14, 0.035, 0.08],
      [5.2, 2.7, 0.12, 0.03, 0.16],
      [6.1, 1.0, 0.16, 0.04, 0.09],
      [8.4, 2.15, 0.1, 0.03, 0.12],
      [10.7, 1.7, 0.2, 0.035, 0.08],
      [11.6, 2.65, 0.12, 0.03, 0.14],
      [1.6, 6.95, 0.14, 0.04, 0.1],
      [3.9, 7.2, 0.1, 0.03, 0.16],
      [6.15, 6.3, 0.18, 0.035, 0.08],
      [8.35, 7.85, 0.12, 0.03, 0.1],
      [10.85, 6.9, 0.16, 0.04, 0.09],
      [12.4, 7.15, 0.1, 0.03, 0.12],
      [4.6, 6.35, 0.22, 0.03, 0.07],
      [7.4, 1.85, 0.08, 0.025, 0.14],
    ];
    for (const [x, z, w, h, d] of chips) {
      addBox((x + z) % 2 > 0.8 ? chipDark : chip, x, 0.05, z, w, h, d);
    }

    addBox(grass, 0.4, 0.05, 0.4, 0.08, 0.1, 0.06);
    addBox(grass, 12.8, 0.05, 8.15, 0.07, 0.09, 0.06);
    addBox(grass, 0.5, 0.05, 8.1, 0.06, 0.11, 0.05);

    return group;
  },
};
