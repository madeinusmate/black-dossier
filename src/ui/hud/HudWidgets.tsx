import React, { useEffect, useRef, useState } from 'react';
import type { FloorId, OperativeCommand, RadioMessage, WorldState } from '../../sim/types';
import { PxLamp, px, pxSpriteUrl } from './pxAssets';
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
    <div className="px-ui" style={{ position: 'fixed', top: px(62), right: px(6), zIndex: 25 }}>
      {/* Binder rings */}
      <div
        style={{
          position: 'absolute',
          top: px(-5),
          left: px(8),
          right: px(8),
          height: px(12),
          backgroundImage: `url(${pxSpriteUrl('spiral')})`,
          backgroundSize: `${px(8)} ${px(12)}`,
          backgroundRepeat: 'repeat-x',
          backgroundPositionX: px(2),
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />
      <div className="px-paper" style={{ padding: `${px(7)} ${px(3)} ${px(3)}`, position: 'relative' }}>
        <div style={{ display: 'flex', gap: px(2), marginBottom: px(2), alignItems: 'center' }}>
          {(['map', 'orders'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="px-tiny"
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: `${px(1.5)} ${px(3)}`,
                background: tab === t ? '#2a4a8a' : 'transparent',
                color: tab === t ? '#f2ead0' : '#2a4a8a',
                boxShadow: tab === t ? `0 0 0 ${px(1)} #10203a` : 'none',
              }}
            >
              {t === 'map' ? 'MAP' : 'ORDERS'}
            </button>
          ))}
          <span style={{ flex: 1 }} />
          <button
            type="button"
            onClick={onOpenFull}
            className="px-tiny"
            title="Open the full notebook (M)"
            style={{ border: 'none', cursor: 'pointer', padding: `${px(1.5)} ${px(3)}`, background: '#8a1c12', color: '#f6e8c2', boxShadow: `0 0 0 ${px(1)} #3a0a06` }}
          >
            M
          </button>
        </div>
        {tab === 'map' ? (
          <canvas
            ref={canvasRef}
            onClick={handleClick}
            className="px-img"
            style={{ width: px(MAP_W), height: px(MAP_H), cursor: 'crosshair', boxShadow: `0 0 0 ${px(1)} rgba(60,40,20,0.5)` }}
            title="Click to move the camera there"
          />
        ) : (
          <div className="scroll-thin" style={{ width: px(MAP_W), height: px(MAP_H), overflowY: 'auto', padding: `${px(1)} ${px(2)}` }}>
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
            <div className="px-label px-ink" style={{ color: '#e6eadf' }}>
              FIELD RADIO
            </div>
            <div className="px-tiny px-ink" style={{ color: '#9fb2a4', marginTop: px(1) }}>
              CH 4 · 41.250 MC · SQUELCH ON
            </div>
          </div>
          {/* Dials */}
          {[0, 1].map((d) => (
            <span
              key={d}
              style={{
                width: px(10),
                height: px(10),
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #8a8f88 0 30%, #3a3e3a 30% 70%, #151715 70%)',
                boxShadow: `0 0 0 ${px(1)} #050605`,
              }}
            />
          ))}
        </div>
        <div className="px-paper" style={{ padding: `${px(2)} ${px(3)}`, minHeight: px(36), maxHeight: px(52), overflow: 'hidden' }}>
          {recent.length === 0 && (
            <div className="px-term" style={{ fontSize: px(7.5), color: '#6a5a3a' }}>
              -- STANDING BY --
            </div>
          )}
          {recent.map((m, i) => (
            <div
              key={m.id}
              className="px-term"
              style={{
                fontSize: px(7.5),
                lineHeight: 1,
                marginBottom: px(1.5),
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

const TOAST_INK: Record<ToastItem['tone'], string> = {
  green: '#1f6a2a',
  red: '#a01c12',
  amber: '#8a5a10',
  ink: '#2a1d10',
};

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
      <div key={t.id} className="px-paper px-drop" style={{ padding: `${px(2)} ${px(6)}` }}>
        <span
          className="px-label"
          style={{
            display: 'inline-block',
            padding: `${px(1)} ${px(3)}`,
            color: TOAST_INK[t.tone],
            boxShadow: `0 0 0 ${px(1)} ${TOAST_INK[t.tone]}`,
            transform: 'rotate(-1.5deg)',
          }}
        >
          {t.text.toUpperCase()}
        </span>
      </div>
    ))}
  </div>
);

/** What the cursor is over, kept in a fixed strip above the field radio. */
export const HoverTag: React.FC<{ title: string; subtitle: string; hint: string }> = ({ title, subtitle, hint }) => (
  <div className="px-ui" style={{ position: 'fixed', left: px(6), bottom: px(86), width: px(214), zIndex: 32, pointerEvents: 'none' }}>
    <div className="px-paper" style={{ padding: `${px(2)} ${px(4)}` }}>
      <div className="px-tiny" style={{ color: '#8a6a3a', letterSpacing: '0.08em' }}>
        IN SIGHT
      </div>
      <div className="px-label" style={{ color: '#1d140b', marginTop: px(1) }}>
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
    <div className="px-label" style={{ background: '#a8261c', color: '#f6e8c2', padding: `${px(2)} ${px(4)}`, marginBottom: px(2) }}>
      {title.toUpperCase()}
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
