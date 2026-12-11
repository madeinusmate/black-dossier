import { clamp } from './math';
import type { MedalTier, MissionResult, ScoreCategoryDetail, WorldState } from './types';

export const computeMissionResult = (world: WorldState): MissionResult => {
  const weights = world.missionDef.scoring;
  const success = world.status === 'victory';

  const operativesDeployed = world.operatives.length;
  const operativesKilled = world.operatives.filter((o) => !o.alive).length;
  const operativesExtracted = world.operatives.filter((o) => o.alive && o.extracted).length;

  const primaryObjs = world.objectives.filter((o) => o.kind === 'primary');
  const secondaryObjs = world.objectives.filter((o) => o.kind === 'secondary');
  const primaryCompleted = primaryObjs.filter((o) => o.status === 'completed').length;
  const secondaryCompleted = secondaryObjs.filter((o) => o.status === 'completed').length;

  // Evidence left unhidden: unhidden downed bodies + active blood/damaged infra evidence
  const unhiddenBodies = world.enemies.filter(
    (e) => e.bodyState !== 'alive' && !e.hiddenInId,
  ).length;
  const activeEvidence = world.evidence.filter(
    (e) => !e.cleaned && e.type !== 'footprint',
  ).length;
  const evidenceLeft = unhiddenBodies + activeEvidence;
  const evidenceUndiscovered = world.evidence.filter(
    (e) => !e.cleaned && e.discoveredByIds.length === 0,
  ).length;

  const intelTotal = Math.max(1, world.stats.intelTotal);
  const intelRecovered = world.stats.intelRecoveredIds.length;

  // 1. Stealth (0-100): Undetected completion receives strong reward; detections reduce but don't auto-zero
  let stealthRaw = 100;
  stealthRaw -= world.stats.detections * 16;
  stealthRaw -= world.stats.alarmsTriggered * 26;
  stealthRaw = clamp(Math.round(stealthRaw), 10, 100);
  const stealthNote =
    world.stats.detections === 0 && world.stats.alarmsTriggered === 0
      ? 'Ghost infiltration — zero detections'
      : `${world.stats.detections} detection(s), ${world.stats.alarmsTriggered} alarm(s)`;

  // 2. Objectives (0-100): Primary completion + Secondary bonus
  const primaryRatio = primaryObjs.length > 0 ? primaryCompleted / primaryObjs.length : 1;
  const secondaryRatio = secondaryObjs.length > 0 ? secondaryCompleted / secondaryObjs.length : 1;
  const objectivesRaw = clamp(Math.round(primaryRatio * 70 + secondaryRatio * 30), 0, 100);
  const objectivesNote = `${primaryCompleted}/${primaryObjs.length} primary, ${secondaryCompleted}/${secondaryObjs.length} optional`;

  // 3. Casualties (0-100): Operative deaths carry heavy penalty; extraction rewarded (PRD 15.2)
  let casualtiesRaw = 100 - operativesKilled * 40;
  if (success && operativesExtracted === operativesDeployed) {
    casualtiesRaw = Math.min(100, casualtiesRaw + 5);
  }
  casualtiesRaw = clamp(Math.round(casualtiesRaw), 0, 100);
  const casualtiesNote =
    operativesKilled === 0
      ? `Zero squad casualties (${operativesExtracted}/${operativesDeployed} extracted)`
      : `${operativesKilled} operative(s) KIA`;

  // 4. Time (0-100): Scaled against mission par time
  const par = Math.max(60, weights.parTimeSec);
  const ratio = world.simTimeSec / par;
  const timeRaw =
    ratio <= 1.0
      ? 100
      : clamp(Math.round(100 - (ratio - 1.0) * 45), 25, 100);
  const timeNote = `${Math.round(world.simTimeSec)}s vs ${par}s par`;

  // 5. Evidence (0-100): Reward hiding bodies and cleaning traces
  const evidenceRaw = clamp(Math.round(100 - unhiddenBodies * 12 - activeEvidence * 8), 15, 100);
  const evidenceNote =
    evidenceLeft === 0
      ? 'Clean sweep — no unhidden traces'
      : `${unhiddenBodies} unhidden body(ies), ${activeEvidence} trace(s)`;

  // 6. Intelligence (0-100): Intel docs + recon/comms coverage
  const intelRaw = clamp(Math.round((intelRecovered / intelTotal) * 100), 0, 100);
  const intelligenceNote = `${intelRecovered}/${intelTotal} intelligence assets secured`;

  const makeDetail = (raw: number, weight: number, note: string): ScoreCategoryDetail => ({
    raw,
    weight,
    weighted: Math.round((raw * weight) / 100 * 10),
    note,
  });

  const weightSum =
    weights.stealth +
    weights.objectives +
    weights.casualties +
    weights.time +
    weights.evidence +
    weights.intelligence;
  const norm = weightSum > 0 ? 100 / weightSum : 1;

  const categories = {
    stealth: makeDetail(stealthRaw, Math.round(weights.stealth * norm), stealthNote),
    objectives: makeDetail(objectivesRaw, Math.round(weights.objectives * norm), objectivesNote),
    casualties: makeDetail(casualtiesRaw, Math.round(weights.casualties * norm), casualtiesNote),
    time: makeDetail(timeRaw, Math.round(weights.time * norm), timeNote),
    evidence: makeDetail(evidenceRaw, Math.round(weights.evidence * norm), evidenceNote),
    intelligence: makeDetail(intelRaw, Math.round(weights.intelligence * norm), intelligenceNote),
  };

  const totalScore = success
    ? clamp(
        categories.stealth.weighted +
          categories.objectives.weighted +
          categories.casualties.weighted +
          categories.time.weighted +
          categories.evidence.weighted +
          categories.intelligence.weighted,
        0,
        1000,
      )
    : 0;

  let medal: MedalTier = 'none';
  if (success) {
    if (totalScore >= weights.goldThreshold) medal = 'gold';
    else if (totalScore >= weights.silverThreshold) medal = 'silver';
    else if (totalScore >= weights.bronzeThreshold) medal = 'bronze';
  }

  return {
    missionId: world.missionId,
    success,
    failureReason: world.failureReason,
    totalScore,
    medal,
    categories,
    stats: {
      durationSec: Math.round(world.simTimeSec),
      detections: world.stats.detections,
      alarmsTriggered: world.stats.alarmsTriggered,
      operativesDeployed,
      operativesExtracted,
      operativesKilled,
      enemiesKilled: world.stats.enemiesKilled,
      enemiesKnockedOut: world.stats.enemiesKnockedOut,
      evidenceUndiscovered,
      evidenceLeft,
      intelRecovered,
      intelTotal,
      primaryCompleted,
      primaryTotal: primaryObjs.length,
      secondaryCompleted,
      secondaryTotal: secondaryObjs.length,
    },
  };
};
