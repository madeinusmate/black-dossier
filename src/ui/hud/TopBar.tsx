import React from 'react';
import { getOperativeProfile } from '../../data/roster';
import type { ViewMode } from '../../render/sceneRenderer';
import type { AlertState, WorldState } from '../../sim/types';
import { PxIcon, PxLamp, px, pxPortraitUrl, type PxIconName } from './pxAssets';

interface TopBarProps {
  world: WorldState;
  highestAlert: AlertState;
  showCones: boolean;
  examineMode: boolean;
  syncMode: boolean;
  viewMode: ViewMode;
  onSelectOperative: (id: string, additive: boolean) => void;
  onFocusOperative: (id: string) => void;
  onToggleCones: () => void;
  onToggleExamine: () => void;
  onToggleSync: () => void;
  onCycleView: () => void;
  onOpenMap: () => void;
  showMinimap: boolean;
  onToggleMinimap: () => void;
  onOpenManual: () => void;
  onPause: () => void;
}

const LAMP: Record<string, { state: 'green' | 'yellow' | 'orange' | 'red'; label: string; color: string }> = {
  unaware: { state: 'green', label: 'QUIET', color: '#8ef08a' },
  suspicious: { state: 'yellow', label: 'UNEASY', color: '#ffe066' },
  investigating: { state: 'orange', label: 'ALERTED', color: '#ffb048' },
  searching: { state: 'orange', label: 'SEARCHING', color: '#ff9038' },
  combat: { state: 'red', label: 'COMBAT', color: '#ff5a40' },
  alarm: { state: 'red', label: 'ALARM', color: '#ff3a26' },
};

const formatClock = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const ToolButton: React.FC<{
  title: string;
  icon: PxIconName;
  active?: boolean;
  dim?: boolean;
  badge?: string;
  onClick: () => void;
}> = ({ title, icon, active, dim, badge, onClick }) => (
  <button type="button" title={title} onClick={onClick} className={`px-btn${active ? ' on' : ''}`} style={{ width: px(22), height: px(22), padding: 0 }}>
    <PxIcon name={icon} small style={{ opacity: dim ? 0.45 : 1, filter: dim ? 'grayscale(0.8)' : 'none' }} />
    {badge && <span className="px-badge px-tiny">{badge}</span>}
  </button>
);

const Rivets: React.FC = () => (
  <>
    <span className="px-rivet" style={{ left: px(3), top: px(3) }} />
    <span className="px-rivet" style={{ right: px(3), top: px(3) }} />
    <span className="px-rivet" style={{ left: px(3), bottom: px(5) }} />
    <span className="px-rivet" style={{ right: px(3), bottom: px(5) }} />
  </>
);

export const TopBar: React.FC<TopBarProps> = ({
  world,
  highestAlert,
  showCones,
  examineMode,
  syncMode,
  viewMode,
  onSelectOperative,
  onFocusOperative,
  onToggleCones,
  onToggleExamine,
  onToggleSync,
  onCycleView,
  onOpenMap,
  showMinimap,
  onToggleMinimap,
  onOpenManual,
  onPause,
}) => {
  const lamp = LAMP[world.facilityAlarm ? 'alarm' : highestAlert]!;
  const primaries = world.objectives.filter((o) => o.kind === 'primary' && !o.hiddenUntilUnlocked);
  return (
    <div
      className="px-ui px-board"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: px(56),
        display: 'flex',
        alignItems: 'center',
        padding: `0 ${px(10)} ${px(2)}`,
        gap: px(10),
        zIndex: 30,
      }}
    >
      <Rivets />

      {/* Squad board */}
      <div style={{ display: 'flex', gap: px(5), alignItems: 'center' }}>
        {world.operatives.map((op, idx) => {
          const profile = getOperativeProfile(op.role);
          const hpFrac = op.alive ? op.hp / op.maxHp : 0;
          const dead = !op.alive;
          const vial = hpFrac > 0.5 ? '' : hpFrac > 0.25 ? ' mid' : ' low';
          return (
            <div
              key={op.id}
              role="button"
              tabIndex={0}
              title={`${idx + 1} · ${op.codename} — ${profile.specialty}${dead ? ' (KIA)' : op.extracted ? ' (extracted)' : ''}`}
              onClick={(e) => onSelectOperative(op.id, e.shiftKey)}
              onDoubleClick={() => onFocusOperative(op.id)}
              style={{ display: 'flex', alignItems: 'flex-end', gap: px(2), cursor: dead || op.extracted ? 'default' : 'pointer' }}
            >
              <div className={`px-frame-brass${op.selected ? ' px-selected' : ''}`} style={{ position: 'relative', width: px(46), height: px(46) }}>
                <img
                  src={pxPortraitUrl(op.role, 40)}
                  alt={op.codename}
                  draggable={false}
                  style={{
                    width: px(40),
                    height: px(40),
                    filter: dead ? 'grayscale(1) brightness(0.45) contrast(1.2)' : op.extracted ? 'sepia(0.9) brightness(0.75)' : 'none',
                  }}
                />
                <span
                  className="px-tiny"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    padding: `${px(1)} ${px(2)}`,
                    background: op.selected ? '#ffd84a' : '#120b06',
                    color: op.selected ? '#2a1606' : '#f2d98a',
                  }}
                >
                  {idx + 1}
                </span>
                {op.dropCode && (
                  <span
                    className="px-tiny"
                    title={`Dropped at ${op.dropCode}`}
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      padding: `${px(1)} ${px(2)}`,
                      background: '#1c3f8a',
                      color: '#f2e6c4',
                    }}
                  >
                    {op.dropCode}
                  </span>
                )}
                <div style={{ position: 'absolute', left: 0, bottom: 0, display: 'flex', gap: px(1) }}>
                  {op.alive && op.stance === 'prone' && <span className="px-chip px-tiny" style={{ color: '#9ef08f' }}>PRONE</span>}
                  {op.alive && op.disguise && (
                    <span className="px-chip px-tiny" style={{ color: op.disguise.compromised ? '#ff7a6a' : '#d6b0ff' }}>
                      {op.disguise.compromised ? 'BLOWN' : 'DISG'}
                    </span>
                  )}
                  {op.carryingBodyId && <span className="px-chip px-tiny">CARRY</span>}
                  {op.alive && op.bleeding && <span className="px-chip px-tiny px-blink" style={{ color: '#ff5a40' }}>+</span>}
                </div>
                {dead && <PxIcon name="skull" small style={{ position: 'absolute', left: px(12), top: px(10) }} />}
                {op.extracted && (
                  <span className="px-chip px-tiny" style={{ position: 'absolute', left: px(5), top: px(17), color: '#9ef08f' }}>
                    EXFIL
                  </span>
                )}
              </div>
              <div className={`px-vial${vial}`} style={{ width: px(5), height: px(44) }} title={`${op.hp}/${op.maxHp} HP`}>
                <i style={{ height: `${Math.round(hpFrac * 20) * 5}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Field clock */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div className="px-frame-dark" style={{ display: 'flex', alignItems: 'center', gap: px(6), padding: `${px(2)} ${px(6)}`, background: 'rgba(14,8,4,0.55)' }}>
          <PxLamp state={lamp.state} blink={world.facilityAlarm} />
          <div className="px-inset" style={{ padding: `${px(2)} ${px(4)} ${px(1)}`, minWidth: px(46), textAlign: 'center' }}>
            <div className="px-term" style={{ color: '#ffd27a', textShadow: `0 0 ${px(3)} rgba(255,170,60,0.55)` }}>
              {formatClock(world.simTimeSec)}
            </div>
            <div className="px-tiny" style={{ color: lamp.color, marginTop: px(1) }}>
              {world.facilityAlarm ? `ALARM ${Math.ceil(world.alarmTimer)}s` : lamp.label}
            </div>
          </div>
          <div style={{ minWidth: px(70) }}>
            <div className="px-label px-ink" style={{ color: '#ffe6a8' }}>
              {world.missionDef.codeName}
            </div>
            <div className="px-tiny px-ink" style={{ color: '#cdb07a', marginTop: px(2) }}>
              {world.missionDef.location.split(',')[0]}
            </div>
            <div style={{ display: 'flex', gap: px(2), marginTop: px(3) }} title="Primary objectives">
              {primaries.map((o) => (
                <span
                  key={o.id}
                  title={o.title}
                  style={{
                    width: px(6),
                    height: px(6),
                    background: o.status === 'completed' ? '#ffd84a' : o.status === 'failed' ? '#b8261a' : '#2a1a0c',
                    boxShadow: `0 0 0 ${px(1)} #000, inset ${px(1)} ${px(1)} 0 rgba(255,255,255,0.35)`,
                  }}
                />
              ))}
            </div>
          </div>
          {world.radioJammedTimer > 0 && (
            <span className="px-chip px-tiny px-blink" style={{ color: '#8ccfff' }}>
              VHF JAM {Math.ceil(world.radioJammedTimer)}s
            </span>
          )}
        </div>
      </div>

      {/* Tools */}
      <div style={{ display: 'flex', gap: px(3), alignItems: 'center' }}>
        <button
          type="button"
          title={showMinimap ? 'Hide the notebook map (N)' : 'Show the notebook map (N)'}
          aria-pressed={showMinimap}
          onClick={onToggleMinimap}
          className={`px-btn${showMinimap ? ' on' : ''}`}
          style={{ height: px(22), padding: `0 ${px(4)} 0 ${px(2)}`, marginRight: px(4) }}
        >
          <PxIcon name="compass" small style={{ opacity: showMinimap ? 1 : 0.6 }} />
          <span className="px-label">MAP</span>
        </button>
        <ToolButton title="Vision cones (V)" icon="eye" active={showCones} dim={!showCones} onClick={onToggleCones} />
        <ToolButton title="Examine a guard (B), then click him" icon="magnifier" active={examineMode} onClick={onToggleExamine} />
        <ToolButton
          title="Synchronised action (Shift+S)"
          icon="chain"
          active={syncMode}
          onClick={onToggleSync}
          badge={world.syncPlan ? String(world.syncPlan.slots.length) : undefined}
        />
        <ToolButton
          title="Building view: auto / ground floor / upper floor (PageUp / PageDown / Home)"
          icon="house"
          onClick={onCycleView}
          badge={viewMode === 'auto' ? 'AUTO' : `F${viewMode + 1}`}
        />
        <ToolButton title="Field notebook map (M)" icon="notebook" onClick={onOpenMap} />
        <ToolButton title="Field manual" icon="book" onClick={onOpenManual} />
        <ToolButton title="Pause (Esc)" icon="gear" onClick={onPause} />
      </div>
    </div>
  );
};
