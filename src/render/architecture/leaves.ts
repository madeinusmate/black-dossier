import * as THREE from 'three';

// Two folded leaf halves share a curved midrib. The outer edges split into
// narrow pinnae on the palm, and remain broad on the banana.
export function leafBlade(length: number, width: number, drop: number, palm: boolean) {
  const points: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const steps = palm ? 24 : 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const span = width * 0.5 * Math.pow(Math.sin(Math.PI * t), palm ? 0.7 : 0.48);
    const height = length * 0.18 * Math.sin(t * Math.PI) - drop * t * t;
    for (const side of [-1, 0, 1]) {
      const split = palm ? i % 2 === 0 : (i + side) % 7 === 0;
      const offset = side * (0.012 + span * (split ? 0.52 : 1));
      points.push(length * t + Math.abs(offset) * 0.32, height - Math.abs(offset) * 0.43, offset);
      uv.push(t * 2, (side + 1) / 2);
    }
    if (i === 0) continue;
    for (const j of [i * 3 - 3, i * 3 - 2]) indices.push(j, j + 1, j + 3, j + 1, j + 4, j + 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
