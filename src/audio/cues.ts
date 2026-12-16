import { getFloorZoneAt } from '../sim/collision';
import { transmitThroughBarriers } from '../sim/sound';
import { FLOOR_HEIGHT, type SimEvent, type SurfaceType, type Vec3, type WorldState } from '../sim/types';
import type regions from './regions.json';
import type reports from './reports.json';

export type Foley = keyof typeof regions;
export type Report = keyof typeof reports;
export type Stinger = 'intel' | 'objective' | 'exposed' | 'resolved' | 'lost';
export type UiSound = keyof typeof UI_SOUNDS;
export type Bus = 'music' | 'field' | 'ambience' | 'ui';
export type ListeningPoint = Vec3 & { world?: WorldState; yaw?: number };

export type Cue = ({ name: Foley; bus: Exclude<Bus, 'music'> } | { name: Stinger; bus: 'music' }) & {
  level: number;
  pan?: number;
  cutoff?: number;
  rate?: number;
  delay?: number;
  cooldown?: number;
  group?: string;
  report?: Report;
  /** 0..1 send into the tight or open convolver. Field voices only. */
  send?: number;
  room?: 'tight' | 'open';
};

export function createEventCursor() {
  let batch: readonly SimEvent[] | undefined;
  let consumed = 0;
  return (events: readonly SimEvent[]): readonly SimEvent[] | undefined => {
    if (batch !== events) {
      batch = events;
      consumed = 0;
    }
    if (consumed >= events.length) return;
    const pending = consumed ? events.slice(consumed) : events;
    consumed = events.length;
    return pending;
  };
}

export const UI_SOUNDS = {
  click: { level: .47, cooldown: .055 },
  type: { level: .38, cooldown: .069 },
  stamp: { level: .94, cooldown: .18 },
  paper: { level: .26, cooldown: .24 },
  radio: { level: .49, cooldown: 1.2 },
  cloth: { level: .39, cooldown: .16 },
  lock: { level: .59, cooldown: .35 },
} satisfies Partial<Record<Foley, { level: number; cooldown: number }>>;

const FOOTSTEPS: Record<SurfaceType, Foley> = {
  asphalt: 'stone', cobble: 'stone', concrete: 'stone', wood: 'plank', interior: 'plank',
  grass: 'grass', dirt: 'dirt', roof: 'metal', metal: 'metal', water: 'water', wade: 'water', snow: 'snow', ice: 'ice',
};

const STRIKE: Partial<Record<SurfaceType, Foley>> = {
  asphalt: 'strikeStone', cobble: 'strikeStone', concrete: 'strikeStone', roof: 'strikeMetal',
  wood: 'strikeWood', interior: 'strikeWood', metal: 'strikeMetal',
  grass: 'strikeSoft', dirt: 'strikeSoft', snow: 'strikeSnow', ice: 'strikeSnow', water: 'strikeWater', wade: 'strikeWater',
};

/** Bolt-actions get a separate action tick. Suppressed bolts stay quiet and close. */
const BOLT: Partial<Record<Report, number>> = {
  enfield_no4t: .4, mosin_pu: .42, welrod_mk2: .16, de_lisle: .18,
};

const SUBSONIC = new Set<Report>(['hd_suppressed', 'welrod_mk2', 'walther_ppk', 'de_lisle', 'harpoon_shot']);

const EQUIPMENT: Partial<Record<string, Foley>> = {
  toggle_disguise: 'cloth', treat_wounds: 'cloth', deploy_smoke: 'cloth', throw_lure: 'cloth',
  plant_c4: 'lock', water_charge: 'lock', cut_wire: 'lock', place_mine: 'lock', place_trap: 'lock',
  lockpick_door: 'lock',
  deploy_sensor: 'click', deploy_camera: 'click', sabotage_tech: 'spark',
  use_diving_kit: 'water', intercept_comms: 'radio', jam_radio: 'radio',
  false_transmission: 'radio', recon_scan: 'signal', sniper_overwatch: 'click',
};

const REPORT_LEVELS: Record<Report, number> = {
  hd_suppressed: .81, sterling_pistol: 1.24, enfield_no4t: 1.52, sten_mk5: 1.18,
  welrod_mk2: 1.2, m1_carbine: 1.28, walther_ppk: .85, colt_pocket: 1.12,
  bren_lmg: 1.41, de_lisle: .94, ppsh_guard: 1.07, tt33_officer: 1.15,
  ak47_elite: 1.25, mosin_pu: 1.39, makarov_radio: 1.04, pm_tech: 1.04,
  smg_handler: 1.12, tt_driver: 1.08, harpoon_shot: .79, ap_burst: 1.42, suppressing_fire: 1.32,
};

function isReport(id?: string): id is Report {
  return !!id && Object.hasOwn(REPORT_LEVELS, id);
}

export function spatialize(event: SimEvent, listener: ListeningPoint) {
  const source = event.pos ?? listener;
  const yaw = listener.yaw ?? Math.PI / 4;
  const right = (source.x - listener.x) * Math.sin(yaw) - (source.z - listener.z) * Math.cos(yaw);
  const height = (event.floor === undefined ? source.y : event.floor * FLOOR_HEIGHT) - listener.y;
  const distance = Math.hypot(source.x - listener.x, source.z - listener.z, height);
  const floors = Math.abs(height) / FLOOR_HEIGHT;
  const transmission = listener.world && event.floor !== undefined && event.type !== 'door' && distance > .5
    ? transmitThroughBarriers(listener.world, source, event.floor, listener)
    : 1;
  return {
    distance,
    transmission,
    floors,
    pan: Math.tanh(right / 13) * 0.91,
    gain: (.48 + .52 * transmission) * Math.pow(0.65, floors) / (1 + (distance / 22) ** 2),
    cutoff: Math.max(850, 17000 * (.15 + .85 * transmission) / (1 + distance * .048 + floors * 3.8)),
  };
}

export function scoreEvents(events: readonly SimEvent[], listener: ListeningPoint): Cue[] {
  const cues = new Map<string, Cue>();
  const add = (cue: Cue): void => {
    const key = `${cue.bus}:${cue.group ?? cue.name}`;
    if (cue.level > (cues.get(key)?.level ?? 0)) cues.set(key, cue);
  };
  const complete = events.some(event => event.type === 'objective' && event.text?.startsWith('OBJECTIVE COMPLETE'));
  const ui = (name: Foley, level: number, cooldown = .35): void => {
    add({ name, level, bus: 'ui', cooldown });
  };
  const firing = new Map<string | undefined, SimEvent>();
  for (const event of events) {
    if (event.type === 'shot' && !firing.has(event.entityId)) firing.set(event.entityId, event);
    if (event.type === 'ability' && (event.abilityId === 'distraction_shot' || isReport(event.abilityId))) {
      firing.set(event.entityId, event);
    }
  }
  const strikeFor = (event: SimEvent): Foley => {
    if (!listener.world || !event.pos || event.floor === undefined) return 'strikeStone';
    const surface = getFloorZoneAt(listener.world, event.pos.x, event.pos.z, event.floor)?.surface;
    return (surface && STRIKE[surface]) || 'strikeStone';
  };
  const voice = (event: SimEvent, name: Foley, level: number, cooldown = .055,
    { rate = 1, footstep = false, gear = false, report, delay = 0, maxDistance = Infinity }: {
      rate?: number; footstep?: boolean; gear?: boolean; report?: Report; delay?: number; maxDistance?: number;
    } = {},
  ): void => {
    const space = spatialize(event, listener);
    if (space.distance > maxDistance) return;
    if (footstep || gear) {
      const fade = Math.max(0, 1 - space.distance / 16);
      const proximity = Math.max(0, 1 - space.distance / 3.5);
      level *= fade * (1 + .9 * proximity);
    }
    let heard = space.gain;
    if (report && space.distance > 1) {
      const reach = SUBSONIC.has(report) ? 16
        : report === 'enfield_no4t' || report === 'mosin_pu' || report === 'bren_lmg'
          || report === 'ak47_elite' || report === 'm1_carbine'
          || report === 'ap_burst' || report === 'suppressing_fire'
          ? 36 : 26;
      const current = 1 / (1 + (space.distance / 22) ** 2);
      const carry = 1 / (1 + (space.distance / reach) ** 2);
      heard *= carry / current;
    }
    const gain = name === 'alarm' ? Math.max(.55, space.gain) : name === 'blast' ? Math.max(.48, heard) : heard;
    if (gain * level < .025) return;
    const near = space.distance < 1.5;
    const travel = near ? 0 : Math.min(.085, space.distance / 343);
    let cutoff = space.cutoff;
    let playback = rate;
    if (report) {
      cutoff = Math.min(cutoff, 15000 / (1 + space.distance / 17));
      if (space.distance > 26) playback *= .965;
    }
    const occluded = space.transmission < .78 || space.floors > .2;
    const surfaceAt = (x: number, z: number, floor: number): string | undefined => {
      if (!listener.world || floor < 0 || floor > 2) return;
      return getFloorZoneAt(listener.world, x, z, floor as 0 | 1 | 2)?.surface;
    };
    const sourceInside = event.pos !== undefined && event.floor !== undefined
      && surfaceAt(event.pos.x, event.pos.z, event.floor) === 'interior';
    const listenerInside = surfaceAt(listener.x, listener.z, Math.round(listener.y / FLOOR_HEIGHT)) === 'interior';
    const inside = sourceInside || listenerInside;
    if (name === 'whiz' && !occluded) cutoff = Math.max(cutoff, 12000);
    const openSend = Math.min(.46, .05 + space.distance / 78);
    const blockedSend = Math.min(.62, openSend + .12 + (1 - space.transmission) * .2);
    const send = occluded
      ? blockedSend
      : inside ? (near ? .1 : Math.min(.32, .12 + space.distance / 45))
      : near ? .035 : openSend;
    const sector = space.pan < -.25 ? 'left' : space.pan > .25 ? 'right' : 'center';
    const located = footstep || gear || name === 'shot' || name === 'mutedShot' || name === 'whiz'
      || name === 'bolt' || name === 'cycle' || name.startsWith('strike');
    const group = footstep ? `steps:${sector}` : gear ? `gear:${sector}` : located ? `${report ?? name}:${sector}` : name;
    add({
      name, bus: 'field', level: level * gain, pan: space.pan, cutoff, cooldown, rate: playback, group, report,
      delay: delay + travel, send, room: occluded || inside ? 'tight' : 'open',
    });
  };
  const whiz = (shot: SimEvent, impact: SimEvent): void => {
    if (!shot.pos || !impact.pos) return;
    const id = shot.weaponId ?? shot.abilityId;
    if (shot.category === 'gunshot_suppressed' || (isReport(id) && SUBSONIC.has(id))) return;
    const abx = impact.pos.x - shot.pos.x;
    const abz = impact.pos.z - shot.pos.z;
    const len2 = abx * abx + abz * abz;
    if (len2 < 16) return;
    const along = ((listener.x - shot.pos.x) * abx + (listener.z - shot.pos.z) * abz) / len2;
    const t = Math.min(1, Math.max(0, along));
    const end = impact.text === 'near-miss' ? .995 : .9;
    if (t < .12 || t > end) return;
    const y0 = shot.floor !== undefined ? shot.floor * FLOOR_HEIGHT : shot.pos.y;
    const y1 = impact.floor !== undefined ? impact.floor * FLOOR_HEIGHT : impact.pos.y;
    const pointY = y0 + (y1 - y0) * t;
    const point = { x: shot.pos.x + abx * t, y: pointY, z: shot.pos.z + abz * t };
    const miss = Math.hypot(listener.x - point.x, listener.z - point.z, listener.y - pointY);
    const muzzle = Math.hypot(listener.x - shot.pos.x, listener.z - shot.pos.z, listener.y - y0);
    if (miss > 3.2 || muzzle < 2.4) return;
    voice({ ...shot, pos: point, floor: undefined }, 'whiz', .84, .08, { delay: Math.min(.07, t * Math.sqrt(len2) / 520) });
  };
  for (const event of events) {
    const firingEvent = firing.get(event.entityId);
    if (event === firingEvent) {
      const id = event.abilityId === 'distraction_shot' ? event.weaponId : event.abilityId ?? event.weaponId;
      if (id === 'none') continue;
      const report = isReport(id) ? id : undefined;
      const muted = event.category === 'gunshot_suppressed' || report === 'harpoon_shot';
      voice(event, muted ? 'mutedShot' : 'shot', report ? REPORT_LEVELS[report] : muted ? .71 : 1.17, .032, { report });
      const bolt = report ? BOLT[report] : undefined;
      if (bolt) voice(event, 'bolt', bolt, .09, { delay: report === 'mosin_pu' ? .22 : .16, maxDistance: 14 });
      continue;
    }
    switch (event.type) {
      case 'sound': {
        if (event.text === 'jam') voice(event, 'radio', .4, 4);
        else if (event.category === 'footstep' && event.text) {
          if (event.pos && Math.hypot(event.pos.x - listener.x, event.pos.z - listener.z) >= 16) continue;
          const [surface, pace] = event.text.split(':');
          const running = pace === 'run';
          voice(event, FOOTSTEPS[surface as SurfaceType] ?? 'grass', running ? .54 : .34, .12, { rate: running ? 1.13 : 1, footstep: true });
          if (running) voice(event, 'cloth', .11, .12, { rate: .94, gear: true, maxDistance: 12 });
        } else if (event.category === 'distraction' && firingEvent?.abilityId === 'distraction_shot') {
          voice(event, strikeFor(event), .51, .055, { delay: .085 });
        } else if (event.category === 'distraction' && event.text) {
          voice(event, event.text === 'smoke' ? 'smoke' : 'lure', .83);
        } else if (event.category === 'distraction' && !events.some(other => other.type === 'ability' && other.abilityId === 'deploy_smoke')) {
          voice(event, 'lure', .68, .25);
        } else if (event.category === 'engine') voice(event, 'engine', .39, .58);
        else if (event.category === 'alarm' && event.text === 'siren') voice(event, 'alarm', 1.6, 4.5);
        else if (event.category === 'impact' && event.text !== 'near-miss') voice(event, strikeFor(event), .84, .055, { delay: .02 });
        else if (event.category === 'gunshot' || event.category === 'gunshot_suppressed') {
          if (!firingEvent) voice(event, event.category === 'gunshot' ? 'shot' : 'mutedShot', .88);
        }
        break;
      }
      case 'hit': voice(event, 'hit', .66, .055, { delay: firing.size ? .042 : 0 }); break;
      case 'explosion': voice(event, 'blast', 1.5, .19); break;
      case 'alarm': voice(event, 'alarm', 1.9, 5); break;
      case 'takedown': {
        const method = event.text ?? '';
        voice(event, 'cloth', method.includes('sedative') ? .28 : .5, .12);
        if (method.includes('blunt') || method.includes('trap')) voice(event, 'hit', .58, .08, { delay: .04 });
        if (!method.includes('sedative')) voice(event, 'fall', .58, .13, { delay: .11 });
        break;
      }
      case 'death':
        if (event.entityId && firing.has(event.entityId)) voice(event, 'fall', .84, .13, { delay: .09 });
        else {
          voice(event, 'hit', .62, .08);
          voice(event, 'fall', .8, .13, { delay: .1 });
        }
        break;
      case 'door': voice(event, event.doorState === 'locked' ? 'lock' : event.doorState === 'closed' ? 'close' : 'open', .83); break;
      case 'switch': voice(event, 'switch', .85); break;
      case 'ability': {
        const cue = event.abilityId && EQUIPMENT[event.abilityId];
        if (cue) voice(event, cue, .65);
        else if (!event.entityId) ui('signal', .55);
        break;
      }
      case 'intel':
        ui('paper', .66);
        if (!complete) add({ name: 'intel', bus: 'music', level: .62, cooldown: 1.6 });
        break;
      case 'objective':
        if (!complete) ui('signal', .56);
        break;
      case 'checkpoint': ui('stamp', .69); break;
      case 'radio': ui('radio', .62, 1.2); break;
      case 'extract': ui('signal', .52, 1.4); break;
      case 'feedback':
        if (event.text === 'reload') voice(event, 'cycle', .5, .22);
        else if (event.text === 'dry-fire') voice(event, 'dry', .42, .14);
        else if (event.text === 'drop') {
          voice(event, 'cloth', .42, .12);
          voice(event, 'fall', .46, .14, { delay: .08 });
        } else if (event.text === 'carry' || event.text === 'hide') voice(event, 'cloth', .55, .16);
        else if (event.text === 'restrain' || event.text === 'loot') voice(event, 'cloth', .36, .16);
        else if (event.boatAction === 'pack') voice(event, 'cloth', .52);
        else if (event.boatAction === 'sink') voice(event, 'water', 1.12, .35, { rate: .68 });
        else if (event.boatAction) voice(event, 'water', event.boatAction === 'launch' ? .74 : .39, .28);
        else add({ name: 'lock', bus: 'ui', ...UI_SOUNDS.lock });
        break;
    }
  }
  for (const event of events) {
    if (event.type !== 'sound') continue;
    const shot = firing.get(event.entityId);
    if (!shot || shot === event) continue;
    const ricochet = event.category === 'distraction' && shot.abilityId === 'distraction_shot';
    if (event.category === 'impact' || ricochet) whiz(shot, event);
  }
  if (complete) add({ name: 'objective', bus: 'music', level: .78, cooldown: 2 });
  return [...cues.values()];
}
