import { expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS } from '../src/missions';
import { architectureById } from '../src/render/architecture/catalog';
import { isPointWalkableOnFloor } from '../src/sim/collision';
import { createWorldFromMission } from '../src/sim/engine';
import { computeGroupDestinationOffsets } from '../src/sim/navigation';

it('places every study once, with clearance for buildings, other studies and team arrivals', () => {
  const used = new Set<string>();
  for (const m of CAMPAIGN_MISSIONS) {
    const occupied = m.buildings.map(({ x, z, w, d, id }) => ({ x, z, w, d, id }));
    const patrolPoints = m.enemies.flatMap((enemy) => [enemy.pos, ...enemy.patrolRoute]);
    for (const p of m.architecture ?? []) {
      const key = m.codeName + ' ' + p.id;
      expect(used.has(p.elementId), key).toBe(false);
      used.add(p.elementId);
      const footprint = architectureById.get(p.elementId)!.footprint;
      const cos = Math.abs(Math.cos(p.rotation));
      const sin = Math.abs(Math.sin(p.rotation));
      const w = footprint.w * cos + footprint.d * sin;
      const d = footprint.d * cos + footprint.w * sin;
      const x = p.x - w / 2;
      const z = p.z - d / 2;
      expect(Math.min(x, z, m.mapWidth - x - w, m.mapDepth - z - d), key).toBeGreaterThan(0);
      const overlap = occupied.filter((b) => x < b.x + b.w && z < b.z + b.d && x + w > b.x && z + d > b.z);
      expect(overlap.map((b) => b.id), key).toEqual([]);
      const blocked = patrolPoints.filter((point) =>
        point.x > x && point.x < x + w && point.z > z && point.z < z + d);
      expect(blocked, key).toEqual([]);
      occupied.push({ x, z, w, d, id: p.id });
      for (const arrival of [...m.dropZones!, m.extractionPoint]) {
        const dx = Math.max(0, Math.abs(arrival.pos.x - p.x) - w / 2);
        const dz = Math.max(0, Math.abs(arrival.pos.z - p.z) - d / 2);
        expect(Math.hypot(dx, dz), key).toBeGreaterThan(6);
      }
    }
  }
  expect(used).toEqual(new Set(architectureById.keys()));
});

it('keeps a primary encounter central and every full drop formation walkable', () => {
  for (const m of CAMPAIGN_MISSIONS) {
    const central = m.objectives.some((o) => o.kind === 'primary' && o.type !== 'extract' && o.targetPos &&
      Math.abs(o.targetPos.x - m.mapWidth / 2) <= m.mapWidth * 0.12 &&
      Math.abs(o.targetPos.z - m.mapDepth / 2) <= m.mapDepth * 0.1);
    expect(central, m.codeName).toBe(true);
    const world = createWorldFromMission(m, m.recommendedRoles.map((role) => ({ role })));
    for (const zone of m.dropZones!) {
      const marine = zone.allowedRoles?.length === 1 && zone.allowedRoles[0] === 'marine';
      for (const { dx, dz } of computeGroupDestinationOffsets(zone.capacity, 1.3)) {
        expect(isPointWalkableOnFloor(world, zone.pos.x + dx, zone.pos.z + dz, zone.floor, marine),
          m.codeName + ' ' + zone.code).toBe(true);
      }
    }
  }
});
