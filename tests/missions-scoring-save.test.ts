import { describe, expect, it } from 'vitest';
import { CAMPAIGN_MISSIONS, validateAllCampaignMissions } from '../src/missions';
import {
  SAVE_SCHEMA_VERSION,
  applyMissionResultToSave,
  createDefaultSaveData,
  validateAndMigrateSaveData,
} from '../src/persistence/saveStore';
import {
  createCheckpoint,
  createWorldFromMission,
  restoreCheckpoint,
  stepWorld,
} from '../src/sim/engine';
import { areAllNonExtractPrimaryObjectivesComplete } from '../src/sim/objectives';
import { computeMissionResult } from '../src/sim/scoring';
import { issueOperativeCommand } from '../src/sim/squad';
import { SIM_FIXED_DT } from '../src/sim/types';

describe('Missions, Checkpoints, Scoring, Persistence & Automated Playtest (PRD 18.14–20.5)', () => {
  it('All 3 handcrafted campaign missions pass strict schema validation', () => {
    expect(CAMPAIGN_MISSIONS).toHaveLength(3);
    const errors = validateAllCampaignMissions();
    expect(errors).toEqual([]);
  });

  it('Extraction is strictly gated until primary objectives complete, and checkpoints restore full state', () => {
    const m1 = CAMPAIGN_MISSIONS[0]!;
    const world = createWorldFromMission(m1, [{ role: 'green_beret' }, { role: 'spy' }]);
    const op = world.operatives[0]!;

    // Attempt extraction prematurely -> blocked!
    op.pos = { ...m1.extractionPoint.pos };
    op.floor = m1.extractionPoint.floor;
    world.operatives[1]!.pos = { ...m1.extractionPoint.pos };
    world.operatives[1]!.floor = m1.extractionPoint.floor;
    stepWorld(world, SIM_FIXED_DT);
    expect(areAllNonExtractPrimaryObjectivesComplete(world)).toBe(false);
    expect(world.status).toBe('active');

    // Open a door & rescue Kestrel, save checkpoint, then mutate & restore
    const door = world.doors.find((d) => d.id === 'door_admin_front')!;
    door.state = 'open';
    const kestrel = world.interactables.find((it) => it.id === 'captive_kestrel')!;
    kestrel.state = 'rescued';
    stepWorld(world, SIM_FIXED_DT);
    world.checkpoint = createCheckpoint(world, 'Post-Kestrel Rescue');

    // Mutate state badly (kill operative, lock door)
    door.state = 'locked';
    op.alive = false;
    op.hp = 0;

    // Restore checkpoint -> consistent restoration of door, objective, and operative HP!
    expect(restoreCheckpoint(world)).toBe(true);
    expect(world.doors.find((d) => d.id === 'door_admin_front')!.state).toBe('open');
    expect(world.operatives[0]!.alive).toBe(true);
    expect(world.objectives.find((o) => o.id === 'obj_berlin_rescue')!.status).toBe('completed');
  });

  it('Automated headless playtest completes all 3 missions end-to-end and evaluates 6-category scoring', () => {
    for (const mission of CAMPAIGN_MISSIONS) {
      const world = createWorldFromMission(
        mission,
        mission.recommendedRoles.map((role) => ({ role })),
      );
      // Silence patrols to test pure objective graph -> extraction -> scoring flow
      world.enemies.forEach((e) => {
        e.bodyState = 'unconscious';
        e.restrained = true;
        e.hiddenInId = 'test_hidden';
      });

      // Satisfy every non-extract primary objective through authoritative simulation state
      for (const obj of world.objectives) {
        if (obj.kind !== 'primary' || obj.type === 'extract') continue;
        if (obj.condition.kind === 'interactable_state') {
          for (const id of obj.condition.entityIds) {
            const it = world.interactables.find((x) => x.id === id)!;
            it.state = obj.condition.requiredState;
          }
        }
      }
      stepWorld(world, SIM_FIXED_DT);
      expect(areAllNonExtractPrimaryObjectivesComplete(world)).toBe(true);

      // Move all operatives into extraction zone
      for (const op of world.operatives) {
        op.pos = { ...mission.extractionPoint.pos };
        op.floor = mission.extractionPoint.floor;
        issueOperativeCommand(world, op, { type: 'extract' });
      }
      for (let i = 0; i < 10; i++) stepWorld(world, SIM_FIXED_DT);

      expect(world.status).toBe('victory');
      const result = computeMissionResult(world);
      expect(result.success).toBe(true);
      expect(result.totalScore).toBeGreaterThanOrEqual(mission.scoring.bronzeThreshold);
      expect(['bronze', 'silver', 'gold']).toContain(result.medal);
    }
  });

  it('Save persistence validates untrusted input, migrates legacy v0, recovers corruption, and preserves personal best', () => {
    // Corrupted save data does not crash
    const corrupted = validateAndMigrateSaveData('not-valid-object');
    expect(corrupted.recovered).toBe(true);
    expect(corrupted.data.unlockedMissionIndex).toBe(3);

    // Legacy v0 migration
    const migrated = validateAndMigrateSaveData({
      schemaVersion: 0,
      unlockedMissionIndex: 2,
      missionRecords: {},
      unlockedArchiveIds: ['arch_berlin_1952'],
    });
    expect(migrated.migratedFrom).toBe(0);
    expect(migrated.data.unlockedMissionIndex).toBe(3);

    // Personal best vs recent attempt preservation
    let save = createDefaultSaveData('high');
    const m1 = CAMPAIGN_MISSIONS[0]!;
    const worldHigh = createWorldFromMission(m1, [{ role: 'green_beret' }]);
    worldHigh.status = 'victory';
    worldHigh.objectives.forEach((o) => {
      o.status = 'completed';
    });
    const highResult = computeMissionResult(worldHigh);
    save = applyMissionResultToSave(save, 1, highResult, m1.unlocksArchiveIds);
    expect(save.unlockedMissionIndex).toBe(3);
    expect(save.missionRecords[m1.id]!.bestScore).toBe(highResult.totalScore);

    // Replay with worse score (alarms + detections) does NOT overwrite best record!
    const worldLow = createWorldFromMission(m1, [{ role: 'green_beret' }]);
    worldLow.status = 'victory';
    worldLow.stats.detections = 5;
    worldLow.stats.alarmsTriggered = 2;
    const lowResult = computeMissionResult(worldLow);
    save = applyMissionResultToSave(save, 1, lowResult, m1.unlocksArchiveIds);
    expect(save.missionRecords[m1.id]!.bestScore).toBe(highResult.totalScore);
    expect(save.missionRecords[m1.id]!.recentResult?.totalScore).toBe(lowResult.totalScore);
    expect(save.missionRecords[m1.id]!.attempts).toHaveLength(2);
  });
});

describe('mixer settings persistence', () => {
  const defaults = createDefaultSaveData().settings.audio;
  const load = (audio: unknown, schemaVersion = 1) =>
    validateAndMigrateSaveData({ schemaVersion, missionRecords: {}, settings: { audio } }).data.settings.audio;

  it('keeps the schema and adds independent mixer defaults', () => {
    expect(SAVE_SCHEMA_VERSION).toBe(1);
    expect(defaults).toEqual({
      muted: false, masterVolume: 0.75, musicVolume: 0.6, sfxVolume: 0.85, ambienceVolume: 0.8, uiVolume: 0.75,
    });
  });

  it.each([0, 1])('inherits missing channels from a silent v%i effects slider', (version) => {
    expect(load({ sfxVolume: 0, musicVolume: 0 }, version)).toEqual({
      ...defaults, sfxVolume: 0, musicVolume: 0, ambienceVolume: 0, uiVolume: 0,
    });
  });

  it('preserves explicit overrides including zero', () => {
    expect(load({ sfxVolume: 0, uiVolume: 0.4 })).toMatchObject({ ambienceVolume: 0, uiVolume: 0.4 });
    expect(load({ sfxVolume: 0.4, ambienceVolume: 0 })).toMatchObject({ ambienceVolume: 0, uiVolume: 0.4 });
  });

  it('round-trips distinct levels with the rest of the settings', () => {
    const save = createDefaultSaveData('low');
    save.settings.audio = { muted: true, masterVolume: .15, musicVolume: .25, sfxVolume: .35, ambienceVolume: .45, uiVolume: .55 };
    const result = validateAndMigrateSaveData(JSON.parse(JSON.stringify(save)));
    expect(result).toMatchObject({ recovered: false, migratedFrom: null, data: { schemaVersion: 1, settings: save.settings } });
  });

  it('clamps finite values and ignores invalid ones', () => {
    expect(load({ masterVolume: 1.5, musicVolume: -.25, sfxVolume: 2, uiVolume: -.001 })).toEqual({
      muted: false, masterVolume: 1, musicVolume: 0, sfxVolume: 1, ambienceVolume: 1, uiVolume: 0,
    });
    expect(load({ masterVolume: NaN, musicVolume: Infinity, sfxVolume: -Infinity, ambienceVolume: NaN, uiVolume: '0.2' })).toEqual(defaults);
    expect(load({})).toEqual(defaults);
  });
});
