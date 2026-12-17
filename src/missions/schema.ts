import type { MissionDefinition } from '../sim/types';

export const SUPPORTED_MISSION_SCHEMA_VERSION = 1;

export interface MissionValidationResult {
  valid: boolean;
  errors: string[];
}

export const validateMissionDefinition = (mission: unknown): MissionValidationResult => {
  const errors: string[] = [];
  if (!mission || typeof mission !== 'object') {
    return { valid: false, errors: ['Mission definition must be an object'] };
  }

  const m = mission as Partial<MissionDefinition>;
  if (m.schemaVersion !== SUPPORTED_MISSION_SCHEMA_VERSION) {
    errors.push(`Unsupported mission schemaVersion: ${String(m.schemaVersion)}`);
  }
  if (!m.id || typeof m.id !== 'string') errors.push('Missing mission id');
  if (!m.title || typeof m.title !== 'string') errors.push('Missing mission title');
  if (typeof m.mapWidth !== 'number' || m.mapWidth < 20) errors.push('Invalid mapWidth');
  if (typeof m.mapDepth !== 'number' || m.mapDepth < 20) errors.push('Invalid mapDepth');
  if (!m.insertionPoint || !m.extractionPoint) errors.push('Missing insertionPoint or extractionPoint');
  if (!Array.isArray(m.floorZones) || m.floorZones.length === 0) errors.push('Missing floorZones');
  if (!Array.isArray(m.enemies) || m.enemies.length === 0) errors.push('Missing enemies');
  if (!Array.isArray(m.objectives) || m.objectives.length < 2) {
    errors.push('Mission must define at least two objectives including extraction');
  }

  if (Array.isArray(m.objectives)) {
    const objIds = new Set(m.objectives.map((o) => o.id));
    const hasPrimary = m.objectives.some((o) => o.kind === 'primary' && o.type !== 'extract');
    const hasExtract = m.objectives.some((o) => o.kind === 'primary' && o.type === 'extract');
    if (!hasPrimary) errors.push('Mission must include at least one non-extract primary objective');
    if (!hasExtract) errors.push('Mission must include an extraction primary objective');

    for (const obj of m.objectives) {
      for (const dep of obj.dependencies) {
        if (!objIds.has(dep)) {
          errors.push(`Objective ${obj.id} depends on missing objective ${dep}`);
        }
      }
    }
  }

  if (m.scoring) {
    const sum =
      m.scoring.stealth +
      m.scoring.objectives +
      m.scoring.casualties +
      m.scoring.time +
      m.scoring.evidence +
      m.scoring.intelligence;
    if (sum <= 0) errors.push('Scoring weights must sum to > 0');
    if (
      m.scoring.bronzeThreshold >= m.scoring.silverThreshold ||
      m.scoring.silverThreshold >= m.scoring.goldThreshold
    ) {
      errors.push('Medal thresholds must satisfy bronze < silver < gold');
    }
  } else {
    errors.push('Missing scoring configuration');
  }

  if (!m.art || typeof m.art.illustration !== 'string' || !m.art.illustration.startsWith('assets/')) {
    errors.push('Mission art.illustration must reference a bundled asset path');
  }

  if (!Array.isArray(m.props)) {
    errors.push('Mission props must be an array');
  } else if (typeof m.mapWidth === 'number' && typeof m.mapDepth === 'number') {
    const seen = new Set<string>();
    for (const p of m.props) {
      if (seen.has(p.id)) errors.push(`Duplicate prop id ${p.id}`);
      seen.add(p.id);
      if (p.x < 0 || p.z < 0 || p.x > m.mapWidth || p.z > m.mapDepth) {
        errors.push(`Prop ${p.id} lies outside the map bounds`);
      }
      if (!(p.scale > 0)) errors.push(`Prop ${p.id} has a non-positive scale`);
    }
  }

  if (m.architecture && typeof m.mapWidth === 'number' && typeof m.mapDepth === 'number') {
    const seen = new Set<string>();
    for (const piece of m.architecture) {
      if (seen.has(piece.id)) errors.push(`Duplicate architecture id ${piece.id}`);
      seen.add(piece.id);
      if (piece.x < 0 || piece.z < 0 || piece.x > m.mapWidth || piece.z > m.mapDepth) {
        errors.push(`Architecture ${piece.id} lies outside the map bounds`);
      }
    }
  }

  if (!Array.isArray(m.groundPaint)) {
    errors.push('Mission groundPaint must be an array');
  }

  if (m.clock) {
    const beatIds = new Set<string>();
    for (const beat of m.clock.beats) {
      if (beatIds.has(beat.id)) errors.push(`Duplicate clock beat ${beat.id}`);
      beatIds.add(beat.id);
      if (!(beat.atSec >= 0)) errors.push(`Clock beat ${beat.id} has a negative time`);
    }
    if (Array.isArray(m.objectives)) {
      for (const obj of m.objectives) {
        if (obj.condition.kind === 'clock_reached' && !beatIds.has(obj.condition.beatId)) {
          errors.push(`Objective ${obj.id} waits for missing clock beat ${obj.condition.beatId}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
};
