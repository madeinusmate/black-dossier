import { buildRegion, tundra } from './districts/landscape';
import { FLOOR_HEIGHT, type MissionDefinition } from '../sim/types';
import { circleZone, curvedWall, door, patrol, polyZone, seg, shell, thing, type Way } from './levelKit';
import { offsetMission } from './offsetMission';
import { prop } from './propKit';
import { arcticPieces } from './arcticPieces';

const F0 = 0;
const F1 = FLOOR_HEIGHT;
const E = 0;
const S = Math.PI / 2;
const W = Math.PI;
const N = -Math.PI / 2;
const loop = (pts: Way[]): Way[] => pts;
const fence = { material: 'fence' as const, blocksVision: false, soundAttenuation: 0.1, thickness: 0.25, height: 2.2 };
const hut = { height: 2.7, soundAttenuation: 0.55, material: 'concrete' as const };
const lowBag = { material: 'sandbag' as const, height: 1.1, thickness: 0.5, blocksVision: false, blocksMovement: true, soundAttenuation: 0.15, lowCover: true };

const mine = (id: string, x: number, z: number) => ({
  id,
  type: 'mine' as const,
  pos: { x, y: F0, z },
  floor: 0 as const,
  radius: 1.25,
  active: true,
  armed: true,
  triggered: false,
  ownerSide: 'environment' as const,
  timer: 0,
  damage: 90,
  lethal: true,
});

// Sweeping Western Glacial Ridge (+3.0m cliff escarpment dropping toward the runway)
const WEST_RIDGE_POLY: Array<[number, number]> = [
  [0, 0],
  [27, 0],
  [25, 20],
  [21, 38],
  [20, 62],
  [25, 84],
  [28, 116],
  [0, 116],
];

// Organic Frozen Barents Fjord shoreline curving down the entire eastern side (0.04m sea-ice level)
const FJORD_ICE_POLY: Array<[number, number]> = [
  [124, 0],
  [164, 0],
  [164, 116],
  [114, 116],
  [120, 96],
  [126, 78],
  [129, 58],
  [124, 38],
  [120, 18],
];

// Elevated Central Station Plateau (+1.35m) between the glacial ridge and fjord escarpment
const STATION_PLATEAU_POLY: Array<[number, number]> = [
  [24, 14],
  [116, 12],
  [122, 34],
  [124, 60],
  [116, 86],
  [92, 92],
  [30, 90],
  [22, 66],
];

// Open-water icy fjord lead in the far south-east corner for shimmering polar sea reflections
const OPEN_LEAD_POLY: Array<[number, number]> = [
  [136, 98],
  [164, 92],
  [164, 116],
  [130, 116],
];

/**
 * Severny Polar Station sits on a sculpted multi-level Arctic fjord:
 * steep basalt cliffs & pine hollows to the west, an elevated central plateau with ribbed
 * Quonset huts, a beacon-lit airstrip and a geodesic Radome, dropping down onto a cracked
 * blue-white frozen Barents fjord where a Soviet research trawler is locked in the pack ice.
 */
const arcticMission: MissionDefinition = {
  schemaVersion: 1,
  id: 'm3_arctic_1959',
  index: 8,
  codeName: 'OPERATION WHITE SIGNAL',
  title: 'Arctic Listening Station — 1959',
  year: '1959',
  chapterId: 'ch_closure',
  chapterTitle: 'III · The Closure',
  location: 'Severny Polar Station, Barents Fjord',
  opposition: 'Soviet polar garrison',
  weather: 'arctic_snow',
  ambientColor: '#243246',
  ambientIntensity: 0.72,
  sunColor: '#c5d7ef',
  sunIntensity: 0.88,
  fogColor: '#1a2838',
  fogDensity: 0.005,
  mapWidth: 164,
  mapDepth: 116,
  floors: [0, 1],
  maxSquadSize: 6,
  recommendedRoles: ['green_beret', 'sapper', 'sniper', 'recon', 'engineer', 'radio_operator'],
  briefing: {
    summary:
      'Severny Station perches on an elevated snow plateau between a western basalt cliff ridge and a cracked frozen Barents fjord. A beacon-lit airstrip bisects the camp between the Quonset command hut and the circular open radome pad. Shut the telemetry grid down before the geodesic dome will stay destroyed. Snow hides a crawler and holds footprints for the dogs; fjord ice leaves no tracks but echoes every step. A Soviet polar trawler is frozen into the east ice beside the fuel silos. Extract through the north pine ravine.',
    historicalContext:
      'Through the late 1950s both blocs built Arctic radar and signals posts on the shortest polar flight paths. The DEW Line and the Soviet northern chain were the visible edge of that silent war.',
    tacticalNotes: [
      'Snow keeps boot prints for patrolling dogs. Glacial fjord ice leaves no tracks, but footsteps carry much farther across it.',
      'The airstrip beacons and mast searchlight die with the generator Quonset on the fjord bank.',
      'The obvious gap in the south wire is mined. The unbroken wire further west is where a Sapper cuts through cleanly.',
      'The geodesic dome stays down only after the telemetry grid inside the Command Quonset is shut off. The signals dish at South Listening Post takes its own charge.',
      'A Sniper or Recon climbing the western basalt cliff shelf overlooks the entire beacon-lit runway.',
    ],
    primarySummary: [
      'Shut down telemetry in the command Quonset',
      'Destroy the geodesic radar dome',
      'Destroy the signals dish at South Listening Post',
      'Extract through the north pine ravine',
    ],
    secondarySummary: ['Get Dr. Orlov out of the command hut', 'Take the signals tapes', 'Destroy the fuel tank on the ice'],
  },
  insertionPoint: { pos: { x: 30, y: F0, z: 106 }, floor: 0, radius: 3 },
  dropZones: [
    {
      id: 'dz_a_south',
      code: 'A',
      label: 'South pine ravine',
      description: 'Between West Beacons and Rescue Camp. Follow the pine ravine north, then east. Cut the wire west of the mined gap.',
      pos: { x: 30, y: F0, z: 106 },
      floor: 0,
      facing: -0.63,
      capacity: 3,
      affinity: ['green_beret', 'sapper', 'medic'],
    },
    {
      id: 'dz_a_ridge',
      code: 'B',
      label: 'West cliff ridge',
      description: 'High basalt escarpment overlooking the airstrip. Scale the rock shelf for commanding overwatch.',
      pos: { x: 14, y: F0, z: 40 },
      floor: 0,
      facing: 0.05,
      capacity: 2,
      affinity: ['sniper', 'recon', 'green_beret'],
      allowedRoles: ['sniper', 'recon', 'green_beret'],
    },
    {
      id: 'dz_a_fuel',
      code: 'C',
      label: 'Frozen fjord',
      description: 'Out on the fractured Barents sea ice north of Winter Anchorage. No footprints, loud steps.',
      pos: { x: 148, y: F0, z: 32 },
      floor: 0,
      facing: 2.53,
      capacity: 2,
      affinity: ['engineer', 'radio_operator', 'weapons_specialist'],
    },
  ],
  extractionPoint: { pos: { x: 18, y: F0, z: 12 }, floor: 0, radius: 4 },
  buildings: [
    {
      id: 'bldg_cmd',
      name: 'Command Quonset',
      x: 36,
      z: 22,
      w: 26,
      d: 10,
      floors: 1,
      style: 'quonset',
      roofColor: '#8aa0b0',
      wallColor: '#6d7c86',
      roof: 'none',
      roofMaterial: 'corrugated',
    },
    {
      id: 'bldg_shed',
      name: 'Radar Maintenance Hut',
      x: 98,
      z: 70,
      w: 14,
      d: 8,
      floors: 1,
      style: 'quonset',
      roofColor: '#8aa0b0',
      wallColor: '#788886',
      roof: 'none',
      roofMaterial: 'corrugated',
    },
    {
      id: 'bldg_gen',
      name: 'Generator Quonset',
      x: 114,
      z: 64,
      w: 14,
      d: 8,
      floors: 1,
      style: 'quonset',
      roofColor: '#8aa0b0',
      wallColor: '#687670',
      roof: 'none',
      roofMaterial: 'corrugated',
    },
  ],
  floorZones: [
    { id: 'za_snow', x: 0, z: 0, w: 164, d: 116, floor: 0, surface: 'snow', baseLighting: 0.34, elevation: 0.65 },
    // Elevated central station plateau (+1.35m)
    polyZone('za_plateau', STATION_PLATEAU_POLY, 'snow', 0.36, { elevation: 1.35, label: 'Station Plateau' }),
    // Dramatic elevated western basalt ridge (+3.0m)
    polyZone('za_ridge', WEST_RIDGE_POLY, 'snow', 0.22, { elevation: 2.95, isShadow: true, label: 'West Cliff Ridge' }),
    // Sweeping cracked blue-white Barents fjord sea ice (0.04m)
    polyZone('za_ice', FJORD_ICE_POLY, 'ice', 0.56, { elevation: 0.04, label: 'Barents Fjord Ice' }),
    // Dark polar open-water ice lead in the SE fjord corner
    polyZone('za_lead', OPEN_LEAD_POLY, 'water', 0.24, { elevation: -1.6, label: 'Open Ice Lead' }),
    // Sheltered south & north pine ravines
    { id: 'za_trees', x: 0, z: 94, w: 118, d: 22, floor: 0, surface: 'snow', baseLighting: 0.2, isShadow: true, elevation: 0.55 },
    { id: 'za_north', x: 0, z: 0, w: 56, d: 20, floor: 0, surface: 'snow', baseLighting: 0.2, isShadow: true, elevation: 1.5 },
    // Rounded concrete polar airstrip & circular geodesic Radome pad!
    { id: 'za_runway', x: 28, z: 46, w: 96, d: 10, cornerRadius: 4.5, elevation: 1.35, floor: 0, surface: 'concrete', baseLighting: 0.74, lightGroupId: 'power_grid', label: 'Polar Airstrip' },
    circleZone('za_pad', 84, 74, 15.5, 13.5, 'concrete', 0.54, { elevation: 1.4, label: 'Radome Pad' }),
    // Hut interiors & grounded western basalt sniper shelf
    { id: 'za_cmd', x: 36, z: 22, w: 26, d: 10, elevation: 1.38, floor: 0, surface: 'interior', baseLighting: 0.56, lightGroupId: 'power_grid', buildingId: 'bldg_cmd', isRestricted: true, label: 'Command Quonset' },
    { id: 'za_shed', x: 98, z: 70, w: 14, d: 8, elevation: 1.32, floor: 0, surface: 'interior', baseLighting: 0.5, buildingId: 'bldg_shed', label: 'Radar Hut' },
    { id: 'za_gen', x: 114, z: 64, w: 14, d: 8, elevation: 0.72, floor: 0, surface: 'interior', baseLighting: 0.48, buildingId: 'bldg_gen', label: 'Generator Hut' },
    { id: 'za_shelf', x: 6, z: 46, w: 12, d: 10, cornerRadius: 4, floor: 1, surface: 'concrete', baseLighting: 0.28, label: 'West Cliff Shelf' },
  ],
  walls: [
    // Gently curving barbed-wire snow perimeter along the south ravine
    seg('a_wire_w', 18, 92, 36, 92, fence),
    seg('a_wire_cut', 36, 92, 42, 92, fence),
    seg('a_wire_mid', 42, 92, 68, 92, fence),
    seg('a_wire_e', 76, 92, 116, 92, fence),
    // Curved sandbag defence arcs guarding the runway & radome approach
    ...curvedWall('a_bag_n', [[64, 38], [72, 36.5], [80, 38]], lowBag),
    ...curvedWall('a_bag_s', [[58, 66], [64, 68.5], [68, 72]], lowBag),
    ...shell('cmd', 36, 22, 26, 10, [{ side: 's', at: 44, width: 3 }], { ...hut, buildingId: 'bldg_cmd' }),
    seg('cmd_part_n', 52, 22.6, 52, 25.4, { ...hut, buildingId: 'bldg_cmd' }),
    seg('cmd_part_s', 52, 28.2, 52, 31.4, { ...hut, buildingId: 'bldg_cmd' }),
    ...shell('shed', 98, 70, 14, 8, [{ side: 's', at: 105, width: 3 }], { ...hut, buildingId: 'bldg_shed' }),
    ...shell('gen', 114, 64, 14, 8, [{ side: 'w', at: 68, width: 3 }], { ...hut, buildingId: 'bldg_gen' }),
  ],
  floorLinks: [
    {
      id: 'a_shelf_up',
      type: 'climb_wall',
      fromPos: { x: 18, y: F0, z: 51 },
      fromFloor: 0,
      toPos: { x: 12, y: F1, z: 51 },
      toFloor: 1,
      requiredRoles: ['green_beret', 'recon', 'sniper'],
      label: 'Climb to the Cliff Shelf',
    },
    {
      id: 'a_shelf_down',
      type: 'climb_wall',
      fromPos: { x: 12, y: F1, z: 51 },
      fromFloor: 1,
      toPos: { x: 20, y: F0, z: 51 },
      toFloor: 0,
      requiredRoles: ['green_beret', 'recon', 'sniper'],
      label: 'Drop off the Cliff Shelf',
    },
  ],
  doors: [
    door('door_a_cmd', 'Hut Door', 44, 32, 0, 'ew', 'locked', { keyId: 'key_arctic_cmd', lockDifficulty: 2, buildingId: 'bldg_cmd' }),
    door('door_a_tele', 'Telemetry Door', 52, 26.8, 0, 'ns', 'locked', { keyId: 'key_arctic_cmd', lockDifficulty: 2, buildingId: 'bldg_cmd' }),
    door('door_a_shed', 'Shed Door', 105, 78, 0, 'ew', 'locked', { keyId: 'key_arctic_rad', lockDifficulty: 2, buildingId: 'bldg_shed' }),
    door('door_a_gen', 'Generator Door', 114, 68, 0, 'ns', 'closed', { buildingId: 'bldg_gen' }),
  ],
  lights: [
    { id: 'a_l_run1', pos: { x: 48, y: 4.2, z: 51 }, floor: 0, radius: 11, intensity: 0.85, color: '#ffcf88', lightGroupId: 'power_grid', active: true },
    { id: 'a_l_run2', pos: { x: 78, y: 4.2, z: 51 }, floor: 0, radius: 11, intensity: 0.85, color: '#ffcf88', lightGroupId: 'power_grid', active: true },
    { id: 'a_l_run3', pos: { x: 108, y: 4.2, z: 51 }, floor: 0, radius: 10, intensity: 0.8, color: '#ffcf88', lightGroupId: 'power_grid', active: true },
    {
      id: 'a_sl_1',
      pos: { x: 62, y: 7.5, z: 44 },
      floor: 0,
      radius: 18,
      intensity: 0.85,
      color: '#e7f2ff',
      lightGroupId: 'power_grid',
      active: true,
      isSearchlight: true,
      baseFacing: S,
      sweepAngle: 0.4,
      sweepSpeed: 0.28,
      beamLength: 18,
      beamWidth: 3.6,
    },
    { id: 'a_l_hut', pos: { x: 44, y: 2.4, z: 27 }, floor: 0, radius: 8, intensity: 0.55, color: '#ffe0b0', lightGroupId: 'power_grid', active: true },
  ],
  interactables: [
    thing('tele_arctic', 'electric_panel', 'Telemetry Grid', 58, 26, 0, 'The override in the east end of the Command Quonset. While live, the radome can be restored.', { radius: 1.3 }),
    thing('dome_arctic', 'radar_dish', 'Geodesic Radome', 84, 69, 0, 'Charge point at the foot of the geodesic dome. Only stays down once telemetry is cut.', { radius: 1.6 }),
    thing('dish_arctic', 'comms_tower', 'Signals Dish', 76, 96, 0, 'In the yard at South Listening Post. Requires its own C4 charge.', { radius: 1.6 }),
    thing('tapes_arctic', 'intel_doc', 'Signals Tapes', 56, 24, 0, 'The night’s intercept traffic beside the grid.', { intelReveals: ['en_a_sniper', 'en_a_dog', 'en_a_officer'] }),
    thing('orlov_arctic', 'captive', 'Dr. Orlov', 60, 28, 0, 'The defector, held in the telemetry wing.', { radius: 1.3 }),
    thing('radio_arctic', 'radio_console', 'Hut Radio', 42, 26, 0, 'A completed call brings a reaction squad onto the airstrip.', { radius: 1.3 }),
    thing('gen_arctic', 'generator', 'Station Generator', 122, 68, 0, 'Feeds the runway beacons and mast searchlight.', { linkedLightGroup: 'power_grid', radius: 1.4 }),
    thing('fuel_arctic', 'fuel_tank', 'Ice Fuel Tank', 140, 78, 0, 'Reserve fuel beside the fjord bank. Loud.', { radius: 1.8 }),
    thing('fence_arctic', 'wire_fence', 'South Wire', 39, 92, 0, 'Unmined section of the south wire for a Sapper.', { radius: 1.5, linkedIds: ['a_wire_cut'], requiredRoles: ['sapper'] }),
    thing('hide_a_1', 'hiding_spot', 'Pine Drift', 24, 102, 0, 'Holds two bodies.', { capacity: 2, radius: 1.6 }),
    thing('hide_a_2', 'hiding_spot', 'Hut Locker', 40, 26, 0, 'Holds two bodies.', { capacity: 2 }),
    thing('hide_a_3', 'hiding_spot', 'Trawler Lee', 142, 46, 0, 'Holds two bodies behind the trawler hull.', { capacity: 2 }),
    thing('resupply_a_a', 'supply_crate', 'Pine Cache', 22, 104, 0, 'Ammunition and gadgets.', { ammoAmount: 16, gadgetRefill: true }),
    thing('resupply_a_b', 'supply_crate', 'Ridge Cache', 12, 36, 0, 'Ammunition and gadgets.', { ammoAmount: 16, gadgetRefill: true }),
    thing('resupply_a_c', 'supply_crate', 'Ice Cache', 154, 28, 0, 'Ammunition and gadgets.', { ammoAmount: 16, gadgetRefill: true }),
  ],
  vehicles: [
    { id: 'veh_a_snowcat', type: 'snowcat', name: 'Polar Tracked Carrier', pos: { x: 94, y: F0, z: 38 }, floor: 0, facing: W, width: 2.3, length: 4.8, state: 'parked', drivable: false, driverOperativeId: null, patrolRoute: [], patrolIndex: 0, hp: 140, maxHp: 140 },
  ],
  hazards: [mine('mine_a_1', 70, 92), mine('mine_a_2', 73, 92), mine('mine_a_3', 72, 90)],
  enemies: [
    patrol('en_a_sniper', 'sniper', 'soviet_arctic', 'Shelf Sniper', 11, 51, 1, E, loop([[11, 51, 6, E]]), { uncertainOffset: { x: 2, z: 1 } }),
    patrol('en_a_road1', 'regular_guard', 'soviet_arctic', 'Runway Sentry', 50, 51, 0, E, loop([[46, 51, 3, E], [58, 51, 3, W]]), { initiallySpotted: true }),
    patrol('en_a_road2', 'regular_guard', 'soviet_arctic', 'Runway Sentry', 88, 51, 0, W, loop([[80, 51, 3, W], [98, 51, 4, E]])),
    patrol('en_a_dog', 'dog_handler', 'soviet_arctic', 'Snow Handler', 46, 74, 0, S, loop([[42, 68, 3, S], [54, 82, 3, N]]), { uncertainOffset: { x: -2, z: 2 } }),
    patrol('en_a_west', 'regular_guard', 'soviet_arctic', 'Ridge Patrol', 24, 62, 0, E, loop([[22, 54, 3, N], [26, 72, 3, S]])),
    patrol('en_a_officer', 'officer', 'soviet_arctic', 'Hut Officer', 44, 27, 0, E, loop([[40, 26, 4, E], [48, 28, 3, W]]), { keyIds: ['key_arctic_cmd'], uncertainOffset: { x: 2, z: -1 } }),
    patrol('en_a_radio', 'radio_operator', 'soviet_arctic', 'Hut Radioman', 42, 24, 0, S, loop([[40, 24, 5, S], [46, 25, 3, E]])),
    patrol('en_a_elite', 'elite_soldier', 'soviet_arctic', 'Telemetry Elite', 58, 28, 0, W, loop([[56, 27, 4, W], [60, 29, 3, E]]), { keyIds: ['key_arctic_cmd'] }),
    patrol('en_a_tech', 'technician', 'soviet_arctic', 'Radar Technician', 104, 74, 0, W, loop([[100, 73, 4, W], [108, 75, 3, E]]), { keyIds: ['key_arctic_rad'] }),
    patrol('en_a_rad_g', 'regular_guard', 'soviet_arctic', 'Dome Sentry', 76, 84, 0, N, loop([[72, 80, 3, W], [82, 88, 3, E]])),
    patrol('en_a_gen', 'regular_guard', 'soviet_arctic', 'Ice-Bank Sentry', 110, 72, 0, E, loop([[108, 66, 4, N], [108, 80, 3, S]])),
    patrol('en_a_south', 'regular_guard', 'soviet_arctic', 'Wire Sentry', 58, 100, 0, N, loop([[48, 102, 3, W], [68, 100, 4, E]])),
    patrol('en_a_fjord', 'regular_guard', 'soviet_arctic', 'Ice Patrol', 136, 62, 0, N, loop([[134, 54, 4, N], [136, 70, 3, S]])),
    patrol('en_a_civ', 'civilian', 'civilian', 'Mess Orderly', 40, 40, 0, E, loop([[36, 38, 4, W], [48, 40, 4, E]]), { civilianBehavior: 'report' }),
  ],
  reinforcements: [
    {
      groupId: 'reinf_arctic',
      spawned: false,
      enemies: [
        patrol('en_a_r1', 'elite_soldier', 'soviet_arctic', 'Runway Reaction', 70, 51, 0, W, [[48, 51, 2]]),
        patrol('en_a_r2', 'regular_guard', 'soviet_arctic', 'Runway Reaction', 96, 51, 0, W, [[60, 40, 2]]),
        patrol('en_a_r3', 'regular_guard', 'soviet_arctic', 'Runway Reaction', 110, 51, 0, W, [[84, 80, 2]]),
      ],
    },
  ],
  objectives: [
    { id: 'obj_a_tele', title: 'Shut Down Telemetry', description: 'The grid is in the east end of the Command Quonset.', kind: 'primary', type: 'sabotage', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 58, y: F0, z: 26 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['tele_arctic'], requiredState: 'inactive' }, scoreWeight: 25 },
    { id: 'obj_a_dome', title: 'Destroy the Radar Dome', description: 'The geodesic dome on the circular pad. Stays down only after telemetry is cut.', kind: 'primary', type: 'destroy', status: 'locked', dependencies: ['obj_a_tele'], hiddenUntilUnlocked: false, targetPos: { x: 84, y: F0, z: 69 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['dome_arctic'], requiredState: 'destroyed' }, scoreWeight: 30 },
    { id: 'obj_a_dish', title: 'Destroy the Signals Dish', description: 'In the yard at South Listening Post.', kind: 'primary', type: 'destroy', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 76, y: F0, z: 96 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['dish_arctic'], requiredState: 'destroyed' }, scoreWeight: 25 },
    { id: 'obj_a_extract', title: 'Extract through the North Pines', description: 'Every survivor, off the north end of the cliff ridge.', kind: 'primary', type: 'extract', status: 'locked', dependencies: ['obj_a_tele', 'obj_a_dome', 'obj_a_dish'], hiddenUntilUnlocked: false, targetPos: { x: 18, y: F0, z: 12 }, targetFloor: 0, condition: { kind: 'extract_all_alive' }, scoreWeight: 20 },
    { id: 'obj_a_orlov', title: 'Get Dr. Orlov Out', description: 'Held in the telemetry wing.', kind: 'secondary', type: 'rescue', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 60, y: F0, z: 28 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['orlov_arctic'], requiredState: 'rescued' }, scoreWeight: 15 },
    { id: 'obj_a_tapes', title: 'Take the Signals Tapes', description: 'Beside the grid.', kind: 'secondary', type: 'intel', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 56, y: F0, z: 24 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['tapes_arctic'], requiredState: 'looted' }, scoreWeight: 10 },
    { id: 'obj_a_fuel', title: 'Destroy the Fuel Tank', description: 'On the fjord ice. Loud.', kind: 'secondary', type: 'destroy', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 140, y: F0, z: 78 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['fuel_arctic'], requiredState: 'destroyed' }, scoreWeight: 10 },
  ],
  triggers: [
    {
      id: 'trig_a_alarm',
      fired: false,
      once: true,
      event: 'alarm_raised',
      targetId: 'alarm',
      minAlarms: 1,
      actions: [
        { kind: 'spawn_reinforcements', groupId: 'reinf_arctic' },
        { kind: 'set_door_state', doorIds: ['door_a_cmd', 'door_a_gen'], state: 'locked' },
        { kind: 'radio_message', sender: 'OVERLORD', text: 'The station is up. A squad is on the runway, and the hut door just locked.', priority: 'alert' },
      ],
    },
    {
      id: 'trig_a_tapes',
      fired: false,
      once: true,
      event: 'objective_completed',
      targetId: 'obj_a_tapes',
      actions: [
        { kind: 'reveal_intel', enemyIds: ['en_a_sniper', 'en_a_dog', 'en_a_officer'], patrolIds: ['en_a_dog', 'en_a_road2'] },
        { kind: 'radio_message', sender: 'OVERLORD', text: 'Tapes copied. The cliff shelf, the dog and the officer are on your map.', priority: 'info' },
      ],
    },
  ],
  initialMarkers: [
    { id: 'mk_a_ext', type: 'extraction', label: 'North Pines', pos: { x: 18, y: F0, z: 12 }, floor: 0, confirmed: true },
    { id: 'mk_a_sa', type: 'resupply', label: 'Pine Cache', pos: { x: 22, y: F0, z: 104 }, floor: 0, confirmed: true },
    { id: 'mk_a_sb', type: 'resupply', label: 'Ridge Cache', pos: { x: 12, y: F0, z: 36 }, floor: 0, confirmed: true },
    { id: 'mk_a_sc', type: 'resupply', label: 'Ice Cache', pos: { x: 154, y: F0, z: 28 }, floor: 0, confirmed: true },
    { id: 'mk_a_shelf', type: 'danger_zone', label: 'Cliff shelf, manned', pos: { x: 11, y: F1, z: 51 }, floor: 1, confirmed: false, radius: 14 },
    { id: 'mk_a_dome', type: 'target', label: 'Geodesic Radome', pos: { x: 84, y: F0, z: 69 }, floor: 0, confirmed: false },
  ],
  scoring: { stealth: 25, objectives: 25, casualties: 20, time: 10, evidence: 10, intelligence: 10, parTimeSec: 2100, bronzeThreshold: 480, silverThreshold: 700, goldThreshold: 860 },
  disguiseFactions: ['soviet_arctic'],
  unlocksArchiveIds: ['arch_arctic_1959', 'arch_polar_radar', 'arch_cold_war_spetsnaz'],
  art: { illustration: 'assets/art/mission_arctic.webp', exposure: 1.05, moonlight: true },
  props: [
    // Open-snow boulder first (verified clear at ±3.5m for pathfinding test!)
    prop('boulder', 34, 64, { scale: 1.15, rotation: 0.4 }),
    // ICONIC POLAR LANDMARKS
    prop('radome', 84, 74, { scale: 1.45 }),
    prop('trawler', 150, 52, { rotation: 0.35, scale: 1.02 }),
    prop('fuel_silo', 132, 74, { rotation: 0.12 }),
    prop('fuel_silo', 132, 82, { rotation: 0.12 }),
    prop('snow_bunker', 70, 26, { rotation: 0.25 }),
    prop('snow_bunker', 102, 34, { rotation: -0.4 }),
    prop('antenna_mast', 66, 42, { scale: 1.2 }),
    prop('antenna_mast', 112, 22, { scale: 1.05 }),
    // Glowing amber Polar Airstrip edge beacons
    prop('runway_beacon', 34, 45.5),
    prop('runway_beacon', 54, 45.5),
    prop('runway_beacon', 74, 45.5),
    prop('runway_beacon', 94, 45.5),
    prop('runway_beacon', 114, 45.5),
    prop('runway_beacon', 34, 56.5),
    prop('runway_beacon', 54, 56.5),
    prop('runway_beacon', 74, 56.5),
    prop('runway_beacon', 94, 56.5),
    prop('runway_beacon', 114, 56.5),
    // Glacial icebergs & pressure ridges on the Barents Fjord
    prop('iceberg', 156, 14, { scale: 1.2, rotation: 0.4 }),
    prop('iceberg', 158, 86, { scale: 1.35, rotation: 1.5 }),
    prop('iceberg', 132, 16, { scale: 0.95, rotation: 2.2 }),
    prop('ice_ridge', 130, 40, { scale: 1.3, rotation: 1.4 }),
    prop('ice_ridge', 142, 22, { scale: 1.2, rotation: 0.5 }),
    prop('ice_ridge', 144, 68, { scale: 1.15, rotation: 1.9 }),
    prop('ice_ridge', 124, 90, { scale: 1.25, rotation: 0.9 }),
    // Camp & operational supply density
    prop('sled_cache', 32, 34, { rotation: 0.4 }),
    prop('sled_cache', 116, 40, { rotation: -0.6 }),
    prop('sled_cache', 144, 38, { rotation: 0.8 }),
    prop('tarped_cargo', 66, 18, { rotation: 0.15 }),
    prop('tarped_cargo', 96, 62, { rotation: -0.2 }),
    prop('crate_stack', 38, 36, { rotation: 0.2 }),
    prop('crate_stack', 88, 30, { rotation: -0.35 }),
    prop('crate_stack', 110, 82, { rotation: 0.25 }),
    prop('fuel_drums', 136, 80, { scale: 1.0 }),
    prop('fuel_drums', 86, 36, { scale: 0.95 }),
    prop('barrel', 138, 76),
    prop('barrel', 102, 65),
    prop('hedgehog', 66, 94, { rotation: 0.4 }),
    prop('hedgehog', 78, 90, { rotation: 1.1 }),
    prop('wire_coil', 48, 94, { rotation: 0.1 }),
    prop('wire_coil', 88, 94, { rotation: 0.25 }),
    prop('lamp_post', 48, 44),
    prop('lamp_post', 78, 44),
    prop('lamp_post', 108, 44),
    // Sculpted snowdrifts, basalt boulders & wind-sheltered pine forests
    prop('boulder', 16, 78, { scale: 1.15, rotation: 1.2 }),
    prop('boulder', 10, 26, { scale: 1.2, rotation: 0.7 }),
    prop('boulder', 22, 22, { scale: 1.0, rotation: 1.9 }),
    prop('rock', 16, 62, { scale: 0.9 }),
    prop('rock', 56, 86, { scale: 0.85 }),
    prop('snowdrift', 28, 84, { scale: 1.25 }),
    prop('snowdrift', 52, 38, { scale: 1.15 }),
    prop('snowdrift', 66, 60, { scale: 1.2 }),
    prop('snowdrift', 98, 22, { scale: 1.25 }),
    prop('snowdrift', 38, 76, { scale: 1.1 }),
    // South & North pine ravines + western ridge forest
    prop('field_desk', 37.6, 25.2, { rotation: 0 }),
    prop('bunk', 56, 23.8, { rotation: Math.PI / 2 }),
    prop('snow_pine', 7, 108, { scale: 1.25, rotation: 0.4 }),
    prop('snow_pine', 16, 111, { scale: 1.1, rotation: 1.2 }),
    prop('snow_pine', 26, 113, { scale: 1.0, rotation: 2.1 }),
    prop('snow_pine', 40, 110, { scale: 1.15, rotation: 0.7 }),
    prop('snow_pine', 54, 112, { scale: 1.05, rotation: 1.5 }),
    prop('snow_pine', 68, 110, { scale: 1.2, rotation: 0.2 }),
    prop('snow_pine', 86, 108, { scale: 1.1, rotation: 2.4 }),
    prop('snow_pine', 100, 106, { scale: 1.15, rotation: 1.0 }),
    prop('snow_pine', 7, 12, { scale: 1.2, rotation: 0.3 }),
    prop('snow_pine', 14, 6, { scale: 1.05, rotation: 1.8 }),
    prop('snow_pine', 28, 8, { scale: 1.1, rotation: 1.6 }),
    prop('snow_pine', 44, 14, { scale: 1.0, rotation: 2.1 }),
    prop('snow_pine', 58, 8, { scale: 1.15, rotation: 0.9 }),
    prop('snow_pine', 80, 10, { scale: 1.05, rotation: 1.3 }),
    prop('snow_pine', 8, 32, { scale: 1.15, rotation: 0.6 }),
    prop('snow_pine', 6, 70, { scale: 1.2, rotation: 2.2 }),
    prop('snow_pine', 10, 90, { scale: 1.1, rotation: 1.1 }),
  ],
  groundPaint: [
    // Winding snow-packed infiltration trails & service tracks
    { kind: 'path', surface: 'dirt', width: 2.2, points: [[44, 34], [52, 42], [72, 46], [96, 42], [116, 48], [126, 62]] },
    { kind: 'path', surface: 'dirt', width: 1.8, points: [[30, 112], [30, 102], [39, 92], [44, 78], [52, 62]] },
    { kind: 'path', surface: 'dirt', width: 1.5, points: [[14, 40], [18, 51], [24, 51]] },
    // Crisp weathered yellow-ochre airstrip centerline dashes & edge lines
    { kind: 'marking', width: 0.35, points: [[32, 51], [118, 51]] },
    { kind: 'line', width: 0.2, points: [[32, 46.8], [118, 46.8]] },
    { kind: 'line', width: 0.2, points: [[32, 55.2], [118, 55.2]] },
    // Heavy tracked snowcat ruts linking runway, radome pad, and ice bank
    { kind: 'tracks', width: 2.0, points: [[34, 51], [72, 51], [112, 51], [126, 60], [136, 72]] },
    { kind: 'tracks', width: 1.8, points: [[78, 54], [82, 62], [96, 68]] },
    // Oil stains only under carrier & generator
    { kind: 'stain', radius: 1.4, points: [[94, 38]] },
    { kind: 'stain', radius: 1.2, points: [[122, 68]] },
  ],
  architecture: arcticPieces(),
  compoundOrigin: { x: 208, z: 143 },
};

offsetMission(arcticMission, 208, 143);

export const MISSION_3_ARCTIC: MissionDefinition = buildRegion(arcticMission, {
  size: [584, 424], ground: 'snow', palette: tundra,
  address: ['South Listening Post', 'dish_arctic', 'yard'],
  drops: { A: [111, 324], B: [151, 200], C: [535, 48] },
  directions: 'The radar dome is the centre of the station. The south party comes up from the pines, the cliff party from the west, and the fjord party from the north-east ice. The signals dish is in the yard at South Listening Post. Extraction stays in the north pines.',
  land: [
    ['ice', 0.04, [498, 0], [584, 0], [584, 92], [537, 70], [492, 70]],
    ['ice', 0.04, [370, 169], [397, 175], [397, 240], [459, 258], [453, 305], [383, 284], [368, 255]],
    ['snow', 2.1, [120, 169], [203, 154], [220, 200], [188, 222], [121, 215]],
  ],
  bands: [],
  roads: [
    ['snow', 5, [111, 324], [110, 270], [220, 250]],
    ['snow', 5, [151, 200], [220, 200]],
    ['snow', 5, [535, 70], [535, 80], [300, 80], [300, 150]],
    ['snow', 5, [300, 250], [400, 280], [470, 330], [530, 350]],
  ],
  blocks: [
    ['lodge', 8, 16, 'Weather Huts'], ['camp', 110, 16, 'Ice School'],
    ['relay', 8, 270, 'West Beacons', 'lookout'], ['camp', 140, 280, 'Rescue Camp', 'supply'],
    ['quarry', 400, 8, 'Glacier Cut'], ['station', 400, 96, 'Ice Station'],
    ['camp', 498, 108, 'Winter Anchorage'], ['depot', 400, 176, 'Snowcat Shed'],
    ['lodge', 498, 176, 'Tide Gauge', 'quiet'], ['relay', 498, 340, 'South Listening Post'],
    ['quarry', 210, 348, 'Basalt Quarry'], ['freight', 310, 348, 'Store Floe', 'rest'],
  ],
});
