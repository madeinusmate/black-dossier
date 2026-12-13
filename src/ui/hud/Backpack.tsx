import React from 'react';
import { ABILITIES } from '../../data/roster';
import { DIVE_OXYGEN_SEC } from '../../sim/boat';
import type { OperativeState } from '../../sim/types';
import { ABILITY_ICON, PxIcon, PxWeapon } from './pxAssets';
import './FieldKit.css';

interface BackpackProps {
  lead: OperativeState | null;
  selectedCount: number;
  activeAbilityId: string | null;
  gunDrawn: boolean;
  syncMode: boolean;
  staged: boolean;
  onAbility: (abilityId: string) => void;
  onToggleStance: () => void;
  onToggleGun: () => void;
  onToggleSync: () => void;
  onCancel: () => void;
  onLeaveOrDrop: () => void;
  onFocus: () => void;
}

const Slot: React.FC<{
  label: string;
  detail: string;
  hotkey: string;
  count?: string;
  active?: boolean;
  disabled?: boolean;
  wide?: boolean;
  cooldown?: number;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, detail, hotkey, count, active, disabled, wide, cooldown, onClick, children }) => (
  <div className={`kit-pocket${wide ? ' is-wide' : ''}`}>
    <button type="button" aria-label={`${label} [${hotkey}]`} aria-pressed={active} aria-description={detail}
      className="kit-button" disabled={disabled} onClick={onClick}>
      {children}
      {Boolean(cooldown) && <i className="kit-shutter" style={{ height: `${cooldown! * 100}%` }} />}
      <span className="kit-key">{hotkey}</span>
      {count !== undefined && <span className="kit-count">{count}</span>}
    </button>
    <div className="kit-note px-paper" aria-hidden="true">
      <strong>{label} · {hotkey}</strong>
      <span>{detail}</span>
    </div>
  </div>
);

const orderStatus = (op: OperativeState, staged: boolean): string => {
  if (op.activeAction) return `${op.activeAction.label} · ${Math.max(0, op.activeAction.duration - op.activeAction.elapsed).toFixed(1)}s`;
  if (staged) return 'Sync assigned';
  if (op.climbTimer > 0) return 'Climbing';
  if (op.aboardBoatId) return 'Aboard · J to land';
  if (op.drivingVehicleId) return 'Driving · J to exit';
  if (op.carryingBodyId) return 'Carrying · J to drop';
  if (op.pathIndex < op.path.length) {
    const pace = op.stance === 'prone' ? 'Crawling' : op.moveMode === 'run' ? 'Running' : 'Walking';
    const legs = 1 + op.path.slice(op.pathIndex).filter((node) => node.waypoint).length;
    return legs === 1 ? pace : `${pace} · ${legs} legs`;
  }
  if (op.overwatch) return 'Overwatch';
  if (op.disguise) return op.disguise.compromised ? 'Cover blown' : 'Disguised';
  return op.stance === 'prone' ? 'Prone' : 'Standing';
};

export const Backpack: React.FC<BackpackProps> = ({
  lead, selectedCount, activeAbilityId, gunDrawn, syncMode, staged, onAbility,
  onToggleStance, onToggleGun, onToggleSync, onCancel, onLeaveOrDrop, onFocus,
}) => {
  if (!lead) return <div className="field-kit kit-empty">Select a portrait or press 1–6</div>;
  const prone = lead.stance === 'prone';
  const reloading = lead.reloadingTimer > 0;
  const context = lead.carryingBodyId ? 'Put down' : lead.aboardBoatId ? 'Land boat' : lead.drivingVehicleId ? 'Exit' : null;
  const task = lead.activeAction;
  const oxygen = lead.divingKitEquipped ? lead.oxygen / DIVE_OXYGEN_SEC : null;
  const meter = task ? task.elapsed / task.duration : oxygen ?? lead.hp / lead.maxHp;
  const actionLabel = orderStatus(lead, staged);
  return (
    <section className="field-kit" aria-label="Field kit">
      <div className="kit-label">
        <button type="button" title="Centre camera [Z]" onClick={onFocus}>
          {lead.codename}{selectedCount > 1 ? ` +${selectedCount - 1}` : ''}
        </button>
        <span className="kit-role">{lead.role.replaceAll('_', ' ')}</span>
        <span className={`kit-health${lead.bleeding ? ' is-critical' : ''}`}>
          {oxygen !== null ? `O₂ ${Math.ceil(lead.oxygen)}s` : `${lead.bleeding ? '✚ ' : ''}${Math.ceil(lead.hp)} HP`}
        </span>
      </div>
      <div className="kit-status" title={actionLabel}>{actionLabel}</div>
      <div className="kit-gauge"><i style={{ width: `${100 * Math.min(1, Math.max(0, meter))}%`,
        backgroundColor: task ? '#f1c561' : oxygen !== null ? '#83cbd2' : lead.bleeding ? '#ef6b51' : '#9bb073' }} /></div>
      <div className="kit-rack">
        <Slot label={lead.weapon.name} detail={reloading ? 'Reloading' : gunDrawn ? 'Right-click to holster' : 'Select to draw · Right-click to holster'}
          wide hotkey="F" active={gunDrawn} onClick={onToggleGun} count={reloading ? '…' : `${lead.clipAmmo}/${lead.reserveAmmo}`}>
          <PxWeapon weaponId={lead.weapon.id} style={{ width: '85%', height: 'auto' }} />
        </Slot>
        <span className="kit-rule" />
        {context && <Slot label={context} hotkey="J" detail={lead.carryingBodyId ? 'Set down on clear ground beside you' : 'Leave the vehicle'} onClick={onLeaveOrDrop}>
          <PxIcon name={lead.carryingBodyId ? 'hand_point' : 'boot'} /><span className="kit-caption">{lead.carryingBodyId ? 'DROP' : 'EXIT'}</span>
        </Slot>}
        {(!context || selectedCount > 1) && <Slot label={prone ? 'Stand up' : 'Lie down'} detail="Change stance · Also bound to Space" hotkey="C" active={prone} onClick={onToggleStance}>
          <PxIcon name={prone ? 'soldier_prone' : 'soldier_stand'} />
          <span className="kit-stance">{prone ? 'PRONE' : 'STAND'}</span>
        </Slot>}
        <Slot label="Synchronise" detail="Stage orders for two or more operatives" hotkey="⇧S" active={syncMode} onClick={onToggleSync}><PxIcon name="chain" /></Slot>
        <Slot label="Halt" detail="Cancel selected orders and abort any sync plan" hotkey="X" onClick={onCancel}><PxIcon name="hand_stop" /></Slot>
        <span className="kit-rule" />
        {Object.keys(lead.abilityCooldowns).map((abilityId) => {
          const ability = ABILITIES[abilityId];
          if (!ability) return null;
          const remaining = lead.abilityCooldowns[abilityId] ?? 0;
          const charges = ability.defaultCharges === null ? null : lead.abilityCharges[abilityId] ?? 0;
          const worn = abilityId === 'use_diving_kit' && lead.divingKitEquipped;
          const packing = abilityId === 'deploy_boat' && charges === 0;
          const empty = charges === 0 && !packing;
          const count = remaining > 0 ? `${Math.ceil(remaining)}s` : worn ? 'ON' : packing ? '↩' : charges?.toString();
          const note = remaining > 0 ? `Ready in ${remaining.toFixed(1)}s` : empty ? 'Empty · Visit a supply crate' :
            packing ? 'Select the empty boat to pack it' : ability.description;
          return <Slot key={abilityId} label={ability.name} detail={note} hotkey={ability.hotkey} count={count}
            active={activeAbilityId === abilityId || worn} disabled={remaining > 0 || empty}
            cooldown={ability.cooldown ? Math.min(1, remaining / ability.cooldown) : 0} onClick={() => onAbility(abilityId)}>
            <PxIcon name={ABILITY_ICON[abilityId] ?? 'gear'} />
          </Slot>;
        })}
      </div>
      {lead.lastFeedback && <div className="kit-response px-paper" role="status"><strong>{lead.codename}:</strong> {lead.lastFeedback}</div>}
    </section>
  );
};
