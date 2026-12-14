import React, { useEffect, useMemo, useState } from 'react';
import type { UiSound } from '../audio/audioEngine';
import { ABILITIES, GADGET_CATALOG, OPERATIVE_ROSTER, fieldKitFor, getOperativeProfile } from '../data/roster';
import { artUrl, assetUrl, portraitUrl } from '../render/assets';
import { assignDropZones, nextDropZoneFor } from '../sim/deployment';
import type { SquadDeploySpec } from '../sim/engine';
import type { GadgetId, MissionDefinition, OperativeProfile, OperativeRole } from '../sim/types';
import { ABILITY_ICON, GADGET_ICON, HudRound, PxIcon, PxWeapon, px, type PxIconName } from './hud/pxAssets';
import './CampaignDesk.css';

interface MissionBriefingProps {
  mission: MissionDefinition;
  onBack: () => void;
  onDeploy: (squad: SquadDeploySpec[]) => void;
  onUiSound?: (kind: UiSound) => void;
  initialTab?: 'briefing' | 'squad';
}

const ROLE_TITLES: Record<OperativeRole, string> = {
  green_beret: 'Green Beret',
  marine: 'Marine',
  sniper: 'Sniper',
  sapper: 'Sapper',
  spy: 'Spy',
  engineer: 'Engineer',
  radio_operator: 'Radio Operator',
  medic: 'Medic',
  weapons_specialist: 'Weapons Specialist',
  recon: 'Recon',
};

const useTypewriter = (text: string, speed: number, onType?: () => void): [string, boolean, () => void] => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
  }, [text]);
  useEffect(() => {
    if (count >= text.length) return;
    const id = window.setTimeout(() => {
      setCount((current) => Math.min(text.length, current + 2));
      if (count % 6 === 0) onType?.();
    }, speed);
    return () => window.clearTimeout(id);
  }, [count, text, speed]);
  return [text.slice(0, count), count >= text.length, () => setCount(text.length)];
};

const KitPocket: React.FC<{
  icon: PxIconName;
  title: string;
  hotkey?: string;
  count?: number | null;
  packed?: boolean;
  empty?: boolean;
  dim?: boolean;
  pressed?: boolean;
  size?: number;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}> = ({ icon, title, hotkey, count, packed, empty, dim, pressed, size = 40, onClick, onHover }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={pressed}
    disabled={Boolean(empty)}
    tabIndex={onClick ? undefined : -1}
    onClick={onClick}
    onMouseEnter={() => onHover?.(true)}
    onMouseLeave={() => onHover?.(false)}
    onFocus={() => onHover?.(true)}
    onBlur={() => onHover?.(false)}
    className={`px-pocket${packed ? ' packed' : ''}${empty ? ' empty-slot' : ''}`}
    style={{ width: px(size), height: px(size), flexShrink: 0, cursor: onClick && !empty ? 'pointer' : 'default' }}
  >
    {!empty && <PxIcon name={icon} style={{ opacity: dim ? 0.55 : 1, filter: dim ? 'grayscale(0.7)' : 'none' }} />}
    {hotkey && <span className="hud-hotkey">{hotkey}</span>}
    {count != null && !empty && <span className="hud-count">{count}</span>}
  </button>
);

const GadgetRucksack: React.FC<{ kit: ReturnType<typeof fieldKitFor>; slots: number; onToggle: (gadgetId: GadgetId) => void }> = ({ kit, slots, onToggle }) => {
  const [hovered, setHovered] = useState<GadgetId | null>(null);
  const { packed, catalog, countFor } = kit;
  const full = packed.length >= slots;
  const info = hovered ? GADGET_CATALOG[hovered] : null;
  const hoverGadget = (gadgetId: GadgetId) => (hovering: boolean) =>
    setHovered((current) => (hovering ? gadgetId : current === gadgetId ? null : current));
  const freeSlots = slots - packed.length;
  return (
    <div className="px-ui desk-rucksack">
      <div className="px-canvas desk-rucksack-lid" style={{ position: 'relative', height: 40, margin: `0 ${px(8)} -6px`, zIndex: 1 }}>
        {[12, 168].map((strapOffset) => (
          <React.Fragment key={strapOffset}>
            <span className="px-strap" style={{ left: px(strapOffset), top: px(-2), height: px(20) }} />
            <span className="px-buckle" style={{ left: px(strapOffset - 2), top: px(8) }} />
          </React.Fragment>
        ))}
        <div style={{ position: 'absolute', left: px(28), top: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="hud-tape">
            <span className="px-label">Pouches</span>
          </span>
          <span className="px-chip" style={{ color: full ? '#c8e6bf' : '#f0d48a' }}>
            {packed.length}/{slots}
          </span>
        </div>
      </div>
      <div className="px-canvas" style={{ position: 'relative', padding: `${px(4)} ${px(3)} ${px(3)}`, display: 'flex', flexDirection: 'column', gap: px(5) }}>
        <div className="desk-pack-row">
          <span className="px-tiny px-ink desk-pack-label">PACKED</span>
          {Array.from({ length: slots }, (_, slotIndex) => {
            const gadgetId = packed[slotIndex];
            return gadgetId ? (
              <KitPocket
                key={gadgetId}
                icon={GADGET_ICON[gadgetId] ?? 'gear'}
                title={`${GADGET_CATALOG[gadgetId].name} — click to unpack`}
                count={countFor(gadgetId)}
                pressed
                onClick={() => onToggle(gadgetId)}
                onHover={hoverGadget(gadgetId)}
              />
            ) : (
              <KitPocket key={`empty-${slotIndex}`} icon="gear" title="Empty pouch" empty />
            );
          })}
        </div>
        <div className="desk-pack-row">
          <span className="px-tiny px-ink desk-pack-label">STORES</span>
          <div className="desk-pack-stores">
            {catalog.map((gadgetId) => {
              const packedIn = packed.includes(gadgetId);
              return (
                <KitPocket
                  key={gadgetId}
                  icon={GADGET_ICON[gadgetId] ?? 'gear'}
                  title={`${GADGET_CATALOG[gadgetId].name} — ${GADGET_CATALOG[gadgetId].description}`}
                  count={countFor(gadgetId)}
                  packed={packedIn}
                  pressed={packedIn}
                  dim={full && !packedIn}
                  onClick={() => onToggle(gadgetId)}
                  onHover={hoverGadget(gadgetId)}
                />
              );
            })}
          </div>
        </div>
        <div className="px-paper" style={{ padding: '6px 8px', minHeight: 36, color: '#2a1a0a' }}>
          <div className="px-label">{info ? info.name.toUpperCase() : full ? 'POUCHES FULL' : 'CLICK STORES TO PACK'}</div>
          <div className="px-tiny" style={{ marginTop: px(1.5), lineHeight: 1.3, color: '#5a3e22' }}>
            {info
              ? `${info.description} (${countFor(info.id)} per pouch)`
              : full
                ? 'PACKING ANOTHER ITEM SWAPS OUT THE OLDEST.'
                : `${freeSlots} POUCH${freeSlots === 1 ? '' : 'ES'} FREE.`}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBar: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="desk-stat">
    <span className="bd-type desk-stat-label">{label}</span>
    <span className="desk-stat-track" aria-hidden="true">
      <span className="desk-stat-fill" style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  </div>
);

const statsFor = (profile: OperativeProfile): Array<[string, number]> => [
  ['Health', profile.maxHp / 140],
  ['Speed', profile.runSpeed / 6.6],
  ['Firepower', Math.min(1, profile.weapon.damage / profile.weapon.fireInterval / 170)],
  ['Stealth', profile.weapon.suppressed ? 0.9 : profile.role === 'spy' || profile.role === 'green_beret' ? 0.85 : 0.55],
];

export const MissionBriefingAndSquad: React.FC<MissionBriefingProps> = ({ mission, onBack, onDeploy, onUiSound, initialTab = 'briefing' }) => {
  const [tab, setTab] = useState<'briefing' | 'squad'>(initialTab);
  const [selected, setSelected] = useState<OperativeRole[]>(mission.recommendedRoles.slice(0, mission.maxSquadSize));
  const [focus, setFocus] = useState<OperativeRole>(mission.recommendedRoles[0] ?? 'green_beret');
  const [gadgets, setGadgets] = useState<Partial<Record<OperativeRole, GadgetId[]>>>({});
  const [zonePick, setZonePick] = useState<Partial<Record<OperativeRole, string>>>({});
  const dropZones = mission.dropZones ?? [];
  const splitDrop = dropZones.length > 1;
  const assignedZones = assignDropZones(
    mission,
    selected.map((role) => ({ role, dropZoneId: zonePick[role] })),
  );
  const sound = (kind: UiSound): void => onUiSound?.(kind);
  const [typed, typedDone, skipTyping] = useTypewriter(mission.briefing.summary, 18, () => sound('type'));

  const focusProfile = useMemo(() => getOperativeProfile(focus), [focus]);
  const kit = useMemo(() => fieldKitFor(focusProfile, gadgets[focus]), [focusProfile, gadgets, focus]);
  const [editingKit, setEditingKit] = useState(false);
  const loadout = (role: OperativeRole): GadgetId[] => gadgets[role] ?? getOperativeProfile(role).defaultGadgets;
  const teamFull = selected.length >= mission.maxSquadSize;

  const toggleRole = (role: OperativeRole): void => {
    setFocus(role);
    setEditingKit(false);
    sound('paper');
    setSelected((previous) => {
      if (previous.includes(role)) return previous.length <= 1 ? previous : previous.filter((kept) => kept !== role);
      if (previous.length >= mission.maxSquadSize) return previous;
      sound('stamp');
      return [...previous, role];
    });
  };

  const toggleGadget = (role: OperativeRole, gadgetId: GadgetId): void => {
    const profile = getOperativeProfile(role);
    const current = loadout(role);
    const next = current.includes(gadgetId)
      ? current.filter((kept) => kept !== gadgetId)
      : current.length < profile.gadgetSlots
        ? [...current, gadgetId]
        : [...current.slice(1), gadgetId];
    sound('click');
    setGadgets((previous) => ({ ...previous, [role]: next }));
  };

  const cycleZone = (role: OperativeRole): void => {
    const current = assignedZones[selected.indexOf(role)];
    if (!current) return;
    const next = nextDropZoneFor(mission, role, current.id);
    sound('paper');
    setZonePick((previous) => ({ ...previous, [role]: next.id }));
  };

  const deploy = (): void => {
    sound('stamp');
    onDeploy(selected.map((role, squadIndex) => ({ role, gadgets: loadout(role), dropZoneId: assignedZones[squadIndex]?.id })));
  };

  const onTeam = selected.includes(focusProfile.role);
  const focusSlot = selected.indexOf(focusProfile.role);
  const focusZone = focusSlot >= 0 ? assignedZones[focusSlot] : undefined;

  return (
    <div className="campaign-desk desk-file">
      <img src={artUrl('menu_desk')} alt="" className="desk-plate desk-plate-brief" />
      <div className="bd-vignette" />
      <div className="bd-grain" />

      <header className="bd-wood bd-rivets desk-brief-bar">
        <button type="button" className="bd-btn small" onClick={onBack}>
          ◂ Headquarters
        </button>
        <div className="desk-brief-id" title={`${mission.codeName} — ${mission.title}, ${mission.location}`}>
          <div className="bd-stencil bd-embossed desk-brief-code">{mission.codeName}</div>
          <div className="bd-type desk-brief-meta">
            {mission.title} · {mission.location}
          </div>
        </div>
        <div className="desk-brief-actions">
          <button type="button" className={tab === 'briefing' ? 'bd-btn small primary' : 'bd-btn small'} aria-pressed={tab === 'briefing'} onClick={() => setTab('briefing')}>
            1 · Briefing
          </button>
          <button type="button" className={tab === 'squad' ? 'bd-btn small primary' : 'bd-btn small'} aria-pressed={tab === 'squad'} onClick={() => setTab('squad')}>
            <span>2 · Squad</span>
            <span className="desk-tab-extra"> & kit</span>
            <span className={`desk-count${teamFull ? ' is-full' : ''}`} aria-live="polite">
              {selected.length}/{mission.maxSquadSize}
            </span>
          </button>
          <button type="button" className="bd-btn danger" onClick={deploy}>
            Deploy squad ▸
          </button>
        </div>
      </header>

      <div className="desk-file-body">
        {tab === 'briefing' ? (
          <div className="desk-spread bd-fade-up">
            <article className="bd-paper scroll-thin desk-leaf desk-leaf-order" onClick={skipTyping}>
              <div className="bd-photo desk-brief-photo">
                <span className="bd-clip" />
                <img src={assetUrl(mission.art.illustration)} alt="" draggable={false} />
              </div>
              <div className="desk-order-head">
                <div className="desk-order-copy">
                  <div className="bd-type desk-kicker">OPERATIONAL BRIEFING — {mission.year}</div>
                  {mission.clock?.openingLabel && <div className="bd-type desk-kicker">{mission.clock.openingLabel}</div>}
                  <div className="bd-stencil-alt desk-order-title">{mission.title}</div>
                  <div className="bd-type desk-opposition">Opposition: {mission.opposition}</div>
                </div>
                <div className="desk-order-marks">
                  <span className="bd-stamp">Top secret</span>
                  {!typedDone && (
                    <button
                      type="button"
                      className="bd-btn small"
                      onClick={(event) => {
                        event.stopPropagation();
                        skipTyping();
                      }}
                    >
                      Show full order
                    </button>
                  )}
                </div>
              </div>
              <p className="bd-type desk-order">
                {typed}
                {!typedDone && <span className="bd-blink">▌</span>}
              </p>
              <div className="bd-type desk-background">
                <strong>Historical background.</strong> {mission.briefing.historicalContext}
              </div>
            </article>

            <article className="bd-paper lined scroll-thin desk-leaf desk-leaf-notes">
              <div className="bd-stencil-alt desk-section-title">Primary objectives</div>
              {mission.briefing.primarySummary.map((line) => (
                <div key={line} className="bd-type desk-objective">
                  <span className="bd-check" />
                  <span className="desk-objective-copy">{line}</span>
                </div>
              ))}
              <div className="bd-stencil-alt desk-section-title quiet">Optional</div>
              {mission.briefing.secondarySummary.map((line) => (
                <div key={line} className="bd-type desk-objective optional">
                  <span className="bd-check" />
                  <span className="desk-objective-copy">{line}</span>
                </div>
              ))}
              <div className="bd-hand desk-notes-title">Field notes</div>
              {mission.briefing.tacticalNotes.map((note) => (
                <div key={note} className="bd-hand desk-ink-note">
                  — {note}
                </div>
              ))}
              <div className="bd-type desk-meta">
                Area: {mission.mapWidth} × {mission.mapDepth} m, {mission.floors.length} levels · Supply drops are marked on the notebook map
                {splitDrop && (
                  <>
                    <br />
                    Split insertion: {dropZones.map((zone) => `${zone.code} ${zone.label}`).join(' · ')}. Choose who drops where on the squad sheet.
                  </>
                )}
                <br />
                Par time {Math.round(mission.scoring.parTimeSec / 60)} min · Bronze {mission.scoring.bronzeThreshold} · Silver {mission.scoring.silverThreshold} · Gold{' '}
                {mission.scoring.goldThreshold}
              </div>
              <div className="desk-leaf-action">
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
            </article>
          </div>
        ) : (
          <div className="desk-squad bd-fade-up">
            <div className="scroll-thin desk-roster">
              {OPERATIVE_ROSTER.map((profile) => {
                const isSelected = selected.includes(profile.role);
                const recommended = mission.recommendedRoles.includes(profile.role);
                const cardTitle = isSelected
                  ? selected.length <= 1
                    ? `${profile.codename} stays on the team. At least one operative is required.`
                    : `Remove ${profile.codename} from the team`
                  : teamFull
                    ? `${profile.codename} is available. The team is full — remove someone first.`
                    : `Add ${profile.codename} to the team`;
                return (
                  <button
                    key={profile.role}
                    type="button"
                    className={`bd-paper desk-operative${isSelected ? ' is-assigned' : ''}${focus === profile.role ? ' is-inspected' : ''}${teamFull && !isSelected ? ' is-waiting' : ''}`}
                    aria-pressed={isSelected}
                    title={cardTitle}
                    onClick={() => toggleRole(profile.role)}
                    onMouseEnter={() => { if (!editingKit) setFocus(profile.role); }}
                    onFocus={() => { setFocus(profile.role); setEditingKit(false); }}
                  >
                    <div className="desk-operative-row">
                      <div className="bd-photo desk-operative-photo">
                        <img src={portraitUrl(profile.role)} alt="" draggable={false} />
                      </div>
                      <div className="desk-operative-copy">
                        <div className="bd-stencil desk-codename">{profile.codename}</div>
                        <div className="bd-type desk-legal-name">{profile.fullName}</div>
                        <div className="bd-type desk-role">{ROLE_TITLES[profile.role]}</div>
                        {statsFor(profile).map(([label, value]) => (
                          <StatBar key={label} label={label} value={value} />
                        ))}
                      </div>
                    </div>
                    <div className="desk-operative-status">
                      {isSelected ? (
                        <span className="bd-stamp green desk-stamp-clear">Assigned</span>
                      ) : recommended && teamFull ? (
                        <span className="bd-hand desk-recommended">Recommended · team full</span>
                      ) : recommended ? (
                        <span className="bd-hand desk-recommended">Recommended</span>
                      ) : teamFull ? (
                        <span className="bd-type desk-waiting">Team full</span>
                      ) : (
                        <span className="bd-type desk-waiting">Available</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <section key={`${focus}-${editingKit}`} className="bd-paper scroll-thin desk-sheet" aria-label={`Personnel file, ${focusProfile.codename}`}>
              <div className="desk-file-control">
                <span className="bd-stencil-alt">{focusProfile.codename} · {editingKit ? 'Stores' : 'Personnel'}</span>
                <button type="button" className="bd-btn small" onClick={() => { setEditingKit(!editingKit); sound('paper'); }}>
                  {editingKit ? 'Back to file' : `Edit kit · ${kit.packed.length}/${focusProfile.gadgetSlots}`}
                </button>
              </div>
              <div className="desk-dossier-body">
                <div className="desk-dossier-top">
                <div className="desk-identity">
                  <div className="bd-photo desk-portrait">
                    <span className="bd-clip" />
                    <img src={portraitUrl(focusProfile.role)} alt="" draggable={false} />
                  </div>
                  <div className="desk-identity-copy">
                    <div className="bd-type desk-file-kicker">PERSONNEL FILE · {focusProfile.nationality.toUpperCase()}</div>
                    <div className="bd-stencil desk-file-name">{focusProfile.codename}</div>
                    <div className="bd-type desk-file-legal">{focusProfile.fullName}</div>
                    <div className="desk-identity-tags">
                      <div className="bd-type desk-role">{ROLE_TITLES[focusProfile.role]}</div>
                      <div className={`bd-type desk-deploy-state${onTeam ? ' is-on' : ''}`}>
                        {onTeam ? `On the insertion team · slot ${focusSlot + 1}` : teamFull ? 'Not assigned · the team is full' : 'Not assigned'}
                      </div>
                    </div>
                    <div className="bd-type desk-specialty">{focusProfile.specialty}</div>
                    {!editingKit && <p className="bd-type desk-bio">{focusProfile.bio}</p>}
                  </div>
                </div>

                {!editingKit && (
                <div className="desk-file-side">
                  <div className="desk-issue">
                    <div className="px-ui px-canvas desk-issue-gun" style={{ display: 'flex', alignItems: 'center', gap: px(4), padding: `${px(1)} ${px(2)}`, flexShrink: 0 }}>
                      <div className="px-pocket" style={{ width: px(72), height: px(30), cursor: 'default', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title={focusProfile.weapon.name}>
                        <PxWeapon weaponId={focusProfile.weapon.id} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: px(2) }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', height: px(11) }}>
                          {Array.from({ length: Math.min(12, focusProfile.weapon.clipSize) }, (_, roundIndex) => (
                            <HudRound key={roundIndex} />
                          ))}
                        </div>
                        <span className="px-tiny px-ink" style={{ color: focusProfile.weapon.suppressed ? '#9ef08f' : '#d6c69a' }}>
                          {focusProfile.weapon.clipSize} RDS{focusProfile.weapon.suppressed ? ' · SILENCED' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="bd-type desk-issue-copy">
                      <strong>{focusProfile.weapon.name}</strong>
                      <span className="desk-issue-fixed"> · fixed issue</span>
                      <br />
                      Damage {focusProfile.weapon.damage} · Range {focusProfile.weapon.range} m ·{' '}
                      {focusProfile.weapon.suppressed ? 'suppressed' : `loud (${focusProfile.weapon.noiseRadius} m)`}
                      <br />
                      Kit: {focusProfile.signatureEquipment}
                    </div>
                  </div>
                  {splitDrop && onTeam && focusZone && (
                    <div className="desk-drop-row">
                      <button type="button" className="bd-btn small desk-drop" onClick={() => cycleZone(focusProfile.role)} title={focusZone.description}>
                        Drop {focusZone.code} · {focusZone.label}
                      </button>
                      <div className="bd-type desk-drop-note">{focusZone.description}</div>
                    </div>
                  )}
                </div>
                )}
                </div>
                {editingKit && (
                  <GadgetRucksack kit={kit} slots={focusProfile.gadgetSlots} onToggle={(gadgetId) => toggleGadget(focus, gadgetId)} />
                )}

                <div className="desk-actions-block">
                  <div className="bd-stencil-alt desk-section-title">Field actions</div>
                  <div className="px-ui desk-abilities">
                    {kit.abilityIds.map((abilityId) => {
                      const ability = ABILITIES[abilityId];
                      if (!ability) return null;
                      const charges = kit.abilityCharges[abilityId];
                      return (
                        <div key={abilityId} className="desk-ability">
                          <KitPocket icon={ABILITY_ICON[abilityId] ?? 'gear'} title={`${ability.name} [${ability.hotkey}]`} hotkey={ability.hotkey} count={charges} dim={charges === 0} size={28} />
                          <div className="bd-type desk-ability-copy">
                            <strong>{ability.name}</strong>
                            <span>{charges === 0 ? 'Not packed · Starts empty until resupplied.' : ability.description}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>

      {tab === 'squad' && (
        <footer className="bd-wood bd-rivets desk-insert">
          <span className="bd-stencil bd-embossed desk-insert-label">Insertion team</span>
          <span className="bd-type desk-insert-count">
            {selected.length} of {mission.maxSquadSize}
          </span>
          <div className="desk-slots" role="list" aria-label="Insertion team">
            {Array.from({ length: mission.maxSquadSize }, (_, slotIndex) => {
              const role = selected[slotIndex];
              const profile = role ? getOperativeProfile(role) : null;
              const zone = role ? assignedZones[slotIndex] : undefined;
              return (
                <div key={slotIndex} className="desk-slot" role="listitem">
                  {profile && role ? (
                    <button
                      type="button"
                      className="desk-slot-face desk-slot-btn"
                      title={`Edit ${profile.codename}’s kit`}
                      onClick={() => { setFocus(role); setEditingKit(true); sound('paper'); }}
                      aria-label={`Edit ${profile.codename} kit, slot ${slotIndex + 1}`}
                      aria-pressed={focus === role && editingKit}
                    >
                      <span className="bd-brass-frame desk-slot-frame">
                        <img src={portraitUrl(role)} alt="" draggable={false} />
                      </span>
                      <span className="desk-slot-name">
                        <span className="desk-slot-index">{slotIndex + 1}</span>
                        {profile.codename}
                      </span>
                    </button>
                  ) : (
                    <div className="desk-slot-face">
                      <span className="bd-brass-frame desk-slot-frame is-empty" />
                      <span className="desk-slot-name">
                        <span className="desk-slot-index">{slotIndex + 1}</span>
                        Open
                      </span>
                    </div>
                  )}
                  {role && splitDrop && zone && (
                    <button
                      type="button"
                      className="bd-btn small desk-zone"
                      title={`${zone.label} — ${zone.description}`}
                      aria-label={`Drop ${zone.code}, ${zone.label}. ${zone.description} Activate to choose another drop.`}
                      onClick={() => cycleZone(role)}
                    >
                      Drop {zone.code}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <button type="button" className="bd-btn danger desk-insert-deploy" onClick={deploy}>
            Deploy squad ▸
          </button>
        </footer>
      )}
    </div>
  );
};
