import React from 'react';
import { getOperativeProfile } from '../../data/roster';
import { portraitUrl } from '../../render/assets';
import type { ViewMode } from '../../render/sceneRenderer';
import type { AlertState, OperativeState, WorldState } from '../../sim/types';
import { PxIcon, PxLamp, type PxIconName } from './pxAssets';
import './TopBar.css';

interface TopBarProps {
  world: WorldState;
  highestAlert: AlertState;
  showCones: boolean;
  examineMode: boolean;
  syncMode: boolean;
  viewMode: ViewMode;
  viewQuarter: number;
  onRotateMap: (direction: 1 | -1) => void;
  planning: boolean;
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
  onTogglePlanning: () => void;
}

type LampSpec = { state: 'green' | 'yellow' | 'orange' | 'red'; label: string; color: string };

const LAMP: Record<AlertState | 'alarm', LampSpec> = {
  unaware: { state: 'green', label: 'QUIET', color: '#b7e2b0' },
  suspicious: { state: 'yellow', label: 'UNEASY', color: '#f0d48a' },
  investigating: { state: 'orange', label: 'ALERTED', color: '#f0a85a' },
  searching: { state: 'orange', label: 'SEARCHING', color: '#e88848' },
  combat: { state: 'red', label: 'COMBAT', color: '#ff9a8c' },
  alarm: { state: 'red', label: 'ALARM', color: '#ff8a78' },
};

type Readiness = 'fit' | 'worn' | 'critical' | 'lost' | 'clear';

const READINESS_LABEL: Record<Readiness, string> = {
  fit: 'Fit',
  worn: 'Worn',
  critical: 'Critical',
  lost: 'Lost',
  clear: 'Extracted',
};

type FlagTone = 'hot' | 'bleed' | 'disguise' | 'blown' | 'clear' | 'plain';

interface FlagToken {
  key: string;
  label: string;
  tone: FlagTone;
}

type ObjectivePhase = 'mission' | 'active' | 'locked' | 'failed' | 'done';

const PHASE_LABEL: Record<ObjectivePhase, string> = {
  mission: 'MISSION',
  active: 'PRIMARY',
  locked: 'NEXT',
  failed: 'FAILED',
  done: 'DONE',
};

const formatClock = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
};

const healthFractionOf = (operative: OperativeState): number => {
  if (operative.maxHp <= 0) return 0;
  return Math.min(1, Math.max(0, operative.hp / operative.maxHp));
};

const readinessOf = (operative: OperativeState): Readiness => {
  if (!operative.alive) return 'lost';
  if (operative.extracted) return 'clear';
  const fraction = healthFractionOf(operative);
  if (operative.bleeding || fraction <= 0.25) return 'critical';
  if (fraction <= 0.5) return 'worn';
  return 'fit';
};

const flagTokensFor = (operative: OperativeState): FlagToken[] => {
  const tokens: FlagToken[] = [];
  if (!operative.alive) tokens.push({ key: 'kia', label: 'KIA', tone: 'hot' });
  else if (operative.extracted) tokens.push({ key: 'exfil', label: 'EXFIL', tone: 'clear' });
  if (operative.alive && operative.bleeding) tokens.push({ key: 'bleed', label: '+', tone: 'bleed' });
  if (operative.alive && operative.disguise) {
    tokens.push({
      key: 'disguise',
      label: operative.disguise.compromised ? 'BLOWN' : 'DISG',
      tone: operative.disguise.compromised ? 'blown' : 'disguise',
    });
  }
  if (operative.carryingBodyId) tokens.push({ key: 'carry', label: 'CARRY', tone: 'plain' });
  if (operative.alive && operative.stance === 'prone') tokens.push({ key: 'prone', label: 'PRONE', tone: 'plain' });
  return tokens;
};

const TurnMark: React.FC<{ direction: 1 | -1 }> = ({ direction }) => (
  <svg className="tb-turn-glyph" viewBox="0 0 16 16" aria-hidden="true">
    <path
      d={direction > 0 ? 'M4.8 5.2a4.1 4.1 0 1 1-1.15 3.5' : 'M11.2 5.2a4.1 4.1 0 1 0 1.15 3.5'}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path d={direction > 0 ? 'M3.4 3.5h3.1v3.1' : 'M12.6 3.5H9.5v3.1'} fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const iconFrame = (dim: boolean): React.CSSProperties => ({
  width: 'var(--dial-size)',
  height: 'var(--dial-size)',
  opacity: dim ? 0.45 : 1,
  filter: dim ? 'grayscale(0.8)' : 'none',
});

export const ToolButton: React.FC<{
  title: string;
  icon: PxIconName;
  active?: boolean;
  dim?: boolean;
  badge?: string;
  legend?: string;
  shortcut?: string;
  onClick: () => void;
}> = ({ title, icon, active, dim = false, badge, legend, shortcut, onClick }) => (
  <button
    type="button"
    className={`tb-switch${active ? ' is-on' : ''}${(legend?.length ?? 0) > 2 ? ' is-marked' : ''}`}
    title={title}
    aria-label={title}
    aria-pressed={typeof active === 'boolean' ? active : undefined}
    aria-keyshortcuts={shortcut}
    onClick={onClick}
  >
    <PxIcon name={icon} title="" style={iconFrame(dim)} />
    <span className="tb-legend" aria-hidden>
      {legend ?? '\u00a0'}
    </span>
    {badge && (
      <span className="tb-badge" aria-hidden>
        {badge}
      </span>
    )}
  </button>
);

export const TopBar: React.FC<TopBarProps> = ({
  world,
  highestAlert,
  showCones,
  examineMode,
  syncMode,
  viewMode,
  viewQuarter,
  onRotateMap,
  planning,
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
  onTogglePlanning,
}) => {
  const lamp = LAMP[world.facilityAlarm ? 'alarm' : highestAlert];
  const alarmLabel = world.facilityAlarm ? `ALARM ${Math.ceil(world.alarmTimer)}s` : lamp.label;
  const jamSeconds = Math.ceil(world.radioJammedTimer);
  const primaries = world.objectives.filter((objective) => objective.kind === 'primary' && !objective.hiddenUntilUnlocked);
  const livePrimary =
    primaries.find((objective) => objective.status === 'active') ??
    primaries.find((objective) => objective.status === 'locked') ??
    primaries[primaries.length - 1];
  const activePrimaryCount = primaries.filter((objective) => objective.status === 'active').length;
  const phaseKey: ObjectivePhase = !livePrimary
    ? 'mission'
    : livePrimary.status === 'active'
      ? 'active'
      : livePrimary.status === 'locked'
        ? 'locked'
        : livePrimary.status === 'failed'
          ? 'failed'
          : 'done';
  const objectiveTitle = livePrimary?.title ?? world.missionDef.codeName;
  const otherOrder = primaries.find((objective) => objective !== livePrimary && objective.status === 'active');
  const missionShort = world.missionDef.codeName.replace(/^OPERATION\s+/i, '');
  const objectiveHover = [
    world.missionDef.codeName,
    world.missionDef.location,
    ...primaries.map((objective) => `${objective.status}: ${objective.title}`),
    'Open the field map',
  ].join(' — ');
  const objectiveAria = [
    livePrimary ? `${PHASE_LABEL[phaseKey]} objective, ${livePrimary.title}.` : `${world.missionDef.codeName}.`,
    activePrimaryCount > 1 ? `${activePrimaryCount} primary objectives active.` : '',
    'Open the field map.',
  ]
    .filter((part) => part.length > 0)
    .join(' ');
  const floorLegend = viewMode === 'auto' ? 'AUTO' : `F${viewMode + 1}`;
  const planLabel = planning ? 'Resume the mission clock (P)' : 'Tactical pause for orders (P)';

  return (
    <header className={`tb-rail px-ui${planning ? ' is-planning' : ''}`} aria-label="Field console">
      <div className="tb-squad" role="group" aria-label="Squad">
        {world.operatives.map((operative, operativeIndex) => {
          const profile = getOperativeProfile(operative.role);
          const dead = !operative.alive;
          const away = operative.extracted;
          const healthFraction = healthFractionOf(operative);
          const healthTone = healthFraction > 0.5 ? '' : healthFraction > 0.25 ? ' is-mid' : ' is-low';
          const readiness = readinessOf(operative);
          const flags = flagTokensFor(operative);
          const statusSuffix = dead ? ' (KIA)' : away ? ' (extracted)' : '';
          const cardTitle = [
            `${operativeIndex + 1} · ${operative.codename} — ${profile.specialty}${statusSuffix}`,
            `${operative.hp}/${operative.maxHp} HP`,
            READINESS_LABEL[readiness],
            operative.dropCode ? `Drop ${operative.dropCode}` : '',
            flags.map((token) => token.label).join(' '),
          ]
            .filter((part) => part.length > 0)
            .join(' · ');
          const ariaLabel = [
            String(operativeIndex + 1),
            operative.codename,
            profile.specialty,
            `${operative.hp} of ${operative.maxHp} health`,
            READINESS_LABEL[readiness],
            dead ? 'killed in action' : '',
            !dead && away ? 'extracted' : '',
            operative.dropCode ? `drop ${operative.dropCode}` : '',
            operative.alive && operative.stance === 'prone' ? 'prone' : '',
            operative.alive && operative.disguise ? (operative.disguise.compromised ? 'disguise blown' : 'disguised') : '',
            operative.alive && operative.carryingBodyId ? 'carrying' : '',
            operative.alive && operative.bleeding ? 'bleeding' : '',
          ]
            .filter((part) => part.length > 0)
            .join(', ');

          return (
            <button
              key={operative.id}
              type="button"
              className={`tb-op${operative.selected ? ' is-selected' : ''}${dead ? ' is-dead' : ''}${!dead && away ? ' is-extracted' : ''}`}
              title={cardTitle}
              aria-label={ariaLabel}
              aria-pressed={operative.selected}
              disabled={dead || away}
              aria-keyshortcuts={String(operativeIndex + 1)}
              onClick={(event) => onSelectOperative(operative.id, event.shiftKey)}
              onDoubleClick={() => onFocusOperative(operative.id)}
            >
              <img className="tb-photo" src={portraitUrl(operative.role)} alt="" draggable={false} />
              <span className="tb-index">{operativeIndex + 1}</span>
              {operative.dropCode && <span className="tb-drop">{operative.dropCode}</span>}
              {dead && <span className="tb-kia">KIA</span>}
              <span className="tb-scrim">
                <span className="tb-codename">{operative.codename}</span>
                <span className="tb-meters">
                  <span className={`tb-hp${healthTone}`}>
                    <span className="tb-hp-fill" style={{ width: `${Math.round(healthFraction * 100)}%` }} />
                  </span>
                  <span className={`tb-ready is-${readiness}`} />
                </span>
                <span className="tb-flags">
                  {flags.length === 0
                    ? '\u00a0'
                    : flags.map((token, tokenIndex) => (
                        <span key={token.key} className={`tb-flag is-${token.tone}`}>
                          {tokenIndex > 0 ? ' · ' : ''}
                          {token.label}
                        </span>
                      ))}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`tb-objective is-${phaseKey}`}
        title={objectiveHover}
        aria-label={objectiveAria}
        onClick={onOpenMap}
      >
        <span className="tb-kicker">
          <span className="tb-kicker-copy">
            <span className="tb-mission">{missionShort}</span>
            <span className={`tb-phase is-${phaseKey}`}>{PHASE_LABEL[phaseKey]}</span>
            {activePrimaryCount > 1 && <span className="tb-more">+{activePrimaryCount - 1}</span>}
          </span>
          <span className="tb-pips" aria-hidden>
            {primaries.map((objective) => (
              <span
                key={objective.id}
                title={objective.title}
                className={`tb-pip${objective.status === 'completed' ? ' is-done' : objective.status === 'failed' ? ' is-failed' : objective.status === 'active' ? ' is-active' : ''}`}
              />
            ))}
          </span>
        </span>
        <span className="tb-objective-title">{objectiveTitle}</span>
        {otherOrder && <span className="tb-next-order">+ {otherOrder.title}</span>}
      </button>

      <div className="tb-clock">
        <PxLamp state={lamp.state} blink={world.facilityAlarm} scale={0.55} />
        <div className="tb-clock-readout">
          {world.missionDef.clock?.openingLabel && (
            <span className="tb-date" title={world.missionDef.clock.openingLabel}>
              {world.missionDef.clock.openingLabel}
            </span>
          )}
          <span className="tb-time">{formatClock(world.simTimeSec)}</span>
          <span className="tb-alert" style={{ color: lamp.color }} title={alarmLabel}>
            {alarmLabel}
          </span>
          {world.radioJammedTimer > 0 && (
            <span className="tb-jam" title={`VHF jammed ${jamSeconds}s`} aria-label={`VHF jammed ${jamSeconds} seconds`}>
              JAM {jamSeconds}s
            </span>
          )}
        </div>
      </div>

      <div className="tb-tools" role="toolbar" aria-label="Field controls">
        <div className="tb-turn" role="group" aria-label="Map rotation">
          <button
            type="button"
            className="tb-switch"
            title="Turn the map counter-clockwise ([)"
            aria-label="Turn the map counter-clockwise"
            aria-keyshortcuts="["
            onClick={() => onRotateMap(-1)}
          >
            <TurnMark direction={-1} />
            <span className="tb-legend" aria-hidden>
              [
            </span>
          </button>
          <span
            className="tb-rose"
            style={{ transform: `rotate(${viewQuarter * 90}deg)` }}
            title={`View ${viewQuarter + 1} of 4`}
          />
          <button
            type="button"
            className="tb-switch"
            title="Turn the map clockwise (])"
            aria-label="Turn the map clockwise"
            aria-keyshortcuts="]"
            onClick={() => onRotateMap(1)}
          >
            <TurnMark direction={1} />
            <span className="tb-legend" aria-hidden>
              ]
            </span>
          </button>
        </div>
        <button
          type="button"
          className={`tb-switch tb-plan${planning ? ' is-on' : ''}`}
          title={planLabel}
          aria-label={planLabel}
          aria-pressed={planning}
          aria-keyshortcuts="P"
          onClick={onTogglePlanning}
        >
          <span className="tb-plan-mark">
            <PxIcon name="hourglass" title="" style={iconFrame(false)} />
            <span className="tb-plan-word">PLAN</span>
          </span>
          <span className="tb-legend" aria-hidden>
            P
          </span>
        </button>
        <ToolButton
          title={showMinimap ? 'Hide the notebook map (N)' : 'Show the notebook map (N)'}
          icon="compass"
          legend="N"
          shortcut="N"
          active={showMinimap}
          onClick={onToggleMinimap}
        />
        <ToolButton
          title="Vision cones (V)"
          icon="eye"
          legend="V"
          shortcut="V"
          active={showCones}
          dim={!showCones}
          onClick={onToggleCones}
        />
        <ToolButton
          title="Inspect a guard (B), then click him"
          icon="magnifier"
          legend="B"
          shortcut="B"
          active={examineMode}
          onClick={onToggleExamine}
        />
        <ToolButton
          title="Synchronised action (Shift+S)"
          icon="chain"
          legend="⇧S"
          shortcut="Shift+S"
          active={syncMode}
          badge={world.syncPlan ? String(world.syncPlan.slots.length) : undefined}
          onClick={onToggleSync}
        />
        <ToolButton
          title="Building view: auto / ground floor / upper floor (PageUp / PageDown / Home)"
          icon="house"
          legend={floorLegend}
          onClick={onCycleView}
        />
        <ToolButton title="Field notebook map (M)" icon="notebook" legend="M" shortcut="M" onClick={onOpenMap} />
        <ToolButton title="Field manual" icon="book" onClick={onOpenManual} />
        <ToolButton title="Pause (Esc)" icon="gear" legend="Esc" shortcut="Escape" onClick={onPause} />
      </div>
    </header>
  );
};
