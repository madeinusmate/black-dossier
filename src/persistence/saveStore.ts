import type { AudioSettings } from '../audio/audioEngine';
import { CAMPAIGN_MISSIONS } from '../missions';
import type { GraphicsQuality } from '../render/capability';
import type { PixelArtMode } from '../render/pixelPipeline';
import type { MedalTier, MissionResult } from '../sim/types';

export const SAVE_SCHEMA_VERSION = 1;
/** The first operation is open. Later files unlock in campaign order. */
export const FIRST_MISSION_INDEX = 1;
const DB_NAME = 'black_dossier_campaign_db';
const STORE_NAME = 'campaign_state';
const RECORD_KEY = 'primary_save';
const LOCAL_FALLBACK_KEY = 'black_dossier_save_v1';

export interface UserSettings {
  audio: AudioSettings;
  graphicsQuality: GraphicsQuality;
  pixelArt: PixelArtMode;
  edgeScrolling: boolean;
  showVisionConesDefault: boolean;
  showDiagnostics: boolean;
}

export interface MissionRecord {
  missionId: string;
  completed: boolean;
  bestScore: number;
  bestMedal: MedalTier;
  bestTimeSec: number;
  bestResult: MissionResult | null;
  recentResult: MissionResult | null;
  attempts: Array<{
    timestamp: number;
    score: number;
    medal: MedalTier;
    durationSec: number;
    success: boolean;
  }>;
}

export interface CampaignSaveData {
  schemaVersion: number;
  updatedAt: number;
  unlockedMissionIndex: number;
  missionRecords: Record<string, MissionRecord>;
  unlockedArchiveIds: string[];
  settings: UserSettings;
}

export interface PersistenceLoadResult {
  data: CampaignSaveData;
  storageAvailable: boolean;
  recoveredFromCorruption: boolean;
  migratedFromVersion: number | null;
  warning: string | null;
}

export const createDefaultSettings = (recommendedQuality: GraphicsQuality = 'high'): UserSettings => ({
  audio: {
    muted: false,
    masterVolume: 0.75,
    musicVolume: 0.6,
    musicEnabled: true,
    sfxVolume: 0.85,
    ambienceVolume: 0.8,
    uiVolume: 0.75,
  },
  graphicsQuality: recommendedQuality,
  pixelArt: 'classic',
  edgeScrolling: true,
  showVisionConesDefault: true,
  showDiagnostics: false,
});

export const lastCampaignMissionIndex = (): number =>
  CAMPAIGN_MISSIONS.reduce((max, mission) => Math.max(max, mission.index), FIRST_MISSION_INDEX);

export const unlockedMissionIndexFromRecords = (records: Record<string, MissionRecord>): number => {
  const last = lastCampaignMissionIndex();
  let unlocked = FIRST_MISSION_INDEX;
  for (const mission of CAMPAIGN_MISSIONS) {
    if (!records[mission.id]?.completed) break;
    unlocked = Math.min(last, mission.index + 1);
  }
  return unlocked;
};

export const createDefaultSaveData = (recommendedQuality: GraphicsQuality = 'high'): CampaignSaveData => ({
  schemaVersion: SAVE_SCHEMA_VERSION,
  updatedAt: Date.now(),
  unlockedMissionIndex: FIRST_MISSION_INDEX,
  missionRecords: {},
  unlockedArchiveIds: ['arch_cold_war_overview'],
  settings: createDefaultSettings(recommendedQuality),
});

const readUnitVolume = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : null;

const readAudio = (raw: Partial<AudioSettings>, defaults: AudioSettings): AudioSettings => {
  const effects = readUnitVolume(raw.sfxVolume);
  return {
    muted: Boolean(raw.muted ?? defaults.muted),
    masterVolume: readUnitVolume(raw.masterVolume) ?? defaults.masterVolume,
    musicVolume: readUnitVolume(raw.musicVolume) ?? defaults.musicVolume,
    musicEnabled: typeof raw.musicEnabled === 'boolean' ? raw.musicEnabled : defaults.musicEnabled,
    sfxVolume: effects ?? defaults.sfxVolume,
    ambienceVolume: readUnitVolume(raw.ambienceVolume) ?? effects ?? defaults.ambienceVolume,
    uiVolume: readUnitVolume(raw.uiVolume) ?? effects ?? defaults.uiVolume,
  };
};

const readMissionRecords = (raw: unknown): Record<string, MissionRecord> => {
  const missionRecords: Record<string, MissionRecord> = {};
  if (!raw || typeof raw !== 'object') return missionRecords;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v && typeof v === 'object') {
      const rec = v as Partial<MissionRecord>;
      missionRecords[k] = {
        missionId: typeof rec.missionId === 'string' ? rec.missionId : k,
        completed: Boolean(rec.completed),
        bestScore: typeof rec.bestScore === 'number' ? rec.bestScore : 0,
        bestMedal:
          rec.bestMedal === 'bronze' || rec.bestMedal === 'silver' || rec.bestMedal === 'gold'
            ? rec.bestMedal
            : 'none',
        bestTimeSec: typeof rec.bestTimeSec === 'number' ? rec.bestTimeSec : 0,
        bestResult: rec.bestResult ?? null,
        recentResult: rec.recentResult ?? null,
        attempts: Array.isArray(rec.attempts) ? rec.attempts.slice(-5) : [],
      };
    }
  }
  return missionRecords;
};

export const validateAndMigrateSaveData = (
  raw: unknown,
  recommendedQuality: GraphicsQuality = 'high',
): { data: CampaignSaveData; recovered: boolean; migratedFrom: number | null } => {
  const defaults = createDefaultSaveData(recommendedQuality);
  if (!raw || typeof raw !== 'object') {
    return { data: defaults, recovered: true, migratedFrom: null };
  }

  const obj = raw as Record<string, unknown>;
  const version = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 0;
  const rawSettings = (obj.settings ?? {}) as Partial<UserSettings>;
  const audio = readAudio(rawSettings.audio ?? {}, defaults.settings.audio);

  if (version <= 0 || version > SAVE_SCHEMA_VERSION) {
    // Migrate legacy v0 if missionRecords exist, otherwise safe recovery
    if (version === 0 && obj.missionRecords && typeof obj.missionRecords === 'object') {
      const missionRecords = readMissionRecords(obj.missionRecords);
      const migrated: CampaignSaveData = {
        ...defaults,
        settings: { ...defaults.settings, audio },
        unlockedMissionIndex: unlockedMissionIndexFromRecords(missionRecords),
        missionRecords,
        unlockedArchiveIds: Array.isArray(obj.unlockedArchiveIds)
          ? (obj.unlockedArchiveIds.filter((x) => typeof x === 'string') as string[])
          : defaults.unlockedArchiveIds,
      };
      return { data: migrated, recovered: false, migratedFrom: 0 };
    }
    return { data: defaults, recovered: true, migratedFrom: null };
  }

  const missionRecords = readMissionRecords(obj.missionRecords);

  const merged: CampaignSaveData = {
    schemaVersion: SAVE_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
    unlockedMissionIndex: unlockedMissionIndexFromRecords(missionRecords),
    missionRecords,
    unlockedArchiveIds: Array.isArray(obj.unlockedArchiveIds)
      ? Array.from(
          new Set([
            'arch_cold_war_overview',
            ...(obj.unlockedArchiveIds.filter((x) => typeof x === 'string') as string[]),
          ]),
        )
      : defaults.unlockedArchiveIds,
    settings: {
      audio,
      graphicsQuality:
        rawSettings.graphicsQuality === 'low' ||
        rawSettings.graphicsQuality === 'medium' ||
        rawSettings.graphicsQuality === 'high'
          ? rawSettings.graphicsQuality
          : defaults.settings.graphicsQuality,
      pixelArt:
        rawSettings.pixelArt === 'off' || rawSettings.pixelArt === 'classic' || rawSettings.pixelArt === 'chunky'
          ? rawSettings.pixelArt
          : defaults.settings.pixelArt,
      edgeScrolling:
        typeof rawSettings.edgeScrolling === 'boolean'
          ? rawSettings.edgeScrolling
          : defaults.settings.edgeScrolling,
      showVisionConesDefault:
        typeof rawSettings.showVisionConesDefault === 'boolean'
          ? rawSettings.showVisionConesDefault
          : defaults.settings.showVisionConesDefault,
      showDiagnostics: Boolean(rawSettings.showDiagnostics),
    },
  };

  return { data: merged, recovered: false, migratedFrom: null };
};

export const applyMissionResultToSave = (
  save: CampaignSaveData,
  _missionIndex: number,
  result: MissionResult,
  unlocksArchiveIds: string[],
): CampaignSaveData => {
  const existing = save.missionRecords[result.missionId] ?? {
    missionId: result.missionId,
    completed: false,
    bestScore: 0,
    bestMedal: 'none' as MedalTier,
    bestTimeSec: 0,
    bestResult: null,
    recentResult: null,
    attempts: [],
  };

  const medalRank: Record<MedalTier, number> = { none: 0, bronze: 1, silver: 2, gold: 3 };
  const isNewBest =
    result.success &&
    (!existing.bestResult ||
      result.totalScore > existing.bestScore ||
      medalRank[result.medal] > medalRank[existing.bestMedal]);

  const updatedRecord: MissionRecord = {
    missionId: result.missionId,
    completed: existing.completed || result.success,
    bestScore: isNewBest ? result.totalScore : existing.bestScore,
    bestMedal: isNewBest ? result.medal : existing.bestMedal,
    bestTimeSec:
      result.success && (existing.bestTimeSec === 0 || result.stats.durationSec < existing.bestTimeSec)
        ? result.stats.durationSec
        : existing.bestTimeSec,
    bestResult: isNewBest ? result : existing.bestResult,
    recentResult: result,
    attempts: [
      ...existing.attempts,
      {
        timestamp: Date.now(),
        score: result.totalScore,
        medal: result.medal,
        durationSec: result.stats.durationSec,
        success: result.success,
      },
    ].slice(-5), // Bounded attempt history (PRD 5.4)
  };

  const missionRecords = {
    ...save.missionRecords,
    [result.missionId]: updatedRecord,
  };

  const unlockedArchives = result.success
    ? Array.from(new Set([...save.unlockedArchiveIds, ...unlocksArchiveIds]))
    : save.unlockedArchiveIds;

  return {
    ...save,
    updatedAt: Date.now(),
    unlockedMissionIndex: unlockedMissionIndexFromRecords(missionRecords),
    missionRecords,
    unlockedArchiveIds: unlockedArchives,
  };
};

const openIdb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });

export const loadCampaignSave = async (
  recommendedQuality: GraphicsQuality = 'high',
): Promise<PersistenceLoadResult> => {
  // Try IndexedDB first, fallback to localStorage
  try {
    const db = await openIdb();
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(RECORD_KEY);
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();

    if (raw === undefined) {
      return {
        data: createDefaultSaveData(recommendedQuality),
        storageAvailable: true,
        recoveredFromCorruption: false,
        migratedFromVersion: null,
        warning: null,
      };
    }

    const res = validateAndMigrateSaveData(raw, recommendedQuality);
    return {
      data: res.data,
      storageAvailable: true,
      recoveredFromCorruption: res.recovered,
      migratedFromVersion: res.migratedFrom,
      warning: res.recovered
        ? 'Corrupted local save data was detected and safely reset to a clean campaign profile.'
        : null,
    };
  } catch {
    // Fallback to localStorage if IndexedDB blocked
    try {
      const str = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCAL_FALLBACK_KEY) : null;
      if (!str) {
        return {
          data: createDefaultSaveData(recommendedQuality),
          storageAvailable: typeof localStorage !== 'undefined',
          recoveredFromCorruption: false,
          migratedFromVersion: null,
          warning:
            typeof localStorage === 'undefined'
              ? 'Browser local storage is unavailable. Progress will not persist after closing this tab.'
              : null,
        };
      }
      const parsed = JSON.parse(str);
      const res = validateAndMigrateSaveData(parsed, recommendedQuality);
      return {
        data: res.data,
        storageAvailable: true,
        recoveredFromCorruption: res.recovered,
        migratedFromVersion: res.migratedFrom,
        warning: res.recovered ? 'Corrupted local save was recovered.' : null,
      };
    } catch {
      return {
        data: createDefaultSaveData(recommendedQuality),
        storageAvailable: false,
        recoveredFromCorruption: true,
        migratedFromVersion: null,
        warning: 'Browser local storage is unavailable or corrupted. Campaign progress cannot be saved.',
      };
    }
  }
};

export const saveCampaignData = async (
  data: CampaignSaveData,
): Promise<{ ok: boolean; error: string | null }> => {
  const toStore: CampaignSaveData = {
    ...data,
    schemaVersion: SAVE_SCHEMA_VERSION,
    updatedAt: Date.now(),
  };

  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(toStore, RECORD_KEY);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
    db.close();
    return { ok: true, error: null };
  } catch {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(toStore));
        return { ok: true, error: null };
      }
      return { ok: false, error: 'Local browser storage is unavailable.' };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Failed to write local save: ${err.message}`
            : 'Browser local storage full or blocked.',
      };
    }
  }
};

export const resetCampaignSave = async (
  recommendedQuality: GraphicsQuality = 'high',
): Promise<CampaignSaveData> => {
  const clean = createDefaultSaveData(recommendedQuality);
  await saveCampaignData(clean);
  return clean;
};
