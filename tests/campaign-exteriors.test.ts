import { expect, it } from 'vitest';
import * as THREE from 'three';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import { districts } from '../src/render/districts';
import { districtKit, hut } from '../src/render/districts/kit';
import { createMaterialLibrary } from '../src/render/materials';
import { FLOOR_HEIGHT } from '../src/sim/types';

for (const m of CAMPAIGN_MISSIONS.filter((m) => m.weather !== 'lagoon_night')) {
  it(m.codeName + ' compiles bounded cutaway façades and power-controlled glass', () => {
    const design = districts[m.id];
    if (!design) throw new Error(m.id);
    const lib = createMaterialLibrary(1);
    const light = lib.color('#eeeeee');
    const build = districtKit(lib, (site) =>
      site.b.style === 'quonset' ? hut(site, m.weather === 'arctic_snow') : design(site),
    );
    let count = 0,
      lit = 0;
    try {
      for (const b of m.buildings) {
        if (
          b.style === 'watchtower' ||
          (b.roof === 'none' && b.style !== 'quonset') ||
          m.floorZones.some((z) => z.buildingId === b.id && z.floor === 1 && z.surface === 'roof')
        )
          continue;
        const walls = m.walls.filter((w) => w.buildingId === b.id);
        if (!walls.length) continue;
        const top = Math.max(...walls.map((w) => w.floor * FLOOR_HEIGHT + w.height));
        const group = build(b, walls, top, light);
        expect(group.children.length, b.id).toBeLessThanOrEqual(2);
        const box = new THREE.Box3().setFromObject(group);
        expect(box.min.x, b.id).toBeGreaterThanOrEqual(b.x - 3);
        expect(box.min.z, b.id).toBeGreaterThanOrEqual(b.z - 3);
        expect(box.max.x, b.id).toBeLessThanOrEqual(b.x + b.w + 3);
        expect(box.max.z, b.id).toBeLessThanOrEqual(b.z + b.d + 3);
        expect(box.max.y, b.id).toBeGreaterThanOrEqual(top - 0.01);
        expect(box.max.y, b.id).toBeLessThan(32);
        for (const mesh of group.children) {
          if (!(mesh instanceof THREE.Mesh)) throw new Error(b.id);
          if (mesh.material === light) lit++;
          expect(mesh.geometry.index.count % 3).toBe(0);
        }
        count++;
      }
      expect(count).toBeGreaterThan(0);
      expect(lit).toBeGreaterThan(0);
    } finally {
      lib.dispose();
    }
  });
}
