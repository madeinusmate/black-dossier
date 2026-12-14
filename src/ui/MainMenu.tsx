import React, { useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { CAMPAIGN_MISSIONS } from '../missions';
import { UNLOCKED_MISSION_INDEX, type CampaignSaveData } from '../persistence/saveStore';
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
  onUiSound?: (kind: UiSound) => void;
  initialView?: 'root' | 'campaign';
}

const DOSSIER_TILTS = [-1.6, 1.1, -0.8];
const PHOTO_TILTS = [1.4, -1.2, 0.8];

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
            <div className="bd-type desk-ops-note">All three operations are open. Finished files stay available for replay.</div>
          </div>
          <div className="desk-ops-row" role="group" aria-label="Operations on file">
            {CAMPAIGN_MISSIONS.map((mission, missionIndex) => {
              const unlocked = mission.index <= Math.max(save.unlockedMissionIndex, UNLOCKED_MISSION_INDEX);
              const record = save.missionRecords[mission.id];
              const status = !unlocked ? 'Sealed' : record?.completed ? 'Completed' : 'Ready';
              const tilt = DOSSIER_TILTS[missionIndex % DOSSIER_TILTS.length] ?? 0;
              const photoTilt = PHOTO_TILTS[missionIndex % PHOTO_TILTS.length] ?? 0;
              return (
                <button
                  key={mission.id}
                  type="button"
                  disabled={!unlocked}
                  data-tab={`DOSSIER 0${mission.index} · ${mission.year}`}
                  className={`bd-folder desk-dossier bd-fade-up${record?.completed ? ' is-complete' : unlocked ? ' is-ready' : ' is-sealed'}`}
                  style={{ '--tilt': `${tilt}deg`, animationDelay: `${missionIndex * 90}ms` } as React.CSSProperties}
                  onMouseEnter={() => unlocked && sound('paper')}
                  onClick={() => {
                    sound('stamp');
                    onSelectMission(mission);
                  }}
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
            })}
          </div>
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
        Made by{' '}
        <a href="https://x.com/madeinusmate" target="_blank" rel="noreferrer">
          @madeinusmate
        </a>
        {' — '}
        <a href="https://github.com/madeinusmate/black-dossier" target="_blank" rel="noreferrer">
          Proudly OSS
        </a>
        {' — Inspired by Commandos: Behind the enemy lines'}
      </footer>
    </div>
  );
};
