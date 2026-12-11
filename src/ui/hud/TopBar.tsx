import React from 'react';
import { getOperativeProfile } from '../../data/roster';
import { portraitUrl } from '../../render/assets';
import type { ViewMode } from '../../render/sceneRenderer';
import type { AlertState, WorldState } from '../../sim/types';
import { PxIcon, PxLamp, px, type PxIconName } from './pxAssets';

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
  unaware: { state: 'green', label: 'QUIET', color: '#b7e2b0' },
  suspicious: { state: 'yellow', label: 'UNEASY', color: '#f0d48a' },
  investigating: { state: 'orange', label: 'ALERTED', color: '#f0a85a' },
  searching: { state: 'orange', label: 'SEARCHING', color: '#e88848' },
  combat: { state: 'red', label: 'COMBAT', color: '#ff9a8c' },
  alarm: { state: 'red', label: 'ALARM', color: '#ff8a78' },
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
  <button type="button" title={title} onClick={onClick} className={`px-btn hud-key${active ? ' on' : ''}`}>
    <PxIcon name={icon} small scale={0.85} style={{ opacity: dim ? 0.45 : 1, filter: dim ? 'grayscale(0.8)' : 'none' }} />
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
        padding: '4px 10px 12px',
        gap: px(10),
        zIndex: 30,
      }}
    >
      <Rivets />

      {/* Squad board */}
      <div className="hud-pad hud-squad">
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
              <div className={`px-frame-brass hud-face${op.selected ? ' px-selected' : ''}`}>
                <img
                  src={portraitUrl(op.role)}
                  alt={op.codename}
                  draggable={false}
                  style={{
                    filter: dead ? 'grayscale(1) brightness(0.55) contrast(1.05)' : op.extracted ? 'sepia(0.85) brightness(0.8)' : undefined,
                  }}
                />
                <span className={`hud-index${op.selected ? ' on' : ''}`}>{idx + 1}</span>
                {op.dropCode && (
                  <span className="hud-drop" title={`Dropped at ${op.dropCode}`}>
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
                {dead && <span className="hud-kia">KIA</span>}
                {op.extracted && (
                  <span className="px-chip px-tiny" style={{ position: 'absolute', left: px(5), top: px(17), color: '#9ef08f' }}>
                    EXFIL
                  </span>
                )}
              </div>
              <div className={`px-vial hud-vial${vial}`} title={`${op.hp}/${op.maxHp} HP`}>
                <i style={{ height: `${Math.round(hpFrac * 20) * 5}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Field clock */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div className="px-frame-dark" style={{ display: 'flex', alignItems: 'center', gap: px(6), padding: '6px 10px' }}>
          <PxLamp state={lamp.state} blink={world.facilityAlarm} />
          <div className="px-inset" style={{ padding: `${px(2)} ${px(4)} ${px(1)}`, minWidth: px(46), textAlign: 'center' }}>
            <div className="px-term" style={{ color: '#f0d090', textShadow: '0 0 8px rgba(240, 180, 80, 0.45)' }}>
              {formatClock(world.simTimeSec)}
            </div>
            <div className="px-tiny" style={{ color: lamp.color, marginTop: px(1) }}>
              {world.facilityAlarm ? `ALARM ${Math.ceil(world.alarmTimer)}s` : lamp.label}
            </div>
          </div>
          <div style={{ minWidth: px(70) }}>
            <div className="px-label px-engraved" style={{ whiteSpace: 'nowrap', fontSize: 11 }}>
              {world.missionDef.codeName}
            </div>
            <div className="px-tiny" title={world.missionDef.location} style={{ color: '#cdb07a', marginTop: 2, whiteSpace: 'nowrap' }}>
              {world.missionDef.location.split(',')[0]}
            </div>
            <div style={{ display: 'flex', gap: px(2), marginTop: px(3) }} title="Primary objectives">
              {primaries.map((o) => (
                <span key={o.id} title={o.title} className={`hud-pip${o.status === 'completed' ? ' done' : o.status === 'failed' ? ' failed' : ''}`} />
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
      <div className="hud-pad hud-tools">
        <button
          type="button"
          title={showMinimap ? 'Hide the notebook map (N)' : 'Show the notebook map (N)'}
          aria-pressed={showMinimap}
          onClick={onToggleMinimap}
          className={`px-btn hud-key map${showMinimap ? ' on' : ''}`}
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
