import React from 'react';
import { CAMPAIGN_MISSIONS } from '../missions';
import type { CampaignSaveData, MissionRecord } from '../persistence/saveStore';
import { artUrl, assetUrl } from '../render/assets';
import type { MissionDefinition, MissionResult } from '../sim/types';
import { MedalIcon } from './icons';

const CATEGORY_LABELS: Array<{ key: keyof MissionResult['categories']; label: string }> = [
  { key: 'stealth', label: 'Stealth' },
  { key: 'objectives', label: 'Objectives' },
  { key: 'casualties', label: 'Casualties' },
  { key: 'time', label: 'Time' },
  { key: 'evidence', label: 'Evidence' },
  { key: 'intelligence', label: 'Intelligence' },
];

const PencilBar: React.FC<{ value: number }> = ({ value }) => (
  <div style={{ height: 12, position: 'relative', border: '1.5px solid #3a2e20', background: 'transparent' }}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: `${value}%`,
        background: 'repeating-linear-gradient(-55deg, rgba(40,32,22,0.85) 0 2px, transparent 2px 5px)',
      }}
    />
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
  const s = result.stats;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 70, overflow: 'hidden', background: '#0c0907' }}>
      <img src={artUrl('menu_desk')} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.5)' }} />
      <div className="bd-vignette" />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="bd-paper scroll-thin bd-fade-up" style={{ width: 'min(980px, 96vw)', maxHeight: '94vh', padding: '34px 44px 28px', transform: 'rotate(-0.4deg)', position: 'relative' }}>
          <div className="bd-tape" style={{ top: -12, left: 60, transform: 'rotate(-3deg)' }} />
          <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <div className="bd-type" style={{ fontSize: 12, letterSpacing: '0.2em', color: '#6a5232' }}>
                AFTER-ACTION REPORT · {mission.codeName}
              </div>
              <div className="bd-stencil-alt" style={{ fontSize: 34, color: '#1d140b' }}>
                {mission.title}
              </div>
              <div className="bd-type" style={{ fontSize: 13, color: '#4a3a28' }}>
                {mission.location}
              </div>
              <div style={{ marginTop: 16 }}>
                <span className={`bd-stamp slam${result.success ? ' green' : ''}`} style={{ fontSize: 34 }}>
                  {result.success ? 'Mission accomplished' : 'Mission failed'}
                </span>
              </div>
              {!result.success && result.failureReason && (
                <div className="bd-type" style={{ marginTop: 14, fontSize: 14, color: '#7a1c12' }}>
                  Cause: {result.failureReason}
                </div>
              )}
            </div>
            <div style={{ textAlign: 'center', width: 200 }}>
              <div className="bd-photo" style={{ height: 120, transform: 'rotate(3deg)' }}>
                <span className="bd-clip" />
                <img src={assetUrl(mission.art.illustration)} alt="" draggable={false} />
              </div>
              {result.success && (
                <div style={{ marginTop: 10 }}>
                  <MedalIcon tier={result.medal} size={74} />
                  <div className="bd-stencil" style={{ fontSize: 16, color: '#1d140b' }}>
                    {result.medal === 'none' ? 'No decoration' : `${result.medal} medal`}
                  </div>
                  <div className="bd-type" style={{ fontSize: 26, color: '#1d140b' }}>
                    {result.totalScore}
                    <span style={{ fontSize: 13 }}> / 1000</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 34px', marginTop: 24 }}>
            {CATEGORY_LABELS.map(({ key, label }) => {
              const c = result.categories[key];
              return (
                <div key={key}>
                  <div className="bd-type" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#1d140b' }}>
                    <span>
                      <strong>{label}</strong> ({c.weight}%)
                    </span>
                    <span>
                      {c.raw}/100 · +{c.weighted}
                    </span>
                  </div>
                  <PencilBar value={c.raw} />
                  <div className="bd-hand" style={{ fontSize: 19, color: '#1c3f8a', lineHeight: 1.1, marginTop: 2 }}>
                    {c.note}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="bd-type"
            style={{
              marginTop: 22,
              padding: '12px 14px',
              border: '1px dashed rgba(60,40,20,0.5)',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 8,
              fontSize: 12.5,
              color: '#2a2016',
            }}
          >
            <div>Time: {Math.floor(s.durationSec / 60)}m {s.durationSec % 60}s</div>
            <div>Detected: {s.detections}×</div>
            <div>Alarms: {s.alarmsTriggered}</div>
            <div>
              Extracted: {s.operativesExtracted}/{s.operativesDeployed}
            </div>
            <div>Killed in action: {s.operativesKilled}</div>
            <div>
              Intelligence: {s.intelRecovered}/{s.intelTotal}
            </div>
            <div>
              Primary: {s.primaryCompleted}/{s.primaryTotal}
            </div>
            <div>
              Optional: {s.secondaryCompleted}/{s.secondaryTotal}
            </div>
            <div>Hostiles killed: {s.enemiesKilled}</div>
            <div>Subdued: {s.enemiesKnockedOut}</div>
            <div>Traces left: {s.evidenceLeft}</div>
          </div>

          {record?.bestResult && (
            <div className="bd-hand" style={{ fontSize: 22, color: '#8a1c12', marginTop: 12 }}>
              Personal best on file: {record.bestScore} pts ({record.bestMedal}) · fastest {Math.floor(record.bestTimeSec / 60)}m {record.bestTimeSec % 60}s
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 22, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="bd-btn small" onClick={onReturnMenu}>
                Headquarters
              </button>
              {!result.success && hasCheckpoint && (
                <button type="button" className="bd-btn small primary" onClick={onRestoreCheckpoint}>
                  Restore checkpoint
                </button>
              )}
              <button type="button" className="bd-btn small" onClick={onRetryMission}>
                Replay operation
              </button>
            </div>
            {result.success && onNextMission && (
              <button type="button" className="bd-btn danger" onClick={onNextMission}>
                Next dossier ▸
              </button>
            )}
            {result.success && !onNextMission && onCampaignSummary && (
              <button type="button" className="bd-btn danger" onClick={onCampaignSummary}>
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
  const rows = CAMPAIGN_MISSIONS.map((m) => ({ mission: m, rec: save.missionRecords[m.id] }));
  const total = rows.reduce((a, r) => a + (r.rec?.bestScore ?? 0), 0);
  const sum = (f: (r: MissionResult) => number): number => rows.reduce((a, r) => a + (r.rec?.bestResult ? f(r.rec.bestResult) : 0), 0);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="bd-paper lined" style={{ width: 'min(860px, 95vw)', padding: '32px 40px', transform: 'rotate(0.4deg)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="bd-type" style={{ fontSize: 12, letterSpacing: '0.2em', color: '#6a5232' }}>
              SERVICE RECORD · 1952 – 1959
            </div>
            <div className="bd-stencil" style={{ fontSize: 34, color: '#1d140b' }}>
              Black Dossier — closed
            </div>
          </div>
          <span className="bd-stamp green slam" style={{ fontSize: 22 }}>
            Campaign complete
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
          {rows.map(({ mission, rec }) => (
            <div key={mission.id} style={{ display: 'flex', alignItems: 'center', gap: 16, borderBottom: '1px dashed rgba(60,40,20,0.4)', paddingBottom: 10 }}>
              <MedalIcon tier={rec?.bestMedal ?? 'none'} size={42} />
              <div style={{ flex: 1 }}>
                <div className="bd-stencil-alt" style={{ fontSize: 20, color: '#1d140b' }}>
                  {mission.title}
                </div>
                <div className="bd-type" style={{ fontSize: 12, color: '#4a3a28' }}>
                  {mission.codeName}
                </div>
              </div>
              <div className="bd-type" style={{ textAlign: 'right', fontSize: 13, color: '#1d140b' }}>
                {rec?.bestScore ?? 0} pts · {rec?.bestMedal ?? 'none'}
                <br />
                detected {rec?.bestResult?.stats.detections ?? 0}× · {rec?.bestTimeSec ?? 0}s
              </div>
            </div>
          ))}
        </div>
        <div className="bd-type" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 18, fontSize: 13, color: '#2a2016' }}>
          <div>Total score: {total} / 3000</div>
          <div>Casualties: {sum((r) => r.stats.operativesKilled)}</div>
          <div>Detections: {sum((r) => r.stats.detections)}</div>
          <div>Intel recovered: {sum((r) => r.stats.intelRecovered)}</div>
          <div>Optional objectives: {sum((r) => r.stats.secondaryCompleted)}</div>
          <div>Alarms: {sum((r) => r.stats.alarmsTriggered)}</div>
        </div>
        <div style={{ textAlign: 'right', marginTop: 20 }}>
          <button type="button" className="bd-btn" onClick={onClose}>
            File the dossier
          </button>
        </div>
      </div>
    </div>
  );
};
