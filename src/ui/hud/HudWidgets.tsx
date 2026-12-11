import React, { useEffect, useRef, useState } from 'react';
import type { FloorId, OperativeCommand, RadioMessage, WorldState } from '../../sim/types';
import { PxLamp, px } from './pxAssets';
import { drawSketchMap, type SketchTransform } from './sketchMap';

const MAP_W = 150;
const MAP_H = 104;
// The sketch is drawn at twice the art resolution and box-filtered down so ink lines land on whole pixels
const SKETCH_SCALE = 2;

export const NotebookMinimap: React.FC<{
  world: WorldState;
  tick: number;
  floor: FloorId;
  viewport: Array<{ x: number; z: number }> | null;
  onNavigate: (x: number, z: number) => void;
  onOpenFull: () => void;
}> = ({ world, tick, floor, viewport, onNavigate, onOpenFull }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sketchRef = useRef<HTMLCanvasElement | null>(null);
  const transformRef = useRef<SketchTransform | null>(null);
  const [tab, setTab] = useState<'map' | 'orders'>('map');

  useEffect(() => {
    if (tab !== 'map') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!sketchRef.current) sketchRef.current = document.createElement('canvas');
    const sketch = sketchRef.current;
    sketch.width = MAP_W * SKETCH_SCALE;
    sketch.height = MAP_H * SKETCH_SCALE;
    const sctx = sketch.getContext('2d');
    const ctx = canvas.getContext('2d');
    if (!sctx || !ctx) return;
    transformRef.current = drawSketchMap(sctx, world, {
      width: sketch.width,
      height: sketch.height,
      floor,
      padding: 8,
      viewport,
      detailed: false,
    });
    canvas.width = MAP_W;
    canvas.height = MAP_H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, MAP_W, MAP_H);
    ctx.drawImage(sketch, 0, 0, MAP_W, MAP_H);
  }, [world, tick, floor, viewport, tab]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    const rect = e.currentTarget.getBoundingClientRect();
    const t = transformRef.current;
    if (!t) return;
    const sx = ((e.clientX - rect.left) / rect.width) * MAP_W * SKETCH_SCALE;
    const sy = ((e.clientY - rect.top) / rect.height) * MAP_H * SKETCH_SCALE;
    const p = t.toWorld(sx, sy);
    onNavigate(p.x, p.z);
  };

  const objectives = world.objectives.filter((o) => !o.hiddenUntilUnlocked);

  return (
    <div className="px-ui hud-notebook" style={{ position: 'fixed', top: px(64), right: 14, zIndex: 25, transform: 'rotate(0.4deg)' }}>
      <div className="hud-rings" />
      <div className="px-paper hud-sheet" style={{ padding: '20px 12px 10px 22px', position: 'relative' }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 6, alignItems: 'center' }}>
          {(['map', 'orders'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`hud-tab${tab === t ? ' on' : ''}`}>
              {t === 'map' ? 'MAP' : 'ORDERS'}
            </button>
          ))}
          <span style={{ flex: 1 }} />
          <button type="button" onClick={onOpenFull} className="hud-tab mark" title="Open the full notebook (M)">
            M
          </button>
        </div>
        {tab === 'map' ? (
          <canvas
            ref={canvasRef}
            onClick={handleClick}
            className="hud-map"
            style={{ width: px(MAP_W), height: px(MAP_H) }}
            title="Click to move the camera there"
          />
        ) : (
          <div className="scroll-thin hud-orders" style={{ width: px(MAP_W), height: px(MAP_H), overflowY: 'auto', padding: '4px 8px' }}>
            {objectives.map((o, i) => (
              <div
                key={o.id}
                className="px-body"
                onClick={() => o.targetPos && onNavigate(o.targetPos.x, o.targetPos.z)}
                style={{
                  fontSize: px(5.5),
                  marginBottom: px(2),
                  color: o.status === 'failed' ? '#8a1c12' : o.kind === 'primary' ? '#1c2a5a' : '#5a4a2a',
                  textDecoration: o.status === 'completed' ? 'line-through' : 'none',
                  opacity: o.status === 'locked' ? 0.5 : 1,
                  cursor: o.targetPos ? 'pointer' : 'default',
                }}
              >
                {o.status === 'completed' ? '[x]' : '[ ]'} {i + 1}. {o.kind === 'secondary' ? '(opt) ' : ''}
                {o.title}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const RadioTeletype: React.FC<{ messages: RadioMessage[] }> = ({ messages }) => {
  const recent = messages.slice(-3);
  const latest = recent[recent.length - 1];
  const lampState = latest?.priority === 'alert' ? 'red' : latest?.priority === 'warning' ? 'orange' : 'green';
  return (
    <div className="px-ui" style={{ position: 'fixed', left: px(6), bottom: px(6), width: px(214), zIndex: 25 }}>
      <div className="px-metal" style={{ padding: `${px(2)} ${px(3)}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: px(4), marginBottom: px(3) }}>
          <PxLamp state={lampState} blink={latest?.priority === 'alert'} />
          <div style={{ flex: 1 }}>
            <div className="px-label px-engraved">FIELD RADIO</div>
            <div className="px-tiny" style={{ color: '#cdb07a', marginTop: 2 }}>
              CH 4 · 41.250 MC · SQUELCH ON
            </div>
          </div>
          {/* Dials */}
          {[0, 40].map((d) => (
            <span key={d} className="hud-dial" style={{ transform: `rotate(${d}deg)` }} />
          ))}
        </div>
        <div className="px-paper" style={{ padding: '6px 8px', minHeight: 72, maxHeight: 108, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          {recent.length === 0 && (
            <div className="px-term" style={{ color: '#6a5a3a' }}>
              -- STANDING BY --
            </div>
          )}
          {recent.map((m, i) => (
            <div
              key={m.id}
              className="px-term"
              style={{
                lineHeight: 1.25,
                marginBottom: 3,
                color: m.priority === 'alert' ? '#8a1c12' : m.priority === 'warning' ? '#7a4a10' : '#2a1d10',
                opacity: i === recent.length - 1 ? 1 : 0.55,
              }}
            >
              <span style={{ color: '#1c3f8a' }}>{m.sender}:</span> {m.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export interface ToastItem {
  id: number;
  text: string;
  tone: 'green' | 'red' | 'amber' | 'ink';
  ttl: number;
}

export const EventToasts: React.FC<{ toasts: ToastItem[] }> = ({ toasts }) => (
  <div
    className="px-ui"
    style={{
      position: 'fixed',
      top: px(64),
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: px(3),
      zIndex: 35,
      pointerEvents: 'none',
    }}
  >
    {toasts.map((t) => (
      <div key={t.id} className="px-paper px-drop" style={{ padding: '8px 14px' }}>
        <span className={`hud-stamp tone-${t.tone}`}>{t.text}</span>
      </div>
    ))}
  </div>
);

/** What the cursor is over, kept in a fixed strip above the field radio. */
export const HoverTag: React.FC<{ title: string; subtitle: string; hint: string }> = ({ title, subtitle, hint }) => (
  <div className="px-ui" style={{ position: 'fixed', left: px(6), bottom: px(86), width: px(214), zIndex: 32, pointerEvents: 'none' }}>
    <div className="px-paper" style={{ padding: '7px 10px 8px 12px', borderLeft: '5px solid #a8261c' }}>
      <div className="px-tiny" style={{ color: '#8a6a3a', letterSpacing: '0.14em' }}>
        IN SIGHT
      </div>
      <div className="px-label" style={{ color: '#1d140b', marginTop: 2 }}>
        {title}
      </div>
      <div className="px-body" style={{ fontSize: px(5.5), color: '#8a2a12', marginTop: px(1) }}>
        {subtitle}
      </div>
      <div className="px-tiny" style={{ color: '#5a4630', marginTop: px(2), lineHeight: 1.35 }}>
        {hint.toUpperCase()}
      </div>
    </div>
  </div>
);

export interface ContextAction {
  label: string;
  cmd: OperativeCommand;
  highlight?: boolean;
}

export const IndexCardMenu: React.FC<{
  x: number;
  y: number;
  title: string;
  actions: ContextAction[];
  onChoose: (a: ContextAction) => void;
}> = ({ x, y, title, actions, onChoose }) => (
  <div
    className="px-ui px-paper"
    style={{
      position: 'fixed',
      left: Math.min(window.innerWidth - 280, x),
      top: Math.min(window.innerHeight - 60 - actions.length * 30, y),
      width: px(124),
      padding: `0 0 ${px(2)}`,
      zIndex: 55,
    }}
    onContextMenu={(e) => e.preventDefault()}
  >
    <div className="hud-cardhead" style={{ marginBottom: 4 }}>
      {title}
    </div>
    {actions.map((a, i) => (
      <button
        key={i}
        type="button"
        className="px-body px-menu-row"
        onClick={() => onChoose(a)}
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          fontSize: px(6),
          padding: `${px(1.5)} ${px(4)}`,
          color: '#2a1d10',
          fontWeight: a.highlight ? 700 : 400,
        }}
      >
        {a.highlight ? '> ' : '  '}
        {a.label}
      </button>
    ))}
  </div>
);
