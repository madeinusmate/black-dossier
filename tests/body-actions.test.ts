import { describe, expect, it } from 'vitest';
import { createCheckpoint, createWorldFromMission, restoreCheckpoint, stepWorld } from '../src/sim/engine';
import { cancelOperativeCommand, issueOperativeCommand } from '../src/sim/squad';
import { TEST_COMPOUND } from './fixtures/testCompound';

const setup = () => {
  const world = createWorldFromMission(TEST_COMPOUND, [{ role: 'green_beret' }, { role: 'medic' }]);
  const op = world.operatives[0]!;
  const body = world.enemies[0]!;
  body.bodyState = 'unconscious';
  body.recoveryTimer = 60;
  body.floor = op.floor;
  body.pos = { ...op.pos, x: op.pos.x + 1 };
  const pickup = { type: 'carry_body', targetEnemyId: body.id } as const;
  const advance = (ticks: number) => {
    for (let tick = 0; tick < ticks; tick++) stepWorld(world);
  };
  return { world, op, body, pickup, advance };
};

describe('Body handling', () => {
  it('keeps ownership atomic through pickup, cancellation and a precise drop', () => {
    const { world, op, body, pickup, advance } = setup();
    expect(issueOperativeCommand(world, op, pickup)).toBe(true);
    advance(12);
    expect(op.activeAction?.bodyOrder).toEqual(pickup);
    expect(body.carriedByOperativeId).toBeNull();
    expect(issueOperativeCommand(world, world.operatives[1]!, pickup)).toBe(false);
    cancelOperativeCommand(op);
    advance(30);
    expect(op.carryingBodyId).toBeNull();
    issueOperativeCommand(world, op, pickup);
    advance(34);
    expect(body.carriedByOperativeId).toBe(op.id);
    expect(op.carryingBodyId).toBe(body.id);
    const pos = { ...op.pos, x: op.pos.x + 0.85 };
    const drop = { type: 'drop_body', pos, floor: op.floor } as const;
    issueOperativeCommand(world, op, drop);
    advance(10);
    cancelOperativeCommand(op);
    expect(body.carriedByOperativeId).toBe(op.id);
    issueOperativeCommand(world, op, drop);
    advance(25);
    expect(op.carryingBodyId).toBeNull();
    expect(body.carriedByOperativeId).toBeNull();
    expect(body.pos).toEqual(pos);
  });

  it('restores a mid-lift checkpoint and checks capacity again on completion', () => {
    const { world, op, pickup, advance } = setup();
    issueOperativeCommand(world, op, pickup);
    advance(15);
    world.checkpoint = createCheckpoint(world, 'Mid-lift');
    cancelOperativeCommand(op);
    expect(restoreCheckpoint(world)).toBe(true);
    advance(18);
    const carrier = world.operatives[0]!;
    const body = world.enemies[0]!;
    const spot = world.interactables.find((item) => item.type === 'hiding_spot')!;
    spot.pos = { ...carrier.pos, x: carrier.pos.x + 1 };
    spot.floor = carrier.floor;
    spot.capacity = 1;
    const hide = { type: 'hide_body', interactableId: spot.id } as const;
    expect(issueOperativeCommand(world, carrier, hide)).toBe(true);
    advance(10);
    spot.hiddenBodyIds.push('occupied');
    advance(24);
    expect(body.carriedByOperativeId).toBe(carrier.id);
    expect(spot.hiddenBodyIds).toEqual(['occupied']);
    spot.hiddenBodyIds.pop();
    issueOperativeCommand(world, carrier, hide);
    advance(34);
    expect(spot.hiddenBodyIds).toEqual([body.id]);
    expect(body.hiddenInId).toBe(spot.id);
    expect(carrier.carryingBodyId).toBeNull();
    expect(issueOperativeCommand(world, carrier, pickup)).toBe(false);
  });

  it('aborts if a target recovers before the lift finishes', () => {
    const { world, op, body, pickup, advance } = setup();
    body.recoveryTimer = 0.15;
    issueOperativeCommand(world, op, pickup);
    advance(34);
    expect(op.carryingBodyId).toBeNull();
    expect(body.carriedByOperativeId).toBeNull();
    expect(body.bodyState).toBe('alive');
  });
});
