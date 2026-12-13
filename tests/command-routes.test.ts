import { describe, expect, it } from 'vitest';
import { createWorldFromMission, stepWorld } from '../src/sim/engine';
import {
  cancelOperativeCommand, cancelSyncAction, issueGroupMoveCommand, issueOperativeCommand,
  releaseSingleSync, selectOperatives, stageSyncAction, toggleStanceForSelected,
} from '../src/sim/squad';
import { TEST_COMPOUND } from './fixtures/testCompound';

const move = (east: number, south: number, moveMode: 'walk' | 'run' = 'walk') => ({
  type: 'move', floor: 0, pos: { x: east, y: 0, z: south }, moveMode,
} as const);

const deploy = () => {
  const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }, { role: 'medic' }]);
  const lead = world.operatives[0]!;
  const peer = world.operatives[1]!;
  lead.pos = { x: 6, y: 0, z: 42 };
  peer.pos = { x: 5, y: 0, z: 44 };
  return { world, lead, peer };
};

describe('Field orders', () => {
  it('honours a short step, an exact corner and the pace assigned to each leg', () => {
    const { world, lead } = deploy();
    expect(issueOperativeCommand(world, lead, move(6.14, 42))).toBe(true);
    for (let tick = 0; tick < 12; tick++) stepWorld(world);
    expect(lead.pos.x).toBeCloseTo(6.14, 4);
    const corner = move(9, 42);
    const last = move(9, 38, 'run');
    issueOperativeCommand(world, lead, corner);
    stepWorld(world);
    expect(issueOperativeCommand(world, lead, last, 'append')).toBe(true);
    expect(lead.path.some((node) => node.waypoint && node.x === 9 && node.z === 42)).toBe(true);
    let passedCorner = false;
    for (let tick = 0; tick < 180 && lead.pendingCommand; tick++) {
      stepWorld(world);
      if (!passedCorner) {
        expect(lead.moveMode).toBe('walk');
        if (lead.pos.x === 9 && lead.pos.z === 42) passedCorner = true;
      }
    }
    expect(passedCorner).toBe(true);
    expect(lead.moveMode).toBe('run');
    expect(lead.pos).toEqual(last.pos);
    expect(lead.pendingCommand).toBeNull();
  });

  it('rejects an impossible route without destroying accepted orders and stops immediately', () => {
    const { world, lead } = deploy();
    const original = move(10, 42);
    issueOperativeCommand(world, lead, original);
    const previous = structuredClone(lead.path);
    expect(issueOperativeCommand(world, lead, move(-50, -40, 'run'))).toBe(false);
    expect(issueOperativeCommand(world, lead, move(-50, -40), 'append')).toBe(false);
    expect(lead.path).toEqual(previous);
    expect(lead.pendingCommand).toEqual(original);
    issueOperativeCommand(world, lead, move(10, 39), 'append');
    cancelOperativeCommand(lead);
    stepWorld(world);
    expect(lead.pos).toEqual({ x: 6, y: 0, z: 42 });
    expect(lead.path).toEqual([]);
  });

  it('holds staged moves until joined, released or cancelled', () => {
    const { world, lead, peer } = deploy();
    expect(stageSyncAction(world, lead.id, move(9, 42))).toBe(true);
    for (let tick = 0; tick < 12; tick++) stepWorld(world);
    expect(lead.pos.x).toBe(6);
    expect(stageSyncAction(world, peer.id, move(-50, 42))).toBe(false);
    expect(world.syncPlan?.slots).toHaveLength(1);
    expect(releaseSingleSync(world)).toBe(true);
    for (let tick = 0; tick < 12; tick++) stepWorld(world);
    expect(lead.pos.x).toBeGreaterThan(6);
    issueGroupMoveCommand(world, [lead.id, peer.id], move(9, 40).pos, 0, 'run', 'stage');
    expect(world.syncPlan?.slots).toHaveLength(2);
    stepWorld(world);
    expect(world.syncPlan).toBeNull();
    expect(peer.pendingCommand?.type).toBe('move');
    expect(lead.pendingCommand?.type).toBe('move');
    stageSyncAction(world, lead.id, move(11, 43));
    cancelSyncAction(world);
    expect(lead.path).toEqual([]);
    expect(peer.path.length).toBeGreaterThan(0);
  });

  it('does not lose the selection or lock a group prone because one member cannot change stance', () => {
    const { world, lead, peer } = deploy();
    selectOperatives(world, [lead.id, peer.id]);
    peer.carryingBodyId = 'load';
    toggleStanceForSelected(world);
    expect(lead.stance).toBe('prone');
    toggleStanceForSelected(world);
    expect(lead.stance).toBe('standing');
    peer.extracted = true;
    selectOperatives(world, [peer.id]);
    expect(lead.selected).toBe(true);
  });
});
