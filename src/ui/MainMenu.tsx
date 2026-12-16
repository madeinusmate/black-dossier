import React, { useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { CAMPAIGN_MISSIONS } from '../missions';
import { UNLOCKED_MISSION_INDEX, type CampaignSaveData, type MissionRecord } from '../persistence/saveStore';
import { artUrl, assetUrl } from '../render/assets';
import type { CapabilityReport } from '../render/capability';
import type { MissionDefinition } from '../sim/types';
import { MedalIcon } from './icons';
import './CampaignDesk.css';

interface MainMenuProps {
  save: CampaignSaveData;
  capabilities: CapabilityReport;
  storageWarning: string | null;
  onSelectMission: (mission: MissionDefinition) => void;
  onOpenManual: () => void;
  onOpenArchive: () => void;
  onOpenSettings: () => void;
  onOpenCampaignSummary: () => void;
  musicOn: boolean;
  onToggleMusic: () => void;
  onUiSound?: (kind: UiSound) => void;
  initialView?: 'root' | 'campaign';
}

const DOSSIER_TILTS = [-1.6, 1.1, -0.8, 0.7, -1.2, 1.4];
const PHOTO_TILTS = [1.4, -1.2, 0.8, -0.6, 1.1, -1.5];

const CHAPTER_ORDER = [
  { id: 'ch_open', title: 'I · The Open City' },
  { id: 'ch_listening', title: 'II · The Listening Year' },
  { id: 'ch_closure', title: 'III · The Closure' },
  { id: 'ch_hot', title: 'IV · The Hot Years' },
  { id: 'ch_flood', title: 'V · The Flood' },
];

const MenuCard: React.FC<{
  label: string;
  note: string;
  onClick: () => void;
  onHover: () => void;
  tilt: number;
  disabled?: boolean;
}> = ({ label, note, onClick, onHover, tilt, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    onMouseEnter={onHover}
    className={`bd-paper desk-menu-card${disabled ? ' is-sealed' : ''}`}
    style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}
  >
    <div className="bd-stencil desk-menu-label">{label}</div>
    <div className="bd-type desk-menu-note">
      {disabled && <span className="desk-menu-lock">Sealed · </span>}
      {note}
    </div>
  </button>
);

const DossierButton: React.FC<{
  mission: MissionDefinition;
  missionIndex: number;
  unlocked: boolean;
  record: MissionRecord | undefined;
  onSelect: () => void;
  onHover: () => void;
}> = ({ mission, missionIndex, unlocked, record, onSelect, onHover }) => {
  const status = !unlocked ? 'Sealed' : record?.completed ? 'Completed' : 'Ready';
  const tilt = DOSSIER_TILTS[missionIndex % DOSSIER_TILTS.length] ?? 0;
  const photoTilt = PHOTO_TILTS[missionIndex % PHOTO_TILTS.length] ?? 0;
  const tab = `DOSSIER ${String(mission.index).padStart(2, '0')} · ${mission.year}`;
  return (
    <button
      type="button"
      disabled={!unlocked}
      data-tab={tab}
      className={`bd-folder desk-dossier bd-fade-up${record?.completed ? ' is-complete' : unlocked ? ' is-ready' : ' is-sealed'}`}
      style={{ '--tilt': `${tilt}deg`, animationDelay: `${missionIndex * 70}ms` } as React.CSSProperties}
      onMouseEnter={() => unlocked && onHover()}
      onClick={onSelect}
    >
      <div className="bd-photo desk-dossier-photo" style={{ '--photo-tilt': `${photoTilt}deg` } as React.CSSProperties}>
        <span className="bd-clip" />
        <img src={assetUrl(mission.art.illustration)} alt="" draggable={false} />
      </div>
      <div className="bd-type desk-dossier-code">{mission.codeName}</div>
      <div className="bd-stencil-alt desk-dossier-title">{mission.title}</div>
      <div className="bd-type desk-dossier-place">{mission.location}</div>
      <div className="desk-dossier-foot">
        {record?.completed ? (
          <div className="bd-type desk-dossier-record">
            <MedalIcon tier={record.bestMedal} size={32} />
            <div>
              Best {record.bestScore} pts
              <br />
              {formatFiledTime(record.bestTimeSec)}
            </div>
          </div>
        ) : (
          <div className="bd-type desk-dossier-pending">{unlocked ? 'Open for deployment' : 'Sealed until earlier files are cleared'}</div>
        )}
        <span className={`bd-stamp desk-stamp-clear desk-dossier-stamp${record?.completed ? ' green' : unlocked ? ' desk-stamp-ready' : ''}`}>
          {status}
        </span>
      </div>
    </button>
  );
};

const formatFiledTime = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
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
  musicOn,
  onToggleMusic,
  onUiSound,
  initialView = 'root',
}) => {
  const [view, setView] = useState<'root' | 'campaign'>(initialView);
  const completed = CAMPAIGN_MISSIONS.filter((mission) => save.missionRecords[mission.id]?.completed).length;
  const archiveCount = save.unlockedArchiveIds.length;
  const sound = (kind: UiSound): void => onUiSound?.(kind);
  const warnings = [...capabilities.warnings, ...(storageWarning ? [storageWarning] : [])];

  return (
    <div className="campaign-desk desk-menu">
      <img src={artUrl('menu_desk')} alt="" className={`desk-plate desk-plate-menu${view === 'campaign' ? ' is-dim' : ''}`} />
      {view === 'root' && <div className="desk-menu-shade" />}
      <div className="bd-vignette" />
      <div className="bd-grain" />

      {view === 'root' && (
        <div className="desk-menu-layout bd-fade-up">
          <div className="desk-masthead">
            <div className="bd-type desk-masthead-kicker">DIRECTORATE OF SPECIAL OPERATIONS</div>
            <h1 className="bd-stencil desk-masthead-title">
              Black
              <br />
              Dossier
            </h1>
            <div className="bd-type desk-tagline">Behind the Iron Curtain</div>
            <div className="bd-type desk-era">Cold War tactical operations · 1952 – 1959</div>

            <nav className="desk-menu-list" aria-label="Headquarters">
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
              {import.meta.env.DEV && (
                <MenuCard
                  label="Architecture yard"
                  note="Dev only. One pad per structure."
                  tilt={0.2}
                  onHover={() => sound('paper')}
                  onClick={() => {
                    window.location.search = 'yard=1';
                  }}
                />
              )}
              <MenuCard
                label="Field Manual"
                note="Specialists, stealth rules, controls"
                tilt={0.6}
                onHover={() => sound('paper')}
                onClick={() => {
                  sound('type');
                  onOpenManual();
                }}
              />
              <MenuCard
                label="Historical Archive"
                note={`${archiveCount} ${archiveCount === 1 ? 'file' : 'files'} declassified`}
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
              <MenuCard
                label="Options"
                note="Audio, graphics, controls"
                tilt={-0.7}
                onHover={() => sound('paper')}
                onClick={() => {
                  sound('type');
                  onOpenSettings();
                }}
              />
            </nav>
          </div>
        </div>
      )}

      {view === 'campaign' && (
        <div className="desk-ops bd-fade-up">
          <div className="desk-ops-head">
            <div className="bd-stencil desk-ops-title">Operations on file</div>
            <div className="bd-type desk-ops-note">
              All {CAMPAIGN_MISSIONS.length} operations are open. Finished files stay available for replay.
            </div>
          </div>
          {CHAPTER_ORDER.map((chapter) => {
            const missions = CAMPAIGN_MISSIONS.filter((mission) => mission.chapterId === chapter.id);
            if (missions.length === 0) return null;
            return (
              <section key={chapter.id} className="desk-chapter" aria-label={chapter.title}>
                <div className="bd-stencil-alt desk-chapter-title">{chapter.title}</div>
                <div className="desk-ops-row" role="group" aria-label={chapter.title}>
                  {missions.map((mission) => {
                    const missionIndex = CAMPAIGN_MISSIONS.indexOf(mission);
                    return (
                      <DossierButton
                        key={mission.id}
                        mission={mission}
                        missionIndex={missionIndex}
                        unlocked={mission.index <= Math.max(save.unlockedMissionIndex, UNLOCKED_MISSION_INDEX)}
                        record={save.missionRecords[mission.id]}
                        onSelect={() => {
                          sound('stamp');
                          onSelectMission(mission);
                        }}
                        onHover={() => sound('paper')}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
          <button type="button" className="bd-btn desk-back" onClick={() => { sound('paper'); setView('root'); }}>
            Back to the desk
          </button>
        </div>
      )}

      {warnings.length > 0 && view === 'root' && (
        <aside className="bd-paper desk-memo" aria-label="Technical memo">
          <span className="bd-pin" style={{ top: -6, left: '48%' }} />
          <div className="bd-stencil-alt desk-memo-title">Memo — technical</div>
          {warnings.map((warning) => (
            <div key={warning} className="bd-type desk-memo-line">
              {warning}
            </div>
          ))}
        </aside>
      )}

      <footer className="bd-type desk-credit">
        <span className="desk-credit-copy">
          Made by{' '}
          <a href="https://x.com/madeinusmate" target="_blank" rel="noreferrer">
            @madeinusmate
          </a>
          {' — '}
          <a href="https://github.com/madeinusmate/black-dossier" target="_blank" rel="noreferrer">
            Proudly OSS
          </a>
          {' — Inspired by Commandos: Behind the enemy lines'}
        </span>
        <button
          type="button"
          className={`desk-music${musicOn ? '' : ' is-off'}`}
          aria-pressed={musicOn}
          onClick={() => {
            sound('click');
            onToggleMusic();
          }}
        >
          <span>Music</span>
          <span className="desk-music-state">{musicOn ? 'On' : 'Off'}</span>
        </button>
      </footer>
    </div>
  );
};
