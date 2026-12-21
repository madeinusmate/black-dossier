import { monuments, type Monument } from '../src/missions/districts/veniceSquares';
import { buildMonument } from '../src/render/venice/landmarks';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { MISSION_TIDE_STEP as mission } from '../src/missions/chapters/tideStep';
import { veniceBridges } from '../src/missions/veniceBridges';
import { buildHouses, planHouses } from '../src/render/venice/houses';
import { buildTide } from '../src/render/venice/tide';
import { createMaterialLibrary } from '../src/render/materials';
import { sampleTerrainHeight } from '../src/render/terrain';
import { getFloorZoneAt } from '../src/sim/collision';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import { findMultiFloorPath } from '../src/sim/navigation';

it('keeps the rows on their lots and compiles each cutaway into two material batches', () => {
  const lib = createMaterialLibrary(1);
  const stone = lib.color('#ffffff');
  const rows = mission.buildings.filter((b) => b.id.startsWith('fondamenta_'));
  let lots = 0,
    triangles = 0;
  try {
    for (const b of rows) {
      const plan = planHouses(b);
      lots += plan.length;
      expect(plan.reduce((sum, h) => sum + h.w * h.d, 0)).toBeCloseTo(b.w * b.d);
      expect(planHouses(b)).toEqual(plan);
      const group = buildHouses(lib, { stone, tile: stone }, b, []);
      expect(group.children).toHaveLength(2);
      for (const mesh of group.children) {
        if (!(mesh instanceof THREE.Mesh)) throw new Error(b.id);
        triangles += mesh.geometry.index.count / 3;
        mesh.geometry.computeBoundingBox();
        const bounds: THREE.Box3 = mesh.geometry.boundingBox;
        expect(bounds.min.x).toBeGreaterThanOrEqual(b.x - 1.6);
        expect(bounds.min.z).toBeGreaterThanOrEqual(b.z - 1.6);
        expect(bounds.max.x).toBeLessThanOrEqual(b.x + b.w + 1.6);
        expect(bounds.max.z).toBeLessThanOrEqual(b.z + b.d + 1.6);
      }
    }
    expect(lots).toBeGreaterThan(200);
    expect(triangles).toBeLessThan(500000);
  } finally {
    lib.dispose();
  }
});

it('aligns all bridge crowns with walkable crossings over submerged beds', () => {
  const world = createWorldFromMission(mission, [{ role: 'spy' }]);
  for (const b of veniceBridges) {
    expect(getFloorZoneAt(world, b.x, b.z, 0)?.surface).toBe('concrete');
    expect(sampleTerrainHeight(mission, b.x, b.z, 'actor')).toBeCloseTo(b.crown);
    expect(sampleTerrainHeight(mission, b.x, b.z, 'ground')).toBeLessThan(0);
  }
});

it('shows flooding and exposes the quay at the same beats as the playable routes', () => {
  const world = createWorldFromMission(mission, [{ role: 'spy' }]);
  const lib = createMaterialLibrary(1),
    root = new THREE.Group();
  try {
    const sync = buildTide(lib, root, world, lib.color('#ffffff'));
    const foot = { canSwim: false, canOpenUnlockedDoors: true, role: 'spy' as const };
    const study = mission.interactables.find((i) => i.id === 'case_venice')!.pos;
    for (const zone of mission.dropZones!.slice(1)) {
      expect(findMultiFloorPath(world, zone.pos, 0, study, 0, foot), zone.label).not.toBeNull();
    }
    for (const [sec, count] of [
      [0, 0],
      [150, 3],
      [420, 5],
      [1020, 6],
    ] as const) {
      world.simTimeSec = sec;
      stepWorld(world);
      sync(world, sec);
      expect(root.children.filter((child) => child.visible)).toHaveLength(count);
    }
    expect(findMultiFloorPath(world, study, 0, mission.extractionPoint.pos, 0, foot)).not.toBeNull();
  } finally {
    lib.dispose();
  }
});

it('connects East Calle to San Marco, the quay and Santa Margherita on foot', () => {
  const world = createWorldFromMission(mission, [{ role: 'spy' }]);
  const foot = { canSwim: false, canOpenUnlockedDoors: true, role: 'spy' as const };
  const piazza = mission.initialMarkers.find((m) => m.id === 'piazza_san_marco')!.pos;
  const campo = mission.initialMarkers.find((m) => m.id === 'campo_margherita')!.pos;
  const quay = { x: 565, y: 0, z: 49 };
  const east = mission.dropZones!.find((z) => z.code === 'B')!.pos;
  for (const [from, to] of [
    [east, piazza],
    [piazza, quay],
    [piazza, campo],
  ] as const) {
    expect(findMultiFloorPath(world, from, 0, to, 0, foot)).not.toBeNull();
  }
});

it('keeps landmark exteriors finite, bounded and aligned with the closed street walls', () => {
  const lib = createMaterialLibrary(1);
  const stone = lib.color('#ffffff');
  try {
    for (const key of Object.keys(monuments) as Monument[]) {
      const group = buildMonument(lib, { stone, tile: stone }, key);
      const bounds = new THREE.Box3().setFromObject(group, true);
      const walls = mission.walls.filter((w) => w.buildingId === 'venice_' + key);
      const x = walls.flatMap((w) => [w.x1, w.x2]),
        z = walls.flatMap((w) => [w.z1, w.z2]);
      expect(group.children.length).toBeLessThanOrEqual(2);
      expect(bounds.min.y, key).toBeCloseTo(0);
      expect(bounds.max.y, key).toBeGreaterThanOrEqual(monuments[key][5]);
      expect(
        Math.max(
          Math.abs(bounds.min.x - Math.min(...x)),
          Math.abs(bounds.max.x - Math.max(...x)),
          Math.abs(bounds.min.z - Math.min(...z)),
          Math.abs(bounds.max.z - Math.max(...z)),
        ),
        key,
      ).toBeLessThan(2.6);
    }
  } finally {
    lib.dispose();
  }
});
