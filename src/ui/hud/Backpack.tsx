import React from 'react';
import { ABILITIES, getOperativeProfile } from '../../data/roster';
import type { OperativeState } from '../../sim/types';
import { ABILITY_ICON, PxIcon, PxWeapon, px, pxPortraitUrl, pxSpriteUrl, type PxIconName } from './pxAssets';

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

const MAX_CARTRIDGES = 12;

const Pocket: React.FC<{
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
  const disabled = cd > 0 || empty || !op.alive;
  // Cooldown shutter drops in eight hard steps, like a sprite meter
  const shutter = ab.cooldown > 0 ? Math.ceil(Math.min(1, cd / ab.cooldown) * 8) / 8 : 0;
  return (
    <button
      type="button"
      title={`${ab.name} [${ab.hotkey}] — ${ab.description}`}
      disabled={disabled}
      onClick={onClick}
      className={`px-pocket${active ? ' on' : ''}`}
      style={{ width: px(40), height: px(40) }}
    >
      <PxIcon name={ABILITY_ICON[abilityId] ?? 'gear'} style={{ opacity: empty ? 0.35 : 1, filter: empty ? 'grayscale(1)' : 'none' }} />
      <span
        className="px-tiny"
        style={{ position: 'absolute', left: px(-3), top: px(-3), padding: `${px(1)} ${px(2)}`, background: '#d9b25a', color: '#2a1606', boxShadow: `0 0 0 ${px(1)} #1a1008` }}
      >
        {ab.hotkey}
      </span>
      {charges !== null && (
        <span
          className="px-tiny"
          style={{
            position: 'absolute',
            right: px(-3),
            bottom: px(-3),
            padding: `${px(1)} ${px(2)}`,
            background: '#120b06',
            color: empty ? '#ff6a5a' : '#f6e8c2',
            boxShadow: `0 0 0 ${px(1)} #000`,
          }}
        >
          {charges}
        </span>
      )}
      {shutter > 0 && (
        <span
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: `${shutter * 100}%`,
            background: 'repeating-linear-gradient(-45deg, rgba(14,8,4,0.82) 0 calc(2 * var(--px)), rgba(40,26,14,0.82) calc(2 * var(--px)) calc(4 * var(--px)))',
            boxShadow: `0 ${px(1)} 0 #000`,
          }}
        />
      )}
    </button>
  );
};

const Straps: React.FC<{ height: number; xs: number[] }> = ({ height, xs }) => (
  <>
    {xs.map((x) => (
      <React.Fragment key={x}>
        <span className="px-strap" style={{ left: px(x), top: px(-2), height: px(height) }} />
        <span className="px-buckle" style={{ left: px(x - 2), top: px(height - 12) }} />
      </React.Fragment>
    ))}
  </>
);

const OrderButton: React.FC<{ title: string; on?: boolean; danger?: boolean; icon: PxIconName; onClick: () => void }> = ({
  title,
  on,
  danger,
  icon,
  onClick,
}) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className={`px-btn${danger ? ' danger' : ''}${on ? ' on' : ''}`}
    style={{ width: px(22), height: px(22), padding: 0 }}
  >
    <PxIcon name={icon} small />
  </button>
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
      <div className="px-ui" style={{ position: 'fixed', right: px(6), bottom: px(6), zIndex: 30 }}>
        <div className="px-canvas" style={{ width: px(170), padding: px(3), position: 'relative' }}>
          <div className="px-label px-ink" style={{ color: '#f2e6c4' }}>
            RUCKSACK CLOSED
          </div>
          <div className="px-tiny px-ink" style={{ color: '#d6c69a', marginTop: px(3), lineHeight: 1.4 }}>
            CLICK A PORTRAIT, PRESS 1-6, OR DRAG A BOX AROUND YOUR MEN.
          </div>
        </div>
      </div>
    );
  }
  const profile = getOperativeProfile(lead.role);
  const hpFrac = Math.max(0, lead.hp / lead.maxHp);
  const capacity = Math.min(MAX_CARTRIDGES, lead.weapon.clipSize);
  const shown = Math.min(capacity, Math.round((lead.clipAmmo / Math.max(1, lead.weapon.clipSize)) * capacity));
  const prone = lead.stance === 'prone';
  const pocketCount = profile.abilityIds.length;
  const pocketsWidth = pocketCount * 40 + Math.max(0, pocketCount - 1) * 3;
  return (
    <div className="px-ui px-drop" style={{ position: 'fixed', right: px(6), bottom: px(6), zIndex: 30 }}>
      {/* Flap: name tape between two strapped buckles */}
      <div className="px-canvas" style={{ position: 'relative', height: px(18), margin: `0 ${px(8)} ${px(-5)}`, filter: 'brightness(0.8)', zIndex: 1 }}>
        <Straps height={16} xs={[12, 52 + pocketsWidth]} />
        <div style={{ position: 'absolute', left: px(28), top: 0, display: 'flex', alignItems: 'center', gap: px(4) }}>
          <span className="px-label px-ink" style={{ color: '#f6e8c2' }}>
            {lead.codename}
          </span>
          <span className="px-tiny px-ink" style={{ color: '#d6c69a' }}>
            {profile.role.replace(/_/g, ' ').toUpperCase()}
          </span>
          {selectedCount > 1 && (
            <span className="px-chip px-tiny" title="Other selected operatives">
              +{selectedCount - 1}
            </span>
          )}
        </div>
      </div>

      <div className="px-canvas" style={{ position: 'relative', display: 'flex', gap: px(5), padding: `${px(3)} ${px(3)} ${px(2)}` }}>
        {/* Portrait & health */}
        <div style={{ width: px(46), display: 'flex', flexDirection: 'column', gap: px(2) }}>
          <div className="px-frame-brass" style={{ width: px(46), height: px(46), position: 'relative' }}>
            <img src={pxPortraitUrl(lead.role, 40)} alt={lead.codename} draggable={false} style={{ width: px(40), height: px(40) }} />
            {lead.bleeding && (
              <span className="px-chip px-tiny px-blink" style={{ position: 'absolute', right: 0, top: 0, color: '#ff5a40' }}>
                +
              </span>
            )}
          </div>
          <div className="px-hbar" style={{ height: px(4) }} title={`${lead.hp}/${lead.maxHp} HP`}>
            <i style={{ width: `${Math.round(hpFrac * 16) * 6.25}%` }} />
          </div>
          <div className="px-tiny px-ink" style={{ color: '#f6e8c2', textAlign: 'center' }}>
            {lead.hp}/{lead.maxHp}
          </div>
        </div>

        {/* Holster above pockets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: px(3), width: px(pocketsWidth) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: px(4), height: px(28) }}>
            <button
              type="button"
              className={`px-pocket${gunDrawn ? ' on' : ''}`}
              disabled={!lead.alive}
              onClick={onToggleGun}
              style={{ width: px(72), height: px(28), display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible', padding: 0 }}
              title={
                gunDrawn
                  ? `${lead.weapon.name} drawn — left-click anywhere to fire; click here, press F or right-click to holster`
                  : `Draw the ${lead.weapon.name} [F] — then left-click anywhere on the map to fire`
              }
            >
              <PxWeapon weaponId={lead.weapon.id} />
              <span
                className="px-tiny"
                style={{ position: 'absolute', left: px(-3), top: px(-3), padding: `${px(1)} ${px(2)}`, background: '#d9b25a', color: '#2a1606', boxShadow: `0 0 0 ${px(1)} #1a1008` }}
              >
                F
              </span>
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: px(2), minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', height: px(11) }}>
                {lead.reloadingTimer > 0 ? (
                  <span className="px-label px-blink" style={{ color: '#ffd84a' }}>
                    RELOADING
                  </span>
                ) : (
                  Array.from({ length: capacity }, (_, i) => (
                    <img key={i} src={pxSpriteUrl(i < shown ? 'ammo' : 'ammo_empty')} alt="" draggable={false} style={{ width: px(6), height: px(11), marginRight: px(1) }} />
                  ))
                )}
              </div>
              <div className="px-tiny px-ink" style={{ color: '#d6c69a', display: 'flex', gap: px(4), whiteSpace: 'nowrap' }}>
                <span>
                  {lead.clipAmmo}/{lead.reserveAmmo}
                </span>
                {lead.weapon.suppressed && <span style={{ color: '#9ef08f' }}>SILENCED</span>}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: px(3) }}>
            {profile.abilityIds.map((abId) => (
              <Pocket key={abId} abilityId={abId} op={lead} active={activeAbilityId === abId} onClick={() => onAbility(abId)} />
            ))}
          </div>
        </div>

        {/* Orders */}
        <div style={{ display: 'grid', gridTemplateColumns: `${px(22)} ${px(22)}`, gap: px(2), alignContent: 'end' }}>
          <OrderButton
            title={prone ? 'Prone — click to stand up (C / Space)' : 'Standing — click to lie down and crawl (C / Space)'}
            on={prone}
            icon={prone ? 'soldier_prone' : 'soldier_stand'}
            onClick={onToggleStance}
          />
          <OrderButton title="Synchronised action (Shift+S)" on={syncMode} icon="chain" onClick={onToggleSync} />
          <OrderButton title="Cancel orders (X)" icon="hand_stop" onClick={onCancel} />
        </div>
      </div>
    </div>
  );
};
