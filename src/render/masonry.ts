import * as THREE from 'three';
import type { MaterialLibrary } from './materials';
type Point = [number, number, number];
type UV = [number, number];
// One indexed batch per material per cutaway. The last atlas row is solid white
// so projecting stonework and painted openings can share the same draw.
export class Masonry {
  private xyz: number[] = [];
  private uv: number[] = [];
  private rgb: number[] = [];
  private indices: number[] = [];
  private tint = new THREE.Color();

  face(points: Point[], color: string, coords?: UV[]) {
    this.tint.set(color);
    const start = this.xyz.length / 3;
    points.forEach((p, i) => {
      this.xyz.push(...p);
      this.uv.push(...(coords?.[i] ?? [0.06, 0.06]));
      this.rgb.push(this.tint.r, this.tint.g, this.tint.b);
      if (i >= 2) this.indices.push(start, start + i - 1, start + i);
    });
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2,
      t = y + h;
    const bottom: Point[] = [
      [a, y, e],
      [b, y, e],
      [b, y, c],
      [a, y, c],
    ];
    const top: Point[] = [
      [a, t, e],
      [b, t, e],
      [b, t, c],
      [a, t, c],
    ];
    this.face(top, color);
    this.face([...bottom].reverse(), color);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.face([bottom[i]!, bottom[j]!, top[j]!, top[i]!], color);
    }
  }

  emit(lib: MaterialLibrary, parent: THREE.Group, material: THREE.Material) {
    if (!this.indices.length) return;
    const geo = lib.track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3));
    geo.setIndex(this.indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
}
