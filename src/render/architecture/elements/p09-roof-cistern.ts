import * as THREE from 'three';
import type { ArchitectureElement } from '../types';
import { worldUvBox, type MaterialLibrary } from '../../materials';

const addBox = (
  group: THREE.Group,
  lib: MaterialLibrary,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tile = 1.3,
): void => {
  const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  group.add(mesh);
};

const W = 12;
const D = 9;

export const element: ArchitectureElement = {
  id: 'p09-roof-cistern',
  name: 'Roof cistern',
  place: 'Algiers casbah',
  footprint: { w: W, d: D },
  build: (lib) => {
    const group = new THREE.Group();
    const lime = lib.color('#f3ecdf', { roughness: 0.93 });
    const roofLime = lib.color('#f7f2e6', { roughness: 0.9 });
    const stain = lib.color('#9a917f', { roughness: 0.78 });
    const water = lib.color('#5d6b66', { roughness: 0.35, metalness: 0.08 });
    const lid = lib.color('#e7e0d2', { roughness: 0.88 });
    const tin = lib.color('#8d9699', { roughness: 0.4, metalness: 0.62 });
    const dark = lib.color('#2a2824', { roughness: 0.6 });

    const wallH = 3.05;
    const slab = 0.16;
    const roofTop = wallH + slab;
    addBox(group, lib, lime, 0, 0, 0, W, wallH, 0.42);
    addBox(group, lib, lime, 0, 0, D - 0.42, W, wallH, 0.42);
    addBox(group, lib, lime, 0, 0, 0.42, 0.42, wallH, D - 0.84);
    addBox(group, lib, lime, W - 0.42, 0, 0.42, 0.42, wallH, D - 0.84);
    addBox(group, lib, roofLime, 0.12, wallH, 0.12, W - 0.24, slab, D - 0.24);
    addBox(group, lib, lime, 0.2, roofTop, 0.15, W - 0.4, 0.85, 0.18);
    addBox(group, lib, lime, 0.2, roofTop, D - 0.33, W - 0.4, 0.85, 0.18);
    addBox(group, lib, lime, 0.15, roofTop, 0.33, 0.18, 0.85, D - 0.66);
    addBox(group, lib, lime, W - 0.33, roofTop, 0.33, 0.18, 0.85, D - 0.66);

    const tank = (x: number, z: number, w: number, d: number, h: number): void => {
      const t = 0.11;
      const stainH = h * 0.4;
      addBox(group, lib, stain, x, roofTop, z, w, 0.1, d, 0.8);
      const wall = (wx: number, wz: number, ww: number, wd: number): void => {
        addBox(group, lib, stain, wx, roofTop, wz, ww, stainH, wd, 0.7);
        addBox(group, lib, lime, wx, roofTop + stainH, wz, ww, h - stainH, wd, 0.7);
      };
      wall(x, z, w, t);
      wall(x, z + d - t, w, t);
      wall(x, z, t, d);
      wall(x + w - t, z, t, d);
      addBox(group, lib, lime, x - 0.03, roofTop + h - 0.06, z - 0.03, w + 0.06, 0.08, d + 0.06, 0.6);
      const hx = x + w * 0.32;
      const hz = z + d * 0.34;
      const hw = w * 0.34;
      const hd = d * 0.3;
      addBox(group, lib, water, hx, roofTop + h - 0.16, hz, hw, 0.05, hd, 0.5);
      addBox(group, lib, dark, hx + 0.04, roofTop + h - 0.12, hz + 0.04, hw - 0.08, 0.02, hd - 0.08, 0.4);
      const cover = new THREE.Mesh(lib.track(worldUvBox(hw + 0.06, 0.06, hd * 0.72, 0.4)), lid);
      cover.position.set(hx + hw * 0.55, roofTop + h + 0.02, hz + hd * 0.35);
      cover.rotation.y = 0.42;
      cover.rotation.z = -0.08;
      group.add(cover);
    };

    tank(1.7, 1.65, 1.9, 1.52, 1.62);
    tank(8.55, 5.35, 1.28, 1.18, 1.18);

    const drumR = 0.78;
    const drumH = 1.34;
    const dx = 6.35;
    const dz = 3.55;
    const drum = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(drumR, drumR * 1.02, drumH, 20)), lime);
    drum.position.set(dx, roofTop + drumH / 2, dz);
    group.add(drum);
    const band = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(drumR + 0.03, drumR + 0.045, drumH * 0.38, 20)), stain);
    band.position.set(dx, roofTop + drumH * 0.2, dz);
    group.add(band);
    const rim = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(drumR + 0.05, drumR + 0.04, 0.07, 20)), lime);
    rim.position.set(dx, roofTop + drumH - 0.02, dz);
    group.add(rim);
    const hatch = new THREE.Mesh(lib.track(new THREE.CircleGeometry(0.22, 12)), water);
    hatch.rotation.x = -Math.PI / 2;
    hatch.position.set(dx + 0.08, roofTop + drumH + 0.02, dz - 0.06);
    group.add(hatch);
    const drumLid = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 12)), lid);
    drumLid.position.set(dx + 0.2, roofTop + drumH + 0.05, dz + 0.05);
    drumLid.rotation.z = 0.12;
    drumLid.rotation.x = 0.18;
    group.add(drumLid);

    const pipeLen = 2.45;
    const pipe = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.04, 0.04, pipeLen, 8)), tin);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(9.15, roofTop + 0.95, 7.45);
    group.add(pipe);
    const elbow = new THREE.Mesh(lib.track(new THREE.CylinderGeometry(0.045, 0.045, 0.35, 8)), tin);
    elbow.position.set(9.15, roofTop + 0.9, 5.85);
    group.add(elbow);
    addBox(group, lib, stain, 8.7, roofTop + 0.02, 6.4, 0.7, 0.02, 2.15, 0.8);

    return group;
  },
};
