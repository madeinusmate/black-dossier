import * as THREE from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { architectureById } from '../src/render/architecture/catalog';
import { createMaterialLibrary } from '../src/render/materials';

afterEach(() => vi.unstubAllGlobals());

it('keeps every finished model inside its placement and preserves fine detail', () => {
  // Only the fallback texture painter needs a canvas in the Node test runner.
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ fillRect() {} }) }) });
  const lib = createMaterialLibrary(1);
  try {
    expect(architectureById.size).toBeGreaterThanOrEqual(600);
    for (const [id, element] of architectureById) {
      const model = element.build(lib);
      const bounds = new THREE.Box3().setFromObject(model, true);
      const { w, d } = element.footprint;
      const { min, max } = bounds;
      expect(bounds.isEmpty(), id).toBe(false);
      expect(Math.max(-min.x, -min.z, max.x - w, max.z - d), id).toBeLessThan(0.001);
      expect(min.y, id).toBeLessThanOrEqual(0.04);
      expect(Number.isFinite(max.y), id).toBe(true);
      if (id === 'p199-wall-newspaper') {
        // The ink and paper layers are only a few millimetres thick.
        expect(max.z, id).toBeGreaterThan(0.39);
      }
    }
  } finally {
    lib.dispose();
  }
});
