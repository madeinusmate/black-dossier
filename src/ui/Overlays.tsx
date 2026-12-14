import React, { useEffect, useRef, useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { HISTORICAL_ARCHIVE } from '../data/archive';
import { FIELD_MANUAL_SECTIONS } from '../data/fieldManual';
import type { UserSettings } from '../persistence/saveStore';
import { artUrl, assetUrl } from '../render/assets';
import type { CapabilityReport, GraphicsQuality } from '../render/capability';

interface PauseOrder {
  id: string;
  label: string;
  note: string;
  tilt: number;
  confirmLabel?: string;
  confirmNote?: string;
  run: () => void;
}

const PauseOrderCard: React.FC<{
  order: PauseOrder;
  active: boolean;
  armed: boolean;
  onHover: () => void;
  onChoose: () => void;
}> = ({ order, active, armed, onHover, onChoose }) => (
  <button
    type="button"
    role="menuitem"
    onMouseEnter={onHover}
    onClick={onChoose}
    className="bd-paper lined"
    style={{
      width: '100%',
      textAlign: 'left',
      border: 'none',
      padding: '11px 18px 9px',
      cursor: 'pointer',
      transform: `rotate(${order.tilt}deg) translateX(${active ? 18 : 0}px)`,
      transition: 'transform 160ms ease, filter 160ms ease',
      borderLeft: armed ? '6px solid #6e120c' : '6px solid #a8261c',
      filter: armed ? 'saturate(1.15)' : undefined,
    }}
  >
    <div style={{ minHeight: 46 }}>
      <div className="bd-stencil" style={{ fontSize: 22, color: armed ? '#6e120c' : '#1d140b', lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        {armed ? order.confirmLabel : order.label}
      </div>
      <div className="bd-type" style={{ fontSize: 12, color: armed ? '#6e120c' : '#5a4630' }}>
        {armed ? order.confirmNote : order.note}
      </div>
    </div>
  </button>
);

export const PauseMenu: React.FC<{
  codeName: string;
  title: string;
  location: string;
  year: string;
  illustration: string;
  checkpointLabel: string | null;
  onResume: () => void;
  onRestore: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onOpenManual: () => void;
  onAbort: () => void;
  onUiSound?: (kind: UiSound) => void;
}> = ({
  codeName,
  title,
  location,
  year,
  illustration,
  checkpointLabel,
  onResume,
  onRestore,
  onRestart,
  onOpenSettings,
  onOpenManual,
  onAbort,
  onUiSound,
}) => {
  const orders: PauseOrder[] = [
    { id: 'resume', label: 'Resume operation', note: 'The field is waiting', tilt: -1, run: onResume },
    ...(checkpointLabel
      ? [{ id: 'restore', label: 'Restore checkpoint', note: checkpointLabel, tilt: 0.6, run: onRestore }]
      : []),
    {
      id: 'restart',
      label: 'Restart operation',
      note: 'Begin again from insertion',
      tilt: -0.4,
      confirmLabel: 'Confirm restart',
      confirmNote: 'The squad drops back at insertion',
      run: onRestart,
    },
    { id: 'manual', label: 'Field manual', note: 'Specialists, stealth rules, controls', tilt: 0.8, run: onOpenManual },
    { id: 'options', label: 'Options', note: 'Audio, graphics, controls', tilt: -0.6, run: onOpenSettings },
    {
      id: 'abort',
      label: 'Abort to headquarters',
      note: 'Leave this operation',
      tilt: 0.5,
      confirmLabel: 'Confirm abort',
      confirmNote: 'You will leave the operation',
      run: onAbort,
    },
  ];
  const [cursor, setCursor] = useState(0);
  const [armed, setArmed] = useState<string | null>(null);
  const ordersRef = useRef(orders);
  ordersRef.current = orders;
  const cursorRef = useRef(0);
  const safeCursor = Math.min(cursor, Math.max(orders.length - 1, 0));
  cursorRef.current = safeCursor;
  const soundRef = useRef(onUiSound);
  soundRef.current = onUiSound;
  const soundReady = useRef(false);

  const run = (id: string): void => {
    const order = ordersRef.current.find((item) => item.id === id);
    if (!order) return;
    if (order.confirmLabel && armed !== id) {
      setArmed(id);
      soundRef.current?.('paper');
      return;
    }
    soundRef.current?.(order.confirmLabel ? 'stamp' : 'type');
    setArmed(null);
    order.run();
  };
  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    if (!soundReady.current) {
      soundReady.current = true;
      return;
    }
    soundRef.current?.('paper');
  }, [safeCursor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.code === 'Escape' || e.code === 'F9') return;
      const list = ordersRef.current;
      if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setCursor((i) => {
          const n = list.length;
          if (n === 0) return 0;
          return e.code === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n;
        });
        setArmed(null);
        return;
      }
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        const order = list[cursorRef.current];
        if (order) runRef.current(order.id);
        return;
      }
      e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <div className="bd-pause" role="dialog" aria-modal="true" aria-label="Operation paused">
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
          filter: 'brightness(0.72)',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,6,4,0.88) 0%, rgba(8,6,4,0.42) 46%, rgba(8,6,4,0.2) 100%)' }} />
      <div className="bd-vignette" />
      <div className="bd-grain" />

      <div className="bd-pause-stage">
        <div className="bd-pause-orders bd-fade-up" role="menu" aria-label="Paused operation">
          <div className="bd-type bd-pause-kicker" style={{ fontSize: 14, letterSpacing: '0.32em', color: '#c9b384' }}>
            DIRECTORATE OF SPECIAL OPERATIONS
          </div>
          <h2 className="bd-stencil bd-pause-title">
            Operation
            <br />
            paused
          </h2>
          <div className="bd-type" style={{ fontSize: 20, color: '#efe3c4', marginTop: 12 }}>
            {codeName}
          </div>
          <div className="bd-type" style={{ fontSize: 13, color: '#b9a984', marginTop: 4 }}>
            {location} · {year}
          </div>

          <div className="bd-pause-list">
            {orders.map((order, index) => (
              <PauseOrderCard
                key={order.id}
                order={order}
                active={index === safeCursor}
                armed={armed === order.id}
                onHover={() => {
                  setCursor(index);
                  if (armed && armed !== order.id) setArmed(null);
                }}
                onChoose={() => {
                  setCursor(index);
                  run(order.id);
                }}
              />
            ))}
          </div>
          <div className="bd-type" style={{ fontSize: 12, color: '#b9a984', marginTop: 16, letterSpacing: '0.04em' }}>
            Esc resumes the operation. Arrow keys choose.
          </div>
        </div>

        <aside className="bd-folder bd-pause-file bd-fade-up" data-tab={`${year} · ON HOLD`} style={{ padding: '26px 22px 20px' }}>
          <div className="bd-photo" style={{ height: 188, transform: 'rotate(1.4deg)' }}>
            <span className="bd-clip" />
            <img src={assetUrl(illustration)} alt="" draggable={false} />
          </div>
          <div className="bd-type" style={{ fontSize: 12, color: '#6a5232', marginTop: 16, letterSpacing: '0.12em' }}>
            {codeName}
          </div>
          <div className="bd-stencil-alt" style={{ fontSize: 26, color: '#1d140b', lineHeight: 1.05 }}>
            {title}
          </div>
          <div className="bd-type" style={{ fontSize: 13, color: '#3a2e20', marginTop: 4 }}>
            {location}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginTop: 14, minHeight: 72 }}>
            <div>
              <div className="bd-hand" style={{ fontSize: 26, color: '#1c3f8a', lineHeight: 0.95 }}>
                Clock stopped.
                <br />
                The field holds.
              </div>
              {checkpointLabel && (
                <div className="bd-type" style={{ fontSize: 12, color: '#3a2e20', marginTop: 8 }}>
                  Last mark · {checkpointLabel}
                </div>
              )}
            </div>
            <span className="bd-stamp slam" style={{ fontSize: 16, flexShrink: 0 }}>
              Paused
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const FieldManualModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [activeId, setActiveId] = useState(FIELD_MANUAL_SECTIONS[0]!.id);
  const section = FIELD_MANUAL_SECTIONS.find((s) => s.id === activeId) ?? FIELD_MANUAL_SECTIONS[0]!;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="bd-leather stitched"
        style={{ width: 'min(1100px, 96vw)', height: 'min(760px, 90vh)', padding: 18, display: 'flex', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ position: 'absolute', right: -40, top: 40, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 2 }}>
          {FIELD_MANUAL_SECTIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              title={s.title}
              className="bd-stencil-alt"
              style={{
                width: 44,
                padding: '12px 0',
                border: 'none',
                borderRadius: '0 6px 6px 0',
                cursor: 'pointer',
                fontSize: 12,
                color: '#1d140b',
                background: s.id === activeId ? '#e9dcb8' : ['#b9a47a', '#a89470', '#c4ad80'][i % 3],
                boxShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              {s.code.replace('FM-', '')}
            </button>
          ))}
        </div>
        <div className="bd-paper scroll-thin" style={{ flex: 0.8, padding: '30px 30px', boxShadow: 'inset -18px 0 24px rgba(80,60,30,0.22)' }}>
          <div className="bd-type" style={{ fontSize: 12, letterSpacing: '0.2em', color: '#6a5232' }}>
            FIELD MANUAL — RESTRICTED
          </div>
          <div className="bd-stencil" style={{ fontSize: 30, color: '#1d140b', marginTop: 4 }}>
            Operative handbook
          </div>
          <div className="bd-type" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 14, color: '#2a2016' }}>
            There is no rehearsal. Read this handbook before every operation: it is the only training you will get.
          </div>
          <div style={{ marginTop: 20 }}>
            {FIELD_MANUAL_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="bd-paper-btn"
                onClick={() => setActiveId(s.id)}
                style={{ display: 'block', width: '100%', fontSize: 15, padding: '8px 4px', fontWeight: s.id === activeId ? 700 : 400 }}
              >
                {s.code} · {s.title}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 22 }}>
            <button type="button" className="bd-btn small" onClick={onClose}>
              Close the manual
            </button>
          </div>
        </div>
        <div className="bd-paper lined scroll-thin" style={{ flex: 1.3, padding: '30px 34px', boxShadow: 'inset 18px 0 24px rgba(80,60,30,0.22)' }}>
          <span className="bd-stamp" style={{ fontSize: 14 }}>
            {section.code}
          </span>
          <div className="bd-stencil-alt" style={{ fontSize: 28, color: '#1d140b', marginTop: 10 }}>
            {section.title}
          </div>
          <div className="bd-type" style={{ fontSize: 13.5, color: '#4a3a28', marginTop: 4 }}>
            {section.summary}
          </div>
          {section.items.map((item) => (
            <div key={item.heading} style={{ marginTop: 18 }}>
              <div className="bd-type" style={{ fontSize: 15, fontWeight: 700, color: '#1d140b' }}>
                {item.heading}
              </div>
              <div className="bd-type" style={{ fontSize: 13.5, lineHeight: 1.75, color: '#2a2016', marginTop: 4 }}>
                {item.detail}
              </div>
              {item.tip && (
                <div className="bd-hand" style={{ fontSize: 23, color: '#1c3f8a', marginTop: 4 }}>
                  ✎ {item.tip}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const HistoricalArchiveModal: React.FC<{ unlockedIds: string[]; onClose: () => void }> = ({ unlockedIds, onClose }) => {
  const [selectedId, setSelectedId] = useState(HISTORICAL_ARCHIVE[0]!.id);
  const unlocked = new Set(unlockedIds);
  const isOpen = (id: string): boolean => Boolean(HISTORICAL_ARCHIVE.find((e) => e.id === id)?.unlockedByDefault) || unlocked.has(id);
  const entry = HISTORICAL_ARCHIVE.find((e) => e.id === selectedId) ?? HISTORICAL_ARCHIVE[0]!;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="bd-wood bd-rivets" style={{ width: 'min(1120px, 96vw)', height: 'min(760px, 90vh)', padding: 20, display: 'flex', gap: 18, borderRadius: 6 }} onClick={(e) => e.stopPropagation()}>
        <div className="scroll-thin" style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 8, paddingRight: 6 }}>
          <div className="bd-stencil bd-embossed" style={{ fontSize: 20, marginBottom: 4 }}>
            Archive drawer · {unlockedIds.length}/{HISTORICAL_ARCHIVE.length}
          </div>
          {HISTORICAL_ARCHIVE.map((e, i) => {
            const open = isOpen(e.id);
            return (
              <button
                key={e.id}
                type="button"
                data-tab={`${e.era}`}
                onClick={() => setSelectedId(e.id)}
                className="bd-folder"
                style={{
                  border: 'none',
                  textAlign: 'left',
                  padding: '10px 14px',
                  cursor: 'pointer',
                  marginTop: i === 0 ? 26 : 22,
                  filter: open ? 'none' : 'brightness(0.65) saturate(0.5)',
                  outline: e.id === selectedId ? '3px solid rgba(232,200,120,0.9)' : 'none',
                }}
              >
                <div className="bd-type" style={{ fontSize: 13, color: '#1d140b' }}>
                  {open ? e.title : 'Classified file'}
                </div>
                <div className="bd-type" style={{ fontSize: 10.5, color: '#6a5232' }}>
                  {open ? e.category : 'Complete an operation to declassify'}
                </div>
              </button>
            );
          })}
        </div>
        <div className="bd-paper scroll-thin" style={{ flex: 1, padding: '32px 38px', transform: 'rotate(0.3deg)', position: 'relative' }}>
          {isOpen(entry.id) ? (
            <>
              <span className="bd-stamp" style={{ position: 'absolute', right: 30, top: 26, fontSize: 18 }}>
                Declassified
              </span>
              <div className="bd-type" style={{ fontSize: 12, letterSpacing: '0.18em', color: '#6a5232' }}>
                {entry.category.toUpperCase()} · {entry.era}
              </div>
              <div className="bd-stencil-alt" style={{ fontSize: 30, color: '#1d140b', marginTop: 6, maxWidth: '78%' }}>
                {entry.title}
              </div>
              <div className="bd-type" style={{ fontSize: 15, color: '#3a2e20', marginTop: 12, fontWeight: 700 }}>
                {entry.summary}
              </div>
              <p className="bd-type" style={{ fontSize: 14, lineHeight: 1.85, color: '#2a2016', marginTop: 12 }}>
                {entry.body}
              </p>
              <div className="bd-type" style={{ fontSize: 12.5, lineHeight: 1.6, marginTop: 22, padding: '10px 12px', border: '2px solid rgba(28,63,138,0.5)', color: '#1c2a5a' }}>
                <strong>{entry.classification}.</strong> {entry.fictionalClarification}
              </div>
            </>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <span className="bd-stamp" style={{ fontSize: 34 }}>
                Classified
              </span>
              <div className="bd-type" style={{ fontSize: 14, color: '#4a3a28' }}>
                This file is sealed until the related operation is completed.
              </div>
            </div>
          )}
          <div style={{ position: 'absolute', right: 26, bottom: 20 }}>
            <button type="button" className="bd-btn small" onClick={onClose}>
              Close drawer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Check: React.FC<{ checked: boolean; label: string; onChange: (v: boolean) => void }> = ({ checked, label, onChange }) => (
  <label className="bd-type" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer', margin: '7px 0', color: '#1d140b' }}>
    <span className="bd-check">{checked ? '✓' : ''}</span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ display: 'none' }} />
    {label}
  </label>
);

export const SettingsModal: React.FC<{
  settings: UserSettings;
  capabilities: CapabilityReport;
  onChange: (next: UserSettings) => void;
  onResetSave?: () => void;
  onClose: () => void;
}> = ({ settings, capabilities, onChange, onResetSave, onClose }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="bd-paper lined scroll-thin"
        style={{ width: 'min(620px, 94vw)', maxHeight: 'calc(100vh - 48px)', padding: '30px 36px', transform: 'rotate(-0.4deg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bd-type" style={{ fontSize: 12, letterSpacing: '0.2em', color: '#6a5232' }}>
          FORM 27-B · EQUIPMENT REQUISITION
        </div>
        <div className="bd-stencil" style={{ fontSize: 28, color: '#1d140b' }}>
          Options
        </div>

        <div className="bd-stencil-alt" style={{ fontSize: 16, color: '#8a1c12', marginTop: 16 }}>
          Audio
        </div>
        <Check checked={settings.audio.muted} label="Mute all sound" onChange={(v) => onChange({ ...settings, audio: { ...settings.audio, muted: v } })} />
        {(
          [
            ['masterVolume', 'Master volume'],
            ['musicVolume', 'Music'],
            ['sfxVolume', 'Field effects'],
            ['ambienceVolume', 'Ambience'],
            ['uiVolume', 'Interface'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="bd-type" style={{ display: 'grid', gridTemplateColumns: '170px 1fr 50px', alignItems: 'center', gap: 12, fontSize: 13, margin: '8px 0', color: '#1d140b' }}>
            {label}
            <input
              type="range"
              className="bd-range"
              min={0}
              max={1}
              step={0.05}
              aria-label={label}
              value={settings.audio[key]}
              onChange={(e) => onChange({ ...settings, audio: { ...settings.audio, [key]: Number(e.target.value) } })}
            />
            <span>{Math.round(settings.audio[key] * 100)}%</span>
          </label>
        ))}
        <div className="bd-type" style={{ fontSize: 12, lineHeight: 1.45, marginTop: 4, color: '#4a3a28' }}>
          Sound effects:{' '}
          <a
            href="https://elevenlabs.io/sound-effects"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 2 }}
          >
            ElevenLabs · elevenlabs.io
          </a>
        </div>

        <div className="bd-stencil-alt" style={{ fontSize: 16, color: '#8a1c12', marginTop: 14 }}>
          Graphics
        </div>
        <div className="bd-type" style={{ fontSize: 12, color: '#5a4630' }}>
          Recommended for this machine: {capabilities.recommendedQuality.toUpperCase()} ({capabilities.rendererInfo.slice(0, 60)})
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
            <button key={q} type="button" className={settings.graphicsQuality === q ? 'bd-btn small primary' : 'bd-btn small'} onClick={() => onChange({ ...settings, graphicsQuality: q })}>
              {q}
            </button>
          ))}
        </div>
        <div className="bd-type" style={{ fontSize: 13, color: '#1d140b', marginTop: 10 }}>
          Pixel art (game view)
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          {(
            [
              ['off', 'Off — smooth'],
              ['classic', 'Classic'],
              ['chunky', 'Chunky'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className={settings.pixelArt === mode ? 'bd-btn small primary' : 'bd-btn small'}
              onClick={() => onChange({ ...settings, pixelArt: mode })}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="bd-stencil-alt" style={{ fontSize: 16, color: '#8a1c12', marginTop: 14 }}>
          Controls &amp; display
        </div>
        <Check checked={settings.edgeScrolling} label="Scroll the camera at the screen edges" onChange={(v) => onChange({ ...settings, edgeScrolling: v })} />
        <Check checked={settings.showVisionConesDefault} label="Show guard vision cones by default (V)" onChange={(v) => onChange({ ...settings, showVisionConesDefault: v })} />
        <Check checked={settings.showDiagnostics} label="Developer diagnostics overlay (F9)" onChange={(v) => onChange({ ...settings, showDiagnostics: v })} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
          {onResetSave ? (
            confirmReset ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="bd-btn small danger"
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                  }}
                >
                  Burn the files
                </button>
                <button type="button" className="bd-btn small" onClick={() => setConfirmReset(false)}>
                  Keep them
                </button>
              </div>
            ) : (
              <button type="button" className="bd-btn small danger" onClick={() => setConfirmReset(true)}>
                Erase campaign progress
              </button>
            )
          ) : (
            <span />
          )}
          <button type="button" className="bd-btn small" onClick={onClose}>
            Sign &amp; close
          </button>
        </div>
      </div>
    </div>
  );
};
