import * as THREE from 'three';
import { worldUvBox, type MaterialLibrary } from '../../materials';
import type { ArchitectureElement } from '../types';

export const element: ArchitectureElement = {
  id: 'p55-wellhead',
  name: 'Campo wellhead',
  place: 'Venice',
  footprint: { w: 10, d: 10 },
  build: (lib: MaterialLibrary): THREE.Group => {
    const group = new THREE.Group();
    const box = (mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, tile = 1.6): void => {
      const mesh = new THREE.Mesh(lib.track(worldUvBox(w, h, d, tile)), mat);
      mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
      group.add(mesh);
    };

    const paveA = lib.standard('cobble', { tint: '#e3ddd0', roughness: 0.95 });
    const paveB = lib.color('#d5cec0', { roughness: 0.94 });
    const paveC = lib.color('#c9c1b2', { roughness: 0.96 });
    const stone = lib.color('#e8e2d6', { roughness: 0.78 });
    const stoneDark = lib.color('#cfc6b6', { roughness: 0.88 });
    const worn = lib.color('#b7ae9e', { roughness: 0.92 });
    const iron = lib.color('#3e4448', { roughness: 0.36, metalness: 0.74 });
    const bronze = lib.color('#7a6242', { roughness: 0.4, metalness: 0.58 });

    const mortar = lib.color('#8d877c', { roughness: 0.98 });
    box(mortar, 0.15, 0, 0.15, 9.7, 0.04, 9.7, 2);
    const slab = 1.28;
    const gap = 0.07;
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        const x = 0.28 + i * (slab + gap);
        const z = 0.28 + j * (slab + gap);
        if (x + slab > 9.75 || z + slab > 9.75) continue;
        const mat = (i + j) % 3 === 0 ? paveA : (i + j) % 3 === 1 ? paveB : paveC;
        const sink = ((i * 3 + j) % 4) * 0.005;
        box(mat, x, 0.04, z, slab, 0.07 - sink, slab, 1.4);
      }
    }

    const baseGeo = lib.track(new THREE.CylinderGeometry(1.62, 1.72, 0.14, 8));
    baseGeo.rotateY(Math.PI / 8);
    const base = new THREE.Mesh(baseGeo, stoneDark);
    base.position.set(5, 0.15, 5);
    group.add(base);
    const stepGeo = lib.track(new THREE.CylinderGeometry(1.18, 1.28, 0.1, 8));
    stepGeo.rotateY(Math.PI / 8);
    const step = new THREE.Mesh(stepGeo, stone);
    step.position.set(5, 0.26, 5);
    group.add(step);

    const profile = [
      new THREE.Vector2(0.48, 0),
      new THREE.Vector2(0.58, 0.07),
      new THREE.Vector2(0.4, 0.18),
      new THREE.Vector2(0.46, 0.36),
      new THREE.Vector2(0.66, 0.62),
      new THREE.Vector2(0.54, 0.86),
      new THREE.Vector2(0.72, 1.02),
      new THREE.Vector2(0.64, 1.1),
    ];
    const vaseGeo = lib.track(new THREE.LatheGeometry(profile, 16));
    const vase = new THREE.Mesh(vaseGeo, stone);
    vase.position.set(5, 0.31, 5);
    group.add(vase);

    const belly = lib.track(new THREE.TorusGeometry(0.6, 0.045, 6, 18));
    belly.rotateX(Math.PI / 2);
    const bellyMesh = new THREE.Mesh(belly, stoneDark);
    bellyMesh.position.set(5, 0.31 + 0.64, 5);
    group.add(bellyMesh);
    const lip = lib.track(new THREE.TorusGeometry(0.66, 0.04, 6, 18));
    lip.rotateX(Math.PI / 2);
    const lipMesh = new THREE.Mesh(lip, worn);
    lipMesh.position.set(5, 0.31 + 1.04, 5);
    group.add(lipMesh);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const r = 0.62;
      const px = 5 + Math.cos(a) * r;
      const pz = 5 + Math.sin(a) * r;
      const panel = lib.track(worldUvBox(0.22, 0.28, 0.06, 0.4));
      const mesh = new THREE.Mesh(panel, stoneDark);
      mesh.position.set(px, 0.31 + 0.62, pz);
      mesh.lookAt(5, 0.31 + 0.62, 5);
      group.add(mesh);
      const crest = lib.track(worldUvBox(0.08, 0.12, 0.03, 0.3));
      const crestMesh = new THREE.Mesh(crest, worn);
      crestMesh.position.set(px + Math.cos(a) * 0.04, 0.31 + 0.62, pz + Math.sin(a) * 0.04);
      crestMesh.lookAt(5, 0.31 + 0.62, 5);
      group.add(crestMesh);
    }

    const lidGeo = lib.track(new THREE.CylinderGeometry(0.4, 0.42, 0.07, 16));
    const lid = new THREE.Mesh(lidGeo, iron);
    lid.position.set(5, 0.31 + 1.14, 5);
    group.add(lid);
    const lidRim = lib.track(new THREE.TorusGeometry(0.4, 0.02, 6, 16));
    lidRim.rotateX(Math.PI / 2);
    const lidRimMesh = new THREE.Mesh(lidRim, bronze);
    lidRimMesh.position.set(5, 0.31 + 1.17, 5);
    group.add(lidRimMesh);
    const handle = lib.track(new THREE.TorusGeometry(0.09, 0.016, 6, 12));
    handle.rotateX(Math.PI / 2);
    const handleMesh = new THREE.Mesh(handle, bronze);
    handleMesh.position.set(5, 0.31 + 1.24, 5);
    group.add(handleMesh);

    return group;
  },
};
