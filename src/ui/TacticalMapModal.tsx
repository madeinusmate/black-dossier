import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FloorId, WorldState } from '../sim/types';
import { drawSketchMap, type SketchTransform } from './hud/sketchMap';
import './hud/FieldNotes.css';

interface TacticalMapModalProps {
  world: WorldState;
  initialFloor: FloorId;
  onNavigate: (x: number, z: number) => void;
  onClose: () => void;
}

interface LegendRow {
  swatch: string;
  ink: string;
  text: string;
  dashed?: boolean;
}

const LEGEND: LegendRow[] = [
  { swatch: '●', ink: '#1c3f8a', text: 'Our people. A ring means selected.' },
  { swatch: '', ink: '#143470', text: 'Selected walk, from the man to the order.', dashed: true },
  { swatch: '', ink: '#7a4e12', text: 'Selected run. Louder than a walk.', dashed: true },
  { swatch: '○', ink: '#143470', text: 'Waypoint on that route.' },
  { swatch: '⊕', ink: '#143470', text: 'Ordered point.' },
  { swatch: '≡', ink: '#303034', text: 'Route leaves this floor.' },
  { swatch: '●→', ink: '#b0221a', text: 'Confirmed hostile, and the way he faces.' },
  { swatch: '?', ink: '#b0221a', text: 'Unconfirmed. Briefing estimate only.' },
  { swatch: '- -', ink: '#b0221a', text: 'Patrol route already observed.' },
  { swatch: '◯', ink: '#b0221a', text: 'Objective. Crossed out when done.' },
  { swatch: '✕', ink: '#1e6e34', text: 'Extraction.' },
  { swatch: '✚', ink: '#1e6e34', text: 'Supply drop.' },
  { swatch: '■', ink: '#b0221a', text: 'Locked door.' },
  { swatch: 'xxxx', ink: '#303034', text: 'Wire fence.' },
  { swatch: '||||', ink: '#6a3414', text: 'Stairs, ladder, or climb. Click it to change floor.' },
];

const floorName = (level: FloorId): string => {
  if (level === 0) return 'Ground level';
  if (level === 1) return 'Upper level';
  return 'Top level';
};

export const TacticalMapModal: React.FC<TacticalMapModalProps> = ({ world, initialFloor, onNavigate, onClose }) => {
  const [floor, setFloor] = useState<FloorId>(initialFloor);
  const bookRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transform = useRef<SketchTransform | null>(null);
  const [mapBox, setMapBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const measure = (): void => {
      const bounds = slot.getBoundingClientRect();
      const width = Math.max(0, Math.floor(bounds.width) - 16);
      const height = Math.max(0, Math.floor(bounds.height) - 16);
      setMapBox((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || mapBox.width < 80 || mapBox.height < 80) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(mapBox.width * pixelRatio);
    canvas.height = Math.floor(mapBox.height * pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    transform.current = drawSketchMap(ctx, world, {
      width: mapBox.width,
      height: mapBox.height,
      floor,
      padding: mapBox.width < 520 ? 14 : 22,
      viewport: null,
      detailed: true,
    });
  }, [world, floor, world.tick, mapBox.width, mapBox.height]);

  const onBookKey = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'Tab') return;
    const book = bookRef.current;
    if (!book) return;
    const focusable = Array.from(book.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  };

  const objectives = world.objectives.filter((objective) => !objective.hiddenUntilUnlocked);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={bookRef}
        className="fn-book bd-leather"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fn-book-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={onBookKey}
      >
        <header className="fn-book-bar">
          <div className="fn-book-title">
            <div id="fn-book-title" className="fn-book-code">
              {world.missionDef.codeName}
            </div>
            <div className="fn-book-sub">Click the map to look there. Esc closes.</div>
          </div>
          <div className="fn-floors" role="group" aria-label="Floor">
            {world.missionDef.floors.map((level) => (
              <button
                key={level}
                type="button"
                className="fn-floor"
                aria-pressed={floor === level}
                onClick={() => setFloor(level)}
              >
                F{level + 1}
              </button>
            ))}
          </div>
          <button ref={closeRef} type="button" className="bd-btn small" onClick={onClose}>
            Close <kbd className="fn-kbd">Esc</kbd>
          </button>
        </header>
        <div className="fn-book-body">
          <div className="fn-map-slot" ref={slotRef}>
            <canvas
              ref={canvasRef}
              aria-label={`${floorName(floor)} sketch map. Click to move the camera.`}
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect();
                if (!transform.current || !box.width || !box.height) return;
                const { x, z } = transform.current.toWorld(
                  (event.clientX - box.left) * mapBox.width / box.width,
                  (event.clientY - box.top) * mapBox.height / box.height,
                );
                if (x < 0 || z < 0 || x > world.missionDef.mapWidth || z > world.missionDef.mapDepth) return;
                onNavigate(x, z);
                onClose();
              }}
            />
            <div className="fn-floor-chip">{floorName(floor)}</div>
          </div>
          <aside className="fn-notes scroll-thin" aria-label="Orders and key">
            <h2 className="fn-notes-heading">Orders</h2>
            {objectives.length === 0 && <p className="fn-order-line">No orders on the sheet.</p>}
            {objectives.map((objective, index) => (
              <p
                key={objective.id}
                className="fn-order-line"
                data-kind={objective.kind}
                data-status={objective.status}
              >
                {index + 1}. {objective.kind === 'secondary' ? 'Optional. ' : ''}
                {objective.title}
              </p>
            ))}
            <h2 className="fn-notes-heading fn-key-heading">Key</h2>
            <div className="fn-key-list">
              {LEGEND.map((row) => (
                <div key={row.text} className="fn-key-row">
                  {row.dashed ? (
                    <span className="fn-key-dash" style={{ color: row.ink }} aria-hidden />
                  ) : (
                    <span className="fn-key-mark" style={{ color: row.ink }} aria-hidden>
                      {row.swatch}
                    </span>
                  )}
                  <span>{row.text}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
