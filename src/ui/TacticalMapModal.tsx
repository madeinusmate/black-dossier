import React, { useEffect, useRef, useState } from 'react';
import type { FloorId, WorldState } from '../sim/types';
import { drawSketchMap } from './hud/sketchMap';

interface TacticalMapModalProps {
  world: WorldState;
  initialFloor: FloorId;
  onClose: () => void;
}

const LEGEND: Array<{ mark: string; color: string; text: string }> = [
  { mark: '●', color: '#1c3f8a', text: 'Our people' },
  { mark: '●→', color: '#b0221a', text: 'Confirmed hostile & facing' },
  { mark: '(?)', color: '#b0221a', text: 'Unconfirmed — briefing estimate' },
  { mark: '- - -', color: '#b0221a', text: 'Patrol route (observed)' },
  { mark: '◯', color: '#b0221a', text: 'Objective (crossed when done)' },
  { mark: '✕', color: '#1e6e34', text: 'Extraction' },
  { mark: '✚', color: '#1e6e34', text: 'Supply drop' },
  { mark: 'xxxx', color: '#303034', text: 'Wire fence' },
  { mark: '||||', color: '#303034', text: 'Stairs / ladder / climb' },
];

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({ world, initialFloor, onClose }) => {
  const [floor, setFloor] = useState<FloorId>(initialFloor);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const W = 760;
  const H = 560;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSketchMap(ctx, world, { width: W, height: H, floor, padding: 22, viewport: null, detailed: true });
  }, [world, floor, world.tick]);

  const objectives = world.objectives.filter((o) => !o.hiddenUntilUnlocked);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="bd-leather"
        style={{ padding: 14, display: 'flex', gap: 0, maxWidth: '97vw', maxHeight: '94vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left page: notes */}
        <div
          className="bd-paper lined"
          style={{ width: 330, padding: '26px 22px', borderRight: '2px solid rgba(80,60,30,0.35)', boxShadow: 'inset -12px 0 18px rgba(80,60,30,0.18)' }}
        >
          <div className="bd-stencil" style={{ fontSize: 22, color: '#1d140b' }}>
            {world.missionDef.codeName}
          </div>
          <div className="bd-type" style={{ fontSize: 12, color: '#6a5232', marginBottom: 14 }}>
            Field notebook — informational only
          </div>
          <div className="bd-hand" style={{ fontSize: 24, color: '#8a1c12', marginBottom: 4 }}>
            Orders
          </div>
          {objectives.map((o, i) => (
            <div
              key={o.id}
              className="bd-hand"
              style={{
                fontSize: 21,
                lineHeight: 1.1,
                color: o.status === 'failed' ? '#8a1c12' : o.kind === 'primary' ? '#1c2a5a' : '#5a4a2a',
                textDecoration: o.status === 'completed' ? 'line-through' : 'none',
                opacity: o.status === 'locked' ? 0.55 : 1,
                marginBottom: 3,
              }}
            >
              {i + 1}. {o.kind === 'secondary' ? '(opt) ' : ''}
              {o.title}
            </div>
          ))}
          <div className="bd-hand" style={{ fontSize: 24, color: '#8a1c12', margin: '14px 0 4px' }}>
            Key
          </div>
          {LEGEND.map((l) => (
            <div key={l.text} className="bd-hand" style={{ fontSize: 19, lineHeight: 1.1, color: '#2a2a30', display: 'flex', gap: 10 }}>
              <span style={{ color: l.color, width: 54, display: 'inline-block' }}>{l.mark}</span>
              {l.text}
            </div>
          ))}
        </div>

        {/* Right page: map */}
        <div className="bd-paper grid" style={{ padding: '16px 18px 12px', position: 'relative' }}>
          <div style={{ position: 'absolute', right: -46, top: 40, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {world.missionDef.floors.map((f) => (
              <button
                key={f}
                type="button"
                className="bd-stencil-alt"
                onClick={() => setFloor(f)}
                style={{
                  width: 42,
                  padding: '10px 0',
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: '0 6px 6px 0',
                  color: '#1d140b',
                  fontSize: 13,
                  background: floor === f ? '#e9dcb8' : '#b9a47a',
                  boxShadow: '2px 2px 4px rgba(0,0,0,0.45)',
                }}
              >
                F{f + 1}
              </button>
            ))}
          </div>
          <canvas ref={canvasRef} style={{ width: W, height: H, display: 'block', maxWidth: '62vw', maxHeight: '78vh' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <span className="bd-hand" style={{ fontSize: 20, color: '#1c3f8a' }}>
              {floor === 0 ? 'Ground level' : 'Upper level / rooftops'}
            </span>
            <button type="button" className="bd-btn small" onClick={onClose}>
              Close notebook (M)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
