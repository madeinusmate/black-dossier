import { dist2D, floorToY } from './math';
import type {
  EnemyState,
  EvidenceEntity,
  EvidenceType,
  FloorId,
  TakedownMethod,
  Vec3,
  WorldState,
} from './types';

export const RECOVERY_DURATION_BY_METHOD: Record<Exclude<TakedownMethod, null>, number> = {
  choke: 75,
  blunt: 55,
  trap: 65,
  sedative: 195,
  lethal: Infinity,
};

export const spawnEvidence = (
  world: WorldState,
  type: EvidenceType,
  pos: Vec3,
  floor: FloorId,
): EvidenceEntity => {
  // Prevent stacking identical footprints within 0.75m
  if (type === 'footprint') {
    for (let i = world.evidence.length - 1; i >= Math.max(0, world.evidence.length - 18); i--) {
      const existing = world.evidence[i];
      if (
        existing &&
        existing.type === 'footprint' &&
        existing.floor === floor &&
        !existing.cleaned &&
        dist2D(existing.pos.x, existing.pos.z, pos.x, pos.z) < 0.85
      ) {
        return existing;
      }
    }
  }

  const lifetimeSec =
    type === 'footprint' ? 38 : type === 'blood' ? 600 : 1200;
  const discoverRadius =
    type === 'footprint' ? 5.0 : type === 'blood' ? 8.5 : 10.0;
  const suspicionImpact =
    type === 'footprint' ? 24 : type === 'blood' ? 58 : 48;

  const ev: EvidenceEntity = {
    id: `ev_${world.nextEntitySeq++}`,
    type,
    pos: { x: pos.x, y: floorToY(floor), z: pos.z },
    floor,
    createdTick: world.tick,
    lifetimeTicks: Math.round(lifetimeSec * 30),
    discoverRadius,
    suspicionImpact,
    discoveredByIds: [],
    cleanable: type === 'blood' || type === 'footprint',
    cleaned: false,
  };
  world.evidence.push(ev);

  // Cap max active evidence to keep memory bounded
  if (world.evidence.length > 140) {
    const idx = world.evidence.findIndex((e) => e.type === 'footprint' || e.cleaned);
    if (idx >= 0) {
      world.evidence.splice(idx, 1);
    }
  }

  return ev;
};

export const cleanEvidence = (world: WorldState, evidenceId: string): boolean => {
  const ev = world.evidence.find((e) => e.id === evidenceId);
  if (!ev || ev.cleaned || !ev.cleanable) return false;
  ev.cleaned = true;
  return true;
};

export const applyTakedownToEnemy = (
  world: WorldState,
  enemy: EnemyState,
  method: Exclude<TakedownMethod, null>,
): void => {
  if (enemy.bodyState === 'dead') return;
  enemy.takedownMethod = method;
  enemy.path = [];
  enemy.pathIndex = 0;
  enemy.combatTargetId = null;
  enemy.radioChannelTimer = 0;

  if (method === 'lethal') {
    enemy.hp = 0;
    enemy.bodyState = 'dead';
    enemy.recoveryTimer = Infinity;
    world.stats.enemiesKilled += 1;
    spawnEvidence(world, 'blood', enemy.pos, enemy.floor);
    world.events.push({
      type: 'death',
      pos: enemy.pos,
      floor: enemy.floor,
      entityId: enemy.id,
      text: `${enemy.name} eliminated`,
    });
  } else {
    enemy.bodyState = 'unconscious';
    enemy.recoveryTimer = RECOVERY_DURATION_BY_METHOD[method];
    enemy.suspicion = 0;
    enemy.alertState = 'unaware';
    enemy.alertReason = 'incapacitated';
    world.stats.enemiesKnockedOut += 1;
    world.events.push({
      type: 'takedown',
      pos: enemy.pos,
      floor: enemy.floor,
      entityId: enemy.id,
      text: `${enemy.name} subdued (${method})`,
    });
  }
};

export const updateEvidenceAndBodies = (world: WorldState, dt: number): void => {
  // Decay footprints & prune cleaned evidence
  for (let i = world.evidence.length - 1; i >= 0; i--) {
    const ev = world.evidence[i];
    if (!ev) continue;
    if (ev.cleaned || world.tick - ev.createdTick > ev.lifetimeTicks) {
      world.evidence.splice(i, 1);
    }
  }

  // Update unconscious enemy recovery timers (PRD 9.7)
  for (let i = 0; i < world.enemies.length; i++) {
    const enemy = world.enemies[i];
    if (!enemy || enemy.bodyState !== 'unconscious') continue;
    // Hidden or restrained enemies cannot recover on their own
    if (enemy.restrained || enemy.hiddenInId || enemy.carriedByOperativeId) continue;

    enemy.recoveryTimer -= dt;
    if (enemy.recoveryTimer <= 0) {
      enemy.bodyState = 'alive';
      enemy.hp = Math.max(25, Math.round(enemy.maxHp * 0.5));
      enemy.suspicion = 72;
      enemy.alertState = 'searching';
      enemy.alertReason = 'recovered from unconsciousness';
      enemy.lastTransitionTick = world.tick;
      enemy.searchTimer = 18;
      enemy.knownThreatPos = { ...enemy.pos };
      enemy.knownThreatFloor = enemy.floor;
      enemy.knownThreatExpiryTick = world.tick + 30 * 20;
      world.events.push({
        type: 'alert_change',
        pos: enemy.pos,
        floor: enemy.floor,
        alertState: 'searching',
        entityId: enemy.id,
        text: `${enemy.name} regained consciousness!`,
      });
    }
  }
};
