import React from 'react';
import { ABILITIES, getOperativeProfile } from '../../data/roster';
import { DIVE_OXYGEN_SEC } from '../../sim/boat';
import type { OperativeState } from '../../sim/types';
import { ABILITY_ICON, PxIcon, PxWeapon, type PxIconName } from './pxAssets';

interface BackpackProps {
  lead: OperativeState | null;
  selectedCount: number;
  activeAbilityId: string | null;
  gunDrawn: boolean;
  syncMode: boolean;
  onAbility: (abilityId: string) => void;
  onToggleStance: () => void;
  onToggleGun: () => void;
  onToggleSync: () => void;
  onCancel: () => void;
}

/** One square of the field knapsack. Hotkey and count sit inside the slot so the row stays one icon tall. */
const Slot: React.FC<{
  title: string;
  hotkey?: string;
  count?: string;
  empty?: boolean;
  active?: boolean;
  disabled?: boolean;
  weapon?: boolean;
  silenced?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ title, hotkey, count, empty, active, disabled, weapon, silenced, onClick, children }) => (
  <button
    type="button"
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`hud-slot${weapon ? ' weapon' : ''}${active ? ' on' : ''}${silenced ? ' silenced' : ''}`}
  >
    {children}
    {hotkey && <span className="hud-keycap">{hotkey}</span>}
    {count != null && <span className={`hud-qty${empty ? ' empty' : ''}`}>{count}</span>}
  </button>
);

const ItemSlot: React.FC<{
  abilityId: string;
  op: OperativeState;
  active: boolean;
  onClick: () => void;
}> = ({ abilityId, op, active, onClick }) => {
  const ab = ABILITIES[abilityId];
  if (!ab) return null;
  const cd = op.abilityCooldowns[abilityId] ?? 0;
  const charges = ab.defaultCharges !== null ? (op.abilityCharges[abilityId] ?? 0) : null;
  const empty = charges !== null && charges <= 0;
  const worn = abilityId === 'use_diving_kit' && op.divingKitEquipped;
  // The boat pocket stays armed at 0 charges so the marine can click the boat and pack it.
  const packable = abilityId === 'deploy_boat';
  const disabled = cd > 0 || (empty && !packable) || !op.alive;
  const shutter = ab.cooldown > 0 ? Math.ceil(Math.min(1, cd / ab.cooldown) * 8) / 8 : 0;
  const faded = empty && !packable;
  return (
    <Slot
      title={`${ab.name} [${ab.hotkey}]${worn ? ' — worn' : ''} — ${ab.description}`}
      hotkey={ab.hotkey}
      count={charges !== null ? String(charges) : worn ? 'ON' : undefined}
      empty={empty && !packable}
      active={active || worn}
      disabled={disabled}
      onClick={onClick}
    >
      <PxIcon name={ABILITY_ICON[abilityId] ?? 'gear'} small style={{ width: 28, height: 28, opacity: faded ? 0.35 : 1, filter: faded ? 'grayscale(1)' : 'none' }} />
      {shutter > 0 && (
        <span
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: `${shutter * 100}%`,
            background: 'linear-gradient(180deg, rgba(36, 22, 12, 0.82), rgba(18, 12, 8, 0.62))',
            boxShadow: 'inset 0 -1px 0 rgba(255, 220, 160, 0.25)',
          }}
        />
      )}
    </Slot>
  );
};

const OrderSlot: React.FC<{ title: string; on?: boolean; icon: PxIconName; onClick: () => void }> = ({ title, on, icon, onClick }) => (
  <Slot title={title} active={on} onClick={onClick}>
    <PxIcon name={icon} small={icon === 'soldier_prone'} style={{ width: 32, height: 32 }} />
  </Slot>
);

export const Backpack: React.FC<BackpackProps> = ({
  lead,
  selectedCount,
  activeAbilityId,
  gunDrawn,
  syncMode,
  onAbility,
  onToggleStance,
  onToggleGun,
  onToggleSync,
  onCancel,
}) => {
  if (!lead) {
    return (
      <div className="px-ui" style={{ position: 'fixed', right: 8, bottom: 8, zIndex: 30 }}>
        <div className="hud-knap-bar closed">
          <span className="px-tiny" style={{ color: '#f0dca8' }}>
            Select a man — click a portrait or press 1–6
          </span>
        </div>
      </div>
    );
  }
  const profile = getOperativeProfile(lead.role);
  const prone = lead.stance === 'prone';
  const reloading = lead.reloadingTimer > 0;
  return (
    <div className="px-ui px-drop" style={{ position: 'fixed', right: 8, bottom: 8, zIndex: 30 }}>
      <div className="hud-knap-bar">
        {selectedCount > 1 && (
          <span className="hud-knap-more" title="Other selected operatives">
            +{selectedCount - 1}
          </span>
        )}

        <Slot
          weapon
          silenced={lead.weapon.suppressed}
          active={gunDrawn}
          disabled={!lead.alive}
          hotkey="F"
          count={reloading ? '…' : `${lead.clipAmmo}/${lead.reserveAmmo}`}
          title={
            reloading
              ? `Reloading the ${lead.weapon.name}`
              : gunDrawn
                ? `${lead.weapon.name} drawn — left-click anywhere to fire; click here, press F or right-click to holster`
                : `Draw the ${lead.weapon.name} [F] — then left-click anywhere on the map to fire`
          }
          onClick={onToggleGun}
        >
          <PxWeapon weaponId={lead.weapon.id} scale={0.42} />
        </Slot>
        {lead.divingKitEquipped && (
          <span className="hud-air" title={`Rebreather ${Math.ceil(lead.oxygen)}s`}>
            <i
              style={{
                height: `${Math.max(0, Math.min(100, Math.round((lead.oxygen / DIVE_OXYGEN_SEC) * 100)))}%`,
                background: lead.oxygen < 12 ? '#e05040' : '#3ec6d4',
              }}
            />
          </span>
        )}

        <span className="hud-knap-rule" />

        <OrderSlot
          title={prone ? 'Prone — click to stand up (C / Space)' : 'Standing — click to lie down and crawl (C / Space)'}
          icon={prone ? 'soldier_stand' : 'soldier_prone'}
          onClick={onToggleStance}
        />
        <OrderSlot title="Synchronised action (Shift+S)" on={syncMode} icon="chain" onClick={onToggleSync} />
        <OrderSlot title="Cancel orders (X)" icon="hand_stop" onClick={onCancel} />

        <span className="hud-knap-rule" />

        {profile.abilityIds.map((abId) => (
          <ItemSlot key={abId} abilityId={abId} op={lead} active={activeAbilityId === abId} onClick={() => onAbility(abId)} />
        ))}
      </div>
    </div>
  );
};
