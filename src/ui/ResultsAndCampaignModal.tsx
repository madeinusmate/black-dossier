import React, { useEffect, useRef } from 'react';
import { CAMPAIGN_MISSIONS } from '../missions';
import type { CampaignSaveData, MissionRecord } from '../persistence/saveStore';
import { artUrl, assetUrl } from '../render/assets';
import type { MissionDefinition, MissionResult } from '../sim/types';
import { MedalIcon } from './icons';
import './CampaignDesk.css';

const CATEGORY_LABELS: Array<{ key: keyof MissionResult['categories']; label: string }> = [
  { key: 'stealth', label: 'Stealth' },
  { key: 'objectives', label: 'Objectives' },
  { key: 'casualties', label: 'Casualties' },
  { key: 'time', label: 'Time' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'intelligence', label: 'Intelligence' },
];

const formatClock = (totalSeconds: number): string => `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`;

const useDialogKeys = (onEscape?: () => void) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && onEscape) {
        event.preventDefault();
        onEscape();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onEscape]);
  return dialogRef;
};

const PencilBar: React.FC<{ value: number }> = ({ value }) => (
  <div className="desk-pencil" aria-hidden="true">
    <div className="desk-pencil-fill" style={{ width: `${value}%` }} />
  </div>
);

export const ResultsScreen: React.FC<{
  mission: MissionDefinition;
  result: MissionResult;
  record?: MissionRecord;
  hasCheckpoint: boolean;
  onRestoreCheckpoint: () => void;
  onRetryMission: () => void;
  onNextMission?: () => void;
  onCampaignSummary?: () => void;
  onReturnMenu: () => void;
}> = ({ mission, result, record, hasCheckpoint, onRestoreCheckpoint, onRetryMission, onNextMission, onCampaignSummary, onReturnMenu }) => {
  const stats = result.stats;
  const focusNext = Boolean(result.success && onNextMission);
  const focusService = Boolean(result.success && !onNextMission && onCampaignSummary);
  const focusRestore = !result.success && hasCheckpoint;
  const focusReplay = !focusNext && !focusService && !focusRestore;
  const dialogRef = useDialogKeys();
  return (
    <div ref={dialogRef} className="campaign-desk desk-results" role="dialog" aria-modal="true" aria-labelledby="desk-report-title">
      <img src={artUrl('menu_desk')} alt="" className="desk-plate desk-plate-report" />
      <div className="bd-vignette" />
      <div className="desk-results-stage">
        <div className="bd-paper scroll-thin desk-report bd-fade-up">
          <div className="bd-tape" style={{ top: -12, left: 60, transform: 'rotate(-3deg)' }} />
          <div className="desk-report-head">
            <div className="desk-report-copy">
              <div className="bd-type desk-report-kicker">AFTER-ACTION REPORT · {mission.codeName}</div>
              <div id="desk-report-title" className="bd-stencil-alt desk-report-title">
                {mission.title}
              </div>
              <div className="bd-type desk-report-place">{mission.location}</div>
              <div className="desk-verdict-wrap">
                <span className={`bd-stamp slam desk-verdict${result.success ? ' green' : ''}`} role="status">
                  {result.success ? 'Mission accomplished' : 'Mission failed'}
                </span>
              </div>
              {!result.success && result.failureReason && <div className="bd-type desk-cause">Cause: {result.failureReason}</div>}
            </div>
            <div className="desk-report-medal">
              <div className="bd-photo desk-report-photo">
                <span className="bd-clip" />
                <img src={assetUrl(mission.art.illustration)} alt="" draggable={false} />
              </div>
              {result.success && (
                <div className="desk-medal">
                  <MedalIcon tier={result.medal} size={74} />
                  <div className="bd-stencil desk-medal-name">{result.medal === 'none' ? 'No decoration' : `${result.medal} medal`}</div>
                  <div className="bd-type desk-medal-score">
                    {result.totalScore}
                    <span> / 1000</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="desk-scores">
            {CATEGORY_LABELS.map(({ key, label }) => {
              const category = result.categories[key];
              return (
                <div key={key}>
                  <div className="bd-type desk-score-line">
                    <span>
                      <strong>{label}</strong> ({category.weight}%)
                    </span>
                    <span>
                      {category.raw}/100 · +{category.weighted}
                    </span>
                  </div>
                  <PencilBar value={category.raw} />
                  <div className="bd-hand desk-score-note">{category.note}</div>
                </div>
              );
            })}
          </div>

          <div className="bd-type desk-facts">
            <div>Time: {formatClock(stats.durationSec)}</div>
            <div>Detected: {stats.detections}×</div>
            <div>Alarms: {stats.alarmsTriggered}</div>
            <div>
              Extracted: {stats.operativesExtracted}/{stats.operativesDeployed}
            </div>
            <div>Killed in action: {stats.operativesKilled}</div>
            <div>
              Intelligence: {stats.intelRecovered}/{stats.intelTotal}
            </div>
            <div>
              Primary: {stats.primaryCompleted}/{stats.primaryTotal}
            </div>
            <div>
              Optional: {stats.secondaryCompleted}/{stats.secondaryTotal}
            </div>
            <div>Hostiles killed: {stats.enemiesKilled}</div>
            <div>Subdued: {stats.enemiesKnockedOut}</div>
            <div>Traces left: {stats.evidenceLeft}</div>
          </div>

          {record?.bestResult && (
            <div className="bd-hand desk-best">
              Personal best on file: {record.bestScore} pts ({record.bestMedal}) · fastest {formatClock(record.bestTimeSec)}
            </div>
          )}

          <div className="desk-report-actions">
            <div className="desk-action-cluster">
              <button type="button" className="bd-btn small" onClick={onReturnMenu}>
                Headquarters
              </button>
              {!result.success && hasCheckpoint && (
                <button type="button" className="bd-btn small primary" autoFocus={focusRestore} onClick={onRestoreCheckpoint}>
                  Restore checkpoint
                </button>
              )}
              <button type="button" className="bd-btn small" autoFocus={focusReplay} onClick={onRetryMission}>
                Replay operation
              </button>
            </div>
            {result.success && onNextMission && (
              <button type="button" className="bd-btn danger" autoFocus={focusNext} onClick={onNextMission}>
                Next dossier ▸
              </button>
            )}
            {result.success && !onNextMission && onCampaignSummary && (
              <button type="button" className="bd-btn danger" autoFocus={focusService} onClick={onCampaignSummary}>
                Service record ▸
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CampaignSummaryModal: React.FC<{ save: CampaignSaveData; onClose: () => void }> = ({ save, onClose }) => {
  const rows = CAMPAIGN_MISSIONS.map((mission) => ({ mission, record: save.missionRecords[mission.id] }));
  const total = rows.reduce((sum, row) => sum + (row.record?.bestScore ?? 0), 0);
  const sumStat = (read: (result: MissionResult) => number): number =>
    rows.reduce((sum, row) => sum + (row.record?.bestResult ? read(row.record.bestResult) : 0), 0);

  const dialogRef = useDialogKeys(onClose);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="bd-paper lined campaign-desk desk-service"
        role="dialog"
        aria-modal="true"
        aria-labelledby="desk-service-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="desk-service-head">
          <div>
            <div className="bd-type desk-service-kicker">SERVICE RECORD · 1952 – 1959</div>
            <div id="desk-service-title" className="bd-stencil desk-service-title">
              Black Dossier — closed
            </div>
          </div>
          <span className="bd-stamp green slam desk-stamp-clear desk-service-stamp">Campaign complete</span>
        </div>
        <div className="desk-service-list">
          {rows.map(({ mission, record }) => (
            <div key={mission.id} className="desk-service-row">
              <MedalIcon tier={record?.bestMedal ?? 'none'} size={42} />
              <div>
                <div className="bd-stencil-alt desk-service-name">{mission.title}</div>
                <div className="bd-type desk-service-code">{mission.codeName}</div>
              </div>
              <div className="bd-type desk-service-score">
                {record?.completed ? (
                  <>
                    {record.bestScore} pts · {record.bestMedal}
                    <br />
                    detected {record.bestResult?.stats.detections ?? 0}× · {formatClock(record.bestTimeSec)}
                  </>
                ) : (
                  <>Not yet filed</>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="bd-type desk-service-totals">
          <div>Total score: {total} / 3000</div>
          <div>Casualties: {sumStat((result) => result.stats.operativesKilled)}</div>
          <div>Detections: {sumStat((result) => result.stats.detections)}</div>
          <div>Intel recovered: {sumStat((result) => result.stats.intelRecovered)}</div>
          <div>Optional objectives: {sumStat((result) => result.stats.secondaryCompleted)}</div>
          <div>Alarms: {sumStat((result) => result.stats.alarmsTriggered)}</div>
        </div>
        <div className="desk-service-actions">
          <button type="button" className="bd-btn" autoFocus onClick={onClose}>
            File the dossier
          </button>
        </div>
      </div>
    </div>
  );
};
