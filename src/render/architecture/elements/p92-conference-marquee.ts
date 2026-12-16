import * as THREE from 'three';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

// Gable prism: span on Z, thickness on X, base at y = 0. Normals point outward.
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

export const element: ArchitectureElement = {
  id: 'p92-conference-marquee',
  name: 'Conference marquee',
  place: 'Panmunjom',
  footprint: { w: 20, d: 16 },
  build: (lib) => {
    const group = new THREE.Group();
    group.name = 'p92-conference-marquee';

    const canvas = lib.color('#f7f4ea', { roughness: 0.94, metalness: 0 });
    const poleShadow = lib.color('#a89474', { roughness: 0.94, metalness: 0 });
    const wood = lib.color('#6a4e36', { roughness: 0.86, metalness: 0 });
    const woodDark = lib.color('#4a3424', { roughness: 0.9, metalness: 0 });
    const ropeMat = lib.color('#2a261f', { roughness: 0.78, metalness: 0 });
    const pegMat = lib.color('#3a342c', { roughness: 0.7, metalness: 0.05 });
    const paper = lib.color('#fbf8f0', { roughness: 0.9, metalness: 0 });
    const ink = lib.color('#1c2430', { roughness: 0.6, metalness: 0 });
    const planks = lib.standard('planks', { tint: '#d7b48a', roughness: 0.9, metalness: 0 });
    const seam = lib.color('#3e3228', { roughness: 0.95, metalness: 0 });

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

    const ropeGeo = lib.track(new THREE.BoxGeometry(0.03, 1, 0.03));
    const addRope = (from: THREE.Vector3, to: THREE.Vector3, pegged = true): void => {
      const delta = new THREE.Vector3().subVectors(to, from);
      const len = delta.length();
      const mesh = new THREE.Mesh(ropeGeo, ropeMat);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.multiplyScalar(1 / len));
      mesh.scale.y = len;
      group.add(mesh);
      if (!pegged) return;
      const peg = box(pegMat, 0.05, 0.14, 0.05, to.x - 0.025, 0.02, to.z - 0.025);
      const lean = new THREE.Vector3().subVectors(from, to);
      lean.y = Math.abs(lean.y) + 0.35;
      peg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lean.normalize());
    };

    const ox = 4;
    const oz = 3.2;
    const tw = 12;
    const td = 8;
    const eave = 1.9;
    const rise = 1.45;
    const reach = 1.9;
    const floorTop = 0.135;
    const cx = ox + tw / 2;
    const cz = oz + td / 2;
    const run = td / 2;
    const slopeLen = Math.hypot(run, rise) + 0.16;

    // Boarded floor, seams showing a dark gap, inside the cloth.
    const deckX = ox + 0.35;
    const deckW = tw - 0.7;
    const deckZ0 = oz + 0.4;
    const deckRun = td - 0.8;
    const boardW = 0.18;
    const boardGap = 0.014;
    const pitch = boardW + boardGap;
    const boardCount = Math.floor((deckRun + boardGap) / pitch);
    const used = boardCount * pitch - boardGap;
    const deckZ = deckZ0 + (deckRun - used) / 2;
    box(seam, deckW, 0.05, used, deckX, 0.06, deckZ);
    const plankGeo = lib.track(worldUvBox(deckW, 0.025, boardW, 0.9));
    for (let i = 0; i < boardCount; i++) {
      place(plankGeo, planks, deckW, 0.025, boardW, deckX, 0.11, deckZ + i * pitch);
    }
    const bearerGeo = lib.track(worldUvBox(0.1, 0.07, used, 1.4));
    for (const bx of [deckX + 0.35, cx - 0.05, deckX + deckW - 0.45]) {
      place(bearerGeo, woodDark, 0.1, 0.07, used, bx, 0.04, deckZ);
    }

    // Cloth walls. The long side toward +Z is partly rolled so the room reads.
    const wallT = 0.045;
    box(canvas, wallT, eave, td, ox - wallT / 2, 0, oz);
    box(canvas, wallT, eave, td, ox + tw - wallT / 2, 0, oz);
    box(canvas, tw, eave, wallT, ox, 0, oz);
    const rollX0 = ox + 0.45;
    const rollX1 = ox + 3.35;
    const doorX0 = ox + 3.7;
    const doorX1 = ox + 5.6;
    box(canvas, rollX0 - ox, eave, wallT, ox, 0, oz + td - wallT);
    box(canvas, doorX0 - rollX1, eave, wallT, rollX1, 0, oz + td - wallT);
    box(canvas, ox + tw - doorX1, eave, wallT, doorX1, 0, oz + td - wallT);

    const gableGeo = lib.track(gableGeometry(td, rise, wallT));
    const westGable = new THREE.Mesh(gableGeo, canvas);
    westGable.position.set(ox, eave, cz);
    group.add(westGable);
    const eastGable = new THREE.Mesh(gableGeo, canvas);
    eastGable.position.set(ox + tw, eave, cz);
    group.add(eastGable);

    const slopeGeo = lib.track(new THREE.BoxGeometry(tw + 0.18, slopeLen, 0.04));
    const addSlope = (towardZ: number): void => {
      const mesh = new THREE.Mesh(slopeGeo, canvas);
      const dir = new THREE.Vector3(0, rise, towardZ * run).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const zEave = towardZ > 0 ? oz : oz + td;
      mesh.position.set(cx, eave + rise / 2, zEave + (towardZ * run) / 2);
      group.add(mesh);
    };
    addSlope(1);
    addSlope(-1);
    box(canvas, tw + 0.55, 0.09, 0.16, ox - 0.28, eave + rise - 0.02, cz - 0.08);
    box(wood, 0.42, 0.07, 0.07, ox - 0.62, eave + rise, cz - 0.035);
    box(wood, 0.42, 0.07, 0.07, ox + tw + 0.2, eave + rise, cz - 0.035);
    box(wood, tw, 0.07, 0.07, ox, eave + rise - 0.12, cz - 0.035);

    // Pole bands on the cloth, plus the rolled wall and the poles in the open bay.
    const stripeGeo = lib.track(new THREE.BoxGeometry(0.16, slopeLen, 0.018));
    const poles = [0.8, 3.4, 6, 8.6, 11.2].map((t) => ox + t);
    for (const px of poles) {
      for (const towardZ of [1, -1]) {
        const stripe = new THREE.Mesh(stripeGeo, poleShadow);
        const dir = new THREE.Vector3(0, rise, towardZ * run).normalize();
        stripe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const normal = new THREE.Vector3(0, run, -towardZ * rise).normalize();
        const zEave = towardZ > 0 ? oz : oz + td;
        stripe.position.set(px, eave + rise / 2, zEave + (towardZ * run) / 2).addScaledVector(normal, 0.04);
        group.add(stripe);
      }
      box(poleShadow, 0.16, eave, 0.02, px - 0.08, 0, oz - 0.02);
      if (px >= doorX1) box(poleShadow, 0.16, eave, 0.02, px - 0.08, 0, oz + td);
      box(wood, 0.07, eave, 0.07, px - 0.035, 0, oz + 0.5);
      box(wood, 0.07, eave, 0.07, px - 0.035, 0, oz + td - 0.55);
    }
    box(poleShadow, 0.02, rise, 0.14, ox - 0.04, eave, cz - 0.07);
    box(poleShadow, 0.02, rise, 0.14, ox + tw + 0.02, eave, cz - 0.07);

    const rollLen = rollX1 - rollX0;
    const roll = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.11, 0.11, rollLen, 10)), canvas);
    roll.rotation.z = Math.PI / 2;
    roll.position.set((rollX0 + rollX1) / 2, eave - 0.06, oz + td + 0.02);
    group.add(roll);

    const flapW = 1.9;
    const flapH = 1.68;
    const swing = 1.02;
    const hinge = new THREE.Group();
    hinge.position.set(doorX0, 0, oz + td);
    hinge.rotation.y = swing;
    const flapGeo = lib.track(new THREE.BoxGeometry(flapW, flapH, 0.02));
    const flap = new THREE.Mesh(flapGeo, canvas);
    flap.position.set(flapW / 2, flapH / 2, 0.01);
    hinge.add(flap);
    const flapBand = new THREE.Mesh(lib.track(new THREE.BoxGeometry(0.14, flapH, 0.012)), poleShadow);
    flapBand.position.set(flapW * 0.5, flapH / 2, 0.022);
    hinge.add(flapBand);
    group.add(hinge);
    const tieFrom = new THREE.Vector3(
      doorX0 + Math.cos(swing) * flapW,
      flapH * 0.62,
      oz + td + Math.sin(swing) * flapW,
    );
    addRope(tieFrom, new THREE.Vector3(doorX1 + 0.08, 1.2, oz + td + 0.04), false);

    // Guys leave the eave and the ridge tips and land outside the cloth.
    for (const px of poles) {
      addRope(new THREE.Vector3(px, eave, oz + td + 0.04), new THREE.Vector3(px, 0.02, oz + td + reach));
      addRope(new THREE.Vector3(px, eave, oz - 0.04), new THREE.Vector3(px, 0.02, oz - reach));
    }
    for (const pz of [oz + 0.4, cz, oz + td - 0.4]) {
      addRope(new THREE.Vector3(ox - 0.04, eave, pz), new THREE.Vector3(ox - reach, 0.02, pz));
      addRope(new THREE.Vector3(ox + tw + 0.04, eave, pz), new THREE.Vector3(ox + tw + reach, 0.02, pz));
    }
    addRope(new THREE.Vector3(ox - 0.48, eave + rise, cz), new THREE.Vector3(ox - reach, 0.02, cz - 1.35));
    addRope(new THREE.Vector3(ox - 0.48, eave + rise, cz), new THREE.Vector3(ox - reach, 0.02, cz + 1.35));
    addRope(new THREE.Vector3(ox + tw + 0.48, eave + rise, cz), new THREE.Vector3(ox + tw + reach, 0.02, cz - 1.35));
    addRope(new THREE.Vector3(ox + tw + 0.48, eave + rise, cz), new THREE.Vector3(ox + tw + reach, 0.02, cz + 1.35));

    // Conference table and chairs on the boards.
    const tableY = floorTop;
    box(wood, 2.05, 0.05, 0.92, cx - 1.025, tableY + 0.7, cz - 0.7);
    for (const [lx, lz] of [
      [-0.9, -0.34],
      [0.9, -0.34],
      [-0.9, 0.34],
      [0.9, 0.34],
    ] as const) {
      box(woodDark, 0.06, 0.7, 0.06, cx + lx - 0.03, tableY, cz - 0.7 + lz + 0.46 - 0.03);
    }
    box(paper, 0.7, 0.008, 0.5, cx - 0.55, tableY + 0.75, cz - 0.55);
    box(ink, 0.34, 0.01, 0.24, cx + 0.15, tableY + 0.754, cz - 0.22);

    const seatGeo = lib.track(new THREE.BoxGeometry(0.42, 0.04, 0.42));
    const backGeo = lib.track(new THREE.BoxGeometry(0.42, 0.46, 0.04));
    const legGeo = lib.track(new THREE.BoxGeometry(0.045, 0.46, 0.045));
    const addChair = (x: number, z: number, rot: number): void => {
      const chair = new THREE.Group();
      chair.position.set(x, tableY, z);
      chair.rotation.y = rot;
      const seat = new THREE.Mesh(seatGeo, wood);
      seat.position.set(0, 0.48, 0);
      chair.add(seat);
      const back = new THREE.Mesh(backGeo, wood);
      back.position.set(0, 0.72, -0.19);
      chair.add(back);
      for (const [lx, lz] of [
        [-0.16, -0.16],
        [0.16, -0.16],
        [-0.16, 0.16],
        [0.16, 0.16],
      ] as const) {
        const leg = new THREE.Mesh(legGeo, woodDark);
        leg.position.set(lx, 0.23, lz);
        chair.add(leg);
      }
      group.add(chair);
    };
    addChair(cx, cz - 1.25, 0);
    addChair(cx, cz + 0.85, Math.PI);
    addChair(cx - 1.45, cz - 0.15, -Math.PI / 2);
    addChair(cx + 1.45, cz - 0.15, Math.PI / 2);

    return group;
  },
};
