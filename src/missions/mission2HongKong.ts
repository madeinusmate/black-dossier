import { buildRegion, tropical } from './districts/landscape';
import { FLOOR_HEIGHT, type MissionDefinition } from '../sim/types';
import { arcPoints, circleZone, curvedWall, door, patrol, polyZone, seg, shell, thing, type Way } from './levelKit';
import { poleLine, prop } from './propKit';
import { offsetMission } from './offsetMission';
import { hongKongPieces } from './hongKongPieces';

const F0 = 0;
const F1 = FLOOR_HEIGHT;
const E = 0;
const S = Math.PI / 2;
const W = Math.PI;
const N = -Math.PI / 2;
const loop = (pts: Way[]): Way[] => pts;
const brick = { material: 'brick' as const, height: 4, soundAttenuation: 0.6 };
const fence = { material: 'fence' as const, blocksVision: false, soundAttenuation: 0.1, thickness: 0.25, height: 2.4 };
const lowBag = { material: 'sandbag' as const, height: 1.15, thickness: 0.5, blocksVision: false, blocksMovement: true, soundAttenuation: 0.15, lowCover: true };

// Organic curving Kowloon shoreline sweeping from the lush NW headland around Clock Tower Cove to the eastern bastion
const KOWLOON_QUAY_POLY: Array<[number, number]> = [
  [0, 0],
  [168, 0],
  [168, 43],
  [154, 44.5],
  [136, 42.5],
  [114, 41.2],
  [94, 42.2],
  [60, 42.2],
  [46, 43.2],
  [30, 41.5],
  [16, 41.8],
  [0, 41.2],
];

// Lush elevated Kowloon headland rising behind the west wall (+2.8m)
const WEST_HEADLAND_POLY: Array<[number, number]> = [
  [0, 0],
  [35, 0],
  [36, 14],
  [35, 36],
  [26, 40.5],
  [12, 41],
  [0, 40.5],
];

// Cantilevered wooden cargo pier with a curved rounded end out in Victoria Harbour
const CARGO_PIER_POLY: Array<[number, number]> = [
  [82, 41.5],
  [100, 41.5],
  [100.5, 86],
  ...arcPoints(91, 86, 9.5, 9.0, 0, Math.PI, 10),
  [81.5, 86],
];

// Curved granite shelter mole on the south-east harbour flank
const SHELTER_MOLE_POLY: Array<[number, number]> = [
  [126, 103],
  [140, 100],
  [156, 101],
  [162, 106],
  [158, 112],
  [142, 113],
  [127, 110],
  [123, 106.5],
];

const hongKongMission: MissionDefinition = {
  schemaVersion: 1,
  id: 'm2_hong_kong_1956',
  index: 4,
  codeName: 'OPERATION JADE HARBOUR',
  title: 'Hong Kong — 1956',
  year: '1956',
  chapterId: 'ch_listening',
  chapterTitle: 'II · The Listening Year',
  location: 'Victoria Harbour & Kowloon Wharf, Hong Kong',
  opposition: 'Foreign intelligence syndicate',
  weather: 'harbour_mist',
  ambientColor: '#25383e',
  ambientIntensity: 0.88,
  sunColor: '#a8d1d4',
  sunIntensity: 1.0,
  fogColor: '#0e1b1f',
  fogDensity: 0.01,
  mapWidth: 168,
  mapDepth: 120,
  floors: [0, 1],
  maxSquadSize: 6,
  recommendedRoles: ['marine', 'spy', 'sniper', 'sapper', 'engineer', 'radio_operator'],
  briefing: {
    summary:
      'Stolen cipher hardware is locked inside a brick godown on the Kowloon waterfront. Victoria Harbour fills the south: junks and sampans in the swell, the Edwardian Clock Tower above the Star Ferry pier, a rail-mounted gantry crane on the cargo wharf, and a curved sea-battery casemate beneath the roof dish. A Marine drops onto the typhoon breakwater and crosses in the diving kit, or launches the inflatable so the squad can board. Teams B and C close from the terraced hillside and the shophouse alley. Kill the dock generator to blind the harbour searchlight, silence the bunker radio before blowing the relay and roof dish, and extract on the west headland.',
    historicalContext:
      'In the mid-1950s, British-administered Hong Kong was Asia’s busiest listening post. Agencies watched manifests, offshore relays and contraband across Victoria Harbour between the Kowloon godowns and Hong Kong Island.',
    tacticalNotes: [
      'The harbour is closed to anyone on foot. The marine puts the diving kit on to swim off the typhoon breakwater, or he launches the inflatable and the squad boards to cross.',
      'The eastern casemate sweeps a harbour searchlight across the water channel. Sabotaging the generator in the Customs Shophouse kills both the searchlight and the quay lamps.',
      'The godown street door is locked and watched from the cobbled Clock Tower plaza. Its sea door opens straight onto the waterfront.',
      'The pier relay and casemate roof dish must be blown with C4. Disable the bunker radio first or the blast seals every gate.',
      'Stevedores and market clerks report strangers. Watch sightlines from the harbour control tower.',
    ],
    primarySummary: [
      'Take the cipher crate out of the bonded godown',
      'Destroy the radio relay at Salt Pier',
      'Destroy the roof dish on the casemate',
      'Extract the squad at the west headland',
    ],
    secondarySummary: [
      'Free the informant Lotus from the godown office',
      'Take the harbourmaster manifest',
      'Disable the syndicate truck',
    ],
  },
  insertionPoint: { pos: { x: 18, y: F0, z: 104 }, floor: 0, radius: 3 },
  dropZones: [
    {
      id: 'dz_hk_sea',
      code: 'A',
      label: 'Typhoon breakwater',
      description: 'A rounded granite island out in Victoria Harbour. Equip the diving kit to swim the channel, or launch the inflatable boat.',
      pos: { x: 18, y: F0, z: 104 },
      floor: 0,
      facing: -0.93,
      capacity: 1,
      affinity: ['marine'],
      allowedRoles: ['marine'],
    },
    {
      id: 'dz_hk_hill',
      code: 'B',
      label: 'Kowloon headland',
      description: 'Southwest ridge below Lantern Walk. Take the shore path east, then turn north for the Clock Tower.',
      pos: { x: 14, y: F0, z: 18 },
      floor: 0,
      facing: -0.61,
      capacity: 2,
      affinity: ['spy', 'sniper', 'recon', 'green_beret'],
    },
    {
      id: 'dz_hk_alley',
      code: 'C',
      label: 'Shophouse alley',
      description: 'Between Night Bazaar and Salt Pier. Follow the cross street west for the arcade or turn north for the relay.',
      pos: { x: 158, y: F0, z: 26 },
      floor: 0,
      facing: -3.04,
      capacity: 3,
      affinity: ['sapper', 'engineer', 'radio_operator', 'medic', 'weapons_specialist'],
    },
  ],
  extractionPoint: { pos: { x: 16, y: F0, z: 14 }, floor: 0, radius: 4 },
  buildings: [
    { id: 'bldg_warehouse', name: 'Bonded Godown No. 4', x: 58, z: 16, w: 34, d: 26, floors: 2, style: 'harbour_warehouse', roofColor: '#36322b', wallColor: '#7a5a44', roof: 'gable', roofMaterial: 'corrugated', wallMaterial: 'brick' },
    { id: 'bldg_comms', name: 'Relay Casemate', x: 112, z: 12, w: 24, d: 18, floors: 2, style: 'coastal_casemate', roofColor: '#2c3538', wallColor: '#5e6a6d', roof: 'flat', roofMaterial: 'concrete', wallMaterial: 'concrete' },
    { id: 'bldg_customs', name: 'Customs Shophouse', x: 39, z: 15, w: 13, d: 12, floors: 1, style: 'colonial_shophouse', roofColor: '#4c382c', wallColor: '#b59d78', roof: 'hip', roofMaterial: 'tiles', wallMaterial: 'plaster' },
    { id: 'bldg_arcade', name: 'East Arcade', x: 150, z: 6, w: 14, d: 10, floors: 1, style: 'colonial_shophouse', roofColor: '#473329', wallColor: '#aa9270', roof: 'hip', roofMaterial: 'tiles', wallMaterial: 'plaster' },
    { id: 'bldg_crane', name: 'Harbour Control Tower', x: 96, z: 20, w: 6, d: 6, floors: 2, style: 'watchtower', roofColor: '#292d2c', wallColor: '#50544e' },
  ],
  floorZones: [
    // ONE unified Victoria Harbour water sheet — no split rectangles, zero corner pinching!
    { id: 'zh_harbour', x: 0, z: 0, w: 168, d: 120, floor: 0, surface: 'water', baseLighting: 0.28, elevation: -2.0, label: 'Victoria Harbour' },
    // Sweeping curved Kowloon granite waterfront & quay sitting cleanly atop the harbour
    polyZone('zh_waterfront', KOWLOON_QUAY_POLY, 'concrete', 0.48, { elevation: 0.52, label: 'Kowloon Waterfront' }),
    // Terraced lush tropical hillside rising on the north-west headland (+2.7m)
    polyZone('zh_hill', WEST_HEADLAND_POLY, 'grass', 0.28, { elevation: 2.65, isShadow: true, label: 'Kowloon Headland' }),
    // Lit working quay yard
    { id: 'zh_yard', x: 37, z: 8, w: 111, d: 33, cornerRadius: 5, elevation: 0.54, floor: 0, surface: 'concrete', baseLighting: 0.62, lightGroupId: 'dock_lights' },
    // Rounded cobblestone Star Ferry & Clock Tower Plaza + Night Market Lane
    circleZone('zh_clock_plaza', 49, 34, 11, 8.5, 'cobble', 0.62, { elevation: 0.58, lightGroupId: 'dock_lights', label: 'Clock Tower Plaza' }),
    { id: 'zh_market', x: 40, z: 7, w: 46, d: 8.5, cornerRadius: 3.5, elevation: 0.56, floor: 0, surface: 'cobble', baseLighting: 0.54, label: 'Waterfront Market' },
    // Lantern-lit eastern shophouse alley
    { id: 'zh_alley', x: 148, z: 8, w: 20, d: 34, cornerRadius: 4, elevation: 0.5, floor: 0, surface: 'cobble', baseLighting: 0.3, isShadow: true, label: 'Shophouse Alley' },
    // Star Ferry Pier (rounded timber nose jutting into Victoria Harbour)
    { id: 'zh_ferry', x: 34, z: 42, w: 11, d: 37, cornerRadius: 5.2, elevation: 0.68, floor: 0, surface: 'wood', baseLighting: 0.44, label: 'Star Ferry Pier' },
    // Cantilevered Cargo Pier with rounded crane head
    polyZone('zh_cargo', CARGO_PIER_POLY, 'wood', 0.44, { elevation: 0.68, label: 'Cargo Wharf' }),
    // Organic elliptical Typhoon Breakwater Island in the open harbour
    circleZone('zh_breakwater', 20, 104, 15.5, 9.2, 'concrete', 0.38, { elevation: 0.66, label: 'Typhoon Breakwater' }),
    // Curved eastern granite Shelter Mole
    polyZone('zh_mole', SHELTER_MOLE_POLY, 'concrete', 0.34, { elevation: 0.62, label: 'Harbour Mole' }),
    // Building interiors & upper levels
    { id: 'zh_customs', x: 39, z: 15, w: 13, d: 12, elevation: 0.56, floor: 0, surface: 'interior', baseLighting: 0.6, buildingId: 'bldg_customs' },
    { id: 'zh_arcade', x: 150, z: 6, w: 14, d: 10, elevation: 0.54, floor: 0, surface: 'interior', baseLighting: 0.56, buildingId: 'bldg_arcade' },
    { id: 'zh_wh_f0', x: 58, z: 16, w: 34, d: 26, elevation: 0.56, floor: 0, surface: 'interior', baseLighting: 0.56, buildingId: 'bldg_warehouse', isRestricted: true, label: 'Bonded Godown' },
    { id: 'zh_wh_f1', x: 58, z: 16, w: 34, d: 26, floor: 1, surface: 'interior', baseLighting: 0.58, buildingId: 'bldg_warehouse', isRestricted: true, label: 'Godown Office' },
    { id: 'zh_bunker_f0', x: 112, z: 12, w: 24, d: 18, elevation: 0.56, floor: 0, surface: 'interior', baseLighting: 0.5, buildingId: 'bldg_comms', isRestricted: true, label: 'Relay Casemate' },
    { id: 'zh_bunker_f1', x: 112, z: 12, w: 24, d: 18, floor: 1, surface: 'roof', baseLighting: 0.48, buildingId: 'bldg_comms', label: 'Casemate Roof' },
    { id: 'zh_crane_f1', x: 96, z: 20, w: 6, d: 6, floor: 1, surface: 'roof', baseLighting: 0.5, buildingId: 'bldg_crane', label: 'Control Deck' },
  ],
  walls: [
    // Perimeter with rounded curved stone bastion corners (no harsh 90-degree corners!)
    ...curvedWall('hk_nw_curve', arcPoints(40, 12, 4, 4, Math.PI, Math.PI * 1.5, 4), { height: 3.2 }),
    seg('hk_n1', 40, 8, 48, 8, { height: 3.2 }),
    seg('hk_n2', 52, 8, 144, 8, { height: 3.2 }),
    ...curvedWall('hk_ne_curve', arcPoints(144, 12, 4, 4, -Math.PI * 0.5, 0, 4), { height: 3.2 }),
    seg('hk_w', 36, 12, 36, 40, { height: 3.2 }),
    seg('hk_e1', 148, 12, 148, 22.5, { height: 3.2 }),
    seg('hk_e2', 148, 25.5, 148, 42, { height: 3.2 }),
    seg('hk_fence_q', 96, 39.5, 111, 39.5, fence),
    // Sandbag sea-battery breastwork curving around the eastern bastion
    ...curvedWall('hk_bag_e', [[128, 39], [134, 40.5], [140, 39.5]], lowBag),
    ...shell('wh', 58, 16, 34, 26, [{ side: 'w', at: 28, width: 3 }, { side: 's', at: 74, width: 3 }], { ...brick, buildingId: 'bldg_warehouse' }),
    ...shell('wh1', 58, 16, 34, 26, [{ side: 'w', at: 24, width: 3 }], { ...brick, floor: 1, buildingId: 'bldg_warehouse' }),
    seg('wh_office', 58, 22, 78, 22, { floor: 1, height: 3.2, material: 'brick', buildingId: 'bldg_warehouse' }),
    ...shell('bn', 112, 12, 24, 18, [{ side: 's', at: 124, width: 3 }], { height: 3.6, soundAttenuation: 0.6, buildingId: 'bldg_comms' }),
    ...shell('cu', 39, 15, 13, 12, [{ side: 'e', at: 21, width: 3 }], { height: 3.2, buildingId: 'bldg_customs' }),
    ...shell('ar', 150, 6, 14, 10, [{ side: 's', at: 157, width: 3 }], { height: 3.2, buildingId: 'bldg_arcade' }),
  ],
  floorLinks: [
    { id: 'hk_wh_stairs', type: 'stairs', fromPos: { x: 86, y: F0, z: 30 }, fromFloor: 0, toPos: { x: 86, y: F1, z: 30 }, toFloor: 1, label: 'Godown Stair' },
    { id: 'hk_bn_ladder', type: 'ladder', fromPos: { x: 118, y: F0, z: 32 }, fromFloor: 0, toPos: { x: 120, y: F1, z: 22 }, toFloor: 1, label: 'Casemate Roof Ladder' },
    { id: 'hk_crane_ladder', type: 'ladder', fromPos: { x: 99, y: F0, z: 27 }, fromFloor: 0, toPos: { x: 99, y: F1, z: 23 }, toFloor: 1, label: 'Control Tower Ladder' },
  ],
  doors: [
    door('door_hk_gate', 'North Gate', 50, 8, 0, 'ew', 'closed'),
    door('door_hk_east', 'East Service Door', 148, 24, 0, 'ns', 'closed', { lockDifficulty: 1 }),
    door('door_hk_wh_w', 'Godown Street Door', 58, 28, 0, 'ns', 'locked', { keyId: 'key_hk_wh', lockDifficulty: 2, buildingId: 'bldg_warehouse' }),
    door('door_hk_sea', 'Godown Sea Door', 74, 42, 0, 'ew', 'closed', { buildingId: 'bldg_warehouse' }),
    door('door_hk_office', 'Office Door', 70, 22, 1, 'ew', 'locked', { keyId: 'key_hk_wh', lockDifficulty: 2, buildingId: 'bldg_warehouse' }),
    door('door_hk_bunker', 'Casemate Blast Door', 124, 30, 0, 'ew', 'locked', { keyId: 'key_hk_bunker', lockDifficulty: 2, buildingId: 'bldg_comms' }),
    door('door_hk_customs', 'Customs Door', 52, 21, 0, 'ns', 'closed', { buildingId: 'bldg_customs' }),
    door('door_hk_arcade', 'Arcade Door', 157, 16, 0, 'ew', 'closed', { buildingId: 'bldg_arcade' }),
  ],
  lights: [
    { id: 'hk_l1', pos: { x: 54, y: 3.6, z: 36 }, floor: 0, radius: 12, intensity: 0.9, color: '#ffca8a', lightGroupId: 'dock_lights', active: true },
    { id: 'hk_l2', pos: { x: 98, y: 3.6, z: 36 }, floor: 0, radius: 12, intensity: 0.85, color: '#ffca8a', lightGroupId: 'dock_lights', active: true },
    { id: 'hk_l3', pos: { x: 132, y: 3.6, z: 34 }, floor: 0, radius: 11, intensity: 0.85, color: '#ffca8a', lightGroupId: 'dock_lights', active: true },
    { id: 'hk_lwh', pos: { x: 74, y: 3.2, z: 28 }, floor: 0, radius: 12, intensity: 0.65, color: '#ffe0b0', lightGroupId: 'dock_lights', active: true },
    { id: 'hk_lpier', pos: { x: 90, y: 3.8, z: 62 }, floor: 0, radius: 11, intensity: 0.78, color: '#ffb870', lightGroupId: 'dock_lights', active: true },
    {
      id: 'hk_sl_harbour',
      pos: { x: 126, y: 6.2, z: 28 },
      floor: 1,
      radius: 22,
      intensity: 0.9,
      color: '#e8f4ff',
      lightGroupId: 'dock_lights',
      active: true,
      isSearchlight: true,
      baseFacing: S + 0.3,
      sweepAngle: 0.48,
      sweepSpeed: 0.24,
      beamLength: 26,
      beamWidth: 4.2,
    },
  ],
  interactables: [
    thing('cargo_hk', 'cargo_crate', 'Cipher Crate', 76, 26, 0, 'The stolen cipher hardware, inside Bonded Godown No. 4.', { radius: 1.6 }),
    thing('comms_relay_hk', 'comms_tower', 'Pier Radio Relay', 122, 34, 0, 'Syndicate VHF relay at Salt Pier. Must be blown with C4.', { radius: 1.6 }),
    thing('dish_hk', 'radar_dish', 'Casemate Roof Dish', 122, 16, 1, 'Offshore tracking dish atop the casemate.', { radius: 1.6 }),
    thing('manifest_hk', 'intel_doc', 'Harbourmaster Manifest', 80, 18, 1, 'Names the night watch, control tower sniper, and patrols.', { intelReveals: ['en_hk_sniper', 'en_hk_officer', 'en_hk_dog'] }),
    thing('lotus_hk', 'captive', 'Lotus', 66, 18, 1, 'Our Kowloon informant, held in the locked upper office.', { radius: 1.4 }),
    thing('radio_hk', 'radio_console', 'Casemate Radio', 128, 18, 0, 'Silence this console before detonating explosives on the pier.', { radius: 1.4 }),
    thing('gen_hk', 'generator', 'Dock Generator', 43, 20, 0, 'Feeds the quay lamps and the harbour searchlight.', { linkedLightGroup: 'dock_lights' }),
    thing('hide_hk_1', 'hiding_spot', 'Godown Crates', 68, 36, 0, 'Holds two bodies.', { capacity: 2 }),
    thing('hide_hk_2', 'hiding_spot', 'Breakwater Shed', 24, 105, 0, 'Holds two bodies on the typhoon breakwater.', { capacity: 2 }),
    thing('hide_hk_3', 'hiding_spot', 'Alley Tea Chests', 160, 20, 0, 'Holds two bodies.', { capacity: 2 }),
    thing('resupply_hk_a', 'supply_crate', 'Breakwater Cache', 14, 105, 0, 'Ammunition and gadgets, on the typhoon breakwater.', { ammoAmount: 16, gadgetRefill: true }),
    thing('resupply_hk_b', 'supply_crate', 'Headland Cache', 10, 28, 0, 'Ammunition and gadgets beneath the banyan trees.', { ammoAmount: 16, gadgetRefill: true }),
    thing('resupply_hk_c', 'supply_crate', 'Alley Cache', 162, 34, 0, 'Ammunition and gadgets behind the east arcade.', { ammoAmount: 16, gadgetRefill: true }),
  ],
  vehicles: [
    { id: 'veh_hk_truck', type: 'truck', name: 'Syndicate Truck', pos: { x: 90, y: F0, z: 13 }, floor: 0, facing: E, width: 2.4, length: 5.2, state: 'parked', drivable: false, driverOperativeId: null, patrolRoute: [], patrolIndex: 0, hp: 120, maxHp: 120 },
  ],
  hazards: [],
  enemies: [
    patrol('en_hk_gate', 'regular_guard', 'jade_syndicate', 'Gate Sentry', 56, 13, 0, S, loop([[56, 13, 4, S], [70, 13, 3, E]]), { initiallySpotted: true, patrolInitiallyRevealed: true }),
    patrol('en_hk_quay', 'regular_guard', 'jade_syndicate', 'Quay Sentry', 84, 38, 0, N, loop([[78, 38, 3, N], [90, 38, 4, S]])),
    patrol('en_hk_quay2', 'regular_guard', 'jade_syndicate', 'East Quay Sentry', 132, 36, 0, W, loop([[124, 36, 3, W], [140, 36, 3, E]])),
    patrol('en_hk_pier', 'regular_guard', 'jade_syndicate', 'Cargo Pier Watch', 90, 56, 0, S, loop([[88, 48, 3, W], [90, 72, 4, S]])),
    patrol('en_hk_officer', 'officer', 'jade_syndicate', 'Yard Officer', 70, 30, 0, S, loop([[66, 32, 4, W], [86, 28, 4, E]]), { keyIds: ['key_hk_wh'], uncertainOffset: { x: 3, z: 2 } }),
    patrol('en_hk_dog', 'dog_handler', 'jade_syndicate', 'Pier Handler', 108, 35, 0, W, loop([[105, 35, 3, W], [116, 34, 3, E]]), { uncertainOffset: { x: -2, z: 2 } }),
    patrol('en_hk_sniper', 'sniper', 'jade_syndicate', 'Control Tower Sniper', 99, 23, 1, S, loop([[99, 23, 5, S], [99, 23, 5, S + 0.4]]), { uncertainOffset: { x: 1, z: 2 } }),
    patrol('en_hk_wh', 'regular_guard', 'jade_syndicate', 'Godown Guard', 74, 24, 0, W, loop([[68, 24, 4, W], [82, 26, 3, E]])),
    patrol('en_hk_wh2', 'elite_soldier', 'jade_syndicate', 'Office Elite', 74, 18, 1, E, loop([[68, 18, 4, W], [82, 19, 3, S]]), { keyIds: ['key_hk_wh'] }),
    patrol('en_hk_radio', 'radio_operator', 'jade_syndicate', 'Casemate Radioman', 128, 18, 0, S, loop([[126, 16, 5, S], [132, 20, 3, W]])),
    patrol('en_hk_elite', 'elite_soldier', 'jade_syndicate', 'Casemate Elite', 118, 34, 0, N, loop([[115, 34, 3, W], [126, 34, 3, E]])),
    patrol('en_hk_tech', 'technician', 'jade_syndicate', 'Dock Technician', 47, 21, 0, E, loop([[45, 20, 4, N], [50, 23, 3, E]]), { keyIds: ['key_hk_bunker'] }),
    patrol('en_hk_west', 'regular_guard', 'jade_syndicate', 'Clock Plaza Patrol', 42, 34, 0, E, loop([[41, 30, 3, E], [43, 37, 3, S]])),
    patrol('en_hk_east', 'regular_guard', 'jade_syndicate', 'East Door Sentry', 142, 24, 0, W, loop([[142, 18, 3, W], [142, 24, 4, E], [142, 34, 3, W]])),
    patrol('en_hk_civ1', 'civilian', 'civilian', 'Stevedore', 48, 12, 0, E, loop([[44, 12, 4, E], [62, 12, 4, W]]), { civilianBehavior: 'report' }),
    patrol('en_hk_civ2', 'civilian', 'civilian', 'Market Clerk', 54, 12, 0, W, loop([[50, 11, 5, S], [66, 12, 4, E]]), { civilianBehavior: 'report' }),
    patrol('en_hk_driver', 'driver', 'jade_syndicate', 'Truck Driver', 98, 15, 0, W, loop([[98, 15, 4, W], [108, 15, 3, E]])),
  ],
  reinforcements: [
    {
      groupId: 'reinf_hk',
      spawned: false,
      enemies: [
        patrol('en_hk_r1', 'elite_soldier', 'jade_syndicate', 'Reaction', 50, 16, 0, S, [[80, 30, 2]]),
        patrol('en_hk_r2', 'regular_guard', 'jade_syndicate', 'Reaction', 54, 18, 0, S, [[110, 32, 2]]),
        patrol('en_hk_r3', 'regular_guard', 'jade_syndicate', 'Reaction', 48, 20, 0, S, [[70, 34, 2]]),
      ],
    },
  ],
  objectives: [
    { id: 'obj_hk_cargo', title: 'Take the Cipher Crate', description: 'The hardware is inside Bonded Godown No. 4.', kind: 'primary', type: 'intercept', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 76, y: F0, z: 26 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['cargo_hk'], requiredState: 'looted' }, scoreWeight: 30 },
    { id: 'obj_hk_relay', title: 'Destroy the Pier Relay', description: 'The set at Salt Pier has to come down. It will be loud.', kind: 'primary', type: 'destroy', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 122, y: F0, z: 34 }, targetFloor: 0, condition: { kind: 'interactable_state', entityIds: ['comms_relay_hk'], requiredState: 'destroyed' }, scoreWeight: 25 },
    { id: 'obj_hk_dish', title: 'Destroy the Roof Dish', description: 'The dish atop the coastal casemate.', kind: 'primary', type: 'destroy', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 122, y: F1, z: 16 }, targetFloor: 1, condition: { kind: 'interactable_state', entityIds: ['dish_hk'], requiredState: 'destroyed' }, scoreWeight: 25 },
    { id: 'obj_hk_extract', title: 'Extract at the West Headland', description: 'Everyone still alive, up on the banyan hillside.', kind: 'primary', type: 'extract', status: 'locked', dependencies: ['obj_hk_cargo', 'obj_hk_relay', 'obj_hk_dish'], hiddenUntilUnlocked: false, targetPos: { x: 16, y: F0, z: 14 }, targetFloor: 0, condition: { kind: 'extract_all_alive' }, scoreWeight: 20 },
    { id: 'obj_hk_lotus', title: 'Free Lotus', description: 'She is in the locked office above the godown floor.', kind: 'secondary', type: 'rescue', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 66, y: F1, z: 18 }, targetFloor: 1, condition: { kind: 'interactable_state', entityIds: ['lotus_hk'], requiredState: 'rescued' }, scoreWeight: 15 },
    { id: 'obj_hk_manifest', title: 'Take the Manifest', description: 'The harbourmaster’s copy names the night watch.', kind: 'secondary', type: 'intel', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 80, y: F1, z: 18 }, targetFloor: 1, condition: { kind: 'interactable_state', entityIds: ['manifest_hk'], requiredState: 'looted' }, scoreWeight: 10 },
    { id: 'obj_hk_truck', title: 'Disable the Truck', description: 'The syndicate lorry by the north wall.', kind: 'secondary', type: 'sabotage', status: 'active', dependencies: [], hiddenUntilUnlocked: false, targetPos: { x: 90, y: F0, z: 13 }, targetFloor: 0, condition: { kind: 'vehicle_state', entityIds: ['veh_hk_truck'], requiredState: 'sabotaged' }, scoreWeight: 10 },
  ],
  triggers: [
    {
      id: 'trig_hk_alarm',
      fired: false,
      once: true,
      event: 'alarm_raised',
      targetId: 'alarm',
      minAlarms: 1,
      actions: [
        { kind: 'spawn_reinforcements', groupId: 'reinf_hk' },
        { kind: 'set_door_state', doorIds: ['door_hk_gate', 'door_hk_east', 'door_hk_sea'], state: 'locked' },
        { kind: 'radio_message', sender: 'OVERLORD', text: 'They have the pier. The gate, the service door and the sea door just locked, and a squad is coming through the north gate.', priority: 'alert' },
      ],
    },
    {
      id: 'trig_hk_manifest',
      fired: false,
      once: true,
      event: 'objective_completed',
      targetId: 'obj_hk_manifest',
      actions: [
        { kind: 'reveal_intel', enemyIds: ['en_hk_sniper', 'en_hk_officer', 'en_hk_dog'], patrolIds: ['en_hk_quay', 'en_hk_officer'] },
        { kind: 'radio_message', sender: 'OVERLORD', text: 'Manifest is in. The control tower, the yard officer and the dog are marked.', priority: 'info' },
      ],
    },
  ],
  initialMarkers: [
    { id: 'mk_hk_ext', type: 'extraction', label: 'West Headland', pos: { x: 16, y: F0, z: 14 }, floor: 0, confirmed: true },
    { id: 'mk_hk_a', type: 'resupply', label: 'Breakwater Cache', pos: { x: 14, y: F0, z: 105 }, floor: 0, confirmed: true },
    { id: 'mk_hk_b', type: 'resupply', label: 'Headland Cache', pos: { x: 10, y: F0, z: 28 }, floor: 0, confirmed: true },
    { id: 'mk_hk_c', type: 'resupply', label: 'Alley Cache', pos: { x: 162, y: F0, z: 34 }, floor: 0, confirmed: true },
    { id: 'mk_hk_cargo', type: 'target', label: 'Cipher crate, believed inside', pos: { x: 76, y: F0, z: 26 }, floor: 0, confirmed: false },
    { id: 'mk_hk_crane', type: 'danger_zone', label: 'Control tower, watched', pos: { x: 99, y: F1, z: 23 }, floor: 1, confirmed: false, radius: 14 },
  ],
  scoring: { stealth: 25, objectives: 25, casualties: 20, time: 10, evidence: 10, intelligence: 10, parTimeSec: 1800, bronzeThreshold: 480, silverThreshold: 700, goldThreshold: 860 },
  disguiseFactions: ['jade_syndicate'],
  unlocksArchiveIds: ['arch_hong_kong_1956', 'arch_signals_intel', 'arch_sbs_frogmen'],
  art: { illustration: 'assets/art/mission_hongkong.webp', exposure: 1.02, moonlight: false },
  props: [
    // ICONIC VICTORIA HARBOUR LANDMARKS
    prop('clock_tower', 50, 34, { scale: 1.0 }),
    prop('ferry_canopy', 39.5, 62, { scale: 0.96 }),
    prop('crane', 91, 82, { scale: 1.15, rotation: -0.25 }),
    // Cargo Pier rail tracks & dense working dock clutter
    prop('rail_track', 91, 56, { length: 24, rotation: Math.PI / 2 }),
    prop('rail_track', 91, 74, { length: 16, rotation: Math.PI / 2 }),
    prop('tarped_cargo', 85, 52, { rotation: 0.2 }),
    prop('tarped_cargo', 96, 62, { rotation: -0.35 }),
    prop('crate_stack', 85, 66, { rotation: 0.15 }),
    prop('crate_stack', 95, 48, { rotation: -0.2, scale: 0.95 }),
    prop('fuel_drums', 96, 73, { scale: 0.95 }),
    prop('barrel', 85, 76),
    prop('barrel', 86.2, 77),
    prop('tire_stack', 98, 54),
    prop('lamp_post', 96, 58),
    prop('lamp_post', 85, 72),
    // Star Ferry Pier & Clock Tower Plaza market quarter
    prop('market_stall', 54, 10.5, { rotation: 0.05 }),
    prop('market_stall', 64, 10.5, { rotation: -0.05 }),
    prop('market_stall', 74, 10.5, { rotation: 0.08 }),
    prop('market_stall', 44, 30, { rotation: 1.5 }),
    prop('lantern_string', 62, 11.5, { length: 22, rotation: 0 }),
    prop('lantern_string', 50, 41, { length: 18, rotation: 0.04 }),
    prop('lantern_string', 156, 22, { length: 12, rotation: Math.PI / 2 }),
    prop('lantern_string', 39.5, 48, { length: 10, rotation: 0 }),
    prop('crate_stack', 37, 50, { scale: 0.85, rotation: 0.3 }),
    prop('barrel', 42, 74),
    // Godown quay & casemate apron density
    prop('tarped_cargo', 64, 38, { rotation: 0.1 }),
    prop('crate_stack', 84, 33, { rotation: -0.25, scale: 0.9 }),
    prop('crate_stack', 106, 20, { rotation: 0.15 }),
    prop('tarped_cargo', 106, 28, { rotation: 0.4 }),
    prop('fuel_drums', 138, 16, { scale: 1.0 }),
    prop('barrel', 104, 32),
    prop('barrel', 105.5, 33),
    prop('tire_stack', 110, 14),
    prop('antenna_mast', 134, 14, { scale: 0.95 }),
    prop('lamp_post', 54, 36),
    prop('lamp_post', 98, 36),
    prop('lamp_post', 132, 34),
    // Eastern shophouse alley storytelling
    prop('market_stall', 158, 18, { rotation: -1.55 }),
    prop('crate_stack', 153, 33, { scale: 0.85, rotation: 0.25 }),
    prop('barrel', 153, 37),
    prop('bush', 162, 26, { scale: 0.95 }),
    prop('palm_tree', 163, 40, { scale: 1.05 }),
    // Lush subtropical Kowloon Headland (banyan trees, palms, boulders, shrubs)
    prop('banyan_tree', 7, 14, { scale: 1.15 }),
    prop('banyan_tree', 24, 12, { scale: 1.05 }),
    prop('banyan_tree', 8, 32, { scale: 1.2 }),
    prop('banyan_tree', 26, 30, { scale: 0.95 }),
    prop('palm_tree', 19, 24, { scale: 1.1 }),
    prop('palm_tree', 31, 20, { scale: 1.0 }),
    prop('palm_tree', 15, 37, { scale: 1.05 }),
    prop('palm_tree', 31, 38, { scale: 0.95 }),
    prop('boulder', 6, 22, { scale: 1.05, rotation: 0.4 }),
    prop('boulder', 22, 37, { scale: 0.95, rotation: 1.2 }),
    prop('rock', 32, 29, { scale: 0.85 }),
    prop('bush', 12, 22, { scale: 1.15 }),
    prop('bush', 22, 20, { scale: 1.0 }),
    prop('bush', 18, 32, { scale: 1.1 }),
    prop('bush', 29, 10, { scale: 1.0 }),
    // Breakwater & Shelter Mole props
    prop('boulder', 8, 100, { scale: 1.1, rotation: 0.6 }),
    prop('boulder', 31, 108, { scale: 1.0, rotation: 1.8 }),
    prop('crate_stack', 26, 102, { scale: 0.85, rotation: 0.3 }),
    prop('barrel', 12, 108),
    prop('palm_tree', 142, 106, { scale: 0.95 }),
    prop('boulder', 132, 107, { scale: 1.05, rotation: 0.3 }),
    prop('boulder', 155, 108, { scale: 0.95, rotation: 2.0 }),
    // Victoria Harbour fleet: junks, sampans & blinking channel buoys
    prop('field_desk', 70, 24, { rotation: 0 }),
    prop('bunk', 128, 20, { rotation: Math.PI / 2 }),
    prop('junk_boat', 16, 68, { scale: 1.15, rotation: 0.42 }),
    prop('junk_boat', 62, 74, { scale: 1.08, rotation: -0.35 }),
    prop('junk_boat', 120, 68, { scale: 1.2, rotation: 0.65 }),
    prop('junk_boat', 148, 82, { scale: 1.0, rotation: 1.25 }),
    prop('junk_boat', 68, 106, { scale: 1.12, rotation: 0.18 }),
    prop('sampan', 24, 86, { scale: 1.0, rotation: 0.55 }),
    prop('sampan', 50, 56, { scale: 0.95, rotation: -0.4 }),
    prop('sampan', 112, 92, { scale: 1.05, rotation: -0.25 }),
    prop('sampan', 152, 58, { scale: 0.95, rotation: 1.05 }),
    prop('sampan', 44, 106, { scale: 1.0, rotation: 2.1 }),
    prop('harbour_buoy', 64, 52, { scale: 0.95 }),
    prop('harbour_buoy', 112, 54, { scale: 0.95 }),
    prop('harbour_buoy', 56, 94, { scale: 0.95 }),
    prop('harbour_buoy', 120, 106, { scale: 0.95 }),
    ...poleLine([[20, 4], [50, 4], [80, 4], [110, 4], [140, 4]], 'pole_hk_n'),
  ],
  groundPaint: [
    // Winding hillside dirt trail from headland extraction down toward the gate
    { kind: 'path', surface: 'dirt', width: 2.0, points: [[16, 14], [14, 22], [20, 30], [29, 34], [34, 16], [42, 6], [50, 7]] },
    // Curved cobble apron & truck tracks through the working yard
    { kind: 'tracks', width: 1.7, points: [[50, 10], [64, 13], [90, 13], [118, 12], [140, 18], [147, 24]] },
    { kind: 'tracks', width: 1.5, points: [[54, 34], [74, 39], [91, 44], [91, 78]] },
    // Weathered quay safety edge line
    { kind: 'line', width: 0.25, points: [[58, 41.2], [80, 41.2]] },
    { kind: 'line', width: 0.25, points: [[102, 40.5], [142, 41.5]] },
    // Purposeful stains ONLY under truck & generator
    { kind: 'stain', radius: 1.5, points: [[90, 13]] },
    { kind: 'stain', radius: 1.1, points: [[44, 20]] },
    { kind: 'puddle', radius: 1.3, points: [[154, 36]] },
  ],
  architecture: hongKongPieces(),
  compoundOrigin: { x: 221, z: 190 },
};

offsetMission(hongKongMission, 221, 190);

export const MISSION_2_HONG_KONG: MissionDefinition = buildRegion(hongKongMission, {
  size: [594, 432], ground: 'grass', palette: tropical,
  address: ['Salt Pier', 'comms_relay_hk', 'yard'],
  exit: [36, 40],
  drops: { B: [140, 383], C: [538, 260] },
  directions: 'The godown is the centre of the harbour. The marine inserts on the typhoon breakwater and faces the quay. The headland team comes up the west shore, the alley team from the east. Blow the relay at Salt Pier, then leave by the north-west headland.',
  land: [
    ['grass', 1.4, [0, 360], [180, 360], [180, 420], [0, 432]],
  ],
  bands: [],
  roads: [
    ['dirt', 6, [140, 383], [210, 383], [210, 210], [230, 210]],
    ['dirt', 6, [538, 260], [540, 344], [400, 344], [400, 230], [385, 216]],
    ['cobble', 5, [538, 260], [400, 260]],
    ['asphalt', 7, [271, 198], [271, 175], [36, 175], [36, 40]],
  ],
  blocks: [
    ['terrace', 140, 16, 'Banyan Ridge'],
    ['arcade', 250, 16, 'Silk Lane', 'supply'],
    ['freight', 360, 16, 'Tea Wharf'],
    ['lodge', 480, 16, 'Pilot House', 'lookout'],
    ['market', 16, 200, 'Ferry Market'],
    ['station', 112, 200, 'Old Ferry Hall'],
    ['tenement', 16, 290, 'Laundry Lane'],
    ['arcade', 112, 290, 'Lantern Walk'],
    ['docks', 220, 350, 'Slipway'],
    ['depot', 320, 350, 'Ropewalk'],
    ['freight', 430, 190, 'Salt Pier'],
    ['market', 430, 270, 'Night Bazaar', 'supply'],
    ['terrace', 430, 350, 'Cotton Row'],
    ['arcade', 508, 96, 'Tailor Alley', 'rest'],
  ],
});
