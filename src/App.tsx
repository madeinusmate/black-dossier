import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AlertOctagon } from 'lucide-react';
import { createTacticalAudioEngine, musicIsOn, withMusicToggled, type TacticalAudioEngine } from './audio/audioEngine';
import { CAMPAIGN_MISSIONS } from './missions';
import {
  applyMissionResultToSave,
  createDefaultSaveData,
  loadCampaignSave,
  resetCampaignSave,
  saveCampaignData,
  type CampaignSaveData,
  type UserSettings,
} from './persistence/saveStore';
import { preloadGameAssets } from './render/assets';
import { detectCapabilities } from './render/capability';
import { createWorldFromMission, type SquadDeploySpec } from './sim/engine';
import { computeMissionResult } from './sim/scoring';
import type { MissionDefinition, MissionResult } from './sim/types';
import { LoadingScreen } from './ui/LoadingScreen';
import { MainMenu } from './ui/MainMenu';
import { MissionBriefingAndSquad } from './ui/MissionBriefingAndSquad';
import { MissionScreen } from './ui/MissionScreen';
import { FieldManualModal, HistoricalArchiveModal, SettingsModal } from './ui/Overlays';
import { CampaignSummaryModal, ResultsScreen } from './ui/ResultsAndCampaignModal';

type AppScreen = 'menu' | 'briefing' | 'mission';

const ArchitectureYard = import.meta.env.DEV
  ? lazy(() => import('./ui/ArchitectureYard').then((mod) => ({ default: mod.ArchitectureYard })))
  : null;

export const App: React.FC = () => {
  const capabilities = useMemo(() => detectCapabilities(), []);
  const [save, setSave] = useState<CampaignSaveData>(() =>
    createDefaultSaveData(capabilities.recommendedQuality),
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [screen, setScreen] = useState<AppScreen>('menu');
  const [activeMission, setActiveMission] = useState<MissionDefinition>(CAMPAIGN_MISSIONS[0]!);
  const [deployedSquad, setDeployedSquad] = useState<SquadDeploySpec[]>([]);
  const [missionInstanceKey, setMissionInstanceKey] = useState(0);
  const [restoreCheckpointCounter, setRestoreCheckpointCounter] = useState(0);
  const [lastResult, setLastResult] = useState<{
    result: MissionResult;
    hasCheckpoint: boolean;
  } | null>(null);

  const [showManual, setShowManual] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCampaignSummary, setShowCampaignSummary] = useState(false);

  useEffect(() => {
    if (!showManual && !showArchive && !showSettings) return;
    const closeOverlay = (event: KeyboardEvent): void => {
      if (event.code !== 'Escape' || event.repeat) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (showSettings) setShowSettings(false);
      else if (showArchive) setShowArchive(false);
      else setShowManual(false);
    };
    window.addEventListener('keydown', closeOverlay, true);
    return () => window.removeEventListener('keydown', closeOverlay, true);
  }, [showManual, showArchive, showSettings]);

  const audioRef = useRef<TacticalAudioEngine | null>(null);
  if (!audioRef.current) {
    audioRef.current = createTacticalAudioEngine(save.settings.audio);
  }

  const [bootProgress, setBootProgress] = useState<{ loaded: number; total: number; label: string } | null>({
    loaded: 0,
    total: 1,
    label: 'Opening dossier',
  });
  const [bootError, setBootError] = useState<string | null>(null);
  const [briefingTab, setBriefingTab] = useState<'briefing' | 'squad'>('briefing');
  const [menuView, setMenuView] = useState<'root' | 'campaign'>('root');

  useEffect(() => {
    let cancelled = false;
    preloadGameAssets((p) => {
      if (!cancelled) setBootProgress({ loaded: p.loaded, total: p.total, label: p.currentLabel });
    }).then((res) => {
      if (cancelled) return;
      if (res.failedCritical.length > 0) {
        setBootError(`Critical game assets failed to load: ${res.failedCritical.join(', ')}`);
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const deepScreen = params.get('screen');
      const deepMission = CAMPAIGN_MISSIONS.find((m) => m.index === Number(params.get('m') ?? '1'));
      if (deepMission && (deepScreen === 'mission' || deepScreen === 'briefing' || deepScreen === 'squad')) {
        setActiveMission(deepMission);
        if (deepScreen === 'mission') {
          setDeployedSquad(deepMission.recommendedRoles.map((role) => ({ role })));
          setMissionInstanceKey((k) => k + 1);
        }
        setBriefingTab(deepScreen === 'squad' ? 'squad' : 'briefing');
        setScreen(deepScreen === 'mission' ? 'mission' : 'briefing');
      } else if (deepMission && deepScreen === 'results') {
        // QA preview of the after-action report using a simulated successful run
        const preview = createWorldFromMission(deepMission, deepMission.recommendedRoles.map((role) => ({ role })));
        preview.status = 'victory';
        preview.simTimeSec = deepMission.scoring.parTimeSec * 0.9;
        preview.objectives.forEach((o) => {
          if (o.kind === 'primary' || o.id.endsWith('radio')) o.status = 'completed';
        });
        preview.operatives.forEach((o) => {
          o.extracted = true;
        });
        setActiveMission(deepMission);
        setLastResult({ result: computeMissionResult(preview), hasCheckpoint: true });
      } else if (deepScreen === 'campaign') {
        setMenuView('campaign');
      }
      setBootProgress(null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const unlock = (): void => audioRef.current?.unlock();
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    loadCampaignSave(capabilities.recommendedQuality).then((loaded) => {
      if (!active) return;
      setSave(loaded.data);
      setStorageWarning(loaded.warning);
      audioRef.current?.updateSettings(loaded.data.settings.audio);
    });
    return () => {
      active = false;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      audioRef.current?.dispose();
    };
  }, [capabilities.recommendedQuality]);

  const persistSave = (next: CampaignSaveData): void => {
    setSave(next);
    saveCampaignData(next).then((res) => {
      if (!res.ok && res.error) {
        setStorageWarning(res.error);
      }
    });
  };

  const handleSettingsChange = (nextSettings: UserSettings): void => {
    audioRef.current?.updateSettings(nextSettings.audio);
    if (save.settings.audio.uiVolume !== nextSettings.audio.uiVolume || save.settings.audio.muted !== nextSettings.audio.muted) {
      audioRef.current?.playUi('click');
    }
    persistSave({ ...save, settings: nextSettings });
  };

  const handleToggleMusic = (): void => {
    handleSettingsChange({ ...save.settings, audio: withMusicToggled(save.settings.audio) });
  };

  const handleResetSave = (): void => {
    resetCampaignSave(capabilities.recommendedQuality).then((clean) => {
      setSave(clean);
      audioRef.current?.updateSettings(clean.settings.audio);
    });
  };

  const handleMissionEnd = (result: MissionResult, hasCheckpoint: boolean): void => {
    const nextSave = applyMissionResultToSave(
      save,
      activeMission.index,
      result,
      activeMission.unlocksArchiveIds,
    );
    persistSave(nextSave);
    setLastResult({ result, hasCheckpoint });
  };

  if (import.meta.env.DEV && ArchitectureYard && new URLSearchParams(window.location.search).has('yard')) {
    return (
      <Suspense fallback={null}>
        <ArchitectureYard />
      </Suspense>
    );
  }

  // WebGL2 Capability Compatibility Guard (PRD 2.3 & 18.19)
  if (capabilities.fatalReason) {
    return (
      <div
        className="terminal-grid"
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div className="panel" style={{ width: '580px', maxWidth: '95vw', borderColor: 'var(--crimson)' }}>
          <div className="panel-header" style={{ background: 'rgba(75, 18, 18, 0.85)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertOctagon size={18} color="#fca5a5" />
              <span className="font-display" style={{ fontSize: '18px' }}>
                COMPATIBILITY CHECK FAILED — WEBGL2 UNAVAILABLE
              </span>
            </div>
          </div>
          <div style={{ padding: '20px', fontSize: '14px', lineHeight: 1.65 }}>
            <p>{capabilities.fatalReason}</p>
            <div className="font-mono" style={{ marginTop: '14px', fontSize: '11px', color: 'var(--text-muted)' }}>
              DETECTED BROWSER: {capabilities.browserName} • RENDERER: {capabilities.rendererInfo}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (bootError || bootProgress) {
    return <LoadingScreen title="BLACK DOSSIER" subtitle="Behind the Iron Curtain" progress={bootProgress} error={bootError} />;
  }

  const nextMission = CAMPAIGN_MISSIONS.find((m) => m.index === activeMission.index + 1);

  return (
    <>
      {screen === 'menu' && (
        <MainMenu
          save={save}
          capabilities={capabilities}
          storageWarning={storageWarning}
          onSelectMission={(m) => {
            setActiveMission(m);
            setScreen('briefing');
          }}
          onOpenManual={() => setShowManual(true)}
          onOpenArchive={() => setShowArchive(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenCampaignSummary={() => setShowCampaignSummary(true)}
          musicOn={musicIsOn(save.settings.audio)}
          onToggleMusic={handleToggleMusic}
          initialView={menuView}
          onUiSound={(kind) => audioRef.current?.playUi(kind)}
        />
      )}

      {screen === 'briefing' && (
        <MissionBriefingAndSquad
          key={`${activeMission.id}_${briefingTab}`}
          initialTab={briefingTab}
          onUiSound={(kind) => audioRef.current?.playUi(kind)}
          mission={activeMission}
          onBack={() => {
            audioRef.current?.playUi('paper');
            setScreen('menu');
          }}
          onDeploy={(squad) => {
            setDeployedSquad(squad);
            setLastResult(null);
            setMissionInstanceKey((k) => k + 1);
            setScreen('mission');
          }}
        />
      )}

      {screen === 'mission' && (
        <MissionScreen
          key={`${activeMission.id}_${missionInstanceKey}`}
          mission={activeMission}
          squad={deployedSquad}
          overlayOpen={showManual || showSettings}
          settings={save.settings}
          audio={audioRef.current!}
          restoreCheckpointCounter={restoreCheckpointCounter}
          onMissionEnd={handleMissionEnd}
          onOpenManual={() => setShowManual(true)}
          onOpenSettings={() => setShowSettings(true)}
          onExitToMenu={() => {
            setLastResult(null);
            setScreen('menu');
          }}
        />
      )}

      {lastResult && (
        <ResultsScreen
          mission={activeMission}
          result={lastResult.result}
          record={save.missionRecords[activeMission.id]}
          hasCheckpoint={lastResult.hasCheckpoint}
          onRestoreCheckpoint={() => {
            audioRef.current?.playUi('type');
            setLastResult(null);
            setRestoreCheckpointCounter((c) => c + 1);
          }}
          onRetryMission={() => {
            audioRef.current?.playUi('stamp');
            setLastResult(null);
            setMissionInstanceKey((k) => k + 1);
          }}
          onNextMission={
            nextMission
              ? () => {
                  audioRef.current?.playUi('paper');
                  setLastResult(null);
                  setActiveMission(nextMission);
                  setScreen('briefing');
                }
              : undefined
          }
          onCampaignSummary={() => {
            audioRef.current?.playUi('paper');
            setLastResult(null);
            setScreen('menu');
            setShowCampaignSummary(true);
          }}
          onReturnMenu={() => {
            audioRef.current?.playUi('paper');
            setLastResult(null);
            setScreen('menu');
          }}
        />
      )}

      {showManual && <FieldManualModal onClose={() => setShowManual(false)} />}
      {showArchive && (
        <HistoricalArchiveModal
          unlockedIds={save.unlockedArchiveIds}
          onClose={() => setShowArchive(false)}
        />
      )}
      {showSettings && (
        <SettingsModal
          settings={save.settings}
          capabilities={capabilities}
          onChange={handleSettingsChange}
          onResetSave={screen === 'menu' ? handleResetSave : undefined}
          onClose={() => setShowSettings(false)}
        />
      )}
      {showCampaignSummary && (
        <CampaignSummaryModal save={save} onClose={() => setShowCampaignSummary(false)} />
      )}
    </>
  );
};
