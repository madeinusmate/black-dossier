import { buildRegion, tropical } from '../districts/landscape';
import type { MissionDefinition, WallSegment } from '../../sim/types';
import { door, patrol, polyZone, seg, shell, thing, type Way } from '../levelKit';
import { cubaPieces } from '../cubaPieces';
import { offsetMission } from '../offsetMission';
import { poleLine, prop, scatter } from '../propKit';

const F0 = 0;
const E = 0;
const S = Math.PI / 2;
const W = Math.PI;
const N = -Math.PI / 2;

const loop = (pts: Way[]): Way[] => pts;

const hedge = {
  material: 'wood' as const,
  height: 1.15,
  thickness: 0.35,
  blocksVision: false,
  blocksMovement: true,
  soundAttenuation: 0.12,
  lowCover: true,
};
const lowBag = {
  material: 'sandbag' as const,
  height: 1.1,
  thickness: 0.45,
  blocksVision: false,
  blocksMovement: true,
  soundAttenuation: 0.15,
  lowCover: true,
};
const vanWall = { height: 2.8, thickness: 0.4, material: 'metal' as const, soundAttenuation: 0.5, buildingId: 'bldg_radar_van' };

/** Concrete missile clearing. The east ditch and the generator sit entirely east of this rect. */
export const CANE_REEL_PAD = { x: 78, z: 38, w: 40, d: 32 };

const ANDERSON =
  'This is the day Major Rudolf Anderson Jr.\'s U-2 was shot down over eastern Cuba. You do not play that flight.';

const ROW_ZS = [36, 50, 64, 78, 92, 106];
const ROW_GAPS = [22, 40, 58];
const PALM_XS = [14, 31, 49, 67];
const SOUTH_ZS = [84, 98];
const SOUTH_GAPS = [104, 126];
const SOUTH_PALMS = [92, 115, 136];
const GAP_HALF = 2.5;

const DITCH_POLY: Array<[number, number]> = [
  [150, 114],
  [166, 114],
  [166, 18],
  [150, 18],
];

const caneRow = (id: string, z: number, x0: number, x1: number, gaps: number[]) => {
  const cuts = [...gaps].sort((a, b) => a - b);
  const walls: WallSegment[] = [];
  let cursor = x0;
  let n = 0;
  const emit = (a: number, b: number): void => {
    if (b - a < 1.5) return;
    n += 1;
    walls.push(seg(`${id}_${n}`, a, z, b, z, hedge));
  };
  for (const gap of cuts) {
    emit(cursor, gap - GAP_HALF);
    cursor = gap + GAP_HALF;
  }
  emit(cursor, x1);
  return walls;
};

const caneMission: MissionDefinition = {
  schemaVersion: 1,
  id: 'm_cane_reel',
  index: 10,
  codeName: 'OPERATION CANE REEL',
  title: 'Sagua la Grande — 27 October 1962',
  year: '1962',
  chapterId: 'ch_hot',
  chapterTitle: 'IV · The Hot Years',
  location: 'A missile site in the cane near Sagua la Grande, Las Villas, the night of Black Saturday',
  opposition: 'Soviet missile troops in the cane',
  weather: 'clear_night',
  ambientColor: '#241e18',
  ambientIntensity: 0.82,
  sunColor: '#cbb896',
  sunIntensity: 0.95,
  fogColor: '#100e0c',
  fogDensity: 0.007,
  mapWidth: 168,
  mapDepth: 120,
  floors: [0],
  maxSquadSize: 6,
  recommendedRoles: ['recon', 'sapper', 'green_beret', 'spy', 'engineer', 'medic'],
  briefing: {
    summary: `${ANDERSON} A shot on a missile ends the night. The legal rifle targets are the radar crew. Hawkeye exposes one film reel from the single cane blind after the radar generator is dead. A sunken ditch along the east edge reaches that generator and never crosses the missile pad. Extract through the northwest tree line beyond the nursery.`,
    historicalContext:
      '27 October 1962, Black Saturday. Major Rudolf Anderson Jr. was shot down over eastern Cuba in his U-2. Missile sites in the cane, including around Sagua la Grande, were real. Your site is fiction in that cane, that night. You do not shoot down the aircraft.',
    tacticalNotes: [
      `${ANDERSON} A plane was already shot down over the island. A shot on a missile ends the night. The legal rifle targets are the radar crew. A blast on a missile ends the mission.`,
      'The sunken dirt ditch runs from the ditch mouth up the east edge to the radar generator. It never crosses the missile pad. Stay in the ditch and the pad stays to your west. The generator has to be dead before the reel.',
      'There is one blind in the west cane, between the rows. Hawkeye exposes the reel there. Three missiles sit on transporters in the clearing. They are not targets.',
      'The radar crew works the van north of the first cane row, clear of the missile pad. Longbow\'s only legal rifle targets are that radar crew.',
    ],
    primarySummary: [
      'Kill the radar generator in the east ditch',
      'Expose the film reel from the one cane blind',
      'Extract through the north tree line',
    ],
    secondarySummary: ['Finish without raising the alarm'],
  },
  insertionPoint: { pos: { x: 14, y: F0, z: 43 }, floor: 0, radius: 3.5 },
  dropZones: [
    {
      id: 'dz_cane',
      code: 'A',
      label: 'Cane edge',
      description: 'South of the mill on the west verge. The cart track runs north to the cane rows.',
      pos: { x: 14, y: F0, z: 43 },
      floor: 0,
      facing: -0.85,
      capacity: 3,
      affinity: ['recon', 'sapper', 'green_beret', 'medic'],
    },
    {
      id: 'dz_tree',
      code: 'B',
      label: 'Far tree line',
      description: 'Between South Plantation and Hillside Villa. Follow the palm track north and turn west to the ditch.',
      pos: { x: 120, y: F0, z: 12 },
      floor: 0,
      facing: -2.53,
      capacity: 2,
      affinity: ['spy', 'medic', 'green_beret'],
    },
    {
      id: 'dz_ditch',
      code: 'C',
      label: 'Ditch mouth',
      description: 'South mouth of the sunken east ditch. The generator is north along the ditch. The pad is west of the ditch and the ditch never enters it.',
      pos: { x: 158, y: F0, z: 108 },
      floor: 0,
      facing: -2.41,
      capacity: 2,
      affinity: ['engineer', 'sapper', 'recon'],
    },
  ],
  extractionPoint: { pos: { x: 20, y: F0, z: 12 }, floor: 0, radius: 4 },
  buildings: [
    {
      id: 'bldg_radar_van',
      name: 'Radar Van',
      x: 46,
      z: 18,
      w: 18,
      d: 10,
      floors: 1,
      style: 'quonset',
      roofColor: '#3e4638',
      wallColor: '#5c6248',
      roof: 'none',
      roofMaterial: 'corrugated',
      wallMaterial: 'planks',
    },
  ],
  floorZones: [
    { id: 'z_cane', x: 0, z: 0, w: 168, d: 120, floor: 0, surface: 'grass', baseLighting: 0.28, elevation: 0.22 },
    { id: 'z_trees', x: 0, z: 0, w: 168, d: 16, floor: 0, surface: 'grass', baseLighting: 0.2, isShadow: true, elevation: 0.35, label: 'North Tree Line' },
    { id: 'z_rows', x: 0, z: 30, w: 76, d: 88, floor: 0, surface: 'grass', baseLighting: 0.18, isShadow: true, elevation: 0.24, label: 'Cane Rows' },
    polyZone('z_ditch', DITCH_POLY, 'dirt', 0.16, { elevation: -0.72, isShadow: true, label: 'East Ditch' }),
    {
      id: 'z_pad',
      x: CANE_REEL_PAD.x,
      z: CANE_REEL_PAD.z,
      w: CANE_REEL_PAD.w,
      d: CANE_REEL_PAD.d,
      floor: 0,
      surface: 'concrete',
      baseLighting: 0.62,
      lightGroupId: 'radar_power',
      elevation: 0.3,
      label: 'Missile Pad',
    },
    { id: 'z_track', x: 94, z: 70, w: 12, d: 48, floor: 0, surface: 'dirt', baseLighting: 0.26, elevation: 0.2, label: 'Transporter Track' },
    {
      id: 'z_van',
      x: 46,
      z: 18,
      w: 18,
      d: 10,
      floor: 0,
      surface: 'interior',
      baseLighting: 0.48,
      lightGroupId: 'radar_power',
      buildingId: 'bldg_radar_van',
      isRestricted: true,
      elevation: 0.32,
      label: 'Radar Van',
    },
  ],
  walls: [
    ...ROW_ZS.flatMap((z, i) => caneRow(`cane_w${i}`, z, 8, 74, ROW_GAPS)),
    ...SOUTH_ZS.flatMap((z, i) => caneRow(`cane_s${i}`, z, 84, 144, SOUTH_GAPS)),
    seg('blind_w', 27, 67, 27, 75, hedge),
    seg('blind_n', 27, 67, 37, 67, hedge),
    seg('blind_s', 27, 75, 37, 75, hedge),
    ...shell('van', 46, 18, 18, 10, [{ side: 's', at: 55, width: 3 }], vanWall),
    seg('bag_pad_w', 80, 46, 80, 56, lowBag),
  ],
  floorLinks: [],
  doors: [door('door_radar_van', 'Radar Van Door', 55, 28, 0, 'ew', 'closed', { buildingId: 'bldg_radar_van' })],
  lights: [
    { id: 'l_pad_w', pos: { x: 90, y: 3.6, z: 50 }, floor: 0, radius: 12, intensity: 0.85, color: '#ffcf88', lightGroupId: 'radar_power', active: true },
    { id: 'l_pad_e', pos: { x: 108, y: 3.6, z: 56 }, floor: 0, radius: 11, intensity: 0.8, color: '#ffcf88', lightGroupId: 'radar_power', active: true },
    {
      id: 'l_van_sl',
      pos: { x: 55, y: 4.6, z: 22 },
      floor: 0,
      radius: 18,
      intensity: 0.9,
      color: '#d7e4ff',
      lightGroupId: 'radar_power',
      active: true,
      isSearchlight: true,
      baseFacing: S,
      sweepAngle: 0.35,
      sweepSpeed: 0.18,
      beamLength: 16,
      beamWidth: 3.4,
    },
  ],
  interactables: [
    thing('generator_cuba', 'generator', 'Radar Generator', 158, 34, 0, 'In the east ditch, north of the mouth. Dead before the reel. Feeds the pad lamps and the van light.', {
      linkedLightGroup: 'radar_power',
      radius: 1.5,
      objectiveTag: 'obj_cane_gen',
    }),
    thing('reel_cuba', 'intel_doc', 'Film Reel', 32, 71, 0, 'The one reel, in the only cane blind. Expose it after the generator is dead.', {
      objectiveTag: 'obj_cane_reel',
      radius: 1.3,
      intelReveals: ['en_radar_tech', 'en_radar_1', 'en_radar_2', 'en_radar_radio', 'en_radar_officer'],
    }),
    thing('blind_cuba', 'hiding_spot', "Hawkeye's Blind", 30, 71, 0, 'The only blind, between the cane rows. Holds two bodies.', { capacity: 2, radius: 1.6 }),
    thing('missile_cuba_1', 'fuel_tank', 'Missile on Transporter 1', 86, 48, 0, 'On the transporter in the clearing. A blast on a missile ends the mission.', { radius: 1.6 }),
    thing('missile_cuba_2', 'fuel_tank', 'Missile on Transporter 2', 98, 54, 0, 'On the transporter in the clearing. A blast on a missile ends the mission.', { radius: 1.6 }),
    thing('missile_cuba_3', 'fuel_tank', 'Missile on Transporter 3', 108, 60, 0, 'On the transporter in the clearing. A blast on a missile ends the mission.', { radius: 1.6 }),
    thing('hide_ditch', 'hiding_spot', 'Ditch Culvert', 153, 80, 0, 'Holds two bodies in the east ditch.', { capacity: 2, radius: 1.5 }),
    thing('resupply_cane', 'supply_crate', 'Cane Cache', 18, 46, 0, 'Ammunition and gadgets at the cane edge.', { ammoAmount: 18, gadgetRefill: true }),
    thing('resupply_tree', 'supply_crate', 'Tree Line Cache', 126, 16, 0, 'Ammunition and gadgets under the north palms.', { ammoAmount: 18, gadgetRefill: true }),
    thing('resupply_ditch', 'supply_crate', 'Ditch Cache', 153, 102, 0, 'Ammunition and gadgets at the ditch mouth.', { ammoAmount: 18, gadgetRefill: true }),
  ],
  vehicles: [
    { id: 'veh_trans_1', type: 'truck', name: 'Missile Transporter 1', pos: { x: 86, y: F0, z: 48 }, floor: 0, facing: E, width: 2.5, length: 7.2, state: 'parked', drivable: false, driverOperativeId: null, patrolRoute: [], patrolIndex: 0, hp: 160, maxHp: 160 },
    { id: 'veh_trans_2', type: 'truck', name: 'Missile Transporter 2', pos: { x: 98, y: F0, z: 54 }, floor: 0, facing: E, width: 2.5, length: 7.2, state: 'parked', drivable: false, driverOperativeId: null, patrolRoute: [], patrolIndex: 0, hp: 160, maxHp: 160 },
    { id: 'veh_trans_3', type: 'truck', name: 'Missile Transporter 3', pos: { x: 108, y: F0, z: 60 }, floor: 0, facing: W, width: 2.5, length: 7.2, state: 'parked', drivable: false, driverOperativeId: null, patrolRoute: [], patrolIndex: 0, hp: 160, maxHp: 160 },
  ],
  hazards: [],
  enemies: [
    patrol('en_radar_tech', 'technician', 'warsaw_pact', 'Radar Crew Technician', 56, 32, 0, S, loop([[54, 32, 4, S], [62, 32, 3, E]])),
    patrol('en_radar_1', 'regular_guard', 'warsaw_pact', 'Radar Crew Sentry', 42, 32, 0, E, loop([[38, 32, 3, E], [46, 32, 3, W]])),
    patrol('en_radar_2', 'regular_guard', 'warsaw_pact', 'Radar Crew Rifleman', 68, 32, 0, W, loop([[66, 32, 3, W], [72, 32, 3, E]])),
    patrol('en_radar_radio', 'radio_operator', 'warsaw_pact', 'Radar Crew Radioman', 60, 32, 0, S, loop([[58, 32, 5, S], [63, 32, 3, E]])),
    patrol('en_radar_officer', 'officer', 'warsaw_pact', 'Radar Crew Officer', 50, 32, 0, S, loop([[46, 32, 4, S], [54, 32, 3, E]]), { uncertainOffset: { x: 2, z: 1 } }),
    patrol('en_cane_1', 'regular_guard', 'warsaw_pact', 'Cane Row Sentry', 30, 43, 0, E, loop([[22, 43, 3, E], [40, 43, 3, W]])),
    patrol('en_cane_2', 'regular_guard', 'warsaw_pact', 'Cane Row Patrol', 48, 57, 0, W, loop([[40, 57, 3, W], [58, 57, 3, E]])),
    patrol('en_cane_3', 'regular_guard', 'warsaw_pact', 'West Cane Patrol', 48, 71, 0, E, loop([[42, 71, 3, E], [58, 71, 4, W]])),
    patrol('en_cane_4', 'regular_guard', 'warsaw_pact', 'Deep Cane Patrol', 30, 85, 0, S, loop([[22, 85, 3, S], [40, 85, 3, N]])),
    patrol('en_cane_5', 'regular_guard', 'warsaw_pact', 'South Cane Patrol', 48, 99, 0, N, loop([[40, 99, 3, N], [58, 99, 3, S]])),
    patrol('en_cane_dog', 'dog_handler', 'warsaw_pact', 'Cane Handler', 66, 57, 0, W, loop([[60, 57, 3, W], [70, 57, 3, E]]), { uncertainOffset: { x: 2, z: -2 } }),
    patrol('en_cane_edge', 'regular_guard', 'warsaw_pact', 'Cane Edge Sentry', 16, 57, 0, E, loop([[12, 57, 3, E], [22, 57, 3, W]])),
    patrol('en_south_1', 'regular_guard', 'warsaw_pact', 'South Track Sentry', 110, 91, 0, E, loop([[104, 91, 3, E], [122, 91, 3, W]])),
    patrol('en_south_2', 'elite_soldier', 'warsaw_pact', 'South Cane Elite', 132, 91, 0, W, loop([[126, 91, 3, W], [140, 91, 4, E]])),
    patrol('en_pad_n', 'regular_guard', 'warsaw_pact', 'Clearing Sentry', 92, 44, 0, S, loop([[84, 44, 3, S], [104, 44, 3, N]]), { initiallySpotted: true, patrolInitiallyRevealed: true }),
    patrol('en_pad_s', 'regular_guard', 'warsaw_pact', 'Transporter Sentry', 102, 64, 0, N, loop([[92, 64, 3, N], [112, 64, 3, S]])),
    patrol('en_driver', 'driver', 'warsaw_pact', 'Transporter Driver', 90, 56, 0, E, loop([[86, 54, 4, E], [96, 58, 3, W]])),
    patrol('en_elite', 'elite_soldier', 'warsaw_pact', 'Pad Elite', 110, 50, 0, W, loop([[106, 46, 3, W], [114, 54, 3, E]])),
    patrol('en_flank', 'regular_guard', 'warsaw_pact', 'East Track Sentry', 136, 64, 0, N, loop([[130, 58, 3, N], [142, 72, 3, S]])),
    patrol('en_gen', 'regular_guard', 'warsaw_pact', 'Ditch Sentry', 152, 46, 0, N, loop([[152, 40, 4, N], [152, 52, 3, S]])),
    patrol('en_north', 'regular_guard', 'warsaw_pact', 'Tree Line Sentry', 96, 20, 0, S, loop([[84, 18, 3, S], [108, 22, 3, E]])),
  ],
  reinforcements: [
    {
      groupId: 'reinf_cane',
      spawned: false,
      enemies: [
        patrol('en_c_r1', 'elite_soldier', 'warsaw_pact', 'Track Reaction', 102, 114, 0, N, [[98, 80, 2]]),
        patrol('en_c_r2', 'regular_guard', 'warsaw_pact', 'Track Reaction', 112, 114, 0, N, [[108, 70, 2]]),
        patrol('en_c_r3', 'regular_guard', 'warsaw_pact', 'Track Reaction', 122, 114, 0, N, [[90, 60, 2]]),
      ],
    },
  ],
  objectives: [
    { id: 'obj_cane_gen', title: 'Kill the Radar Generator', description: 'The generator sits in the east ditch. Shut it down before the reel.', kind: 'primary', type: 'sabotage', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 158, y: F0, z: 34 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['generator_cuba'], requiredState: 'inactive' }, scoreWeight: 40 },
    { id: 'obj_cane_reel', title: 'Expose the Film Reel', description: 'Hawkeye takes the one reel from the cane blind once the generator is dead.', kind: 'primary', type: 'intel', status: 'locked', dependencies: ['obj_cane_gen'], hiddenUntilUnlocked: false, targetPos: { x: 32, y: F0, z: 71 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['reel_cuba'], requiredState: 'looted' }, scoreWeight: 35 },
    { id: 'obj_cane_extract', title: 'Extract at the North Tree Line', description: 'Every survivor, once the reel is exposed.', kind: 'primary', type: 'extract', status: 'locked', dependencies: ['obj_cane_reel'], hiddenUntilUnlocked: false, targetPos: { x: 20, y: F0, z: 12 }, targetFloor: 0, condition: { kind: 'extract_all_alive' }, scoreWeight: 25 },
    { id: 'obj_cane_quiet', title: 'No Alarm', description: 'Optional. Finish with the site still quiet.', kind: 'secondary', type: 'evidence', status: 'active', dependencies: [], hiddenUntilUnlocked: false, condition: { kind: 'no_alarms_triggered' }, scoreWeight: 15 },
  ],
  triggers: [
    {
      id: 'trig_cane_gen',
      fired: false,
      once: true,
      event: 'objective_completed',
      targetId: 'obj_cane_gen',
      actions: [{ kind: 'radio_message', sender: 'OVERLORD', text: 'Generator is dead. Hawkeye, the blind is live. One reel.', priority: 'info' }],
    },
    {
      id: 'trig_cane_reel',
      fired: false,
      once: true,
      event: 'objective_completed',
      targetId: 'obj_cane_reel',
      actions: [
        { kind: 'reveal_intel', enemyIds: ['en_radar_tech', 'en_radar_1', 'en_radar_2', 'en_radar_radio', 'en_radar_officer'], patrolIds: ['en_radar_1', 'en_radar_2', 'en_radar_officer'] },
        { kind: 'radio_message', sender: 'HAWKEYE', text: 'Reel is exposed. Extract north. A blast on a missile ends the night.', priority: 'info' },
      ],
    },
    {
      id: 'trig_cane_alarm',
      fired: false,
      once: true,
      event: 'alarm_raised',
      targetId: 'alarm',
      minAlarms: 1,
      actions: [
        { kind: 'spawn_reinforcements', groupId: 'reinf_cane' },
        { kind: 'set_door_state', doorIds: ['door_radar_van'], state: 'locked' },
        { kind: 'radio_message', sender: 'OVERLORD', text: 'The site is up. A squad is on the south track, and the van door just sealed. Leave the missiles alone.', priority: 'alert' },
      ],
    },
  ],
  initialMarkers: [
    { id: 'mk_c_ext', type: 'extraction', label: 'North Tree Line', pos: { x: 20, y: F0, z: 12 }, floor: 0, confirmed: true },
    { id: 'mk_c_sa', type: 'resupply', label: 'Cane Cache', pos: { x: 18, y: F0, z: 46 }, floor: 0, confirmed: true },
    { id: 'mk_c_sb', type: 'resupply', label: 'Tree Line Cache', pos: { x: 126, y: F0, z: 16 }, floor: 0, confirmed: true },
    { id: 'mk_c_sc', type: 'resupply', label: 'Ditch Cache', pos: { x: 153, y: F0, z: 102 }, floor: 0, confirmed: true },
    { id: 'mk_c_gen', type: 'target', label: 'Radar Generator', pos: { x: 158, y: F0, z: 34 }, floor: 0, confirmed: true },
    { id: 'mk_c_reel', type: 'target', label: 'Film Reel', pos: { x: 32, y: F0, z: 71 }, floor: 0, confirmed: true },
    { id: 'mk_c_crew', type: 'danger_zone', label: 'Radar crew, legal rifles', pos: { x: 55, y: F0, z: 32 }, floor: 0, confirmed: true, radius: 14 },
    { id: 'mk_c_pad', type: 'danger_zone', label: 'Missile pad — a blast ends the mission', pos: { x: 98, y: F0, z: 54 }, floor: 0, confirmed: true, radius: 18 },
  ],
  scoring: { stealth: 25, objectives: 25, casualties: 20, time: 10, evidence: 10, intelligence: 10, parTimeSec: 1400, bronzeThreshold: 480, silverThreshold: 700, goldThreshold: 860 },
  disguiseFactions: ['warsaw_pact'],
  unlocksArchiveIds: ['arch_cuba_1962', 'arch_black_saturday'],
  art: { illustration: 'assets/art/mission_cuba.webp', exposure: 1.05, moonlight: true },
  clock: {
    openingLabel: '27 October 1962, 21:40',
    beats: [
      {
        id: 'warning',
        atSec: 20,
        radio: {
          sender: 'OVERLORD',
          text: 'A plane was shot down over the island today. A blast on a missile ends this mission.',
          priority: 'warning',
        },
      },
    ],
  },
  failLaw: {
    ruinedIds: [
      { id: 'missile_cuba_1', reason: 'A blast on a missile ends the mission.' },
      { id: 'missile_cuba_2', reason: 'A blast on a missile ends the mission.' },
      { id: 'missile_cuba_3', reason: 'A blast on a missile ends the mission.' },
    ],
  },
  props: [
    ...ROW_ZS.flatMap((z) => PALM_XS.map((x) => prop('palm_tree', x, z, { scale: 1.05 }))),
    ...ROW_ZS.flatMap((z) => [18, 28, 46, 63].map((x) => prop('bush', x, z + 1.3, { scale: 1.08 }))),
    ...SOUTH_ZS.flatMap((z) => SOUTH_PALMS.map((x) => prop('palm_tree', x, z, { scale: 1.08 }))),
    ...SOUTH_ZS.flatMap((z) => [96, 118, 134].map((x) => prop('bush', x, z + 1.4, { scale: 1.05 }))),
    prop('palm_tree', 16, 6, { scale: 1.15 }),
    prop('palm_tree', 40, 6, { scale: 1.2 }),
    prop('palm_tree', 76, 6, { scale: 1.1 }),
    prop('palm_tree', 100, 6, { scale: 1.15 }),
    prop('palm_tree', 140, 6, { scale: 1.2 }),
    prop('palm_tree', 160, 8, { scale: 1.05 }),
    prop('bush', 24, 10, { scale: 1.1 }),
    prop('bush', 64, 9, { scale: 1.05 }),
    prop('bush', 88, 8, { scale: 1.15 }),
    prop('bush', 132, 10, { scale: 1.05 }),
    prop('bush', 12, 41, { scale: 1.1 }),
    prop('bush', 44, 69, { scale: 1.15 }),
    prop('bush', 60, 83, { scale: 1.05 }),
    prop('transformer_bank', 151, 30, { rotation: 0.2 }),
    prop('antenna_mast', 70, 24, { scale: 1.1 }),
    prop('flag', 98, 40),
    prop('fuel_drums', 80, 58, { scale: 0.95 }),
    prop('crate_stack', 114, 42, { rotation: 0.2 }),
    prop('barrel', 82, 62),
    prop('barrel', 83.2, 63),
    prop('rock', 151, 60, { scale: 0.8 }),
    prop('rock', 151, 90, { scale: 0.75 }),
    ...scatter(['bush', 'palm_tree'], { x: 2, z: 110, w: 36, d: 8 }, 8, 1962, [0.9, 1.15], 3.2),
    ...poleLine(
      [
        [90, 112],
        [90, 102],
        [90, 92],
        [90, 78],
      ],
      'pole_cane',
    ),
  ],
  groundPaint: [
    ...ROW_ZS.map((z) => ({ kind: 'line' as const, surface: 'grass' as const, width: 2.6, points: [[8, z], [74, z]] as Array<[number, number]> })),
    ...SOUTH_ZS.map((z) => ({ kind: 'line' as const, surface: 'grass' as const, width: 2.6, points: [[84, z], [144, z]] as Array<[number, number]> })),
    { kind: 'path', surface: 'dirt', width: 1.8, points: [[14, 43], [22, 43], [22, 12], [20, 12]] },
    { kind: 'path', surface: 'dirt', width: 3.2, points: [[158, 112], [158, 34]] },
    { kind: 'tracks', surface: 'dirt', width: 2.6, points: [[99, 116], [99, 86], [99, 64], [98, 54], [86, 48]] },
    { kind: 'tracks', surface: 'dirt', width: 2.2, points: [[108, 78], [108, 60]] },
    { kind: 'tracks', surface: 'mud', width: 1.6, points: [[152, 108], [152, 46]] },
    { kind: 'puddle', radius: 1.4, points: [[158, 70], [158, 96]] },
    { kind: 'stain', radius: 1.2, points: [[86, 48], [98, 54], [108, 60]] },
  ],
  architecture: cubaPieces(),
  compoundOrigin: { x: 192, z: 151 },
};

offsetMission(caneMission, 192, 151);
CANE_REEL_PAD.x += 192;
CANE_REEL_PAD.z += 151;

export const MISSION_CANE_REEL: MissionDefinition = buildRegion(caneMission, {
  size: [580, 410], ground: 'grass', palette: tropical,
  exit: [40, 40], drops: { A: [110, 352], B: [436, 329] },
  directions: 'The missile pad is the centre of the cane. The cart track comes up from the south, the palms come in from the south-east, and the ditch mouth stays on the east edge of the clearing. Leave by the north-west tree line.',
  land: [
    ['grass', 0.4, [370, 20], [440, 20], [440, 60], [370, 60]],
  ],
  bands: [],
  roads: [
    ['dirt', 5, [40, 40], [40, 84], [197, 84], [197, 156]],
    ['dirt', 5, [110, 352], [110, 221], [192, 221]],
    ['dirt', 4, [436, 329], [436, 275], [397, 256], [362, 256]],
  ],
  blocks: [
    ['farm', 140, 0, 'Palm Nursery'], ['camp', 250, 0, 'West Clearing'],
    ['lodge', 458, 96, 'River House', 'supply'], ['farm', 8, 100, 'Cane Cutters'],
    ['relay', 368, 104, 'Radio Farm'], ['quarry', 458, 180, 'Limestone Cut'],
    ['freight', 8, 180, 'Sugar Mill'], ['farm', 8, 260, 'Cane Rows'],
    ['depot', 130, 290, 'Molasses Stores'], ['camp', 230, 290, 'Field Camp'],
    ['farm', 340, 290, 'South Plantation', 'rest'], ['station', 8, 340, 'Weigh House', 'rest'],
    ['lodge', 450, 290, 'Hillside Villa'], ['relay', 460, 0, 'Hilltop Post', 'quiet'],
  ],
});
