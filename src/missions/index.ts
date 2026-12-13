import type { MissionDefinition } from '../sim/types';
import { MISSION_1_BERLIN } from './mission1Berlin';
import { MISSION_2_HONG_KONG } from './mission2HongKong';
import { MISSION_3_ARCTIC } from './mission3Arctic';
import { validateMissionDefinition } from './schema';

const isMission = (value: unknown): value is MissionDefinition => {
  if (!value || typeof value !== 'object') return false;
  const mission = value as Partial<MissionDefinition>;
  return mission.schemaVersion === 1 && typeof mission.id === 'string' && typeof mission.index === 'number';
};

/** Dated operations dropped in by the chapter files. Each file exports one mission. */
const chapterMissions = Object.values(import.meta.glob('./chapters/*.ts', { eager: true })).flatMap((mod) =>
  Object.values(mod as Record<string, unknown>).filter(isMission),
);

export const CAMPAIGN_MISSIONS: MissionDefinition[] = [MISSION_1_BERLIN, MISSION_2_HONG_KONG, MISSION_3_ARCTIC, ...chapterMissions].sort(
  (a, b) => a.index - b.index,
);

export const getMissionById = (id: string): MissionDefinition | undefined => CAMPAIGN_MISSIONS.find((m) => m.id === id);

export const validateAllCampaignMissions = (): Array<{ id: string; errors: string[] }> =>
  CAMPAIGN_MISSIONS.map((m) => ({
    id: m.id,
    errors: validateMissionDefinition(m).errors,
  })).filter((r) => r.errors.length > 0);
