import * as THREE from 'three';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const gableGeometry = (span: number, riseAmt: number, thick: number): THREE.BufferGeometry => {
  const s = span / 2;
  const r = riseAmt;
  const t = thick / 2;
  const verts: Array<[number, number, number]> = [
    [-t, 0, -s],
    [-t, 0, s],
    [-t, r, 0],
    [t, 0, -s],
    [t, 0, s],
    [t, r, 0],
  ];
  const faces = [
    [0, 1, 2],
    [4, 3, 5],
    [0, 2, 3],
    [2, 5, 3],
    [1, 4, 2],
    [4, 5, 2],
    [0, 3, 4],
    [0, 4, 1],
  ];
  const positions: number[] = [];
  for (const face of faces) {
    for (const id of face) {
      const p = verts[id];
      if (!p) continue;
      positions.push(p[0], p[1], p[2]);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
  geo.computeVertexNormals();
  return geo;
};

type Flap = 'rolled' | 'both' | 'half';

export const element: ArchitectureElement = {
  id: 'p93-gp-tent',
  name: 'GP medium tents',
  place: 'Panmunjom',
  footprint: { w: 22.5, d: 10 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p93-gp-tent';

    const ropeMat = lib.color('#241f1a', { roughness: 0.8, metalness: 0 });
    const pegMat = lib.color('#3a342c', { roughness: 0.72, metalness: 0.04 });
    const skirtMat = lib.color('#343828', { roughness: 1, metalness: 0 });
    const mouth = lib.color('#1a1e16', { roughness: 1, metalness: 0 });
    const wood = lib.color('#6b5438', { roughness: 0.88, metalness: 0 });
    const boardMat = lib.standard('planks', { tint: '#e6d2b0', roughness: 0.88, metalness: 0 });
    const bearerMat = lib.standard('planks', { tint: '#6a5038', roughness: 0.94, metalness: 0 });
    const pipeMat = lib.color('#5a6166', { roughness: 0.38, metalness: 0.62 });
    const pipeSoot = lib.color('#2a2c28', { roughness: 0.7, metalness: 0.2 });
    const pad = lib.color('#c8c0b0', { roughness: 0.98, metalness: 0 });

    const place = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
      return mesh;
    };

    const box = (
      mat: THREE.Material,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ): THREE.Mesh => place(lib.track(new THREE.BoxGeometry(w, h, d)), mat, w, h, d, x, y, z);

    const ropeGeo = lib.track(new THREE.BoxGeometry(0.026, 1, 0.026));
    const addRope = (from: THREE.Vector3, to: THREE.Vector3): void => {
      const delta = new THREE.Vector3().subVectors(to, from);
      const len = delta.length();
      const mesh = new THREE.Mesh(ropeGeo, ropeMat);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.multiplyScalar(1 / len));
      mesh.scale.y = len;
      group.add(mesh);
      const peg = box(pegMat, 0.045, 0.12, 0.045, to.x - 0.022, 0.02, to.z - 0.022);
      const lean = new THREE.Vector3().subVectors(from, to);
      lean.y = Math.abs(lean.y) + 0.3;
      peg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lean.normalize());
    };

    box(pad, 21.6, 0.04, 7.6, 0.45, 0, 1.15);

    const addTent = (ox: number, oz: number, canvasHex: string, shadowHex: string, flap: Flap, pipe: boolean, boards: boolean): void => {
      const canvas = lib.color(canvasHex, { roughness: 0.96, metalness: 0 });
      const shadow = lib.color(shadowHex, { roughness: 0.96, metalness: 0 });
      const tw = 5;
      const td = 4;
      const eave = 1.15;
      const rise = 0.92;
      const reach = 1.12;
      const wallT = 0.04;
      const cx = ox + tw / 2;
      const cz = oz + td / 2;
      const run = td / 2;
      const slopeLen = Math.hypot(run, rise) + 0.1;
      const skirtH = 0.24;

      const addSkirted = (w: number, h: number, d: number, x: number, y: number, z: number): void => {
        if (y <= 0.001 && h > skirtH) {
          box(skirtMat, w, skirtH, d, x, 0, z);
          box(canvas, w, h - skirtH, d, x, skirtH, z);
          return;
        }
        box(canvas, w, h, d, x, y, z);
      };

      addSkirted(wallT, eave, td, ox - wallT / 2, 0, oz);
      addSkirted(wallT, eave, td, ox + tw - wallT / 2, 0, oz);
      addSkirted(tw, eave, wallT, ox, 0, oz);

      const doorW = 1.15;
      const doorX = ox + (tw - doorW) / 2;
      const frontZ = oz + td - wallT;
      addSkirted(doorX - ox, eave, wallT, ox, 0, frontZ);
      addSkirted(ox + tw - (doorX + doorW), eave, wallT, doorX + doorW, 0, frontZ);
      box(canvas, doorW, eave - 1.02, wallT, doorX, 1.02, frontZ);

      const gableGeo = lib.track(gableGeometry(td, rise, wallT));
      const west = new THREE.Mesh(gableGeo, canvas);
      west.position.set(ox, eave, cz);
      group.add(west);
      const east = new THREE.Mesh(gableGeo, canvas);
      east.position.set(ox + tw, eave, cz);
      group.add(east);

      const slopeGeo = lib.track(new THREE.BoxGeometry(tw + 0.12, slopeLen, 0.035));
      const addSlope = (towardZ: number): void => {
        const mesh = new THREE.Mesh(slopeGeo, canvas);
        mesh.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(0, rise, towardZ * run).normalize(),
        );
        const zEave = towardZ > 0 ? oz : oz + td;
        mesh.position.set(cx, eave + rise / 2, zEave + (towardZ * run) / 2);
        group.add(mesh);
      };
      addSlope(1);
      addSlope(-1);
      box(canvas, tw + 0.28, 0.07, 0.1, ox - 0.14, eave + rise - 0.02, cz - 0.05);
      box(wood, 0.28, 0.05, 0.05, ox - 0.36, eave + rise, cz - 0.025);
      box(wood, 0.28, 0.05, 0.05, ox + tw + 0.08, eave + rise, cz - 0.025);

      const stripeGeo = lib.track(new THREE.BoxGeometry(0.12, slopeLen, 0.016));
      for (const px of [ox + 0.45, cx, ox + tw - 0.45]) {
        for (const towardZ of [1, -1]) {
          const stripe = new THREE.Mesh(stripeGeo, shadow);
          const dir = new THREE.Vector3(0, rise, towardZ * run).normalize();
          stripe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          const normal = new THREE.Vector3(0, run, -towardZ * rise).normalize();
          const zEave = towardZ > 0 ? oz : oz + td;
          stripe.position.set(px, eave + rise / 2, zEave + (towardZ * run) / 2).addScaledVector(normal, 0.035);
          group.add(stripe);
        }
        box(shadow, 0.12, eave, 0.016, px - 0.06, 0, oz - 0.016);
      }
      box(mouth, tw - 0.25, 0.025, td - 0.3, ox + 0.12, 0.045, oz + 0.12);

      if (flap === 'rolled') {
        const roll = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.07, 0.07, doorW * 0.92, 8)), canvas);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(cx, eave - 0.05, oz + td + 0.03);
        group.add(roll);
      }

      if (flap === 'both') {
        const bundleGeo = lib.track(new THREE.CylinderGeometry(0.065, 0.065, 0.78, 8));
        const left = new THREE.Mesh(bundleGeo, canvas);
        left.position.set(doorX + 0.08, 0.5, oz + td + 0.04);
        group.add(left);
        const right = new THREE.Mesh(bundleGeo, canvas);
        right.position.set(doorX + doorW - 0.08, 0.46, oz + td + 0.05);
        right.rotation.z = 0.08;
        group.add(right);
        box(ropeMat, 0.012, 0.04, 0.012, doorX + 0.05, 0.86, oz + td + 0.02);
        box(ropeMat, 0.012, 0.04, 0.012, doorX + doorW - 0.07, 0.8, oz + td + 0.03);
      }

      if (flap === 'half') {
        const bundle = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8)), canvas);
        bundle.position.set(doorX + 0.07, 0.48, oz + td + 0.04);
        group.add(bundle);
        const flapW = doorW * 0.62;
        const swing = 0.72;
        const hinge = new THREE.Group();
        hinge.position.set(doorX + doorW - flapW, 0, oz + td);
        hinge.rotation.y = swing;
        const leaf = new THREE.Mesh(lib.track(new THREE.BoxGeometry(flapW, 1.0, 0.018)), canvas);
        leaf.position.set(flapW / 2, 0.5, 0.01);
        hinge.add(leaf);
        group.add(hinge);
        const tieFrom = new THREE.Vector3(
          doorX + doorW - flapW + Math.cos(swing) * flapW,
          0.22,
          oz + td + Math.sin(swing) * flapW,
        );
        addRope(tieFrom, new THREE.Vector3(doorX + doorW + 0.35, 0.02, oz + td + 0.85));
      }

      for (const px of [ox + 0.15, cx, ox + tw - 0.15]) {
        addRope(new THREE.Vector3(px, eave, oz + td + 0.03), new THREE.Vector3(px, 0.02, oz + td + reach));
        addRope(new THREE.Vector3(px, eave, oz - 0.03), new THREE.Vector3(px, 0.02, oz - reach));
      }
      addRope(new THREE.Vector3(ox - 0.03, eave, cz), new THREE.Vector3(ox - reach, 0.02, cz));
      addRope(new THREE.Vector3(ox + tw + 0.03, eave, cz), new THREE.Vector3(ox + tw + reach, 0.02, cz));

      if (boards) {
        const bw = 1.35;
        const bx = cx - bw / 2;
        const bz = oz + td + 0.08;
        const slatGeo = lib.track(worldUvBox(bw, 0.028, 0.11, 0.6));
        for (let i = 0; i < 5; i++) place(slatGeo, boardMat, bw, 0.028, 0.11, bx, 0.1, bz + i * 0.18);
        const bearerGeo = lib.track(worldUvBox(0.07, 0.07, 0.9, 0.8));
        place(bearerGeo, bearerMat, 0.07, 0.07, 0.9, bx + 0.12, 0.03, bz);
        place(bearerGeo, bearerMat, 0.07, 0.07, 0.9, bx + bw - 0.2, 0.03, bz);
      }

      if (pipe) {
        const px = ox + tw * 0.66;
        const pz = oz + td * 0.62;
        const baseY = eave + rise * 0.42;
        const pipeH = 1.12;
        const stack = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.055, 0.06, pipeH, 8)), pipeMat);
        stack.position.set(px, baseY + pipeH / 2, pz);
        group.add(stack);
        const ring = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8)), pipeSoot);
        ring.position.set(px, baseY + 0.02, pz);
        group.add(ring);
        const cap = new THREE.Mesh(lib.track(new THREE.ConeGeometry(0.12, 0.1, 8)), pipeMat);
        cap.position.set(px, baseY + pipeH + 0.05, pz);
        group.add(cap);
      }
    };

    // Three smaller olive ridges. Rolled door, both flaps tied, one flap half-tied with a pipe.
    addTent(1.7, 2.55, '#5c6844', '#3e462c', 'rolled', false, false);
    addTent(8.3, 2.55, '#46502f', '#323828', 'both', false, true);
    addTent(14.9, 2.55, '#626b46', '#414832', 'half', true, false);

    return group;
  },
};
