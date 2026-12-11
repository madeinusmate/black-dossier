import React from 'react';
import { assetUrl } from '../../render/assets';

export type PxIconName =
  | 'fist' | 'knife' | 'tin_can' | 'smoke_grenade' | 'rope' | 'harpoon' | 'limpet_mine' | 'scope'
  | 'cartridge' | 'plastic_explosive' | 'jaw_trap' | 'landmine' | 'wire_cutters' | 'officer_cap' | 'cigarette_case' | 'chloroform'
  | 'lockpicks' | 'wrench' | 'headphones' | 'jammer' | 'handset' | 'first_aid' | 'syringe' | 'ammo_belt'
  | 'ap_rounds' | 'binoculars' | 'spy_camera' | 'motion_sensor' | 'bandage' | 'ammo_pouch' | 'magnifier' | 'chain'
  | 'eye' | 'house' | 'notebook' | 'book' | 'gear' | 'crosshair' | 'hand_stop' | 'key'
  | 'soldier_stand' | 'soldier_crouch' | 'soldier_prone' | 'boot' | 'boots_run' | 'skull' | 'compass' | 'hourglass' | 'hand_point';

export type PxWeaponName =
  | 'suppressed_pistol' | 'auto_pistol' | 'pocket_pistol' | 'smg' | 'scoped_rifle' | 'carbine' | 'lmg' | 'silenced_carbine';

export const ABILITY_ICON: Record<string, PxIconName> = {
  takedown_nonlethal: 'fist',
  takedown_lethal: 'knife',
  throw_lure: 'tin_can',
  deploy_smoke: 'smoke_grenade',
  beret_carry_boost: 'rope',
  harpoon_shot: 'harpoon',
  water_charge: 'limpet_mine',
  sniper_overwatch: 'scope',
  distraction_shot: 'cartridge',
  plant_c4: 'plastic_explosive',
  place_trap: 'jaw_trap',
  place_mine: 'landmine',
  cut_wire: 'wire_cutters',
  toggle_disguise: 'officer_cap',
  social_distract: 'cigarette_case',
  chloroform_takedown: 'chloroform',
  lockpick_door: 'lockpicks',
  sabotage_tech: 'wrench',
  intercept_comms: 'headphones',
  jam_radio: 'jammer',
  false_transmission: 'handset',
  treat_wounds: 'first_aid',
  medic_sedative: 'syringe',
  suppressing_fire: 'ammo_belt',
  ap_burst: 'ap_rounds',
  recon_scan: 'binoculars',
  deploy_camera: 'spy_camera',
  deploy_sensor: 'motion_sensor',
};

export const GADGET_ICON: Record<string, PxIconName> = {
  decoy_lure: 'tin_can',
  smoke_canister: 'smoke_grenade',
  bandages: 'bandage',
  c4_pack: 'plastic_explosive',
  lockpick_set: 'lockpicks',
  signal_jammer: 'jammer',
  remote_camera: 'spy_camera',
  motion_sensor: 'motion_sensor',
  chloroform_vial: 'chloroform',
  ammo_pouch: 'ammo_pouch',
};

export const WEAPON_SPRITE: Record<string, PxWeaponName> = {
  hd_suppressed: 'suppressed_pistol',
  sterling_pistol: 'auto_pistol',
  enfield_no4t: 'scoped_rifle',
  sten_mk5: 'smg',
  welrod_mk2: 'suppressed_pistol',
  m1_carbine: 'carbine',
  walther_ppk: 'pocket_pistol',
  colt_pocket: 'pocket_pistol',
  bren_lmg: 'lmg',
  de_lisle: 'silenced_carbine',
  ppsh_guard: 'smg',
  tt33_officer: 'auto_pistol',
  ak47_elite: 'carbine',
  mosin_pu: 'scoped_rifle',
  makarov_radio: 'pocket_pistol',
  pm_tech: 'pocket_pistol',
  smg_handler: 'smg',
  tt_driver: 'auto_pistol',
};

/** Art-pixel length expressed in CSS, scaled by the HUD pixel unit. */
export const px = (n: number): string => `calc(${n} * var(--px))`;

export const pxIconUrl = (name: PxIconName, small = false): string =>
  assetUrl(`assets/px/${small ? 'icons16' : 'icons'}/${name}.png`);

export const PxIcon: React.FC<{ name: PxIconName; small?: boolean; scale?: number; style?: React.CSSProperties; title?: string }> = ({
  name,
  small = false,
  scale = 1,
  style,
  title,
}) => {
  const size = (small ? 16 : 32) * scale;
  return (
    <img
      src={pxIconUrl(name, small)}
      alt={title ?? name}
      title={title}
      draggable={false}
      className="px-img"
      style={{ width: px(size), height: px(size), ...style }}
    />
  );
};

export const PxWeapon: React.FC<{ weaponId: string; scale?: number; style?: React.CSSProperties }> = ({ weaponId, scale = 1, style }) => {
  const name = WEAPON_SPRITE[weaponId];
  if (!name) return <PxIcon name="fist" scale={scale} style={style} />;
  return (
    <img
      src={assetUrl(`assets/px/weapons/${name}.png`)}
      alt={weaponId}
      draggable={false}
      className="px-img"
      style={{ width: px(64 * scale), height: px(24 * scale), ...style }}
    />
  );
};

export const pxPortraitUrl = (role: string, size: 40 | 64): string => assetUrl(`assets/px/portraits/${size}/${role}.png`);

export const pxSpriteUrl = (name: string): string => assetUrl(`assets/px/sprites/${name}.png`);

export const PxLamp: React.FC<{ state: 'off' | 'green' | 'yellow' | 'orange' | 'red' | 'blue'; blink?: boolean; scale?: number }> = ({
  state,
  blink = false,
  scale = 1,
}) => (
  <span style={{ position: 'relative', display: 'inline-block', width: px(16 * scale), height: px(16 * scale) }}>
    {state !== 'off' && <span className={`px-lamp-glow px-glow-${state}${blink ? ' px-blink' : ''}`} />}
    <img src={pxSpriteUrl(`lamp_${state}`)} alt="" draggable={false} className="px-img" style={{ position: 'relative', width: '100%', height: '100%' }} />
    {blink && (
      <img
        src={pxSpriteUrl('lamp_off')}
        alt=""
        draggable={false}
        className="px-img px-blink"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    )}
  </span>
);
