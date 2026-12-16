import * as THREE from 'three';
import type { MaterialLibrary } from '../../materials';
import { worldUvBox } from '../../materials';
import type { ArchitectureElement } from '../types';

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 19.2) * 43758.5453;
  return s - Math.floor(s);
};

const addBox = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile?: number,
): THREE.Mesh => {
  const geo = tile === undefined ? new THREE.BoxGeometry(w, h, d) : worldUvBox(w, h, d, tile);
  const mesh = new THREE.Mesh(lib.track(geo), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const addSlope = (
  lib: MaterialLibrary,
  parent: THREE.Object3D,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rotX: number,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, 0.85)), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.x = rotX;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
};

export const element: ArchitectureElement = {
  id: 'p98-mill-chimney',
  name: 'Mill chimney',
  place: 'Cuba cane',
  footprint: { w: 24, d: 16 },
  build: (lib) => {
    const root = new THREE.Group();
    const shedX = 1.3;
    const shedZ = 3.3;
    const shedW = 19.4;
    const shedD = 6.4;
    const eave = 2.22;
    const rise = 0.5;
    const roofX = 0.9;
    const roofZ = 2.9;
    const roofW = 20.2;
    const roofD = 7.2;
    const run = roofD / 2;
    const slopeLen = Math.hypot(run, rise);
    const pitch = Math.atan2(rise, run);
    const ridgeY = eave + rise;
    const ridgeZ = roofZ + run;

    const earth = lib.color('#9a4030', { roughness: 1, metalness: 0 });
    const brick = lib.standard('brick', { tint: '#b15a42', roughness: 0.93 });
    const sootBrick = lib.standard('brick', { tint: '#2c2824', roughness: 0.8 });
    const sootLip = lib.color('#141210', { roughness: 0.72, metalness: 0.08 });
    const metal = lib.color('#6a655c', { roughness: 0.46, metalness: 0.62 });
    const ladderMat = lib.color('#3e4348', { roughness: 0.4, metalness: 0.7 });
    const zinc = lib.standard('corrugated', { tint: '#8a8478', roughness: 0.58, metalness: 0.42 });
    const rust = lib.color('#7a4030', { roughness: 0.86, metalness: 0.2 });
    const timber = lib.standard('planks', { tint: '#5a4030', roughness: 0.9 });
    const caneGreen = lib.color('#6a8a38', { roughness: 0.9 });
    const caneDry = lib.color('#d2b15c', { roughness: 0.95 });
    const iron = lib.color('#2a2826', { roughness: 0.55, metalness: 0.45 });

    addBox(lib, root, earth, 0.35, 0, 0.4, 22.8, 0.045, 14.6);

    addBox(lib, root, timber, shedX + 0.2, 0.04, shedZ + 0.2, shedW - 0.4, 0.08, shedD - 0.4, 1.2);

    addBox(lib, root, zinc, shedX, 0, shedZ, shedW, eave, 0.14, 1.1);
    addBox(lib, root, rust, shedX, 0, shedZ, shedW, 0.38, 0.16);
    const door0 = 6.4;
    const door1 = 11.3;
    addBox(lib, root, zinc, shedX, 0, shedZ + shedD - 0.14, door0 - shedX, eave, 0.14, 1.1);
    addBox(lib, root, zinc, door1, 0, shedZ + shedD - 0.14, shedX + shedW - door1, eave, 0.14, 1.1);
    addBox(lib, root, rust, shedX, 0, shedZ + shedD - 0.16, door0 - shedX, 0.38, 0.18);
    addBox(lib, root, rust, door1, 0, shedZ + shedD - 0.16, shedX + shedW - door1, 0.38, 0.18);
    addBox(lib, root, zinc, shedX, 0.14, shedZ + 0.14, 0.14, eave - 0.14, shedD - 0.28, 1.1);
    addBox(lib, root, zinc, shedX + shedW - 0.14, 0.14, shedZ + 0.14, 0.14, eave - 0.14, shedD - 0.28, 1.1);

    [shedX, door0, door1, shedX + shedW - 0.16].forEach((x) => {
      addBox(lib, root, timber, x, 0, shedZ + shedD - 0.08, 0.16, eave, 0.16, 0.45);
    });

    addSlope(lib, root, zinc, roofX + roofW / 2, eave + rise / 2, roofZ + run / 2, roofW, 0.09, slopeLen, -pitch);
    addSlope(lib, root, zinc, roofX + roofW / 2, eave + rise / 2, roofZ + run + run / 2, roofW, 0.09, slopeLen, pitch);
    addBox(lib, root, zinc, roofX, ridgeY - 0.02, ridgeZ - 0.22, roofW, 0.1, 0.44, 0.9);

    for (let i = 0; i < 16; i++) {
      const x = roofX + 0.55 + i * 1.2;
      addBox(lib, root, timber, x, eave - 0.14, roofZ - 0.22, 0.08, 0.08, 0.62, 0.3);
      addBox(lib, root, timber, x, eave - 0.14, roofZ + roofD - 0.4, 0.08, 0.08, 0.62, 0.3);
    }

    const stackX = 16.2;
    const stackZ = 5.6;
    const stackS = 1.8;
    addBox(lib, root, brick, stackX - 0.38, 2.38, stackZ - 0.38, 2.56, 0.88, 2.56, 0.55);
    addBox(lib, root, brick, stackX, 3.2, stackZ, stackS, 13.15, stackS, 0.48);
    addBox(lib, root, sootBrick, stackX, 16.35, stackZ, stackS, 1.85, stackS, 0.48);
    addBox(lib, root, sootBrick, stackX - 0.08, 16.5, stackZ + stackS - 0.08, stackS + 0.16, 1.35, 0.12, 0.4);
    addBox(lib, root, brick, stackX - 0.22, 17.55, stackZ - 0.22, stackS + 0.44, 0.32, stackS + 0.44, 0.4);
    addBox(lib, root, sootLip, stackX - 0.32, 17.95, stackZ - 0.32, stackS + 0.64, 0.28, stackS + 0.64);

    const cap = 0.08;
    const legY = 18.23;
    const legH = 0.58;
    [
      [stackX + 0.18, stackZ + 0.18],
      [stackX + stackS - 0.26, stackZ + 0.18],
      [stackX + 0.18, stackZ + stackS - 0.26],
      [stackX + stackS - 0.26, stackZ + stackS - 0.26],
    ].forEach(([x, z]) => {
      addBox(lib, root, metal, x ?? 0, legY, z ?? 0, cap, legH, cap);
    });
    addBox(lib, root, metal, stackX - 0.12, legY + legH, stackZ - 0.12, stackS + 0.24, 0.07, stackS + 0.24);

    const faceZ = stackZ + stackS;
    const railX0 = stackX + 0.48;
    const railX1 = stackX + stackS - 0.56;
    addBox(lib, root, ladderMat, railX0, 3.25, faceZ + 0.02, 0.05, 14.55, 0.05);
    addBox(lib, root, ladderMat, railX1, 3.25, faceZ + 0.02, 0.05, 14.55, 0.05);
    const rungGeo = lib.track(new THREE.BoxGeometry(railX1 - railX0 + 0.05, 0.035, 0.035));
    const rungCount = 40;
    const rungs = new THREE.InstancedMesh(rungGeo, ladderMat, rungCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rungCount; i++) {
      dummy.position.set((railX0 + railX1) / 2 + 0.025, 3.45 + i * 0.355, faceZ + 0.045);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rungs.setMatrixAt(i, dummy.matrix);
    }
    rungs.instanceMatrix.needsUpdate = true;
    rungs.frustumCulled = false;
    rungs.castShadow = true;
    root.add(rungs);

    const cartX = 7.15;
    const cartZ = 10.35;
    const cartW = 2.7;
    const cartD = 1.35;
    addBox(lib, root, timber, cartX, 0.78, cartZ, cartW, 0.1, cartD, 0.6);
    addBox(lib, root, timber, cartX, 0.88, cartZ, cartW, 0.28, 0.06, 0.4);
    addBox(lib, root, timber, cartX, 0.88, cartZ + cartD - 0.06, cartW, 0.28, 0.06, 0.4);
    addBox(lib, root, timber, cartX, 0.88, cartZ, 0.06, 0.28, cartD, 0.4);
    addBox(lib, root, timber, cartX + cartW - 0.06, 0.88, cartZ, 0.06, 0.28, cartD, 0.4);
    addBox(lib, root, timber, cartX + 0.35, 0.55, cartZ + cartD + 0.02, 0.08, 0.08, 1.35, 0.35);
    addBox(lib, root, timber, cartX + cartW - 0.43, 0.55, cartZ + cartD + 0.02, 0.08, 0.08, 1.35, 0.35);
    addBox(lib, root, timber, cartX + 0.35, 0.55, cartZ + cartD + 1.28, 1.92, 0.08, 0.08, 0.35);

    const wheelGeo = lib.track(new THREE.CylinderGeometry(0.48, 0.48, 0.1, 16));
    const hubGeo = lib.track(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10));
    [cartZ + 0.12, cartZ + cartD - 0.12].forEach((z) => {
      const wheel = new THREE.Mesh(wheelGeo, iron);
      wheel.position.set(cartX + cartW / 2, 0.48, z);
      wheel.rotation.x = Math.PI / 2;
      wheel.castShadow = true;
      root.add(wheel);
      const hub = new THREE.Mesh(hubGeo, timber);
      hub.position.set(cartX + cartW / 2, 0.48, z);
      hub.rotation.x = Math.PI / 2;
      hub.castShadow = true;
      root.add(hub);
    });
    addBox(lib, root, iron, cartX + cartW / 2 - 0.04, 0.44, cartZ + 0.06, 0.08, 0.08, cartD - 0.12);

    const stalkGeo = lib.track(new THREE.BoxGeometry(1.35, 0.055, 0.055));
    const dryCount = 16;
    const greenCount = 28;
    const dry = new THREE.InstancedMesh(stalkGeo, caneDry, dryCount);
    const stalks = new THREE.InstancedMesh(stalkGeo, caneGreen, greenCount);
    const placeStalk = (mesh: THREE.InstancedMesh, index: number, n: number, lift: number): void => {
      dummy.position.set(
        cartX + 0.38 + hash(n + 3) * (cartW - 0.7),
        0.98 + hash(n + 8) * 0.38 + lift,
        cartZ + 0.16 + hash(n + 1) * (cartD - 0.32),
      );
      dummy.rotation.set((hash(n + 4) - 0.4) * 0.45, hash(n) * 0.9 - 0.25, (hash(n + 6) - 0.5) * 0.5);
      dummy.scale.set(0.8 + hash(n + 2) * 0.45, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    };
    for (let i = 0; i < dryCount; i++) placeStalk(dry, i, i, 0);
    for (let i = 0; i < greenCount; i++) placeStalk(stalks, i, i + 40, 0.16);
    dry.instanceMatrix.needsUpdate = true;
    stalks.instanceMatrix.needsUpdate = true;
    dry.frustumCulled = false;
    stalks.frustumCulled = false;
    dry.castShadow = true;
    stalks.castShadow = true;
    root.add(dry);
    root.add(stalks);
    return root;
  },
};
