import React, { useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { CAMPAIGN_MISSIONS } from '../missions';
import { UNLOCKED_MISSION_INDEX, type CampaignSaveData } from '../persistence/saveStore';
import { artUrl, assetUrl } from '../render/assets';
import type { CapabilityReport } from '../render/capability';
import type { MissionDefinition } from '../sim/types';
import { MedalIcon } from './icons';

interface MainMenuProps {
  save: CampaignSaveData;
  capabilities: CapabilityReport;
  storageWarning: string | null;
  onSelectMission: (mission: MissionDefinition) => void;
  onOpenManual: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenCampaignSummary: () => void;
  onUiSound?: (kind: UiSound) => void;
  initialView?: 'root' | 'campaign';
}

const MenuCard: React.FC<{ label: string; note: string; onClick: () => void; onHover: () => void; tilt: number; disabled?: boolean }> = ({
  label,
  note,
  onClick,
  onHover,
  tilt,
  disabled,
}) => {
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => {
        setHover(true);
        onHover();
      }}
      onMouseLeave={() => setHover(false)}
      className="bd-paper lined"
      style={{
        width: 340,
        textAlign: 'left',
        border: 'none',
        padding: '12px 20px 10px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transform: `rotate(${tilt}deg) translateX(${hover && !disabled ? 18 : 0}px)`,
        transition: 'transform 160ms ease',
        opacity: disabled ? 0.55 : 1,
        borderLeft: '6px solid #a8261c',
      }}
    >
      <div className="bd-stencil" style={{ fontSize: 24, color: '#1d140b' }}>
        {label}
      </div>
      <div className="bd-type" style={{ fontSize: 12, color: '#5a4630' }}>
        {note}
      </div>
    </button>
  );
};

export const MainMenu: React.FC<MainMenuProps> = ({
  save,
  capabilities,
  storageWarning,
  onSelectMission,
  onOpenManual,
  onOpenArchive,
  onOpenSettings,
  onOpenCampaignSummary,
  onUiSound,
  initialView = 'root',
}) => {
  const [view, setView] = useState<'root' | 'campaign'>(initialView);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const completed = CAMPAIGN_MISSIONS.filter((m) => save.missionRecords[m.id]?.completed).length;
  const sound = (k: UiSound): void => onUiSound?.(k);
  const warnings = [...capabilities.warnings, ...(storageWarning ? [storageWarning] : [])];

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0c0907' }}>
      <img
        src={artUrl('menu_desk')}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          animation: 'bd-kenburns 40s ease-in-out infinite alternate',
          filter: view === 'campaign' ? 'brightness(0.55) blur(1px)' : 'brightness(0.92)',
          transition: 'filter 400ms ease',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,6,4,0.85) 0%, rgba(8,6,4,0.35) 45%, transparent 70%)' }} />
      <div className="bd-vignette" />
      <div className="bd-grain" />

      {view === 'root' && (
        <div style={{ position: 'absolute', left: '6vw', top: '9vh', zIndex: 10 }} className="bd-fade-up">
          <div className="bd-type" style={{ fontSize: 14, letterSpacing: '0.32em', color: '#c9b384' }}>
            DIRECTORATE OF SPECIAL OPERATIONS
          </div>
          <h1
            className="bd-stencil"
            style={{
              fontSize: 'clamp(56px, 7vw, 104px)',
              lineHeight: 0.92,
              color: '#e9cf8a',
              textShadow: '0 3px 0 #1a120a, 0 0 30px rgba(0,0,0,0.8)',
              marginTop: 6,
            }}
          >
            Black
            <br />
            Dossier
          </h1>
          <div className="bd-type" style={{ fontSize: 22, color: '#efe3c4', marginTop: 10 }}>
            Behind the Iron Curtain
          </div>
          <div className="bd-type" style={{ fontSize: 13, color: '#b9a984', marginTop: 4 }}>
            Cold War tactical operations · 1952 – 1959
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 34 }}>
            <MenuCard
              label="Campaign"
              note={`${completed} of ${CAMPAIGN_MISSIONS.length} operations on file`}
              tilt={-1}
              onHover={() => sound('paper')}
              onClick={() => {
                sound('type');
                setView('campaign');
              }}
            />
            <MenuCard label="Field Manual" note="Specialists, stealth rules, controls" tilt={0.6} onHover={() => sound('paper')} onClick={() => { sound('type'); onOpenManual(); }} />
            <MenuCard
              label="Historical Archive"
              note={`${save.unlockedArchiveIds.length} files declassified`}
              tilt={-0.4}
              onHover={() => sound('paper')}
              onClick={() => {
                sound('type');
                onOpenArchive();
              }}
            />
            <MenuCard
              label="Service Record"
              note={completed === CAMPAIGN_MISSIONS.length ? 'Campaign complete — read the summary' : 'Unlocks when the campaign is complete'}
              tilt={0.9}
              disabled={completed < CAMPAIGN_MISSIONS.length}
              onHover={() => sound('paper')}
              onClick={() => {
                sound('type');
                onOpenCampaignSummary();
              }}
            />
            <MenuCard label="Options" note="Audio, graphics, controls" tilt={-0.7} onHover={() => sound('paper')} onClick={() => { sound('type'); onOpenSettings(); }} />
          </div>
        </div>
      )}

      {view === 'campaign' && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 46 }}>
          <div style={{ textAlign: 'center' }} className="bd-fade-up">
            <div className="bd-stencil" style={{ fontSize: 40, color: '#e9cf8a', textShadow: '0 2px 0 #1a120a' }}>
              Operations on file
            </div>
            <div className="bd-type" style={{ fontSize: 14, color: '#c9b384' }}>
              All three operations are open. Finished files stay available for replay.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 34, padding: '0 3vw', flexWrap: 'wrap', justifyContent: 'center' }}>
            {CAMPAIGN_MISSIONS.map((m, i) => {
              const unlocked = m.index <= Math.max(save.unlockedMissionIndex, UNLOCKED_MISSION_INDEX);
              const rec = save.missionRecords[m.id];
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  data-tab={`DOSSIER 0${m.index} · ${m.year}`}
                  className="bd-folder bd-fade-up"
                  onMouseEnter={() => unlocked && sound('paper')}
                  onClick={() => {
                    sound('stamp');
                    onSelectMission(m);
                  }}
                  style={{
                    width: 'min(30vw, 400px)',
                    minWidth: 300,
                    padding: '26px 22px 20px',
                    border: 'none',
                    textAlign: 'left',
                    cursor: unlocked ? 'pointer' : 'not-allowed',
                    transform: `rotate(${[-2, 1, -1][i]}deg)`,
                    animationDelay: `${i * 90}ms`,
                    filter: unlocked ? 'none' : 'brightness(0.7) saturate(0.6)',
                  }}
                >
                  <div className="bd-photo" style={{ height: 180, transform: `rotate(${[2, -1.5, 1.2][i]}deg)` }}>
                    <span className="bd-clip" />
                    <img src={assetUrl(m.art.illustration)} alt="" draggable={false} />
                  </div>
                  <div className="bd-type" style={{ fontSize: 12, color: '#6a5232', marginTop: 14, letterSpacing: '0.12em' }}>
                    {m.codeName}
                  </div>
                  <div className="bd-stencil-alt" style={{ fontSize: 26, color: '#1d140b' }}>
                    {m.title}
                  </div>
                  <div className="bd-type" style={{ fontSize: 13, color: '#3a2e20', marginTop: 4 }}>
                    {m.location}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12, minHeight: 66 }}>
                    {rec?.completed ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <MedalIcon tier={rec.bestMedal} size={38} />
                        <div className="bd-type" style={{ fontSize: 13, color: '#2a2016' }}>
                          Best {rec.bestScore} pts
                          <br />
                          {Math.floor(rec.bestTimeSec / 60)}m {rec.bestTimeSec % 60}s
                        </div>
                      </div>
                    ) : (
                      <span />
                    )}
                    <span className={`bd-stamp${rec?.completed ? ' green' : ''}`} style={{ fontSize: 17 }}>
                      {!unlocked ? 'Sealed' : rec?.completed ? 'Completed' : 'Classified'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <button type="button" className="bd-btn" onClick={() => setView('root')}>
            Back to the desk
          </button>
        </div>
      )}

      {warnings.length > 0 && view === 'root' && (
        <div className="bd-paper" style={{ position: 'absolute', right: '4vw', top: '6vh', width: 330, padding: '14px 18px', transform: 'rotate(2deg)', zIndex: 11 }}>
          <span className="bd-pin" style={{ top: -6, left: '48%' }} />
          <div className="bd-stencil-alt" style={{ fontSize: 15, color: '#8a1c12' }}>
            Memo — technical
          </div>
          {warnings.map((w) => (
            <div key={w} className="bd-type" style={{ fontSize: 12, marginTop: 6, color: '#2a2016' }}>
              {w}
            </div>
          ))}
        </div>
      )}

      <div style={{ position: 'absolute', left: '6vw', bottom: '4vh', zIndex: 11, display: 'flex', gap: 14, alignItems: 'center' }}>
        <span className="bd-type" style={{ fontSize: 12, color: '#b9a984' }}>
          Progress is saved only in this browser — clearing site data erases it. No account, no tracking.
        </span>
        <button type="button" className="bd-btn small" onClick={() => setShowPrivacy(true)}>
          Privacy
        </button>
      </div>

      {showPrivacy && (
        <div className="modal-backdrop" onClick={() => setShowPrivacy(false)}>
          <div className="bd-paper" style={{ width: 560, maxWidth: '92vw', padding: '26px 30px', transform: 'rotate(-0.5deg)' }} onClick={(e) => e.stopPropagation()}>
            <div className="bd-stencil" style={{ fontSize: 22, color: '#1d140b' }}>
              Local storage &amp; privacy
            </div>
            <p className="bd-type" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 10 }}>
              BLACK DOSSIER runs entirely in your browser. There is no account, no backend, and no analytics. Campaign progress,
              medals, archive unlocks and settings are written only to this browser's IndexedDB storage (with a localStorage
              fallback). Clearing site data, using private browsing, or switching browser or device will erase that progress.
            </p>
            <p className="bd-type" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8 }}>
              The Cold War setting and the equipment notes in the archive are drawn from documented history. Every operation,
              facility and character in the game is fictional.
            </p>
            <div style={{ textAlign: 'right', marginTop: 14 }}>
              <button type="button" className="bd-btn small" onClick={() => setShowPrivacy(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
