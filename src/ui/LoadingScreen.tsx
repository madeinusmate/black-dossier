import React from 'react';
import { artUrl } from '../render/assets';
import './CampaignDesk.css';

interface LoadingScreenProps {
  title: string;
  subtitle: string;
  progress: { loaded: number; total: number; label: string } | null;
  error: string | null;
  illustration?: string;
  tip?: string;
}

const LOG_LINES = [
  'ESTABLISHING SECURE LINE',
  'DECRYPTING PERSONNEL FILES',
  'DEVELOPING RECONNAISSANCE FILM',
  'PLOTTING PATROL ROUTES',
  'SYNCHRONISING WATCHES',
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ title, subtitle, progress, error, illustration, tip }) => {
  const fraction = progress ? Math.min(1, progress.loaded / Math.max(1, progress.total)) : 0;
  const linesShown = Math.max(1, Math.ceil(fraction * LOG_LINES.length));
  const progressLabel = progress?.label?.toUpperCase().replace(/[:_]/g, ' ') ?? '';
  const percent = Math.round(fraction * 100);
  return (
    <div className="campaign-desk desk-loading">
      <img src={illustration ?? artUrl('menu_desk')} alt="" className="desk-plate desk-plate-load" />
      <div className="bd-vignette" />
      <div className="bd-grain" />
      <div className="desk-loading-stage">
        <div className="bd-paper desk-loading-sheet">
          <div className="bd-tape" style={{ top: -12, left: 40, transform: 'rotate(-4deg)' }} />
          <div className="bd-tape" style={{ top: -10, right: 50, transform: 'rotate(5deg)' }} />
          <div className="desk-loading-head">
            <div className="desk-loading-titles">
              <div className="bd-type desk-loading-kicker">DIRECTORATE OF SPECIAL OPERATIONS</div>
              <h1 className="bd-stencil desk-loading-title">{title}</h1>
              <div className="bd-type desk-loading-sub">{subtitle}</div>
            </div>
            <span className="bd-stamp desk-stamp-clear desk-loading-seal">Top Secret</span>
          </div>

          <div className="bd-type desk-loading-log" aria-live="polite">
            {error ? (
              <div className="desk-loading-error">
                &gt; TRANSMISSION FAILED
                <br />
                &gt; {error}
                <br />
                &gt; Check your connection and reload the page.
              </div>
            ) : (
              LOG_LINES.slice(0, linesShown).map((line, lineIndex) => (
                <div key={line}>
                  &gt; {line}
                  {lineIndex === linesShown - 1 && fraction < 1 ? <span className="bd-blink"> _</span> : ' ... OK'}
                </div>
              ))
            )}
          </div>

          {!error && (
            <div>
              <div
                className="desk-meter"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={progressLabel || `${percent} percent`}
              >
                <div className="desk-meter-fill" style={{ width: `${percent}%` }} />
              </div>
              <div className="bd-type desk-meter-readout">
                <span className="desk-meter-name">{progressLabel}</span>
                <span>{percent}%</span>
              </div>
            </div>
          )}
          {tip && <div className="bd-hand desk-loading-tip">{tip}</div>}
        </div>
      </div>
    </div>
  );
};
