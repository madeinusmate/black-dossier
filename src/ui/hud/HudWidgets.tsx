import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FloorId, OperativeCommand, RadioMessage, WorldState } from '../../sim/types';
import { PxLamp } from './pxAssets';
import { drawSketchMap, type SketchTransform } from './sketchMap';
import './FieldNotes.css';

const bindFieldBlock = (name: string, node: HTMLElement | null): (() => void) => {
  if (!node || typeof ResizeObserver === 'undefined') {
    document.documentElement.style.setProperty(name, '0px');
    return () => undefined;
  }
  const publish = (): void => {
    const measured = Math.ceil(node.getBoundingClientRect().height);
    const block = measured > 0 ? measured + 8 : 0;
    document.documentElement.style.setProperty(name, `${block}px`);
  };
  publish();
  const observer = new ResizeObserver(publish);
  observer.observe(node);
  return () => {
    observer.disconnect();
    document.documentElement.style.setProperty(name, '0px');
  };
};

const shieldTab = (node: HTMLElement | null): (() => void) => {
  if (!node) return () => undefined;
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Tab') event.stopPropagation();
  };
  node.addEventListener('keydown', onKey);
  return () => node.removeEventListener('keydown', onKey);
};

export const NotebookMinimap: React.FC<{
  world: WorldState;
  tick: number;
  floor: FloorId;
  viewport: Array<{ x: number; z: number }> | null;
  onNavigate: (x: number, z: number) => void;
  onOpenFull: () => void;
}> = ({ world, tick, floor, viewport, onNavigate, onOpenFull }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transformRef = useRef<SketchTransform | null>(null);
  const spaceRef = useRef({ width: 240, height: 120 });
  const [tab, setTab] = useState<'map' | 'orders'>('map');
  const [mapBox, setMapBox] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const releaseBlock = bindFieldBlock('--fn-map-block', rootRef.current);
    const releaseTab = shieldTab(rootRef.current);
    return () => {
      releaseBlock();
      releaseTab();
    };
  }, []);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || tab !== 'map') return;
    const measure = (): void => {
      const bounds = frame.getBoundingClientRect();
      const width = Math.max(0, Math.floor(bounds.width));
      const height = Math.max(0, Math.floor(bounds.height));
      setMapBox((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [tab]);

  useLayoutEffect(() => {
    if (tab !== 'map' || mapBox.width < 40 || mapBox.height < 40) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(mapBox.width * pixelRatio);
    canvas.height = Math.floor(mapBox.height * pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    spaceRef.current = { width: mapBox.width, height: mapBox.height };
    transformRef.current = drawSketchMap(ctx, world, {
      width: mapBox.width,
      height: mapBox.height,
      floor,
      padding: mapBox.height < 120 ? 6 : 8,
      viewport,
      detailed: false,
    });
  }, [world, tick, floor, viewport, tab, mapBox.width, mapBox.height]);

  const handleClick = (event: React.MouseEvent<HTMLCanvasElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    const transform = transformRef.current;
    const space = spaceRef.current;
    if (!transform || rect.width === 0 || rect.height === 0) return;
    const canvasX = ((event.clientX - rect.left) / rect.width) * space.width;
    const canvasY = ((event.clientY - rect.top) / rect.height) * space.height;
    const point = transform.toWorld(canvasX, canvasY);
    onNavigate(point.x, point.z);
  };

  const onTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, current: 'map' | 'orders'): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    const next = current === 'map' ? 'orders' : 'map';
    setTab(next);
    const sibling = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-tab="${next}"]`);
    sibling?.focus({ preventScroll: true });
  };

  const onOrderKey = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    event.stopPropagation();
    const list = event.currentTarget.parentElement;
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const current = rows.indexOf(event.currentTarget);
    if (current < 0 || rows.length === 0) return;
    const nextIndex = event.key === 'ArrowDown' ? (current + 1) % rows.length : (current - 1 + rows.length) % rows.length;
    rows[nextIndex]?.focus({ preventScroll: true });
  };

  const objectives = world.objectives.filter((objective) => !objective.hiddenUntilUnlocked);

  return (
    <section ref={rootRef} className="fn-rail fn-notebook hud-notebook px-ui" aria-label="Field notebook">
      <div className="hud-rings" />
      <div className="px-paper hud-sheet fn-sheet">
        <div className="fn-tabs">
          <div className="fn-tablist" role="tablist" aria-label="Notebook pages">
            <button
              type="button"
              role="tab"
              id="fn-tab-map"
              data-tab="map"
              aria-selected={tab === 'map'}
              aria-controls="fn-panel-map"
              className="fn-tab"
              onClick={() => setTab('map')}
              onKeyDown={(event) => onTabKey(event, 'map')}
            >
              Map
            </button>
            <button
              type="button"
              role="tab"
              id="fn-tab-orders"
              data-tab="orders"
              aria-selected={tab === 'orders'}
              aria-controls="fn-panel-orders"
              className="fn-tab"
              onClick={() => setTab('orders')}
              onKeyDown={(event) => onTabKey(event, 'orders')}
            >
              Orders
            </button>
          </div>
          <button type="button" className="fn-tab fn-tab-mark" onClick={onOpenFull} aria-keyshortcuts="M" title="Open the full notebook (M)">
            <kbd className="fn-kbd">M</kbd>
            Book
          </button>
        </div>
        {tab === 'map' ? (
          <div className="fn-map-frame" id="fn-panel-map" role="tabpanel" aria-labelledby="fn-tab-map" ref={frameRef}>
            <canvas
              ref={canvasRef}
              onClick={handleClick}
              className="hud-map"
              role="img"
              aria-label="Sketch map. Click to look at that place. Selected routes are drawn on it."
            />
          </div>
        ) : (
          <div className="fn-orders scroll-thin" id="fn-panel-orders" role="tabpanel" aria-labelledby="fn-tab-orders">
            {objectives.length === 0 && <p className="fn-empty">No orders on the sheet.</p>}
            {objectives.map((objective, index) => (
              <button
                key={objective.id}
                type="button"
                className="fn-order"
                data-kind={objective.kind}
                data-status={objective.status}
                disabled={!objective.targetPos || objective.status === 'locked'}
                onClick={() => {
                  if (objective.targetPos) onNavigate(objective.targetPos.x, objective.targetPos.z);
                }}
                onKeyDown={onOrderKey}
              >
                {objective.status === 'completed' ? 'Done' : objective.status === 'failed' ? 'Failed' : objective.status === 'locked' ? 'Locked' : 'Open'}
                {' · '}
                {index + 1}. {objective.kind === 'secondary' ? 'Optional. ' : ''}
                {objective.title}
              </button>
            ))}
          </div>
        )}
        <div className="fn-foot">
          <ul className="fn-mini-key" aria-label="Map key">
            <li><i className="fn-swatch fn-swatch-us" aria-hidden />Us</li>
            <li><i className="fn-swatch fn-swatch-foe" aria-hidden />Seen</li>
            <li><i className="fn-swatch fn-swatch-guess" aria-hidden>?</i></li>
            <li><i className="fn-swatch fn-swatch-route" aria-hidden />Walk</li>
            <li><i className="fn-swatch fn-swatch-run" aria-hidden />Run</li>
            <li><i className="fn-swatch fn-swatch-end" aria-hidden />Order</li>
          </ul>
          <p className="fn-caption">
            Click to look · <kbd className="fn-kbd">N</kbd> hides
          </p>
        </div>
      </div>
    </section>
  );
};

export const RadioTeletype: React.FC<{ messages: RadioMessage[] }> = ({ messages }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [wholeLatest, setWholeLatest] = useState(false);
  const latest = messages.length > 0 ? messages[messages.length - 1] : undefined;
  const history = messages.slice(0, -1).reverse();
  const lampState = latest?.priority === 'alert' ? 'red' : latest?.priority === 'warning' ? 'orange' : 'green';
  const latestId = latest?.id ?? '';
  const latestLong = (latest?.text.length ?? 0) > 96;

  useLayoutEffect(() => {
    const releaseBlock = bindFieldBlock('--fn-radio-block', rootRef.current);
    const releaseTab = shieldTab(rootRef.current);
    return () => {
      releaseBlock();
      releaseTab();
    };
  }, []);

  useEffect(() => {
    setWholeLatest(false);
  }, [latestId]);

  useEffect(() => {
    if (!historyOpen || !logRef.current) return;
    logRef.current.scrollTop = 0;
  }, [historyOpen]);

  return (
    <section ref={rootRef} className="fn-rail fn-radio px-ui" aria-label="Field radio">
      <div className="fn-housing">
        <span className="px-rivet fn-rivet nw" />
        <span className="px-rivet fn-rivet ne" />
        <span className="px-rivet fn-rivet sw" />
        <span className="px-rivet fn-rivet se" />
        <header className="fn-radio-head">
          <PxLamp state={lampState} blink={latest?.priority === 'alert'} />
          <div className="fn-radio-titles">
            <div className="px-label px-engraved">Field radio</div>
            <div className="fn-channel">CH 4 · 41.250 MC · Squelch on</div>
          </div>
          <div className="fn-dials" aria-hidden="true">
            <span className="hud-dial fn-dial-a" />
            <span className="hud-dial fn-dial-b" />
          </div>
        </header>
        <div className="fn-slip px-paper" data-priority={latest?.priority ?? 'info'}>
          <div className="fn-latest" aria-live="polite" aria-atomic="true">
            <div className="fn-kicker">Latest</div>
            {latest ? (
              <p className={`fn-traffic fn-latest-text fn-priority-${latest.priority}${wholeLatest ? ' is-open' : ''}`}>
                <span className="fn-sender">{latest.sender}</span> {latest.text}
              </p>
            ) : (
              <p className="fn-standby">Standing by. Channel quiet.</p>
            )}
          </div>
          {latestLong && (
            <button
              type="button"
              className="fn-log-toggle"
              aria-expanded={wholeLatest}
              onClick={() => setWholeLatest((open) => !open)}
            >
              {wholeLatest ? 'Shorter' : 'Whole message'}
            </button>
          )}
          {history.length > 0 && (
            <button
              type="button"
              className="fn-log-toggle"
              aria-expanded={historyOpen}
              aria-controls={historyOpen ? 'fn-radio-log' : undefined}
              onClick={() => setHistoryOpen((open) => !open)}
            >
              {historyOpen ? 'Hide earlier' : `Earlier (${history.length})`}
            </button>
          )}
          {historyOpen && history.length > 0 && (
            <div id="fn-radio-log" ref={logRef} className="fn-radio-history scroll-thin" role="region" aria-label="Earlier radio traffic">
              {history.map((message) => (
                <p key={message.id} className={`fn-traffic fn-priority-${message.priority}`}>
                  <span className="fn-sender">{message.sender}</span> {message.text}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export interface ToastItem {
  id: number;
  text: string;
  tone: 'green' | 'red' | 'amber' | 'ink';
  ttl: number;
}

export const EventToasts: React.FC<{ toasts: ToastItem[] }> = ({ toasts }) => (
  <div className="fn-toasts px-ui" aria-live="polite">
    {toasts.map((toast) => (
      <div key={toast.id} className="px-paper px-drop fn-toast">
        <span className={`hud-stamp tone-${toast.tone}`}>{toast.text}</span>
      </div>
    ))}
  </div>
);

export const HoverTag: React.FC<{ title: string; subtitle: string; hint: string }> = ({ title, subtitle, hint }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => bindFieldBlock('--fn-hover-block', rootRef.current), [title, subtitle, hint]);

  return (
    <div ref={rootRef} className="fn-rail fn-hover px-ui" role="tooltip">
      <div className="px-paper fn-hover-card">
        <div className="fn-kicker">In sight</div>
        <div className="fn-hover-title">{title}</div>
        <div className="fn-hover-sub">{subtitle}</div>
        <div className="fn-hover-hint">{hint}</div>
      </div>
    </div>
  );
};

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
  onChoose: (action: ContextAction) => void;
}> = ({ x: anchorX, y: anchorY, title, actions, onChoose }) => {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuWidth = Math.min(320, window.innerWidth - 16);
  const menuHeight = 78 + actions.length * 48;
  const left = Math.min(Math.max(8, anchorX), Math.max(8, window.innerWidth - menuWidth - 8));
  const top = Math.min(Math.max(96, anchorY), Math.max(96, window.innerHeight - menuHeight - 8));
  const signature = `${title}:${actions.map((action) => action.label).join('|')}`;

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const rows = (): HTMLButtonElement[] => Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const itemsNow = rows();
    itemsNow[0]?.focus({ preventScroll: true });
    const focusAt = (nextIndex: number): void => {
      const items = rows();
      if (items.length === 0) return;
      const wrapped = (nextIndex + items.length) % items.length;
      items[wrapped]?.focus({ preventScroll: true });
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') return;
      const items = rows();
      const current = items.findIndex((item) => item === document.activeElement);
      const lastIndex = Math.max(0, items.length - 1);
      if (event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey)) {
        event.preventDefault();
        event.stopPropagation();
        focusAt(current < 0 ? 0 : current + 1);
        return;
      }
      if (event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey)) {
        event.preventDefault();
        event.stopPropagation();
        focusAt(current < 0 ? lastIndex : current - 1);
        return;
      }
      if (event.key === 'Home') {
        event.preventDefault();
        event.stopPropagation();
        focusAt(0);
        return;
      }
      if (event.key === 'End') {
        event.preventDefault();
        event.stopPropagation();
        focusAt(lastIndex);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.stopPropagation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };
    menu.addEventListener('keydown', onKey);
    return () => menu.removeEventListener('keydown', onKey);
  }, [signature]);

  return (
    <div
      ref={menuRef}
      className="fn-menu px-ui px-paper"
      style={{ left, top }}
      role="menu"
      aria-label={title}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="hud-cardhead fn-menu-title">{title}</div>
      <div className="fn-menu-list scroll-thin">
        {actions.map((action, index) => (
          <button
            key={`${action.label}-${index}`}
            type="button"
            role="menuitem"
            className={`fn-menu-row${action.highlight ? ' is-lead' : ''}`}
            onClick={() => onChoose(action)}
          >
            {action.label}
          </button>
        ))}
      </div>
      <p className="fn-menu-hint">Arrows choose · Enter confirms · Esc closes</p>
    </div>
  );
};
