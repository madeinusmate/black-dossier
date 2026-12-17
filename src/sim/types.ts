export type FloorId = 0 | 1 | 2;

export interface Vec2 {
  x: number;
  z: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const FLOOR_HEIGHT = 4.0;
export const SIM_TICK_RATE = 30;
export const SIM_FIXED_DT = 1 / SIM_TICK_RATE;

export type OperativeRole =
  | 'green_beret'
  | 'marine'
  | 'sniper'
  | 'sapper'
  | 'spy'
  | 'engineer'
  | 'radio_operator'
  | 'medic'
  | 'weapons_specialist'
  | 'recon';

export type GadgetId =
  | 'decoy_lure'
  | 'smoke_canister'
  | 'bandages'
  | 'c4_pack'
  | 'lockpick_set'
  | 'signal_jammer'
  | 'remote_camera'
  | 'motion_sensor'
  | 'chloroform_vial'
  | 'ammo_pouch';

export type Stance = 'standing' | 'prone';
export type MoveMode = 'walk' | 'run';

export type FactionId =
  | 'western_ops'
  | 'warsaw_pact'
  | 'stasi'
  | 'jade_syndicate'
  | 'soviet_arctic'
  | 'civilian';

export type EnemyArchetype =
  | 'regular_guard'
  | 'officer'
  | 'elite_soldier'
  | 'sniper'
  | 'radio_operator'
  | 'technician'
  | 'dog_handler'
  | 'driver'
  | 'civilian';

export type AlertState =
  | 'unaware'
  | 'suspicious'
  | 'investigating'
  | 'searching'
  | 'combat';

export type BodyState = 'alive' | 'unconscious' | 'dead';

export type TakedownMethod =
  | 'choke'
  | 'sedative'
  | 'trap'
  | 'blunt'
  | 'lethal'
  | null;

export type SoundCategory =
  | 'footstep'
  | 'distraction'
  | 'gunshot_suppressed'
  | 'gunshot'
  | 'explosion'
  | 'alarm'
  | 'sabotage'
  | 'impact'
  | 'engine';

export interface WeaponDef {
  id: string;
  name: string;
  damage: number;
  range: number;
  accuracyBase: number;
  accuracyCrouchBonus: number;
  fireInterval: number;
  reloadDuration: number;
  clipSize: number;
  noiseRadius: number;
  soundCategory: SoundCategory;
  suppressed: boolean;
  suppressionPower: number;
  armorPiercing?: boolean;
}

export type AbilityTargetKind =
  | 'self'
  | 'ground'
  | 'enemy'
  | 'ally'
  | 'interactable'
  | 'door'
  | 'vehicle'
  | 'body'
  | 'evidence'
  | 'any';

export interface AbilityDef {
  id: string;
  name: string;
  shortLabel: string;
  role: OperativeRole | 'all';
  hotkey: string;
  targetKind: AbilityTargetKind;
  range: number;
  duration: number;
  cooldown: number;
  defaultCharges: number | null;
  noiseRadius: number;
  soundCategory: SoundCategory;
  requiresLineOfSight: boolean;
  description: string;
}

export interface OperativeProfile {
  role: OperativeRole;
  codename: string;
  fullName: string;
  nationality: string;
  specialty: string;
  bio: string;
  maxHp: number;
  walkSpeed: number;
  runSpeed: number;
  carrySpeedMultiplier: number;
  canSwim: boolean;
  canClimb: boolean;
  weapon: WeaponDef;
  startingReserveAmmo: number;
  signatureEquipment: string;
  defaultGadgets: GadgetId[];
  gadgetSlots: number;
  abilityIds: string[];
  accentColor: string;
  uniformColor: string;
}

export interface DisguiseState {
  faction: FactionId;
  uniformName: string;
  compromised: boolean;
  suspicionRateMultiplier: number;
}

export interface ActiveActionState {
  bodyOrder?: BodyOrder;
  abilityId: string;
  label: string;
  targetEntityId: string | null;
  targetPos: Vec3 | null;
  targetFloor: FloorId | null;
  elapsed: number;
  duration: number;
  interruptible: boolean;
}

export interface OverwatchState {
  facing: number;
  coneHalfAngle: number;
  range: number;
}

export interface OperativeState {
  id: string;
  slotIndex: number;
  role: OperativeRole;
  codename: string;
  fullName: string;
  pos: Vec3;
  floor: FloorId;
  facing: number;
  hp: number;
  maxHp: number;
  bleeding: boolean;
  stance: Stance;
  moveMode: MoveMode;
  alive: boolean;
  extracted: boolean;
  weapon: WeaponDef;
  clipAmmo: number;
  reserveAmmo: number;
  reloadingTimer: number;
  fireCooldown: number;
  gadgets: Record<GadgetId, number>;
  abilityCharges: Record<string, number>;
  abilityCooldowns: Record<string, number>;
  disguise: DisguiseState | null;
  carryingBodyId: string | null;
  overwatch: OverwatchState | null;
  activeAction: ActiveActionState | null;
  drivingVehicleId: string | null;
  /** Set while the diving kit is worn. Water on foot is closed without it. */
  divingKitEquipped: boolean;
  /** Seconds of rebreather air. Drains only while submerged. */
  oxygen: number;
  /** Seconds spent submerged after the tank hit empty. */
  hypoxiaSec: number;
  /** Remaining time on a ladder or stair. The floor changes when this hits zero. */
  climbTimer: number;
  /** Inflatable boat this operative is sitting in. */
  aboardBoatId: string | null;
  path: PathNode[];
  pathIndex: number;
  targetPos: Vec3 | null;
  targetFloor: FloorId | null;
  pendingCommand: OperativeCommand | null;
  selected: boolean;
  inWater: boolean;
  inShadow: boolean;
  inCover: boolean;
  lastFeedback: string | null;
  feedbackTimer: number;
  footprintAccum: number;
  walkCycle: number;
  /** Letter of the drop zone this operative was inserted at, when the mission splits the squad. */
  dropCode?: string;
}

export interface PatrolWaypoint {
  x: number;
  z: number;
  floor: FloorId;
  waitSec: number;
  lookFacing?: number;
}

export interface EnemyState {
  id: string;
  archetype: EnemyArchetype;
  faction: FactionId;
  name: string;
  pos: Vec3;
  floor: FloorId;
  facing: number;
  hp: number;
  maxHp: number;
  bodyState: BodyState;
  restrained: boolean;
  carriedByOperativeId: string | null;
  hiddenInId: string | null;
  recoveryTimer: number;
  takedownMethod: TakedownMethod;
  suspicion: number;
  alertState: AlertState;
  alertReason: string;
  lastTransitionTick: number;
  patrolRoute: PatrolWaypoint[];
  patrolIndex: number;
  patrolWaitTimer: number;
  patrolForward: boolean;
  investigatePos: Vec3 | null;
  investigateFloor: FloorId | null;
  investigateTimer: number;
  searchPoints: Array<{ pos: Vec3; floor: FloorId }>;
  searchIndex: number;
  searchTimer: number;
  knownThreatPos: Vec3 | null;
  knownThreatFloor: FloorId | null;
  knownThreatExpiryTick: number;
  combatTargetId: string | null;
  suppressedTimer: number;
  weapon: WeaponDef;
  fireCooldown: number;
  radioCooldown: number;
  radioChannelTimer: number;
  canUseRadio: boolean;
  hasDog: boolean;
  visionRange: number;
  visionFov: number;
  hearingMultiplier: number;
  seesThroughDisguiseRange: number;
  walkSpeed: number;
  runSpeed: number;
  path: PathNode[];
  pathIndex: number;
  lootAmmo: number;
  looted: boolean;
  keyIds: string[];
  intelId: string | null;
  distractedTimer: number;
  distractedFacing: number | null;
  civilianBehavior?: 'flee' | 'report' | 'informant';
  reportedIncident: boolean;
  inCover: boolean;
  flankTimer: number;
  spottedByPlayer: boolean;
  patrolRevealed: boolean;
  uncertainPos: Vec3 | null;
  walkCycle: number;
  /** Remaining time on a ladder or stair. The floor changes when this hits zero. */
  climbTimer: number;
  bleedingEvidenceCount: number;
  perceptionOffset: number;
}

export interface PathNode {
  waypoint?: boolean;
  pace?: MoveMode;
  x: number;
  y: number;
  z: number;
  floor: FloorId;
  linkId?: string;
}

export interface WallSegment {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  floor: FloorId;
  height: number;
  thickness: number;
  blocksVision: boolean;
  blocksMovement: boolean;
  soundAttenuation: number;
  material: 'concrete' | 'brick' | 'wood' | 'metal' | 'fence' | 'sandbag' | 'ice' | 'glass';
  buildingId?: string;
  lowCover?: boolean;
}

export type SurfaceType =
  | 'concrete'
  | 'asphalt'
  | 'wood'
  | 'snow'
  | 'ice'
  | 'water'
  | 'interior'
  | 'grass'
  | 'metal'
  | 'roof'
  | 'cobble'
  | 'dirt'
  | 'wade';

export type PropKind =
  | 'oak'
  | 'pine'
  | 'snow_pine'
  | 'dead_tree'
  | 'bush'
  | 'rock'
  | 'boulder'
  | 'crate_stack'
  | 'barrel'
  | 'fuel_drums'
  | 'telegraph_pole'
  | 'lamp_post'
  | 'hedgehog'
  | 'wire_coil'
  | 'rail_track'
  | 'flag'
  | 'snowdrift'
  | 'bollard'
  | 'junk_boat'
  | 'crane'
  | 'antenna_mast'
  | 'tire_stack'
  | 'lantern_string'
  | 'radome'
  | 'clock_tower'
  | 'sampan'
  | 'ice_ridge'
  | 'trawler'
  | 'ferry_canopy'
  | 'market_stall'
  | 'banyan_tree'
  | 'palm_tree'
  | 'harbour_buoy'
  | 'tarped_cargo'
  | 'fuel_silo'
  | 'snow_bunker'
  | 'runway_beacon'
  | 'sled_cache'
  | 'iceberg'
  | 'checkpoint_booth'
  | 'litfass_pillar'
  | 'ruined_wall'
  | 'stone_fountain'
  | 'tram_stop'
  | 'transformer_bank'
  | 'field_desk'
  | 'bunk';

export type PropVisionBlock = 'none' | 'low' | 'full';

export interface PropDef {
  id: string;
  kind: PropKind;
  x: number;
  z: number;
  floor: FloorId;
  rotation: number;
  scale: number;
  collisionRadius: number;
  vision: PropVisionBlock;
  visionRadius: number;
  length?: number;
  linkTo?: string;
}

/** A catalog study model standing in a mission. `x` and `z` are the footprint center. */
export interface ArchitecturePlacement {
  id: string;
  elementId: string;
  x: number;
  z: number;
  rotation: number;
  floor: FloorId;
  collisionRadius: number;
  vision: PropVisionBlock;
  visionRadius: number;
}

export type GroundPaintSurface =
  | 'dirt'
  | 'grass'
  | 'cobble'
  | 'snow'
  | 'concrete'
  | 'mud'
  | 'asphalt'
  | 'gravel'
  | 'packed_snow';

export interface GroundPaintStroke {
  kind: 'path' | 'patch' | 'tracks' | 'puddle' | 'stain' | 'line' | 'scorch' | 'marking';
  surface?: GroundPaintSurface;
  points: Array<[number, number]>;
  width?: number;
  radius?: number;
  color?: string;
  seed?: number;
}

export type RoofStyle = 'gable' | 'hip' | 'flat' | 'flat_snow' | 'none';

export interface FloorZone {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  /** Optional closed polygon in world XZ (overrides rect inside AABB for both sim & render). */
  polygon?: Array<[number, number]>;
  /** Optional rounded corner radius in meters (applies when polygon is absent). */
  cornerRadius?: number;
  /** Optional terrain elevation plateau in meters (visual relief & cliff embankments). */
  elevation?: number;
  floor: FloorId;
  surface: SurfaceType;
  baseLighting: number;
  currentLighting: number;
  lightGroupId?: string;
  isRestricted?: boolean;
  isShadow?: boolean;
  isCover?: boolean;
  buildingId?: string;
  label?: string;
}

export interface BuildingDef {
  id: string;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
  floors: number;
  style:
    | 'concrete_bloc'
    | 'harbour_warehouse'
    | 'arctic_bunker'
    | 'watchtower'
    | 'guardhouse'
    | 'quonset'
    | 'colonial_shophouse'
    | 'coastal_casemate'
    | 'mietskaserne'
    | 'rail_shed'
    | 'civic_block'
    | 'casbah'
    | 'plattenbau'
    | 'pump_hall'
    | 'dam_hall'
    | 'calle'
    | 'ringstrasse'
    | 'ring_hall'
    | 'stalinist'
    | 'pit_shed'
    | 'sugar_mill';
  roofColor: string;
  wallColor: string;
  roof?: RoofStyle;
  roofMaterial?: 'slate' | 'tiles' | 'corrugated' | 'concrete';
  wallMaterial?: 'plaster' | 'brick' | 'concrete' | 'planks';
}

export interface FloorLink {
  id: string;
  type: 'stairs' | 'ladder' | 'climb_wall' | 'water_ramp';
  fromPos: Vec3;
  fromFloor: FloorId;
  toPos: Vec3;
  toFloor: FloorId;
  requiredRoles?: OperativeRole[];
  label: string;
}

export type DoorState = 'open' | 'closed' | 'locked' | 'sabotaged';

export interface DoorEntity {
  id: string;
  name: string;
  x: number;
  z: number;
  floor: FloorId;
  orientation: 'ns' | 'ew';
  width: number;
  state: DoorState;
  keyId?: string;
  lockDifficulty: number;
  blocksVisionWhenClosed: boolean;
  soundAttenuationWhenClosed: number;
  buildingId?: string;
}

export type InteractableType =
  | 'light_switch'
  | 'generator'
  | 'radio_console'
  | 'alarm_panel'
  | 'supply_crate'
  | 'hiding_spot'
  | 'intel_doc'
  | 'captive'
  | 'cargo_crate'
  | 'radar_dish'
  | 'comms_tower'
  | 'fuel_tank'
  | 'electric_panel'
  | 'evidence_files'
  | 'wire_fence';

export type InteractableState =
  | 'active'
  | 'inactive'
  | 'destroyed'
  | 'looted'
  | 'rescued'
  | 'planted'
  | 'cut';

export interface InteractableEntity {
  id: string;
  type: InteractableType;
  name: string;
  pos: Vec3;
  floor: FloorId;
  radius: number;
  state: InteractableState;
  linkedLightGroup?: string;
  linkedIds?: string[];
  objectiveTag?: string;
  requiredRoles?: OperativeRole[];
  hiddenBodyIds: string[];
  capacity: number;
  ammoAmount: number;
  gadgetRefill: boolean;
  intelReveals?: string[];
  explosiveTimer: number;
  explosivePlantedBy: string | null;
  locked?: boolean;
  description: string;
}

export type VehicleType = 'truck' | 'armored_car' | 'patrol_boat' | 'snowcat' | 'inflatable_boat';
export type VehicleState = 'parked' | 'patrolling' | 'sabotaged' | 'destroyed' | 'driven';

export interface VehicleEntity {
  id: string;
  type: VehicleType;
  name: string;
  pos: Vec3;
  floor: FloorId;
  facing: number;
  width: number;
  length: number;
  state: VehicleState;
  drivable: boolean;
  driverOperativeId: string | null;
  patrolRoute: Vec3[];
  patrolIndex: number;
  hp: number;
  maxHp: number;
  objectiveTag?: string;
  /** Marines and anyone they ferried. The boat moves; they do not path on foot. */
  occupantIds?: string[];
  path?: PathNode[];
  pathIndex?: number;
  /** Set when the boat is heading for a bank. Cleared once everyone steps off. */
  disembarkPos?: Vec3 | null;
}

export type HazardType = 'electricity' | 'fuel' | 'fire' | 'explosive' | 'mine' | 'trap';

export interface HazardEntity {
  id: string;
  type: HazardType;
  pos: Vec3;
  floor: FloorId;
  radius: number;
  active: boolean;
  armed: boolean;
  triggered: boolean;
  ownerSide: 'player' | 'enemy' | 'environment';
  timer: number;
  damage: number;
  lethal: boolean;
  linkedInteractableId?: string;
}

export type EvidenceType = 'footprint' | 'blood' | 'damaged_infra' | 'cut_fence';

export interface EvidenceEntity {
  id: string;
  type: EvidenceType;
  pos: Vec3;
  floor: FloorId;
  createdTick: number;
  lifetimeTicks: number;
  discoverRadius: number;
  suspicionImpact: number;
  discoveredByIds: string[];
  cleanable: boolean;
  cleaned: boolean;
}

export interface SoundEvent {
  id: string;
  tick: number;
  sourceId: string;
  sourceSide: 'player' | 'enemy' | 'environment';
  category: SoundCategory;
  pos: Vec3;
  floor: FloorId;
  intensity: number;
  maxRadius: number;
  ttl: number;
  heardByIds?: string[];
}

export interface RemoteDevice {
  id: string;
  type: 'camera' | 'motion_sensor';
  pos: Vec3;
  floor: FloorId;
  radius: number;
  ownerId: string;
  active: boolean;
  pingTimer: number;
}

export interface SmokeCloud {
  id: string;
  pos: Vec3;
  floor: FloorId;
  radius: number;
  ttl: number;
}

/** A can in the air. The noise and the smoke start when it lands, not when it leaves the hand. */
export interface ThrownItem {
  id: string;
  kind: 'lure' | 'smoke';
  from: Vec3;
  to: Vec3;
  floor: FloorId;
  sourceId: string;
  ttl: number;
  maxTtl: number;
  noiseRadius: number;
}

export interface ProjectileEffect {
  id: string;
  from: Vec3;
  to: Vec3;
  color: string;
  ttl: number;
  maxTtl: number;
  hit: boolean;
  /** The round struck scenery or the ground at `to` rather than a person. */
  impact?: boolean;
}

export interface ExplosionEffect {
  id: string;
  pos: Vec3;
  radius: number;
  ttl: number;
  maxTtl: number;
}

export type ObjectiveKind = 'primary' | 'secondary';
export type ObjectiveType =
  | 'rescue'
  | 'intercept'
  | 'sabotage'
  | 'destroy'
  | 'intel'
  | 'evidence'
  | 'informant'
  | 'extract';

export type ObjectiveStatus = 'locked' | 'active' | 'completed' | 'failed';

export type ObjectiveCondition =
  | { kind: 'interactable_state'; entityIds: string[]; requiredState: InteractableState; requireAll?: boolean }
  | { kind: 'vehicle_state'; entityIds: string[]; requiredState: VehicleState; requireAll?: boolean }
  | { kind: 'enemy_neutralized'; enemyIds: string[]; allowNonLethal: boolean }
  | { kind: 'no_alarms_triggered' }
  | { kind: 'extract_all_alive' }
  /** True once the named clock beat has fired. */
  | { kind: 'clock_reached'; beatId: string };

export interface ObjectiveState {
  id: string;
  title: string;
  description: string;
  kind: ObjectiveKind;
  type: ObjectiveType;
  status: ObjectiveStatus;
  dependencies: string[];
  hiddenUntilUnlocked: boolean;
  targetPos?: Vec3;
  targetFloor?: FloorId;
  condition: ObjectiveCondition;
  scoreWeight: number;
  failureImpossibleRule?: 'captive_killed' | 'target_destroyed_wrongly';
}

export type TriggerAction =
  | { kind: 'unlock_objective'; objectiveId: string }
  | { kind: 'reveal_intel'; enemyIds?: string[]; patrolIds?: string[]; marker?: TacticalMarker }
  | { kind: 'radio_message'; sender: string; text: string; priority: 'info' | 'warning' | 'alert' }
  | { kind: 'spawn_reinforcements'; groupId: string }
  /** Lockdown: gates slam shut (or open) when the trigger fires. */
  | { kind: 'set_door_state'; doorIds: string[]; state: DoorState }
  /** The historical fail. The raid stops. */
  | { kind: 'fail_mission'; reason: string };

export interface MissionTrigger {
  id: string;
  fired: boolean;
  once: boolean;
  event: 'objective_completed' | 'interactable_state' | 'alarm_raised' | 'zone_entered';
  targetId: string;
  targetState?: InteractableState;
  zoneRect?: { x: number; z: number; w: number; d: number; floor: FloorId };
  /** For `alarm_raised`: fire only once this many alarms have been raised in the mission. */
  minAlarms?: number;
  actions: TriggerAction[];
}

export type MarkerType =
  | 'waypoint'
  | 'danger_zone'
  | 'target'
  | 'sync_point'
  | 'resupply'
  | 'insertion'
  | 'extraction';

export interface TacticalMarker {
  id: string;
  type: MarkerType;
  label: string;
  pos: Vec3;
  floor: FloorId;
  confirmed: boolean;
  radius?: number;
}

export interface RadioMessage {
  id: string;
  tick: number;
  sender: string;
  text: string;
  priority: 'info' | 'warning' | 'alert';
}

export type BodyOrder = Extract<OperativeCommand, { type: 'carry_body' | 'drop_body' | 'hide_body' | 'restrain' | 'loot_body' }>;

export type OperativeCommand =
  | { type: 'move'; pos: Vec3; floor: FloorId; moveMode: MoveMode }
  /** One shot at a map point from where the operative stands; `targetEnemyId` tracks a clicked person. */
  | { type: 'fire_at'; pos: Vec3; floor: FloorId; targetEnemyId?: string }
  | { type: 'takedown'; targetEnemyId: string; lethal: boolean }
  | { type: 'restrain'; targetEnemyId: string }
  | { type: 'loot_body'; targetEnemyId: string }
  | { type: 'carry_body'; targetEnemyId: string }
  | { type: 'drop_body'; pos: Vec3; floor: FloorId }
  | { type: 'hide_body'; interactableId: string }
  | { type: 'interact'; interactableId: string }
  | { type: 'door'; doorId: string; action: 'toggle' | 'lockpick' }
  | { type: 'vehicle'; vehicleId: string; action: 'drive' | 'sabotage' | 'exit' | 'board' | 'pack' }
  | { type: 'clean_evidence'; evidenceId: string }
  | {
      type: 'ability';
      abilityId: string;
      targetEntityId?: string;
      targetPos?: Vec3;
      targetFloor?: FloorId;
    }
  | { type: 'extract' };

export interface SyncActionSlot {
  operativeId: string;
  command: OperativeCommand;
  ready: boolean;
  statusReason: string;
}

export interface SyncActionPlan {
  id: string;
  slots: SyncActionSlot[];
  state: 'planning' | 'staging' | 'executing' | 'cancelled' | 'failed';
  failReason: string | null;
  allowPartial: boolean;
}

export interface MissionScoringWeights {
  stealth: number;
  objectives: number;
  casualties: number;
  time: number;
  evidence: number;
  intelligence: number;
  parTimeSec: number;
  bronzeThreshold: number;
  silverThreshold: number;
  goldThreshold: number;
}

export interface ScoreCategoryDetail {
  raw: number;
  weight: number;
  weighted: number;
  note: string;
}

export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface MissionResult {
  missionId: string;
  success: boolean;
  failureReason: string | null;
  totalScore: number;
  medal: MedalTier;
  categories: {
    stealth: ScoreCategoryDetail;
    objectives: ScoreCategoryDetail;
    casualties: ScoreCategoryDetail;
    time: ScoreCategoryDetail;
    evidence: ScoreCategoryDetail;
    intelligence: ScoreCategoryDetail;
  };
  stats: {
    durationSec: number;
    detections: number;
    alarmsTriggered: number;
    operativesDeployed: number;
    operativesExtracted: number;
    operativesKilled: number;
    enemiesKilled: number;
    enemiesKnockedOut: number;
    evidenceUndiscovered: number;
    evidenceLeft: number;
    intelRecovered: number;
    intelTotal: number;
    primaryCompleted: number;
    primaryTotal: number;
    secondaryCompleted: number;
    secondaryTotal: number;
  };
}

export type WeatherType =
  | 'clear_night'
  | 'harbour_mist'
  | 'arctic_snow'
  | 'lagoon_night'
  | 'overcast_day'
  | 'desert_night';

/** A dated hour inside the mission. Times are seconds from insertion. */
export interface MissionClockBeat {
  id: string;
  atSec: number;
  radio?: { sender: string; text: string; priority: 'info' | 'warning' | 'alert' };
  doors?: Array<{ id: string; state: DoorState }>;
  /** Floor zones change surface when the hour arrives. `wade` is shallow flood. `water` is the rio. */
  zoneSurface?: Array<{ zoneId: string; surface: SurfaceType }>;
  /** Anyone still standing here when the beat fires ends the mission. */
  failIfOccupied?: Array<{ x: number; z: number; w: number; d: number; floor: FloorId; reason: string }>;
  /** A primary still open at this hour ends the mission. Do not point this at the beat's own clock objective. */
  failIfOpen?: Array<{ objectiveId: string; reason: string }>;
}

/** A moving noise that swallows sound. A parade column, a truck loop. */
export interface MissionSoundMask {
  id: string;
  fromSec: number;
  untilSec: number;
  /** Repeats the window. The open length is `untilSec - fromSec`. */
  periodSec?: number;
  floor: FloorId;
  x: number;
  z: number;
  w: number;
  d: number;
  categories: SoundCategory[];
}

export interface MissionClock {
  /** Shown in the briefing as the historical hour the player inserts into. */
  openingLabel: string;
  beats: MissionClockBeat[];
  soundMasks?: MissionSoundMask[];
}

/** Fail states that belong to the day, not to a firefight the player chose to start. */
export interface MissionFailLaw {
  /** A shot fired by the squad ends the mission. Suppressed rounds count. */
  shot?: { reason: string };
  /** A body left in the rect ends the mission. A hidden body does not. */
  bodyInRect?: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    floor: FloorId;
    includeDead: boolean;
    includeUnconscious: boolean;
    reason: string;
  }>;
  /** These objects reaching `destroyed` ends the mission. The historical blast is not yours. */
  ruinedIds?: Array<{ id: string; reason: string }>;
  /** A dead civilian ends the mission. */
  civilianDeath?: { reason: string };
}

export interface LightSourceDef {
  id: string;
  pos: Vec3;
  floor: FloorId;
  radius: number;
  intensity: number;
  color: string;
  lightGroupId?: string;
  active: boolean;
  isSearchlight?: boolean;
  sweepAngle?: number;
  sweepSpeed?: number;
  baseFacing?: number;
  beamLength?: number;
  beamWidth?: number;
}

export interface ReinforcementTemplate {
  groupId: string;
  spawned: boolean;
  enemies: EnemyPlacementDef[];
}

export interface EnemyPlacementDef {
  id: string;
  archetype: EnemyArchetype;
  faction: FactionId;
  name: string;
  pos: Vec3;
  floor: FloorId;
  facing: number;
  patrolRoute: PatrolWaypoint[];
  lootAmmo?: number;
  keyIds?: string[];
  intelId?: string | null;
  civilianBehavior?: 'flee' | 'report' | 'informant';
  initiallySpotted?: boolean;
  patrolInitiallyRevealed?: boolean;
  uncertainOffset?: Vec2;
}

export interface DropZoneDef {
  id: string;
  /** Letter shown on the briefing map, the squad sheet and the tactical map. */
  code: string;
  label: string;
  description: string;
  pos: Vec3;
  floor: FloorId;
  /** Operatives spawn in a loose cluster around `pos`; facing points them into the map. */
  facing: number;
  /** How many operatives the planners send here when the player has not chosen. */
  capacity: number;
  /** Roles sent here first, best fit first. */
  affinity: OperativeRole[];
  /** Only these roles can be dropped here, for entries that need a specialist. */
  allowedRoles?: OperativeRole[];
}

export interface MissionDefinition {
  schemaVersion: number;
  id: string;
  index: number;
  codeName: string;
  title: string;
  year: string;
  location: string;
  opposition: string;
  weather: WeatherType;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  fogColor: string;
  fogDensity: number;
  mapWidth: number;
  mapDepth: number;
  floors: FloorId[];
  maxSquadSize: number;
  recommendedRoles: OperativeRole[];
  briefing: {
    summary: string;
    historicalContext: string;
    tacticalNotes: string[];
    primarySummary: string[];
    secondarySummary: string[];
  };
  /**
   * World position of the original compound's southwest corner after it was moved
   * into the district. Planting treats that rectangle as already occupied.
   */
  compoundOrigin?: { x: number; z: number };
  /** Catalog models for this place. Authored in compound-local space, then shifted with the compound. */
  architecture?: ArchitecturePlacement[];
  insertionPoint: { pos: Vec3; floor: FloorId; radius: number };
  /** Split insertion: the squad is dropped across these zones instead of together at `insertionPoint`. */
  dropZones?: DropZoneDef[];
  extractionPoint: { pos: Vec3; floor: FloorId; radius: number };
  buildings: BuildingDef[];
  floorZones: Omit<FloorZone, 'currentLighting'>[];
  walls: WallSegment[];
  floorLinks: FloorLink[];
  doors: DoorEntity[];
  lights: LightSourceDef[];
  interactables: InteractableEntity[];
  vehicles: VehicleEntity[];
  hazards: HazardEntity[];
  enemies: EnemyPlacementDef[];
  reinforcements: ReinforcementTemplate[];
  objectives: ObjectiveState[];
  triggers: MissionTrigger[];
  initialMarkers: TacticalMarker[];
  scoring: MissionScoringWeights;
  disguiseFactions: FactionId[];
  unlocksArchiveIds: string[];
  /** Campaign chapter. The menu groups on this. */
  chapterId?: string;
  chapterTitle?: string;
  /** The day's clock. Omitted on missions that are not timed by a historical hour. */
  clock?: MissionClock;
  /** Fail states taken from the historical day. */
  failLaw?: MissionFailLaw;
  props: PropDef[];
  groundPaint: GroundPaintStroke[];
  art: {
    illustration: string;
    exposure: number;
    moonlight: boolean;
  };
}

export interface SimEvent {
  type:
    | 'sound'
    | 'shot'
    | 'hit'
    | 'death'
    | 'takedown'
    | 'alert_change'
    | 'alarm'
    | 'explosion'
    | 'door'
    | 'switch'
    | 'objective'
    | 'intel'
    | 'radio'
    | 'checkpoint'
    | 'extract'
    | 'ability'
    | 'feedback';
  pos?: Vec3;
  floor?: FloorId;
  category?: SoundCategory;
  alertState?: AlertState;
  doorState?: DoorState;
  boatAction?: 'launch' | 'pack' | 'board' | 'steer' | 'land' | 'sink';
  weaponId?: string;
  abilityId?: string;
  text?: string;
  entityId?: string;
}

export interface MissionRuntimeStats {
  detections: number;
  alarmsTriggered: number;
  enemiesKilled: number;
  enemiesKnockedOut: number;
  intelRecoveredIds: string[];
  intelTotal: number;
  shotsFired: number;
  shotsHit: number;
}

export interface DiagnosticsSnapshot {
  tick: number;
  simTimeSec: number;
  lastStepMs: number;
  operativeCount: number;
  enemyCount: number;
  activeAlertState: AlertState;
  facilityAlarm: boolean;
  alarmTimer: number;
  radioJammedTimer: number;
  pathRequestsThisTick: number;
  visionChecksThisTick: number;
  evidenceCount: number;
  soundEventCount: number;
}

export interface WorldState {
  missionId: string;
  missionDef: MissionDefinition;
  tick: number;
  simTimeSec: number;
  /** Clock beats that have already fired. */
  firedBeatIds: string[];
  /** Bumped when a beat changes walkable surfaces, so navigation rebuilds. */
  navEpoch: number;
  rngState: number;
  status: 'active' | 'victory' | 'failed';
  failureReason: string | null;
  facilityAlarm: boolean;
  alarmTimer: number;
  lockdownLevel: number;
  radioDisabled: boolean;
  radioJammedTimer: number;
  radioJamCenter: Vec3 | null;
  radioJamRadius: number;
  operatives: OperativeState[];
  enemies: EnemyState[];
  floorZones: FloorZone[];
  walls: WallSegment[];
  doors: DoorEntity[];
  lights: LightSourceDef[];
  interactables: InteractableEntity[];
  vehicles: VehicleEntity[];
  hazards: HazardEntity[];
  evidence: EvidenceEntity[];
  sounds: SoundEvent[];
  remoteDevices: RemoteDevice[];
  smokeClouds: SmokeCloud[];
  thrown: ThrownItem[];
  projectiles: ProjectileEffect[];
  explosions: ExplosionEffect[];
  objectives: ObjectiveState[];
  triggers: MissionTrigger[];
  reinforcements: ReinforcementTemplate[];
  markers: TacticalMarker[];
  radioLog: RadioMessage[];
  syncPlan: SyncActionPlan | null;
  controlGroups: Record<number, string[]>;
  stats: MissionRuntimeStats;
  events: SimEvent[];
  checkpoint: CheckpointSnapshot | null;
  lastStepMs: number;
  pathRequestsThisTick: number;
  visionChecksThisTick: number;
  nextEntitySeq: number;
}

export interface CheckpointSnapshot {
  schemaVersion: number;
  savedAtTick: number;
  label: string;
  data: string;
}
