import React, { useEffect, useMemo, useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { ABILITIES, GADGET_CATALOG, OPERATIVE_ROSTER } from '../data/roster';
import { artUrl, assetUrl, portraitUrl } from '../render/assets';
import { assignDropZones, nextDropZoneFor } from '../sim/deployment';
import type { SquadDeploySpec } from '../sim/engine';
import type { GadgetId, MissionDefinition, OperativeProfile, OperativeRole } from '../sim/types';
import { ABILITY_ICON, GADGET_ICON, PxIcon, PxWeapon, px, pxSpriteUrl, type PxIconName } from './hud/pxAssets';

interface MissionBriefingProps {
  mission: MissionDefinition;
  onBack: () => void;
  onDeploy: (squad: SquadDeploySpec[]) => void;
  onUiSound?: (kind: UiSound) => void;
  initialTab?: 'briefing' | 'squad';
}

const useTypewriter = (text: string, speed: number, onType?: () => void): [string, boolean, () => void] => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
  }, [text]);
  useEffect(() => {
    if (count >= text.length) return;
    const id = window.setTimeout(() => {
      setCount((c) => Math.min(text.length, c + 2));
      if (count % 6 === 0) onType?.();
    }, speed);
    return () => window.clearTimeout(id);
  }, [count, text, speed]);
  return [text.slice(0, count), count >= text.length, () => setCount(text.length)];
};

/** Same canvas pocket, pixel icon, hotkey tag and count badge as the in-game rucksack. */
const KitPocket: React.FC<{
  icon: PxIconName;
  title: string;
  hotkey?: string;
  count?: number | null;
  packed?: boolean;
  empty?: boolean;
  dim?: boolean;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}> = ({ icon, title, hotkey, count, packed, empty, dim, onClick, onHover }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    onMouseEnter={() => onHover?.(true)}
    onMouseLeave={() => onHover?.(false)}
    className={`px-pocket${packed ? ' packed' : ''}${empty ? ' empty-slot' : ''}`}
    style={{ width: px(40), height: px(40), flexShrink: 0, cursor: onClick && !empty ? 'pointer' : 'default' }}
  >
    {!empty && <PxIcon name={icon} style={{ opacity: dim ? 0.55 : 1, filter: dim ? 'grayscale(0.7)' : 'none' }} />}
    {hotkey && (
      <span
        className="px-tiny"
        style={{ position: 'absolute', left: px(-3), top: px(-3), padding: `${px(1)} ${px(2)}`, background: '#d9b25a', color: '#2a1606', boxShadow: `0 0 0 ${px(1)} #1a1008` }}
      >
        {hotkey}
      </span>
    )}
    {count != null && !empty && (
      <span
        className="px-tiny"
        style={{ position: 'absolute', right: px(-3), bottom: px(-3), padding: `${px(1)} ${px(2)}`, background: '#120b06', color: '#f6e8c2', boxShadow: `0 0 0 ${px(1)} #000` }}
      >
        {count}
      </span>
    )}
  </button>
);

/** Pack-out in the in-game rucksack style: packed slots on top, the quartermaster's shelf below. */
const GadgetRucksack: React.FC<{ packed: GadgetId[]; slots: number; onToggle: (g: GadgetId) => void }> = ({ packed, slots, onToggle }) => {
  const [hovered, setHovered] = useState<GadgetId | null>(null);
  const all = Object.keys(GADGET_CATALOG) as GadgetId[];
  const full = packed.length >= slots;
  const info = hovered ? GADGET_CATALOG[hovered] : null;
  const hover = (g: GadgetId) => (on: boolean) => setHovered((cur) => (on ? g : cur === g ? null : cur));
  return (
    <div className="px-ui" style={{ marginTop: 8, display: 'inline-block', maxWidth: '100%' }}>
      <div className="px-canvas" style={{ position: 'relative', height: px(18), margin: `0 ${px(8)} ${px(-5)}`, filter: 'brightness(0.8)', zIndex: 1 }}>
        {[12, 168].map((x) => (
          <React.Fragment key={x}>
            <span className="px-strap" style={{ left: px(x), top: px(-2), height: px(16) }} />
            <span className="px-buckle" style={{ left: px(x - 2), top: px(4) }} />
          </React.Fragment>
        ))}
        <div style={{ position: 'absolute', left: px(28), top: 0, display: 'flex', alignItems: 'center', gap: px(4) }}>
          <span className="px-label px-ink" style={{ color: '#f6e8c2' }}>
            POUCHES
          </span>
          <span className="px-chip px-tiny" style={{ color: full ? '#9ef08f' : '#ffe08a' }}>
            {packed.length}/{slots}
          </span>
        </div>
      </div>
      <div className="px-canvas" style={{ position: 'relative', padding: `${px(4)} ${px(3)} ${px(3)}`, display: 'flex', flexDirection: 'column', gap: px(5) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: px(4) }}>
          <span className="px-tiny px-ink" style={{ color: '#d6c69a', width: px(34) }}>
            PACKED
          </span>
          {Array.from({ length: slots }, (_, i) => {
            const g = packed[i];
            return g ? (
              <KitPocket
                key={g}
                icon={GADGET_ICON[g] ?? 'gear'}
                title={`${GADGET_CATALOG[g].name} — click to unpack`}
                count={GADGET_CATALOG[g].defaultCount}
                onClick={() => onToggle(g)}
                onHover={hover(g)}
              />
            ) : (
              <KitPocket key={`empty${i}`} icon="gear" title="Empty pouch" empty />
            );
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: px(4) }}>
          <span className="px-tiny px-ink" style={{ color: '#d6c69a', width: px(34), paddingTop: px(4), lineHeight: 1.3 }}>
            STORES
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: px(3), maxWidth: px(5 * 43) }}>
            {all.map((g) => {
              const on = packed.includes(g);
              return (
                <KitPocket
                  key={g}
                  icon={GADGET_ICON[g] ?? 'gear'}
                  title={`${GADGET_CATALOG[g].name} — ${GADGET_CATALOG[g].description}`}
                  count={GADGET_CATALOG[g].defaultCount}
                  packed={on}
                  dim={full && !on}
                  onClick={() => onToggle(g)}
                  onHover={hover(g)}
                />
              );
            })}
          </div>
        </div>
        <div className="px-paper" style={{ padding: `${px(2)} ${px(3)}`, minHeight: px(17), color: '#2a1a0a' }}>
          <div className="px-label">{info ? info.name.toUpperCase() : full ? 'POUCHES FULL' : 'CLICK STORES TO PACK'}</div>
          <div className="px-tiny" style={{ marginTop: px(1.5), lineHeight: 1.3, color: '#5a3e22' }}>
            {info ? `${info.description} (${info.defaultCount} carried)` : full ? 'PACKING ANOTHER ITEM SWAPS OUT THE OLDEST.' : `${slots - packed.length} POUCH${slots - packed.length === 1 ? '' : 'ES'} FREE.`}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span className="bd-type" style={{ fontSize: 10, width: 54, color: '#5a4630' }}>
      {label}
    </span>
    <div style={{ flex: 1, height: 6, background: 'rgba(60,40,20,0.18)' }}>
      <div style={{ width: `${Math.round(value * 100)}%`, height: '100%', background: '#4a3a28' }} />
    </div>
  </div>
);

const statsFor = (p: OperativeProfile): Array<[string, number]> => [
  ['Health', p.maxHp / 140],
  ['Speed', p.runSpeed / 6.6],
  ['Firepower', Math.min(1, (p.weapon.damage / p.weapon.fireInterval) / 170)],
  ['Stealth', p.weapon.suppressed ? 0.9 : p.role === 'spy' || p.role === 'green_beret' ? 0.85 : 0.55],
];

export const MissionBriefingAndSquad: React.FC<MissionBriefingProps> = ({ mission, onBack, onDeploy, onUiSound, initialTab = 'briefing' }) => {
  const [tab, setTab] = useState<'briefing' | 'squad'>(initialTab);
  const [selected, setSelected] = useState<OperativeRole[]>(mission.recommendedRoles.slice(0, mission.maxSquadSize));
  const [focus, setFocus] = useState<OperativeRole>(mission.recommendedRoles[0] ?? 'green_beret');
  const [gadgets, setGadgets] = useState<Partial<Record<OperativeRole, GadgetId[]>>>({});
  const [zonePick, setZonePick] = useState<Partial<Record<OperativeRole, string>>>({});
  const splitDrop = (mission.dropZones?.length ?? 0) > 1;
  const assignedZones = assignDropZones(
    mission,
    selected.map((role) => ({ role, dropZoneId: zonePick[role] })),
  );
  const sound = (k: UiSound): void => onUiSound?.(k);
  const [typed, typedDone, skipTyping] = useTypewriter(mission.briefing.summary, 18, () => sound('type'));

  const focusProfile = useMemo(() => OPERATIVE_ROSTER.find((p) => p.role === focus)!, [focus]);
  const loadout = (role: OperativeRole): GadgetId[] => gadgets[role] ?? OPERATIVE_ROSTER.find((p) => p.role === role)!.defaultGadgets;

  const toggleRole = (role: OperativeRole): void => {
    setFocus(role);
    sound('paper');
    setSelected((prev) => {
      if (prev.includes(role)) return prev.length <= 1 ? prev : prev.filter((r) => r !== role);
      if (prev.length >= mission.maxSquadSize) return prev;
      sound('stamp');
      return [...prev, role];
    });
  };

  const toggleGadget = (role: OperativeRole, g: GadgetId): void => {
    const profile = OPERATIVE_ROSTER.find((p) => p.role === role)!;
    const current = loadout(role);
    const next = current.includes(g)
      ? current.filter((x) => x !== g)
      : current.length < profile.gadgetSlots
        ? [...current, g]
        : [...current.slice(1), g];
    sound('click');
    setGadgets((prev) => ({ ...prev, [role]: next }));
  };

  const cycleZone = (role: OperativeRole): void => {
    const current = assignedZones[selected.indexOf(role)];
    if (!current) return;
    const next = nextDropZoneFor(mission, role, current.id);
    sound('paper');
    setZonePick((prev) => ({ ...prev, [role]: next.id }));
  };

  const deploy = (): void => {
    sound('stamp');
    onDeploy(selected.map((role, i) => ({ role, gadgets: loadout(role), dropZoneId: assignedZones[i]?.id })));
  };

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0c0907' }}>
      <img src={artUrl('menu_desk')} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) blur(2px)' }} />
      <div className="bd-vignette" />
      <div className="bd-grain" />

      {/* Header strip */}
      <div className="bd-wood bd-rivets" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 70, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 18, zIndex: 20 }}>
        <button type="button" className="bd-btn small" onClick={onBack}>
          ◂ Headquarters
        </button>
        <div style={{ flex: 1 }}>
          <div className="bd-stencil bd-embossed" style={{ fontSize: 22 }}>
            {mission.codeName}
          </div>
          <div className="bd-type" style={{ fontSize: 12, color: '#c9b384' }}>
            {mission.title} · {mission.location}
          </div>
        </div>
        <button type="button" className={tab === 'briefing' ? 'bd-btn small primary' : 'bd-btn small'} onClick={() => setTab('briefing')}>
          1 · Briefing
        </button>
        <button type="button" className={tab === 'squad' ? 'bd-btn small primary' : 'bd-btn small'} onClick={() => setTab('squad')}>
          2 · Squad &amp; kit ({selected.length}/{mission.maxSquadSize})
        </button>
        <button type="button" className="bd-btn danger" onClick={deploy}>
          Deploy squad ▸
        </button>
      </div>

      {tab === 'briefing' ? (
        <div style={{ position: 'absolute', top: 92, bottom: 24, left: 0, right: 0, margin: '0 auto', width: 'min(1320px, 96vw)', display: 'flex', zIndex: 10 }} className="bd-fade-up">
          <div className="bd-paper scroll-thin" style={{ flex: 1.15, padding: '30px 34px', transform: 'rotate(-0.6deg)', boxShadow: 'inset -16px 0 22px rgba(80,60,30,0.2), 0 18px 40px rgba(0,0,0,0.6)' }} onClick={skipTyping}>
            <div className="bd-photo" style={{ height: 250, transform: 'rotate(-1.6deg)', marginBottom: 20 }}>
              <span className="bd-clip" />
              <img src={assetUrl(mission.art.illustration)} alt="" draggable={false} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div className="bd-type" style={{ fontSize: 12, color: '#6a5232', letterSpacing: '0.16em' }}>
                  OPERATIONAL BRIEFING — {mission.year}
                </div>
                <div className="bd-stencil-alt" style={{ fontSize: 30, color: '#1d140b' }}>
                  {mission.title}
                </div>
                <div className="bd-type" style={{ fontSize: 13, color: '#4a3a28' }}>
                  Opposition: {mission.opposition}
                </div>
              </div>
              <span className="bd-stamp" style={{ fontSize: 22 }}>
                Top secret
              </span>
            </div>
            <p className="bd-type" style={{ fontSize: 15, lineHeight: 1.75, marginTop: 16, minHeight: 160, color: '#1d140b' }}>
              {typed}
              {!typedDone && <span className="bd-blink">▌</span>}
            </p>
            <div className="bd-type" style={{ fontSize: 12.5, lineHeight: 1.7, marginTop: 10, color: '#3a2e20' }}>
              <strong>Background.</strong> {mission.briefing.historicalContext}
            </div>
            <div className="bd-type" style={{ fontSize: 11.5, lineHeight: 1.6, marginTop: 14, padding: '10px 12px', border: '2px solid rgba(168,38,28,0.6)', color: '#7a1c12' }}>
              {mission.briefing.fictionalNotice}
            </div>
          </div>

          <div className="bd-paper lined scroll-thin" style={{ flex: 1, padding: '30px 34px', transform: 'rotate(0.5deg)', boxShadow: 'inset 16px 0 22px rgba(80,60,30,0.2), 0 18px 40px rgba(0,0,0,0.6)' }}>
            <div className="bd-stencil-alt" style={{ fontSize: 20, color: '#8a1c12' }}>
              Primary objectives
            </div>
            {mission.briefing.primarySummary.map((line) => (
              <div key={line} className="bd-type" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, margin: '8px 0', color: '#1d140b' }}>
                <span className="bd-check" />
                {line}
              </div>
            ))}
            <div className="bd-stencil-alt" style={{ fontSize: 18, color: '#6a5232', marginTop: 18 }}>
              Optional
            </div>
            {mission.briefing.secondarySummary.map((line) => (
              <div key={line} className="bd-type" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, margin: '7px 0', color: '#3a2e20' }}>
                <span className="bd-check" style={{ width: 15, height: 15 }} />
                {line}
              </div>
            ))}
            <div className="bd-hand" style={{ fontSize: 26, color: '#1c3f8a', marginTop: 20 }}>
              Field notes
            </div>
            {mission.briefing.tacticalNotes.map((note) => (
              <div key={note} className="bd-hand" style={{ fontSize: 21, lineHeight: 1.12, color: '#1c3f8a', margin: '6px 0 6px 10px' }}>
                — {note}
              </div>
            ))}
            <div className="bd-type" style={{ fontSize: 12, color: '#4a3a28', marginTop: 18, lineHeight: 1.7 }}>
              Area: {mission.mapWidth} × {mission.mapDepth} m, {mission.floors.length} levels · Supply drops are marked on the notebook map
              {splitDrop && (
                <>
                  <br />
                  Split insertion: {mission.dropZones!.map((z) => `${z.code} ${z.label}`).join(' · ')}. Choose who drops where on the squad sheet.
                </>
              )}
              <br />
              Par time {Math.round(mission.scoring.parTimeSec / 60)} min · Bronze {mission.scoring.bronzeThreshold} · Silver {mission.scoring.silverThreshold} · Gold {mission.scoring.goldThreshold}
            </div>
            <div style={{ marginTop: 22, textAlign: 'right' }}>
              <button
                type="button"
                className="bd-btn primary"
                onClick={() => {
                  sound('paper');
                  setTab('squad');
                }}
              >
                Choose the squad ▸
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ position: 'absolute', top: 92, bottom: 112, left: 24, right: 24, display: 'flex', gap: 22, zIndex: 10 }} className="bd-fade-up">
          <div className="scroll-thin" style={{ flex: 1.35, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(236px, 1fr))', gap: 18, alignContent: 'start', padding: '10px 6px' }}>
            {OPERATIVE_ROSTER.map((p, i) => {
              const isSel = selected.includes(p.role);
              const rec = mission.recommendedRoles.includes(p.role);
              return (
                <button
                  key={p.role}
                  type="button"
                  className="bd-paper"
                  onClick={() => toggleRole(p.role)}
                  onMouseEnter={() => setFocus(p.role)}
                  style={{
                    border: 'none',
                    textAlign: 'left',
                    padding: '14px 14px 12px',
                    cursor: 'pointer',
                    transform: `rotate(${((i * 37) % 5) - 2}deg)`,
                    outline: focus === p.role ? '3px solid rgba(201,162,74,0.9)' : 'none',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div className="bd-photo" style={{ width: 86, height: 100, padding: '5px 5px 14px', flexShrink: 0 }}>
                      <img src={portraitUrl(p.role)} alt="" draggable={false} style={{ filter: 'sepia(0.25) contrast(1.05)' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="bd-stencil" style={{ fontSize: 18, color: '#1d140b' }}>
                        {p.codename}
                      </div>
                      <div className="bd-type" style={{ fontSize: 11, color: '#4a3a28' }}>
                        {p.fullName}
                      </div>
                      <div className="bd-type" style={{ fontSize: 10.5, color: '#7a5a32', marginBottom: 6 }}>
                        {p.role.replace(/_/g, ' ').toUpperCase()}
                      </div>
                      {statsFor(p).map(([label, v]) => (
                        <StatBar key={label} label={label} value={v} />
                      ))}
                    </div>
                  </div>
                  {isSel && (
                    <span className="bd-stamp green" style={{ position: 'absolute', right: 10, bottom: 10, fontSize: 14 }}>
                      Assigned
                    </span>
                  )}
                  {!isSel && rec && (
                    <span className="bd-hand" style={{ position: 'absolute', right: 12, bottom: 6, fontSize: 20, color: '#1c3f8a' }}>
                      recommended
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="bd-paper scroll-thin" style={{ flex: 1, padding: '24px 26px', transform: 'rotate(0.4deg)' }}>
            <div style={{ display: 'flex', gap: 18 }}>
              <div className="bd-photo" style={{ width: 170, height: 200, flexShrink: 0, transform: 'rotate(-2deg)' }}>
                <span className="bd-clip" />
                <img src={portraitUrl(focusProfile.role)} alt="" draggable={false} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="bd-type" style={{ fontSize: 11, color: '#7a5a32', letterSpacing: '0.14em' }}>
                  PERSONNEL FILE · {focusProfile.nationality.toUpperCase()}
                </div>
                <div className="bd-stencil" style={{ fontSize: 30, color: '#1d140b' }}>
                  {focusProfile.codename}
                </div>
                <div className="bd-type" style={{ fontSize: 14, color: '#3a2e20' }}>
                  {focusProfile.fullName}
                </div>
                <div className="bd-type" style={{ fontSize: 12.5, color: '#6a3a18', marginTop: 4 }}>
                  {focusProfile.specialty}
                </div>
                {splitDrop && selected.includes(focusProfile.role) && (
                  <button
                    type="button"
                    className="bd-btn small"
                    style={{ marginTop: 8 }}
                    onClick={() => cycleZone(focusProfile.role)}
                    title={assignedZones[selected.indexOf(focusProfile.role)]?.description}
                  >
                    Drop {assignedZones[selected.indexOf(focusProfile.role)]?.code} · {assignedZones[selected.indexOf(focusProfile.role)]?.label}
                  </button>
                )}
                <p className="bd-type" style={{ fontSize: 12.5, lineHeight: 1.6, marginTop: 10, color: '#2a2016' }}>
                  {focusProfile.bio}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, padding: '10px 12px', background: 'rgba(60,40,20,0.08)', border: '1px dashed rgba(60,40,20,0.35)' }}>
              <div className="px-ui px-canvas" style={{ display: 'flex', alignItems: 'center', gap: px(4), padding: `${px(1)} ${px(2)}`, flexShrink: 0 }}>
                <div className="px-pocket" style={{ width: px(72), height: px(30), cursor: 'default', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title={focusProfile.weapon.name}>
                  <PxWeapon weaponId={focusProfile.weapon.id} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: px(2) }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', height: px(11) }}>
                    {Array.from({ length: Math.min(12, focusProfile.weapon.clipSize) }, (_, i) => (
                      <img key={i} src={pxSpriteUrl('ammo')} alt="" draggable={false} style={{ width: px(6), height: px(11), marginRight: px(1) }} />
                    ))}
                  </div>
                  <span className="px-tiny px-ink" style={{ color: focusProfile.weapon.suppressed ? '#9ef08f' : '#d6c69a' }}>
                    {focusProfile.weapon.clipSize} RDS{focusProfile.weapon.suppressed ? ' · SILENCED' : ''}
                  </span>
                </div>
              </div>
              <div className="bd-type" style={{ fontSize: 12, color: '#2a2016', lineHeight: 1.6 }}>
                <strong>{focusProfile.weapon.name}</strong> (fixed issue)
                <br />
                Damage {focusProfile.weapon.damage} · Range {focusProfile.weapon.range} m ·{' '}
                {focusProfile.weapon.suppressed ? 'suppressed' : `loud (${focusProfile.weapon.noiseRadius} m)`}
                <br />
                Kit: {focusProfile.signatureEquipment}
              </div>
            </div>

            <div className="bd-stencil-alt" style={{ fontSize: 16, color: '#8a1c12', marginTop: 16 }}>
              Specialist abilities
            </div>
            <div className="px-ui" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10, userSelect: 'text' }}>
              {focusProfile.abilityIds.map((id) => {
                const ab = ABILITIES[id];
                if (!ab) return null;
                return (
                  <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <KitPocket icon={ABILITY_ICON[id] ?? 'gear'} title={`${ab.name} [${ab.hotkey}]`} hotkey={ab.hotkey} count={ab.defaultCharges} />
                    <div className="bd-type" style={{ fontSize: 11, lineHeight: 1.4, color: '#2a2016' }}>
                      <strong>{ab.name}</strong>
                      <br />
                      {ab.description}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bd-stencil-alt" style={{ fontSize: 16, color: '#8a1c12', marginTop: 18 }}>
              Gadget pouches
            </div>
            <GadgetRucksack
              packed={loadout(focusProfile.role)}
              slots={focusProfile.gadgetSlots}
              onToggle={(g) => toggleGadget(focusProfile.role, g)}
            />
          </div>
        </div>
      )}

      {tab === 'squad' && (
        <div className="bd-wood bd-rivets" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px', zIndex: 20 }}>
          <span className="bd-stencil bd-embossed" style={{ fontSize: 15 }}>
            Insertion team
          </span>
          {Array.from({ length: mission.maxSquadSize }).map((_, i) => {
            const role = selected[i];
            return (
              <div
                key={i}
                className="bd-brass-frame"
                style={{ position: 'relative', width: 62, height: 62, background: 'rgba(0,0,0,0.5)', overflow: 'hidden', cursor: role ? 'pointer' : 'default' }}
                onClick={() => role && toggleRole(role)}
                title={role ? 'Remove from squad' : 'Empty slot'}
              >
                {role ? <img src={portraitUrl(role)} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                {role && splitDrop && (
                  <button
                    type="button"
                    className="bd-btn small"
                    title={`${assignedZones[i]?.label} — ${assignedZones[i]?.description}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      cycleZone(role);
                    }}
                    style={{ position: 'absolute', right: 2, bottom: 2, padding: '1px 5px', fontSize: 12 }}
                  >
                    {assignedZones[i]?.code}
                  </button>
                )}
              </div>
            );
          })}
          <div style={{ flex: 1 }} />
          <button type="button" className="bd-btn danger" onClick={deploy} style={{ fontSize: 18, padding: '12px 28px' }}>
            Deploy squad ▸
          </button>
        </div>
      )}
    </div>
  );
};
