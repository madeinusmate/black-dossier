import * as THREE from 'three';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p409-curved-shelter',
  name: 'Curved shelter',
  place: 'Vienna canal',
  footprint: { w: 6.6, d: 3.35 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p409-curved-shelter';

    const sett = lib.color('#8c8880', { roughness: 0.95 });
    const settDark = lib.color('#6e6a64', { roughness: 0.96 });
    const lime = lib.color('#ddd4c4', { roughness: 0.88 });
    const iron = lib.color('#1b1d21', { roughness: 0.38, metalness: 0.74 });
    const glass = lib.color('#d5e4ec', { roughness: 0.08, metalness: 0.22 });
    const timber = lib.color('#6e5138', { roughness: 0.84 });
    const timberDark = lib.color('#4a3424', { roughness: 0.88 });
    const paper = lib.color('#efe6d2', { roughness: 0.9 });
    const ink = lib.color('#2a2622', { roughness: 0.7 });
    const red = lib.color('#c4232a', { roughness: 0.48 });
    const white = lib.color('#f4f1ea', { roughness: 0.45 });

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

    add(settDark, 0.12, 0, 0.12, 6.3, 0.04, 3.1);
    for (let i = 0; i < 8; i += 1) {
      add(i % 2 === 0 ? sett : settDark, 0.25, 0.04, 0.28 + i * 0.34, 5.7, 0.025, 0.28);
    }
    add(lime, 0.2, 0.05, 0.2, 5.5, 0.06, 0.1);
    add(lime, 0.2, 0.05, 2.95, 5.5, 0.06, 0.1);

    const x0 = 0.4;
    const roofLen = 5.1;
    const cy = 1.5;
    const cz = 1.65;
    const radius = 1.12;
    const t0 = -0.88;
    const t1 = 0.88;
    const panels = 7;
    const ribXs = [0.15, 1.55, 3.15, 4.9];

    for (let i = 0; i < panels; i += 1) {
      const theta = t0 + ((i + 0.5) * (t1 - t0)) / panels;
      const chord = radius * ((t1 - t0) / panels) + 0.05;
      const y = cy + Math.cos(theta) * radius;
      const z = cz + Math.sin(theta) * radius;
      const pane = new THREE.Mesh(lib.track(new THREE.BoxGeometry(roofLen, 0.02, chord)), glass);
      pane.position.set(x0 + roofLen / 2, y, z);
      pane.rotation.x = theta;
      group.add(pane);

      for (let r = 0; r < ribXs.length; r += 1) {
        const rib = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.045, 0.04, chord + 0.02)), iron);
        rib.position.set(
          x0 + (ribXs[r] ?? 0),
          cy + Math.cos(theta) * (radius + 0.03),
          cz + Math.sin(theta) * (radius + 0.03),
        );
        rib.rotation.x = theta;
        group.add(rib);
      }
    }

    const eave = (theta: number) => {
      const beam = new THREE.Mesh(lib.track(new THREE.BoxGeometry(roofLen, 0.04, 0.045)), iron);
      beam.position.set(
        x0 + roofLen / 2,
        cy + Math.cos(theta) * (radius + 0.02),
        cz + Math.sin(theta) * (radius + 0.02),
      );
      beam.rotation.x = theta;
      group.add(beam);
    };
    eave(t0);
    eave(t1);

    const crown = new THREE.Mesh(lib.track(new THREE.BoxGeometry(roofLen, 0.035, 0.05)), iron);
    crown.position.set(x0 + roofLen / 2, cy + radius + 0.04, cz);
    group.add(crown);

    const postZ = [cz + Math.sin(t0) * radius, cz + Math.sin(t1) * radius];
    const postX = [x0 + 0.08, x0 + roofLen - 0.12];
    for (let i = 0; i < postX.length; i += 1) {
      for (let j = 0; j < postZ.length; j += 1) {
        const px = postX[i] ?? 0;
        const pz = postZ[j] ?? 0;
        add(iron, px, 0.06, pz - 0.04, 0.07, 2.02, 0.07);
        add(lime, px - 0.04, 0.05, pz - 0.08, 0.15, 0.06, 0.15);
      }
    }

    add(iron, 1.25, 0.1, 1.32, 0.04, 0.38, 0.04);
    add(iron, 1.25, 0.1, 1.9, 0.04, 0.38, 0.04);
    add(iron, 3.45, 0.1, 1.32, 0.04, 0.38, 0.04);
    add(iron, 3.45, 0.1, 1.9, 0.04, 0.38, 0.04);
    add(timberDark, 1.15, 0.46, 1.28, 2.4, 0.04, 0.7);
    add(timber, 1.2, 0.5, 1.32, 2.3, 0.035, 0.14);
    add(timber, 1.2, 0.5, 1.52, 2.3, 0.035, 0.14);
    add(timber, 1.2, 0.5, 1.72, 2.3, 0.035, 0.12);
    add(timber, 1.18, 0.62, 1.9, 2.34, 0.32, 0.035);
    add(iron, 1.18, 0.5, 1.28, 0.03, 0.16, 0.62);

    const pole = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.05, 2.7, 8)), iron);
    pole.position.set(6.12, 1.4, 1.7);
    group.add(pole);
    const redBand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 8)), red);
    redBand.position.set(6.12, 1.72, 1.7);
    group.add(redBand);
    const whiteBand = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 8)), white);
    whiteBand.position.set(6.12, 1.8, 1.7);
    group.add(whiteBand);

    add(iron, 5.92, 1.02, 1.38, 0.08, 0.78, 0.64);
    add(paper, 5.9, 1.08, 1.44, 0.02, 0.66, 0.52);
    for (let i = 0; i < 6; i += 1) {
      const rules = 0.16 + (i % 3) * 0.08;
      add(ink, 5.885, 1.16 + i * 0.09, 1.5, 0.012, 0.012, rules);
    }
    add(ink, 5.885, 1.16, 1.82, 0.012, 0.012, 0.08);
    add(red, 5.9, 1.62, 1.46, 0.015, 0.06, 0.1);

    return group;
  },
};
