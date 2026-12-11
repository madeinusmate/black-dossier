import React from 'react';
import { artUrl } from '../render/assets';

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
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0c0907', overflow: 'hidden' }}>
      <img
        src={illustration ?? artUrl('menu_desk')}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.38,
          filter: 'sepia(0.4) brightness(0.8)',
          animation: 'bd-kenburns 18s ease-in-out infinite alternate',
        }}
      />
      <div className="bd-vignette" />
      <div className="bd-grain" />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(720px, 90vw)',
          zIndex: 10,
        }}
      >
        <div className="bd-paper" style={{ padding: '34px 40px 30px', transform: 'rotate(-0.6deg)' }}>
          <div className="bd-tape" style={{ top: -12, left: 40, transform: 'rotate(-4deg)' }} />
          <div className="bd-tape" style={{ top: -10, right: 50, transform: 'rotate(5deg)' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="bd-type" style={{ fontSize: 13, color: '#6a5232', letterSpacing: '0.2em' }}>
                DIRECTORATE OF SPECIAL OPERATIONS
              </div>
              <h1 className="bd-stencil" style={{ fontSize: 54, lineHeight: 1, color: '#1d140b', marginTop: 6 }}>
                {title}
              </h1>
              <div className="bd-type" style={{ fontSize: 18, color: '#4a3a28', marginTop: 4 }}>
                {subtitle}
              </div>
            </div>
            <span className="bd-stamp" style={{ fontSize: 20, marginTop: 8 }}>
              Top Secret
            </span>
          </div>

          <div className="bd-type" style={{ marginTop: 22, fontSize: 14, lineHeight: 1.8, color: '#2a1f14', minHeight: 130 }}>
            {error ? (
              <div style={{ color: '#8a1c12' }}>
                &gt; TRANSMISSION FAILED
                <br />
                &gt; {error}
                <br />
                &gt; Check your connection and reload the page.
              </div>
            ) : (
              LOG_LINES.slice(0, linesShown).map((line, i) => (
                <div key={line}>
                  &gt; {line}
                  {i === linesShown - 1 && fraction < 1 ? <span className="bd-blink"> _</span> : ' ... OK'}
                </div>
              ))
            )}
          </div>

          {!error && (
            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  height: 26,
                  background: '#1b140d',
                  border: '2px solid #1b140d',
                  position: 'relative',
                  overflow: 'hidden',
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent 0 10px, rgba(233,220,184,0.85) 10px 16px)',
                  backgroundSize: '100% 5px',
                  backgroundRepeat: 'repeat-x',
                  backgroundPosition: 'top',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 6,
                    bottom: 6,
                    width: `${fraction * 100}%`,
                    background: 'linear-gradient(90deg, #8a6a2a, #e8c878)',
                    transition: 'width 200ms ease',
                  }}
                />
              </div>
              <div className="bd-type" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 6, color: '#5a4630' }}>
                <span>{progress?.label?.toUpperCase().replace(/[:_]/g, ' ')}</span>
                <span>{Math.round(fraction * 100)}%</span>
              </div>
            </div>
          )}
          {tip && (
            <div className="bd-hand" style={{ marginTop: 16, fontSize: 24, color: '#1d3f8a', transform: 'rotate(-1deg)' }}>
              {tip}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
