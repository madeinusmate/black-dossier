import * as THREE from 'three';
import { getOperativeProfile } from '../data/roster';
import { CLIMB_HOLD_SEC, floorToY } from '../sim/math';
import {
  FLOOR_HEIGHT,
  SIM_FIXED_DT,
  type EnemyState,
  type FloorId,
  type MissionDefinition,
  type OperativeState,
  type Vec3,
  type WorldState,
} from '../sim/types';
import type { GraphicsQuality } from './capability';
import {
  applyHumanoidPose,
  createHumanoidRig,
  getEnemyLook,
  getOperativeLook,
  setSilhouettesVisible,
  setUnitMaskEnabled,
  type HumanoidRig,
} from './characters';
import { applyBuildingViewState, buildEnvironment, type BuildingViewState, type BuildingVisual, type EnvironmentVisual } from './environment';
import { bakeTerrainMaps } from './groundPainter';
import { sampleTerrainHeight, WORLD_MARGIN } from './terrain';
import { createTerrainMaterial } from './terrainShader';
import { createMaterialLibrary, type MaterialLibrary } from './materials';
import {
  createSelectionRing,
  createStatusSprite,
  createTagSprite,
  createVisionCone,
  drawStatusIcon,
  drawTag,
  footprintTexture,
  loadPixelFont,
  setConeStipple,
  softCircleTexture,
  splatTexture,
  updateVisionCone,
  type StatusIconKind,
  type StatusSprite,
  type TagSprite,
  type VisionConeVisual,
} from './overlays';
import { createCharacterSpriteFactory, sheetForEnemy, sheetForOperative, type CharacterSprite, type CharacterSpriteFactory } from './characterSprites';
import { fillIsoOffset, ISO_DIST, ISO_ELEVATION, ISO_FOG_BASELINE, ISO_YAW_BASE, screenBasis } from './isoCamera';
import { floorChangeAt } from '../sim/navigation';
import { convertToShadowCaster } from './paintedSprites';
import { createPixelPipeline, type PixelArtMode, type PixelGrade } from './pixelPipeline';

export type ViewMode = 'auto' | 0 | 1;

const handlingPose = (op: OperativeState) => {
  const action = op.activeAction;
  if (!action?.bodyOrder) return { bend: 0, load: op.carryingBodyId ? 1 : 0, stow: 0 };
  const progress = action.elapsed / action.duration;
  const ease = (start: number, end: number) => THREE.MathUtils.smoothstep(progress, start, end);
  const task = action.bodyOrder.type;
  const load = task === 'carry_body' ? ease(0.19, 0.84)
    : task === 'drop_body' || task === 'hide_body' ? 1 - ease(0.04, 0.74) : 0;
  const bend = ease(0, 0.23) * (1 - ease(task === 'carry_body' ? 0.48 : 0.67, 0.99));
  return { load, bend, stow: task === 'hide_body' ? ease(0.45, 0.94) : 0 };
};

export interface PickResult {
  kind: 'ground' | 'operative' | 'enemy' | 'interactable' | 'door' | 'vehicle' | 'evidence';
  id?: string;
  pos: Vec3;
  floor: FloorId;
}

export interface RoutePreview {
  operativeId: string;
  run: boolean;
  /** Queued waypoint the dashes start from. Otherwise they start at the operative. */
  from: { x: number; z: number; floor: FloorId } | null;
  nodes: Array<{ x: number; z: number; floor: FloorId }>;
}

export interface LoadProgress {
  step: string;
  fraction: number;
}

export interface TacticalSceneRenderer {
  mount: (container: HTMLElement) => void;
  loadWorld: (world: WorldState, onProgress?: (p: LoadProgress) => void) => Promise<void>;
  syncWorld: (world: WorldState, dt: number) => void;
  setViewFloor: (floor: FloorId) => void;
  getViewFloor: () => FloorId;
  getCameraTarget: () => Readonly<Vec3>;
  setViewMode: (mode: ViewMode) => void;
  getViewMode: () => ViewMode;
  setShowVisionCones: (show: boolean) => void;
  setHoverTarget: (id: string | null) => void;
  /** The route a ground click would take, shown under the cursor before the order is given. */
  setRoutePreview: (preview: RoutePreview | null) => void;
  getRoutePreviewCount: () => number;
  setExaminedEnemy: (id: string | null) => void;
  /** Selected operatives raise their weapon and show its reach while the gun is drawn. */
  setGunDrawn: (drawn: boolean) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setPixelArt: (mode: PixelArtMode) => void;
  /** CSS pixels per art pixel of the game view (1 when pixel art is off). */
  getPixelScale: () => number;
  panCamera: (dx: number, dz: number) => void;
  dragCamera: (dx: number, dy: number) => void;
  /** +1 turns the map clockwise, -1 counter-clockwise. Each call steps one of four views. */
  rotateMap: (direction: 1 | -1) => void;
  getViewQuarter: () => number;
  getViewYaw: () => number;
  zoomCamera: (delta: number, clientX?: number, clientY?: number) => void;
  focusCameraOn: (x: number, z: number) => void;
  pickAtScreen: (clientX: number, clientY: number, world: WorldState) => PickResult | null;
  getOperativesInScreenRect: (x1: number, y1: number, x2: number, y2: number, world: WorldState) => string[];
  worldToScreen: (x: number, y: number, z: number) => { x: number; y: number } | null;
  getViewportGroundQuad: () => Array<{ x: number; z: number }> | null;
  resize: () => void;
  spawnMoveRipple: (pos: Vec3, floor: FloorId, color?: string) => void;
  getRenderMetrics: () => { fps: number; drawCalls: number; triangles: number };
  dispose: () => void;
}

interface WeatherPreset {
  background: string;
  fog: string;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  sun: string;
  sunIntensity: number;
  sunDir: [number, number, number];
  exposure: number;
  pointScale: number;
  grade: PixelGrade;
}

const PRESETS: Record<string, WeatherPreset> = {
  clear_night: {
    background: '#1d2430',
    fog: '#4a5262',
    hemiSky: '#aec5e2',
    hemiGround: '#817560',
    hemi: 1.72,
    sun: '#ffe0b1',
    sunIntensity: 1.58,
    sunDir: [-0.85, 0.62, 0.3],
    exposure: 1.08,
    pointScale: 70,
    grade: { saturation: 0.95, contrast: 1.03, shadowTint: [0.001, 0.017, 0.04], highlightTint: [0.044, 0.016, -0.035] },
  },
  harbour_mist: {
    background: '#3a4a4c',
    fog: '#7a8a88',
    hemiSky: '#dfe8e4',
    hemiGround: '#a09178',
    hemi: 2.0,
    sun: '#ffe2b8',
    sunIntensity: 3.0,
    sunDir: [-0.8, 0.9, 0.35],
    exposure: 1.0,
    pointScale: 55,
    grade: { saturation: 1.02, contrast: 1.03, shadowTint: [0.0, 0.024, 0.035], highlightTint: [0.025, 0.016, -0.024] },
  },
  arctic_snow: {
    background: '#1c2838',
    fog: '#4e6278',
    hemiSky: '#b7cbe4',
    hemiGround: '#838b94',
    hemi: 1.55,
    sun: '#d7e6ff',
    sunIntensity: 1.7,
    sunDir: [-0.55, 0.42, 0.22],
    exposure: 0.96,
    pointScale: 40,
    grade: { saturation: 0.92, contrast: 1.04, shadowTint: [0.004, 0.016, 0.043], highlightTint: [0.036, 0.025, 0.018] },
  },
  lagoon_night: {
    background: '#b4c4c6',
    fog: '#b5c5cc',
    hemiSky: '#e7f2ff',
    hemiGround: '#c8ac93',
    hemi: 1.95,
    sun: '#ffe2ba',
    sunIntensity: 2.65,
    sunDir: [-0.56, 0.92, 0.62],
    exposure: 1.13,
    pointScale: 28,
    grade: { saturation: 1.06, contrast: 1.02, shadowTint: [0.01, 0.022, 0.038], highlightTint: [0.045, 0.021, 0.005] },
  },
  overcast_day: {
    background: '#8b9298',
    fog: '#b7bcc0',
    hemiSky: '#e7eaee',
    hemiGround: '#8a8174',
    hemi: 2.15,
    sun: '#f4f1ea',
    sunIntensity: 2.4,
    sunDir: [-0.35, 0.92, 0.2],
    exposure: 1.12,
    pointScale: 18,
    grade: { saturation: 0.72, contrast: 1.02, shadowTint: [0.01, 0.012, 0.016], highlightTint: [0.02, 0.018, 0.01] },
  },
  desert_night: {
    background: '#1a1612',
    fog: '#4a3b2e',
    hemiSky: '#c4a27a',
    hemiGround: '#6a4a32',
    hemi: 1.68,
    sun: '#ffc48a',
    sunIntensity: 0.9,
    sunDir: [-0.7, 0.35, 0.25],
    exposure: 1.08,
    pointScale: 48,
    grade: { saturation: 0.9, contrast: 1.06, shadowTint: [0.03, 0.012, 0.0], highlightTint: [0.05, 0.02, -0.02] },
  },
};

// Sprite-era animation: poses advance at a fixed frame rate and facings snap to eight headings
const SPRITE_ANIM_STEP = 1 / 12;
const SPRITE_HEADINGS = 8;

interface CharacterVisual {
  rig: HumanoidRig;
  disguiseRig: HumanoidRig | null;
  sprite: CharacterSprite | null;
  disguiseSprite: CharacterSprite | null;
  dogSprite: CharacterSprite | null;
  seed: number;
  ring: THREE.Group | null;
  status: StatusSprite | null;
  tag: TagSprite | null;
  pos: THREE.Vector3;
  facing: number;
  initialized: boolean;
  animAccum: number;
  seenHp?: number;
  hitUntil?: number;
  stepCycle?: number;
  movingUntil?: number;
  /** Seconds of follow-through left after a can leaves the hand. */
  tossFollow?: number;
  /** Last living/down pose, so a kill can tip over instead of popping. */
  downState?: string;
  fallUntil?: number;
}

interface GenericPool<T extends THREE.Object3D> {
  take: () => T;
  reset: () => void;
  finish: () => void;
}

const createPool = <T extends THREE.Object3D>(parent: THREE.Object3D, make: () => T): GenericPool<T> => {
  const items: T[] = [];
  let used = 0;
  return {
    take: () => {
      if (used >= items.length) {
        const item = make();
        parent.add(item);
        items.push(item);
      }
      const item = items[used]!;
      item.visible = true;
      used += 1;
      return item;
    },
    reset: () => {
      used = 0;
    },
    finish: () => {
      for (let i = used; i < items.length; i++) items[i]!.visible = false;
    },
  };
};

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 0);
  });

const hashId = (id: string): number => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h);
};

export const createTacticalSceneRenderer = (
  initialQuality: GraphicsQuality,
  initialPixelArt: PixelArtMode = 'classic',
): TacticalSceneRenderer => {
  let container: HTMLElement | null = null;
  let renderer: THREE.WebGLRenderer | null = null;
  let quality: GraphicsQuality = initialQuality;
  let pixelArt: PixelArtMode = initialPixelArt;
  const pipeline = createPixelPipeline();
  const scene = new THREE.Scene();
  // Screen-space HUD sprites (status icons, action tags) drawn crisp after the pixel pass
  const screenScene = new THREE.Scene();
  const screenSprites: Array<{ sprite: THREE.Sprite; artW: number; artH: number }> = [];
  const camera = new THREE.OrthographicCamera(-20, 20, 12, -12, 0.5, 720);

  let frustumHalfHeight = 14;
  let targetFrustum = 14;
  const cameraTarget = new THREE.Vector3(24, 0, 24);
  const cameraGoal = new THREE.Vector3(24, 0, 24);
  const isoOffset = fillIsoOffset(ISO_YAW_BASE, new THREE.Vector3());
  /** 0–3. Increasing turns the map clockwise, so the camera orbits the other way. */
  let viewQuarter = 0;
  let viewYaw = ISO_YAW_BASE;
  let yawGoal = ISO_YAW_BASE;
  let activeMission: MissionDefinition | null = null;
  let viewMode: ViewMode = 'auto';
  let showVisionCones = true;
  let gunDrawn = false;
  let hoverId: string | null = null;
  let routePreview: RoutePreview | null = null;
  let examinedId: string | null = null;
  let mapWidth = 60;
  let mapDepth = 48;
  let time = 0;
  /** Visual-only shake. Events add it; it decays. Never written into the sim or the camera goal. */
  let cameraTrauma = 0;
  const kickedIds = new Set<string>();
  const TRAUMA_SHOT = 0.28;
  const TRAUMA_HIT = 0.45;
  const TRAUMA_BLAST = 0.75;
  const TRAUMA_DECAY = 1.6;
  /** Peak kick at trauma 1, in pixels of the camera snap grid. A rifle (0.28) peaks near 2px. */
  const SHAKE_PIXELS = 32;

  let lib: MaterialLibrary | null = null;
  let spriteFactory: CharacterSpriteFactory | null = null;
  let env: EnvironmentVisual | null = null;
  const worldRoot = new THREE.Group();
  const dynamicRoot = new THREE.Group();
  const overlayRoot = new THREE.Group();
  const weatherRoot = new THREE.Group();
  scene.add(worldRoot, dynamicRoot, overlayRoot, weatherRoot);

  let hemi: THREE.HemisphereLight | null = null;
  let sun: THREE.DirectionalLight | null = null;
  const sunDir = new THREE.Vector3();
  const LAMP_POOL_SIZE = 8;
  let shadowExtent = -1;
  interface LampSource {
    id: string;
    x: number;
    y: number;
    z: number;
    color: string;
    buildingId: string | null;
    baseIntensity: number;
    distance: number;
  }
  const lampSources: LampSource[] = [];
  const lampPool: THREE.PointLight[] = [];

  const operatives = new Map<string, CharacterVisual>();
  const enemies = new Map<string, CharacterVisual>();
  const cones = new Map<string, VisionConeVisual>();
  const hazardMeshes = new Map<string, THREE.Object3D>();
  const deviceMeshes = new Map<string, THREE.Object3D>();
  const moveRipples: Array<{ pos: Vec3; floor: FloorId; color: string; ttl: number; maxTtl: number }> = [];
  const buildingInsideTimers = new Map<string, { floor: FloorId; until: number }>();

  // Shared overlay resources
  const flashTex = softCircleTexture('rgba(255,236,170,1)', 'rgba(255,140,40,0)');
  const smokeTex = softCircleTexture('rgba(210,214,218,0.95)', 'rgba(210,214,218,0)');
  const fireTex = softCircleTexture('rgba(255,210,120,1)', 'rgba(255,80,20,0)');
  const bloodTex = splatTexture('rgba(110, 16, 12, 0.85)');
  const scorchTex = splatTexture('rgba(20, 16, 12, 0.7)');
  const footTex = footprintTexture();
  const mistTex = softCircleTexture('rgba(220,232,236,0.55)', 'rgba(220,232,236,0)');
  const flakeTex = softCircleTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)', 32);
  const unitPlane = new THREE.PlaneGeometry(1, 1);
  const unitRing = new THREE.RingGeometry(0.92, 1.0, 40);
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitSphere = new THREE.SphereGeometry(1, 14, 10);

  const decalMaterial = (tex: THREE.Texture, opacity = 1): THREE.MeshBasicMaterial =>
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity, polygonOffset: true, polygonOffsetFactor: -1 });

  const footMat = decalMaterial(footTex, 0.7);
  const bloodMat = decalMaterial(bloodTex, 0.9);
  const scorchMat = decalMaterial(scorchTex, 0.8);

  const evidencePool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(unitPlane, footMat);
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 3;
    return m;
  });
  const tracerPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(
      unitBox,
      new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    m.renderOrder = 20;
    return m;
  });
  const flashPool = createPool(overlayRoot, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.renderOrder = 21;
    return s;
  });
  const fireballPool = createPool(overlayRoot, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.renderOrder = 22;
    return s;
  });
  const smokePool = createPool(overlayRoot, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, depthWrite: false, transparent: true, color: '#c8ccd0' }));
    s.renderOrder = 18;
    return s;
  });
  const lureGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.42, 10);
  const canisterGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.52, 10);
  const throwShadowGeo = new THREE.CircleGeometry(0.42, 18);
  const tinTexture = (body: string, band: string): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#f4efe4';
    ctx.fillRect(0, 4, 64, 7);
    ctx.fillRect(0, 53, 64, 7);
    ctx.fillStyle = band;
    ctx.fillRect(0, 24, 64, 14);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  const lureTex = tinTexture('#c8c2b2', '#8d342c');
  const canisterTex = tinTexture('#3c6244', '#d6c15a');
  const lureMat = new THREE.MeshBasicMaterial({ map: lureTex });
  const canisterMat = new THREE.MeshBasicMaterial({ map: canisterTex });
  const throwShadowMat = new THREE.MeshBasicMaterial({ color: '#1a140e', transparent: true, opacity: 0.38, depthWrite: false });
  const thrownPool = createPool(overlayRoot, () => {
    const g = new THREE.Group();
    // The can sits well above the group's ground point. A tight cull sphere hides the whole throw.
    g.frustumCulled = false;
    const lure = new THREE.Mesh(lureGeo, lureMat);
    const canister = new THREE.Mesh(canisterGeo, canisterMat);
    const shadow = new THREE.Mesh(throwShadowGeo, throwShadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.04;
    shadow.renderOrder = 2;
    for (const mesh of [lure, canister, shadow]) mesh.frustumCulled = false;
    g.add(lure, canister, shadow);
    return g;
  });
  const ringPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(
      unitRing,
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 7;
    return m;
  });
  const noiseFillTex = softCircleTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');
  const noiseDiscPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(
      unitPlane,
      new THREE.MeshBasicMaterial({
        map: noiseFillTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 5;
    return m;
  });
  const rangeRingGeo = new THREE.RingGeometry(0.985, 1.0, 96);
  const rangeRingMat = new THREE.MeshBasicMaterial({ color: '#ff6a4a', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const rangeRingPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(rangeRingGeo, rangeRingMat);
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 7;
    return m;
  });
  const markerPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(
      unitBox,
      new THREE.MeshBasicMaterial({ color: '#4ade80', transparent: true, opacity: 0.85, depthWrite: false }),
    );
    m.renderOrder = 7;
    return m;
  });
  const routeMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false });
  const previewMaterial = routeMaterial.clone();
  previewMaterial.opacity = 0.9;
  const routeTransform = new THREE.Object3D();
  const routeWalk = new THREE.Color('#b9e58d');
  const routeRun = new THREE.Color('#f7cd54');
  const createRoutes = (capacity: number, material: THREE.Material) => {
    const mesh = new THREE.InstancedMesh(unitBox, material, capacity);
    mesh.renderOrder = 6;
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    overlayRoot.add(mesh);
    return mesh;
  };
  let routes = createRoutes(256, routeMaterial);
  let previewRoutes = createRoutes(256, previewMaterial);

  let frameAccum = 0;
  let frameCount = 0;
  let measuredFps = 60;
  let snowPoints: THREE.Points | null = null;
  const mistSprites: Array<{ sprite: THREE.Sprite; speed: number; baseOpacity: number }> = [];

  const MIN_FRUSTUM = 7.5;

  const viewAspect = (): number =>
    container ? Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight) : 16 / 9;

  /**
   * Widest ortho half-height that still frames the playable mission.
   * Capped so all four screen corners stay on the sculpted terrain, and the near
   * ground (including a hillside) stays in front of the lens.
   */
  const overviewFrustumLimit = (): number => {
    const aspect = Math.max(0.85, viewAspect());
    const sinE = Math.sin(ISO_ELEVATION);
    const span = (mapWidth + mapDepth) * 0.5;
    const halfX = Math.SQRT1_2 * span;
    const halfY = sinE * Math.SQRT1_2 * span;
    const frame = Math.max(halfY, halfX / aspect) * 1.08;
    const room = Math.min(mapWidth, mapDepth) * 0.5 + WORLD_MARGIN - 8;
    const padPerFrustum = (aspect + 1 / sinE) * Math.SQRT1_2;
    const terrainCap = room / padPerFrustum;
    const nearCap = (ISO_DIST - 16) * Math.tan(ISO_ELEVATION);
    return Math.max(MIN_FRUSTUM + 6, Math.min(frame, terrainCap, nearCap));
  };

  const clampCameraGoal = (): void => {
    const aspect = viewAspect();
    // Exact half-reach of the orthographic viewport projected onto the ground plane
    const pad = (frustumHalfHeight * aspect + frustumHalfHeight / Math.sin(ISO_ELEVATION)) * Math.SQRT1_2;
    // Screen corners stay inside the dressed world. At tactical zoom the focus stays on the
    // playable map; pulled all the way back, the whole mission fits and the surround shows through.
    const safeMinX = Math.max(2, pad - WORLD_MARGIN + 4);
    const safeMaxX = Math.min(mapWidth - 2, mapWidth + WORLD_MARGIN - pad - 4);
    const safeMinZ = Math.max(2, pad - WORLD_MARGIN + 4);
    const safeMaxZ = Math.min(mapDepth - 2, mapDepth + WORLD_MARGIN - pad - 4);
    cameraGoal.x = safeMinX <= safeMaxX ? THREE.MathUtils.clamp(cameraGoal.x, safeMinX, safeMaxX) : mapWidth * 0.5;
    cameraGoal.z = safeMinZ <= safeMaxZ ? THREE.MathUtils.clamp(cameraGoal.z, safeMinZ, safeMaxZ) : mapDepth * 0.5;
  };

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const snapRight = new THREE.Vector3();
  const dogPos = new THREE.Vector3();
  const snapUp = new THREE.Vector3();

  const updateCamera = (dt: number): void => {
    if (!container) return;
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const k = 1 - Math.exp(-dt * 10);
    targetFrustum = THREE.MathUtils.clamp(targetFrustum, MIN_FRUSTUM, overviewFrustumLimit());
    frustumHalfHeight += (targetFrustum - frustumHalfHeight) * k;
    clampCameraGoal();
    cameraTarget.lerp(cameraGoal, k);
    const aspect = w / h;
    camera.left = -frustumHalfHeight * aspect;
    camera.right = frustumHalfHeight * aspect;
    camera.top = frustumHalfHeight;
    camera.bottom = -frustumHalfHeight;
    camera.updateProjectionMatrix();
    fillIsoOffset(viewYaw, isoOffset);
    camera.position.copy(cameraTarget).add(isoOffset);
    camera.lookAt(cameraTarget);
    const right = snapRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = snapUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const pixelRows = pipeline.isActive() ? Math.max(1, pipeline.getVirtualSize().height) : h;
    const unit = (2 * frustumHalfHeight) / pixelRows;
    if (pipeline.isActive()) {
      // Lock the view to the art-pixel grid so static scenery never shimmers while scrolling
      const px = camera.position.dot(right);
      const py = camera.position.dot(up);
      camera.position.addScaledVector(right, Math.round(px / unit) * unit - px);
      camera.position.addScaledVector(up, Math.round(py / unit) * unit - py);
    }
    // Kick is visual only, after the snap, and stepped onto the same pixel so scenery stays put.
    if (cameraTrauma > 0) {
      const shake = cameraTrauma * cameraTrauma;
      const alongRight = SHAKE_PIXELS * shake * (Math.sin(time * 47.2) + Math.sin(time * 23.7)) * 0.5;
      const alongUp = SHAKE_PIXELS * shake * (Math.sin(time * 41.3) + Math.sin(time * 29.1)) * 0.5;
      camera.position.addScaledVector(right, Math.round(alongRight) * unit);
      camera.position.addScaledVector(up, Math.round(alongUp) * unit);
    }
    camera.updateMatrixWorld();
    updateSunShadow();
  };

  /** The shadow map covers the view, not the whole map, and only moves when the camera snaps a few metres. */
  const updateSunShadow = (): void => {
    if (!sun || !sun.castShadow || !container) return;
    const aspect = Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    const extent = Math.max(22, Math.hypot(frustumHalfHeight * aspect, frustumHalfHeight) * 1.55);
    const snap = 4;
    const cx = Math.round(cameraTarget.x / snap) * snap;
    const cz = Math.round(cameraTarget.z / snap) * snap;
    if (shadowExtent === extent && sun.target.position.x === cx && sun.target.position.z === cz) return;
    shadowExtent = extent;
    sun.target.position.set(cx, 0, cz);
    sun.position.copy(sun.target.position).addScaledVector(sunDir, 90);
    const cam = sun.shadow.camera;
    cam.left = -extent;
    cam.right = extent;
    cam.top = extent;
    cam.bottom = -extent;
    cam.far = Math.max(240, 160 + extent * 2.4);
    cam.updateProjectionMatrix();
  };

  /** Hands the fixed light pool to the lamps nearest the camera. Interior lamps only count while their building is open. */
  const syncLamps = (world: WorldState): void => {
    if (!env || lampPool.length === 0) return;
    const ranked: Array<{ src: LampSource; d: number }> = [];
    for (const src of lampSources) {
      const live = world.lights.find((l) => l.id === src.id);
      if (!live?.active) continue;
      if (src.buildingId) {
        const b = env.buildings.find((x) => x.def.id === src.buildingId);
        if (!b || b.state === 'exterior') continue;
      }
      const dx = src.x - cameraTarget.x;
      const dz = src.z - cameraTarget.z;
      ranked.push({ src, d: dx * dx + dz * dz });
    }
    ranked.sort((a, b) => a.d - b.d);
    for (let i = 0; i < lampPool.length; i++) {
      const pl = lampPool[i]!;
      const pick = ranked[i];
      if (!pick) {
        pl.intensity = 0;
        continue;
      }
      const flicker = 1 + Math.sin(time * 13 + pick.src.x) * 0.015;
      pl.color.set(pick.src.color);
      pl.intensity = pick.src.baseIntensity * flicker;
      pl.distance = pick.src.distance;
      pl.position.set(pick.src.x, pick.src.y, pick.src.z);
    }
  };

  const disposeObject = (root: THREE.Object3D): void => {
    root.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Line || o instanceof THREE.Points) {
        if (o.geometry !== unitPlane && o.geometry !== unitRing && o.geometry !== unitBox && o.geometry !== unitSphere) {
          o.geometry?.dispose();
        }
      }
      if (o instanceof THREE.Sprite) {
        const mat = o.material as THREE.SpriteMaterial;
        if (mat.map && ![flashTex, smokeTex, fireTex, mistTex, flakeTex].includes(mat.map as THREE.CanvasTexture)) mat.map.dispose();
        mat.dispose();
      }
    });
  };

  const clearWorld = (): void => {
    cameraTrauma = 0;
    kickedIds.clear();
    disposeObject(worldRoot);
    disposeObject(dynamicRoot);
    disposeObject(weatherRoot);
    worldRoot.clear();
    dynamicRoot.clear();
    weatherRoot.clear();
    cones.forEach((c) => {
      c.mesh.geometry.dispose();
      (c.mesh.material as THREE.Material).dispose();
      c.outline.geometry.dispose();
      (c.outline.material as THREE.Material).dispose();
      overlayRoot.remove(c.mesh, c.outline);
    });
    cones.clear();
    routes.count = 0;
    hazardMeshes.forEach((m) => overlayRoot.remove(m));
    hazardMeshes.clear();
    deviceMeshes.forEach((m) => overlayRoot.remove(m));
    deviceMeshes.clear();
    operatives.clear();
    enemies.clear();
    for (const s of screenSprites) {
      const mat = s.sprite.material as THREE.SpriteMaterial;
      mat.map?.dispose();
      mat.dispose();
      screenScene.remove(s.sprite);
    }
    screenSprites.length = 0;
    lampPool.forEach((light) => scene.remove(light));
    lampPool.length = 0;
    lampSources.length = 0;
    if (hemi) scene.remove(hemi);
    if (sun) {
      scene.remove(sun);
      scene.remove(sun.target);
    }
    snowPoints = null;
    mistSprites.length = 0;
    env = null;
    lib?.dispose();
    lib = null;
    buildingInsideTimers.clear();
  };

  const mount = (el: HTMLElement): void => {
    container = el;
    renderer = new THREE.WebGLRenderer({
      antialias: quality !== 'low',
      powerPreference: 'high-performance',
      stencil: true,
      preserveDrawingBuffer: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.info.autoReset = false;
    renderer.shadowMap.enabled = quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);
    pipeline.resize(el.clientWidth, el.clientHeight, renderer.getPixelRatio(), pixelArt);
    applyPixelArtLook();
    updateCamera(1);
    void loadPixelFont().then(() => {
      for (const v of [...operatives.values(), ...enemies.values()]) {
        if (v.tag) v.tag.key = '';
      }
    });
  };

  /** A painted sprite takes over the visuals; the rig keeps animating as an invisible shadow caster. */
  const attachSprite = (rig: HumanoidRig, sprite: CharacterSprite | null): CharacterSprite | null => {
    if (!sprite) return null;
    for (const s of rig.silhouettes) s.parent?.remove(s);
    rig.silhouettes.length = 0;
    convertToShadowCaster(rig.root);
    sprite.root.visible = false;
    dynamicRoot.add(sprite.root);
    return sprite;
  };

  const makeCharacterVisual = (
    rig: HumanoidRig,
    disguiseRig: HumanoidRig | null,
    ringColor: string | null,
    withStatus: boolean,
    withTag: boolean,
    sprites: { main: CharacterSprite | null; disguise?: CharacterSprite | null; dog?: CharacterSprite | null; seed: number },
  ): CharacterVisual => {
    dynamicRoot.add(rig.root);
    if (disguiseRig) {
      disguiseRig.root.visible = false;
      dynamicRoot.add(disguiseRig.root);
    }
    const sprite = attachSprite(rig, sprites.main);
    const disguiseSprite = disguiseRig ? attachSprite(disguiseRig, sprites.disguise ?? null) : null;
    const dogSprite = sprites.dog ?? null;
    if (dogSprite) {
      dogSprite.root.visible = false;
      dynamicRoot.add(dogSprite.root);
    }
    let ring: THREE.Group | null = null;
    if (ringColor) {
      ring = createSelectionRing(ringColor);
      ring.visible = false;
      overlayRoot.add(ring);
    }
    let status: StatusSprite | null = null;
    if (withStatus) {
      status = createStatusSprite();
      screenScene.add(status.sprite);
      screenSprites.push({ sprite: status.sprite, artW: status.artW, artH: status.artH });
    }
    let tag: TagSprite | null = null;
    if (withTag) {
      tag = createTagSprite();
      screenScene.add(tag.sprite);
      screenSprites.push({ sprite: tag.sprite, artW: tag.artW, artH: tag.artH });
    }
    return {
      rig,
      disguiseRig,
      sprite,
      disguiseSprite,
      dogSprite,
      seed: sprites.seed,
      ring,
      status,
      tag,
      pos: new THREE.Vector3(),
      facing: 0,
      initialized: false,
      animAccum: SPRITE_ANIM_STEP,
    };
  };

  let loadToken = 0;

  const loadWorld = async (world: WorldState, onProgress?: (p: LoadProgress) => void): Promise<void> => {
    clearWorld();
    viewQuarter = 0;
    viewYaw = ISO_YAW_BASE;
    yawGoal = ISO_YAW_BASE;
    const token = ++loadToken;
    const report = (step: string, fraction: number): void => onProgress?.({ step, fraction });
    const stale = (): boolean => token !== loadToken || !lib;
    const m = world.missionDef;
    activeMission = m;
    mapWidth = m.mapWidth;
    mapDepth = m.mapDepth;
    const anisotropy = renderer?.capabilities.getMaxAnisotropy() ?? 4;
    lib = createMaterialLibrary(Math.min(8, anisotropy));
    spriteFactory = createCharacterSpriteFactory(lib);
    const preset = PRESETS[m.weather] ?? PRESETS.clear_night!;
    const snowy = m.weather === 'arctic_snow';

    report('Calibrating light meters', 0.05);
    await nextFrame();
    if (stale()) return;
    scene.background = new THREE.Color(preset.background);
    const fogShift = ISO_DIST - ISO_FOG_BASELINE;
    scene.fog = new THREE.Fog(
      preset.fog,
      ISO_FOG_BASELINE * (snowy ? 2.1 : 1.15) + fogShift,
      ISO_FOG_BASELINE * (snowy ? 4.6 : 3.4) + fogShift,
    );
    if (renderer) renderer.toneMappingExposure = preset.exposure * (m.art?.exposure ?? 1);
    pipeline.setGrade(preset.grade);
    hemi = new THREE.HemisphereLight(preset.hemiSky, preset.hemiGround, preset.hemi);
    sun = new THREE.DirectionalLight(preset.sun, preset.sunIntensity);
    sunDir.set(...preset.sunDir).normalize();
    sun.castShadow = quality !== 'low';
    const shadowRes = quality === 'high' ? 4096 : 2048;
    sun.shadow.mapSize.set(shadowRes, shadowRes);
    shadowExtent = -1;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 200;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.04;
    scene.add(hemi, sun, sun.target);

    report('Painting the terrain', 0.15);
    await nextFrame();
    if (stale()) return;
    const terrainMaps = bakeTerrainMaps(world, quality);
    const groundMat = createTerrainMaterial(lib, terrainMaps, m.weather, anisotropy);

    // Build ONE continuous sculpted terrain mesh spanning [-WORLD_MARGIN .. map+WORLD_MARGIN].
    // Playable ground is finer than the old 1.2 m lattice; the scenic surround stays coarse.
    const groundStep = quality === 'low' ? 1.2 : 0.8;
    const buildAxis = (len: number, margin: number): number[] => {
      const coords: number[] = [];
      for (let v = -margin; v < -6; v += 4) coords.push(v);
      for (let v = -6; v <= len + 6; v += groundStep) coords.push(Number(v.toFixed(2)));
      for (let v = len + 10; v < len + margin; v += 4) coords.push(v);
      coords.push(len + margin);
      return coords;
    };
    const xs = buildAxis(mapWidth, WORLD_MARGIN);
    const zs = buildAxis(mapDepth, WORLD_MARGIN);
    const nx = xs.length;
    const nz = zs.length;
    const positions = new Float32Array(nx * nz * 3);
    const uvs = new Float32Array(nx * nz * 2);
    const indices = new Uint32Array((nx - 1) * (nz - 1) * 6);
    for (let r = 0; r < nz; r++) {
      const wz = zs[r]!;
      for (let c = 0; c < nx; c++) {
        const wx = xs[c]!;
        const i = r * nx + c;
        const h = sampleTerrainHeight(m, wx, wz, 'ground');
        positions[i * 3] = wx;
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = wz;
        uvs[i * 2] = (wx + WORLD_MARGIN) / (mapWidth + WORLD_MARGIN * 2);
        uvs[i * 2 + 1] = (wz + WORLD_MARGIN) / (mapDepth + WORLD_MARGIN * 2);
      }
    }
    let idx = 0;
    for (let r = 0; r < nz - 1; r++) {
      for (let c = 0; c < nx - 1; c++) {
        const a = r * nx + c;
        const b = a + 1;
        const d = a + nx;
        const e = d + 1;
        // Alternate the diagonal. One direction across the whole meadow reads as a diamond grid in the iso view.
        if (((r + c) & 1) === 0) {
          indices[idx++] = a;
          indices[idx++] = d;
          indices[idx++] = b;
          indices[idx++] = b;
          indices[idx++] = d;
          indices[idx++] = e;
        } else {
          indices[idx++] = a;
          indices[idx++] = d;
          indices[idx++] = e;
          indices[idx++] = a;
          indices[idx++] = e;
          indices[idx++] = b;
        }
      }
    }
    const groundGeo = new THREE.BufferGeometry();
    groundGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    groundGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    groundGeo.setIndex(new THREE.BufferAttribute(indices, 1));
    groundGeo.computeVertexNormals();
    lib.track(groundGeo);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    worldRoot.add(ground);

    report('Raising buildings and walls', 0.45);
    await nextFrame();
    if (stale()) return;
    env = buildEnvironment(lib, world);
    worldRoot.add(env.root);
    env.root.traverse((o) => {
      if (o instanceof THREE.Mesh && o.castShadow && quality === 'low') o.castShadow = false;
      if (o instanceof THREE.Mesh && o.userData.water && scene.fog instanceof THREE.Fog) {
        const uniforms = (o.material as THREE.ShaderMaterial).uniforms;
        uniforms.uFogColor!.value.copy(scene.fog.color);
        uniforms.uFogNear!.value = scene.fog.near;
        uniforms.uFogFar!.value = scene.fog.far;
      }
    });

    report('Wiring lamps and searchlights', 0.7);
    await nextFrame();
    if (stale()) return;
    for (const l of world.lights) {
      if (l.isSearchlight) continue;
      const building = m.buildings.find(
        (b) => b.style !== 'watchtower' && l.pos.x > b.x && l.pos.x < b.x + b.w && l.pos.z > b.z && l.pos.z < b.z + b.d,
      );
      lampSources.push({
        id: l.id,
        x: l.pos.x,
        y: l.pos.y + sampleTerrainHeight(m, l.pos.x, l.pos.z, 'actor'),
        z: l.pos.z,
        color: l.color,
        buildingId: building?.id ?? null,
        baseIntensity: l.intensity * preset.pointScale,
        distance: building ? Math.min(9, l.radius) : l.radius * 1.7,
      });
    }
    // A fixed handful of real lights is handed to the lamps nearest the view; the shader never recompiles
    const poolSize = Math.min(LAMP_POOL_SIZE, lampSources.length);
    for (let i = 0; i < poolSize; i++) {
      const pl = new THREE.PointLight('#ffffff', 0, 10, 1.6);
      scene.add(pl);
      lampPool.push(pl);
    }

    report('Deploying operatives and patrols', 0.82);
    await nextFrame();
    if (stale()) return;
    for (const op of world.operatives) {
      const profile = getOperativeProfile(op.role);
      const rig = createHumanoidRig(getOperativeLook(op.role, snowy), { silhouetteColor: profile.accentColor });
      const disguiseFaction = m.disguiseFactions[0] ?? 'warsaw_pact';
      const disguiseRig =
        op.role === 'spy'
          ? createHumanoidRig(getEnemyLook('regular_guard', disguiseFaction), { silhouetteColor: profile.accentColor })
          : null;
      const main = spriteFactory?.create(sheetForOperative(op.role), { silhouetteColor: profile.accentColor }) ?? null;
      const disguise = disguiseRig
        ? (spriteFactory?.create(sheetForEnemy('regular_guard', disguiseFaction).sheet, { silhouetteColor: profile.accentColor }) ?? null)
        : null;
      operatives.set(op.id, makeCharacterVisual(rig, disguiseRig, profile.accentColor, false, true, { main, disguise, seed: hashId(op.id) }));
    }
    for (const en of world.enemies) {
      ensureEnemyVisual(en);
    }

    report('Weather and atmosphere', 0.92);
    await nextFrame();
    if (stale()) return;
    buildWeather(world);
    viewMode = 'auto';
    const lead = world.operatives.find((o) => o.selected && o.alive) ?? world.operatives[0];
    cameraGoal.set(lead?.pos.x ?? m.insertionPoint.pos.x, 0, lead?.pos.z ?? m.insertionPoint.pos.z);
    clampCameraGoal();
    cameraTarget.copy(cameraGoal);
    updateCamera(1);
    report('Ready', 1);
  };

  const ensureEnemyVisual = (en: EnemyState): CharacterVisual => {
    let v = enemies.get(en.id);
    if (!v) {
      const rig = createHumanoidRig(getEnemyLook(en.archetype, en.faction, hashId(en.id)), { withDog: en.hasDog });
      const { sheet, tint } = sheetForEnemy(en.archetype, en.faction);
      const main = spriteFactory?.create(sheet, { tint }) ?? null;
      const dog = en.hasDog && main ? (spriteFactory?.create('dog') ?? null) : null;
      v = makeCharacterVisual(rig, null, null, true, false, { main, dog, seed: hashId(en.id) });
      enemies.set(en.id, v);
    }
    return v;
  };

  const buildWeather = (world: WorldState): void => {
    const m = world.missionDef;
    if (m.weather === 'arctic_snow') {
      // Orthographic pixel targets treat point size as framebuffer pixels. A size of
      // several pixels becomes a blob once the low-res buffer is scaled up, so flakes
      // stay at about two art-pixels and live in a volume around the camera.
      const count = quality === 'low' ? 260 : 520;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 48;
        positions[i * 3 + 1] = Math.random() * 16;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 48;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        map: flakeTex,
        color: '#eef3f8',
        size: pipeline.isActive() ? 1.7 : 2.6 * Math.min(2, window.devicePixelRatio || 1),
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });
      snowPoints = new THREE.Points(geo, mat);
      snowPoints.frustumCulled = false;
      weatherRoot.add(snowPoints);
    }
    const mistCount =
      m.weather === 'lagoon_night' ? 16 : m.weather === 'harbour_mist' ? 8 : m.weather === 'overcast_day' ? 10 : m.weather === 'desert_night' ? 7 : m.weather === 'clear_night' ? 5 : 0;
    const mistColor =
      m.weather === 'lagoon_night' ? '#6a7c86' : m.weather === 'desert_night' ? '#c4a070' : m.weather === 'overcast_day' ? '#d7dbe0' : m.weather === 'clear_night' ? '#9fb3c8' : '#d5e4e2';
    const mistOpacity = m.weather === 'lagoon_night' ? 0.065 : m.weather === 'desert_night' ? 0.08 : m.weather === 'overcast_day' ? 0.16 : m.weather === 'harbour_mist' ? 0.14 : 0.1;
    const mistLift = m.weather === 'lagoon_night' ? 2.2 : m.weather === 'desert_night' ? 4 : 9;
    for (let i = 0; i < mistCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        depthWrite: false,
        opacity: mistOpacity,
        color: mistColor,
      });
      const s = new THREE.Sprite(mat);
      const size = 11 + Math.random() * 8;
      s.scale.set(size, size * (m.weather === 'lagoon_night' ? 0.45 : 0.28), 1);
      s.position.set(Math.random() * mapWidth, mistLift + Math.random() * 6, Math.random() * mapDepth);
      s.renderOrder = 15;
      weatherRoot.add(s);
      mistSprites.push({ sprite: s, speed: 0.3 + Math.random() * 0.5, baseOpacity: mat.opacity });
    }
  };

  const findBuildingAt = (x: number, z: number): BuildingVisual | null => {
    if (!env) return null;
    for (const b of env.buildings) {
      if (!b.hasWalls) continue;
      const d = b.def;
      if (x > d.x + 0.2 && x < d.x + d.w - 0.2 && z > d.z + 0.2 && z < d.z + d.d - 0.2) return b;
    }
    return null;
  };

  const updateBuildingStates = (world: WorldState): void => {
    if (!env) return;
    const occupancy = new Map<string, FloorId>();
    for (const op of world.operatives) {
      if (!op.alive || op.extracted) continue;
      const b = findBuildingAt(op.pos.x, op.pos.z);
      if (!b) continue;
      const prev = occupancy.get(b.def.id);
      occupancy.set(b.def.id, prev === undefined ? op.floor : (Math.max(prev, op.floor) as FloorId));
    }
    for (const b of env.buildings) {
      if (!b.hasWalls) continue;
      let state: BuildingViewState = 'exterior';
      if (viewMode === 0) {
        state = 'ground';
      } else if (viewMode === 1) {
        state = b.hasUpperInterior ? 'upper' : 'exterior';
      } else {
        const occ = occupancy.get(b.def.id);
        const memo = buildingInsideTimers.get(b.def.id);
        if (occ !== undefined) {
          buildingInsideTimers.set(b.def.id, { floor: occ, until: time + 0.8 });
        }
        const effective = occ ?? (memo && memo.until > time ? memo.floor : undefined);
        if (effective !== undefined) {
          state = effective >= 1 ? (b.hasUpperInterior ? 'upper' : 'exterior') : 'ground';
        }
      }
      if (b.state !== state || !b.def) applyBuildingViewState(b, state);
    }
  };

  const isEntityShown = (floor: FloorId, x: number, z: number): boolean => {
    const b = findBuildingAt(x, z);
    if (!b) return true;
    if (b.state === 'ground' && floor >= 1) return false;
    return true;
  };

  const isEntityConcealed = (world: WorldState, floor: FloorId, x: number, z: number): boolean => {
    const b = findBuildingAt(x, z);
    if (!b) return false;
    if (b.state === 'exterior') {
      const zone = world.floorZones.find(
        (zz) => zz.buildingId === b.def.id && zz.floor === floor && zz.surface === 'interior',
      );
      return Boolean(zone) || (floor === 0 && b.hasRoofDeck);
    }
    if (b.state === 'upper' && floor === 0) return true;
    return false;
  };

  const surfaceY = (x: number, z: number, floor: FloorId): number =>
    floorToY(floor) + (activeMission ? sampleTerrainHeight(activeMission, x, z, 'actor') : 0);

  /** Draw the body part-way up the ladder or stair while the sim is still on the lower floor. */
  const liftClimb = (
    v: CharacterVisual,
    pos: Vec3,
    floor: FloorId,
    climbTimer: number,
    path: { x: number; z: number; floor: FloorId }[],
    pathIndex: number,
  ): void => {
    if (climbTimer <= 0 || pathIndex >= path.length) return;
    const wp = path[pathIndex];
    if (!wp || wp.floor === floor) return;
    const prog = 1 - Math.min(1, climbTimer / CLIMB_HOLD_SEC);
    const y0 = surfaceY(pos.x, pos.z, floor);
    const y1 = surfaceY(wp.x, wp.z, wp.floor);
    v.pos.x = pos.x + (wp.x - pos.x) * prog;
    v.pos.z = pos.z + (wp.z - pos.z) * prog;
    v.pos.y = y0 + (y1 - y0) * prog;
  };

  const smoothFollow = (v: CharacterVisual, target: Vec3, floor: FloorId, facing: number, dt: number): void => {
    const ty = surfaceY(target.x, target.z, floor);
    if (!v.initialized || (v.pos.x - target.x) ** 2 + (v.pos.z - target.z) ** 2 > 12.25) {
      v.pos.set(target.x, ty, target.z);
      v.facing = facing;
      v.initialized = true;
    } else {
      const k = 1 - Math.exp(-dt * 36);
      v.pos.x += (target.x - v.pos.x) * k;
      v.pos.z += (target.z - v.pos.z) * k;
      v.pos.y += (ty - v.pos.y) * Math.min(1, dt * 18);
      let d = facing - v.facing;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      v.facing += d * Math.min(1, dt * 24);
    }
  };

  const FALL_SEC = 0.46;

  /** 0 while standing, then 0–1 the moment a living body drops. Corpses already down at the start stay put. */
  const collapseAmount = (v: CharacterVisual, down: string): number => {
    if (v.downState === undefined) {
      v.downState = down;
      return 0;
    }
    if (v.downState === 'none' && down !== 'none') v.fallUntil = time + FALL_SEC;
    v.downState = down;
    const left = (v.fallUntil ?? 0) - time;
    return left > 0 ? 1 - left / FALL_SEC : 0;
  };

  const spriteFacing = (facing: number): number => {
    if (!pipeline.isActive()) return facing;
    const step = (Math.PI * 2) / SPRITE_HEADINGS;
    return Math.round(facing / step) * step;
  };

  const stepPose = (v: CharacterVisual, rig: HumanoidRig, input: Parameters<typeof applyHumanoidPose>[1], dt: number): void => {
    if (!pipeline.isActive()) {
      applyHumanoidPose(rig, input, dt);
      return;
    }
    v.animAccum += dt;
    if (v.animAccum < SPRITE_ANIM_STEP) return;
    applyHumanoidPose(rig, input, v.animAccum);
    v.animAccum = 0;
  };

  // A pivot barely advances the walk cycle. Hold the stride across the frames between sim ticks.
  const isStriding = (v: CharacterVisual, cycle: number): boolean => {
    const prev = v.stepCycle;
    v.stepCycle = cycle;
    if (prev !== undefined && Math.abs(cycle - prev) > 0.006) v.movingUntil = time + 0.09;
    return (v.movingUntil ?? 0) > time;
  };

  const syncOperative = (op: OperativeState, v: CharacterVisual, dt: number): void => {
    const disguised = Boolean(op.disguise && !op.disguise.compromised);
    const active = disguised && v.disguiseRig ? v.disguiseRig : v.rig;
    const inactive = active === v.rig ? v.disguiseRig : v.rig;
    if (inactive) inactive.root.visible = false;
    const driving = Boolean(op.drivingVehicleId);
    const shown = !op.extracted && isEntityShown(op.floor, op.pos.x, op.pos.z);
    active.root.visible = shown && !driving;
    smoothFollow(v, op.pos, op.floor, op.facing, dt);
    liftClimb(v, op.pos, op.floor, op.climbTimer, op.path, op.pathIndex);
    active.root.position.copy(v.pos);
    if (op.aboardBoatId) active.root.position.y += 0.34;
    else if (op.inWater && op.divingKitEquipped) active.root.position.y -= 1.2;
    else if (op.inWater) active.root.position.y -= 0.95;
    active.root.rotation.y = -spriteFacing(v.facing);
    const climbing = op.climbTimer > 0;
    const handling = handlingPose(op);
    const throwing = op.activeAction?.abilityId === 'throw_lure' || op.activeAction?.abilityId === 'deploy_smoke';
    if (throwing) v.tossFollow = 0.24;
    else if ((v.tossFollow ?? 0) > 0) v.tossFollow = Math.max(0, (v.tossFollow ?? 0) - dt);
    const toss = throwing
      ? Math.min(1, op.activeAction!.elapsed / Math.max(0.05, op.activeAction!.duration))
      : (v.tossFollow ?? 0) > 0 ? 1 : 0;
    const kneeling = toss === 0 && (op.activeAction?.bodyOrder ? handling.bend > 0.65 : Boolean(op.activeAction));
    const moving = (climbing || (op.pathIndex < op.path.length && !op.activeAction)) && isStriding(v, op.walkCycle);
    const down: 'none' | 'dead' = op.alive ? 'none' : 'dead';
    const fallRaw = collapseAmount(v, down);
    const collapsing = fallRaw > 0 && fallRaw < 0.84;
    const aiming =
      op.fireCooldown > 0.05 ||
      Boolean(op.overwatch) ||
      op.pendingCommand?.type === 'fire_at' ||
      (gunDrawn && op.selected && !moving && !op.carryingBodyId);
    const sprite = disguised && v.disguiseSprite ? v.disguiseSprite : v.sprite;
    const otherSprite = sprite === v.sprite ? v.disguiseSprite : v.sprite;
    if (otherSprite) otherSprite.root.visible = false;
    if (sprite) {
      sprite.root.visible = shown && !driving;
      sprite.root.position.copy(active.root.position);
      if (toss > 0) {
        const cock = toss < 0.58 ? toss / 0.58 : Math.max(0, 1 - (toss - 0.58) / 0.42);
        const release = toss <= 0.58 ? 0 : (toss - 0.58) / 0.42;
        const lunge = release * 0.9 - cock * 0.45;
        sprite.root.position.x += Math.cos(v.facing) * lunge;
        sprite.root.position.z += Math.sin(v.facing) * lunge;
        sprite.root.position.y += release * 0.12 - cock * 0.16;
      }
      sprite.update({
        pose: collapsing ? 'idle' : !op.alive ? 'dead' : kneeling ? 'kneel' : op.stance === 'prone' && !op.activeAction ? 'prone' : climbing ? 'walk' : aiming ? 'aim' : moving ? 'walk' : 'idle',
        bend: handling.bend,
        load: handling.load,
        toss,
        fall: collapsing ? fallRaw / 0.84 : 0,
        facing: v.facing,
        phase: op.walkCycle,
        moving,
        running: moving && op.moveMode === 'run' && op.stance !== 'prone',
        seed: v.seed,
      });
      sprite.setSilhouetteVisible(shown && op.alive);
    }
    stepPose(
      v,
      active,
      {
        moving,
        running: op.moveMode === 'run',
        prone: op.stance === 'prone',
        phase: op.walkCycle,
        aiming,
        working: kneeling,
        carrying: Boolean(op.carryingBodyId),
        down,
        lookAround: 0,
        recoil: op.fireCooldown > 0 ? op.fireCooldown / Math.max(0.1, op.weapon.fireInterval) : 0,
        time,
      },
      dt,
    );
    setSilhouettesVisible(active, shown && op.alive);
    if (v.ring) {
      v.ring.visible = shown && op.alive && op.selected;
      v.ring.position.set(v.pos.x, v.pos.y + 0.06, v.pos.z);
      v.ring.rotation.y = viewYaw;
      const ringReach = driving ? 2.8 : op.stance === 'prone' ? 1.27 : 1;
      v.ring.scale.set(ringReach, 1, ringReach * 0.86);
    }
    if (v.tag) {
      let text = '';
      let progress: number | null = null;
      let color = '#3f7a46';
      if (op.alive && op.activeAction) {
        text = op.activeAction.label;
        progress = op.activeAction.elapsed / Math.max(0.05, op.activeAction.duration);
        color = op.activeAction.bodyOrder ? '#9c7336' : '#2f6fa0';
      } else if (op.alive && op.drivingVehicleId) {
        text = 'Driving';
        color = '#c4a36a';
      } else if (op.alive && op.climbTimer > 0) {
        text = 'Climbing';
        progress = 1 - op.climbTimer / CLIMB_HOLD_SEC;
        color = '#2f6fa0';
      } else if (op.alive && op.overwatch) {
        text = 'Overwatch';
        color = '#a08a2f';
      } else if (op.alive && op.reloadingTimer > 0) {
        text = 'Reloading';
        progress = 1 - op.reloadingTimer / Math.max(0.1, op.weapon.reloadDuration);
        color = '#7a6a3a';
      } else if (op.alive && op.disguise?.compromised) {
        text = 'Cover blown';
        color = '#a03a2f';
      }
      drawTag(v.tag, shown ? text : '', color, progress);
      v.tag.sprite.position.set(v.pos.x, v.pos.y + (op.activeAction?.bodyOrder || op.carryingBodyId ? 2.65 : 2.32), v.pos.z);
    }
  };

  const enemyStatus = (en: EnemyState): { kind: StatusIconKind; progress: number } => {
    if (en.bodyState === 'dead') return { kind: en.id === hoverId ? 'dead' : 'none', progress: 0 };
    if (en.bodyState === 'unconscious') {
      if (en.restrained) return { kind: 'tied', progress: 0 };
      const max = en.takedownMethod === 'sedative' ? 195 : 75;
      return { kind: 'ko', progress: Math.max(0, en.recoveryTimer) / max };
    }
    if (en.radioChannelTimer > 0) return { kind: 'radio', progress: en.radioChannelTimer / 2.8 };
    if (en.alertState === 'combat') return { kind: 'combat', progress: 0 };
    if (en.alertState === 'searching') return { kind: 'searching', progress: 0 };
    if (en.alertState === 'investigating') return { kind: 'investigating', progress: 0 };
    if (en.alertState === 'suspicious') return { kind: 'suspicious', progress: en.suspicion / 100 };
    if (en.distractedTimer > 0) return { kind: 'diverted', progress: 0 };
    if (en.suppressedTimer > 0) return { kind: 'suppressed', progress: 0 };
    return { kind: 'none', progress: 0 };
  };

  const syncEnemy = (world: WorldState, en: EnemyState, v: CharacterVisual, dt: number): void => {
    const rig = v.rig;
    const carrier = en.bodyState === 'alive' ? null : world.operatives.find((peer) => peer.alive && !peer.extracted && (
      peer.id === en.carriedByOperativeId || (peer.activeAction?.bodyOrder?.type === 'carry_body' && peer.activeAction.targetEntityId === en.id)
    ));
    const handling = carrier ? handlingPose(carrier) : null;
    const lifting = Boolean(handling && handling.load > 0.01);
    const hidden = Boolean(en.hiddenInId);
    const shown = !hidden && isEntityShown(en.floor, en.pos.x, en.pos.z) && (!carrier || isEntityShown(carrier.floor, carrier.pos.x, carrier.pos.z));
    rig.root.visible = shown;
    if (v.sprite) v.sprite.root.visible = shown;
    if (v.dogSprite) v.dogSprite.root.visible = shown && en.bodyState === 'alive';
    if (!shown) {
      if (v.status) v.status.sprite.visible = false;
      return;
    }
    if (carrier && handling) {
      const cv = operatives.get(carrier.id);
      const shoulder = cv?.pos ?? carrier.pos;
      const ground = carrier.activeAction?.targetPos ?? carrier.pos;
      const { load, bend } = handling;
      const gather = THREE.MathUtils.smoothstep(load, 0, 0.86);
      const sway = Math.sin(carrier.walkCycle * 2);
      const bounce = sway * sway * (carrier.moveMode === 'run' ? 0.095 : 0.056);
      const reach = (1 - load) * load;
      const facing = cv?.facing ?? carrier.facing;
      // Carrier's right, in the ground plane. The painted card ignores rig yaw, so the offset is what reads.
      const rightX = Math.cos(facing + Math.PI / 2);
      const rightZ = Math.sin(facing + Math.PI / 2);
      const shoulderShift = 0.38 * load;
      v.facing = facing;
      const groundY = surfaceY(ground.x, ground.z, carrier.floor);
      // A linear blend keeps the lying sprite's lower edge on the pavement until late in the hoist.
      const rise = Math.pow(THREE.MathUtils.clamp(load, 0, 1), 0.45);
      rig.root.position.set(
        THREE.MathUtils.lerp(ground.x, shoulder.x, gather) + load * sway * 0.031 + rightX * shoulderShift,
        THREE.MathUtils.lerp(groundY, shoulder.y + 1.15 + bounce, rise) + reach * 0.32 - bend * load * 0.35,
        THREE.MathUtils.lerp(ground.z, shoulder.z, gather) - load * sway * 0.031 + rightZ * shoulderShift,
      );
      rig.root.rotation.set(0, -facing + Math.PI / 2, 0);
      v.pos.copy(rig.root.position);
      v.initialized = false;
    } else {
      smoothFollow(v, en.pos, en.floor, en.facing, dt);
      liftClimb(v, en.pos, en.floor, en.climbTimer, en.path, en.pathIndex);
      rig.root.position.copy(v.pos);
      rig.root.rotation.set(0, -spriteFacing(v.facing), 0);
    }
    const down =
      en.bodyState === 'dead' ? 'dead' : en.bodyState === 'unconscious' ? (en.restrained ? 'restrained' : 'unconscious') : 'none';
    const fallRaw = collapseAmount(v, down);
    const collapsing = !lifting && fallRaw > 0 && fallRaw < 0.84;
    const searching = en.alertState === 'searching' || en.alertState === 'investigating' || en.alertState === 'suspicious';
    const moving = en.pathIndex < en.path.length && en.bodyState === 'alive' && isStriding(v, en.walkCycle);
    const aiming = en.alertState === 'combat' && Boolean(en.combatTargetId);
    if (v.sprite) {
      if (v.seenHp === undefined) v.seenHp = en.hp;
      if (en.hp < v.seenHp) {
        v.hitUntil = time + 0.5;
        v.seenHp = en.hp;
      }
      v.sprite.root.position.copy(v.pos);
      const flinch = en.bodyState === 'alive' ? Math.max(0, (v.hitUntil ?? 0) - time) / 0.5 : 0;
      if (flinch > 0) {
        const kick = flinch * 0.85;
        v.sprite.root.position.x -= Math.cos(en.facing) * kick;
        v.sprite.root.position.z -= Math.sin(en.facing) * kick;
      }
      v.sprite.update({
        pose: collapsing ? 'idle' : lifting ? 'carried' : down === 'dead' ? 'dead' : down !== 'none' ? 'ko' : en.climbTimer > 0 ? 'walk' : aiming ? 'aim' : moving ? 'walk' : 'idle',
        facing: v.facing,
        phase: carrier?.walkCycle ?? en.walkCycle,
        load: handling?.load,
        fall: collapsing ? fallRaw / 0.84 : 0,
        moving,
        running: moving && (en.alertState === 'combat' || en.alertState === 'searching'),
        seed: v.seed,
      });
      const scale = (1 - (handling?.stow ?? 0)) * (1 - (handling?.load ?? 0) * 0.14);
      v.sprite.root.scale.set(scale * (1 + flinch * 0.16), scale * (1 - flinch * 0.1), scale);
    }
    if (v.dogSprite && rig.dog) {
      rig.dog.root.getWorldPosition(dogPos);
      v.dogSprite.root.position.set(dogPos.x, v.pos.y, dogPos.z);
      v.dogSprite.update({ pose: down !== 'none' ? 'prone' : moving ? 'walk' : 'idle', facing: v.facing, phase: en.walkCycle * 1.4, moving, seed: v.seed });
    }
    stepPose(
      v,
      rig,
      {
        moving,
        running: en.alertState === 'combat' || en.alertState === 'searching',
        prone: false,
        phase: en.walkCycle,
        aiming,
        working: false,
        carrying: false,
        down,
        lookAround: searching ? Math.sin(time * 1.6 + hashId(en.id)) * 0.7 : Math.sin(time * 0.4 + hashId(en.id)) * 0.25,
        recoil: en.fireCooldown > 0 ? en.fireCooldown / Math.max(0.1, en.weapon.fireInterval) : 0,
        time,
      },
      dt,
    );
    if (v.status) {
      const concealed = isEntityConcealed(world, en.floor, en.pos.x, en.pos.z);
      const st = concealed || carrier ? { kind: 'none' as StatusIconKind, progress: 0 } : enemyStatus(en);
      drawStatusIcon(v.status, st.kind, st.progress);
      v.status.sprite.position.set(v.pos.x, v.pos.y + (en.bodyState === 'alive' ? 2.1 : 0.6), v.pos.z);
    }
  };

  const syncCones = (world: WorldState): void => {
    const activeIds = new Set<string>();
    const aspect = container ? container.clientWidth / Math.max(1, container.clientHeight) : 1.6;
    const viewReach = Math.hypot(frustumHalfHeight * aspect, frustumHalfHeight) + 8;
    for (const en of world.enemies) {
      if (en.bodyState !== 'alive' || en.archetype === 'civilian') continue;
      const emphasis = en.id === examinedId ? 1.18 : en.id === hoverId ? 1.02 : showVisionCones ? 0.54 : 0;
      if (emphasis <= 0) continue;
      const dx = en.pos.x - cameraTarget.x;
      const dz = en.pos.z - cameraTarget.z;
      const coneReach = viewReach + en.visionRange;
      if (en.id !== examinedId && en.id !== hoverId && dx * dx + dz * dz > coneReach * coneReach) continue;
      if (!isEntityShown(en.floor, en.pos.x, en.pos.z)) continue;
      if (isEntityConcealed(world, en.floor, en.pos.x, en.pos.z)) continue;
      activeIds.add(en.id);
      let cone = cones.get(en.id);
      if (!cone) {
        cone = createVisionCone();
        setConeStipple(cone, pixelArt !== 'off');
        overlayRoot.add(cone.mesh, cone.outline);
        cones.set(en.id, cone);
      }
      cone.mesh.visible = true;
      cone.outline.visible = true;
      updateVisionCone(cone, world, en, emphasis);
    }
    cones.forEach((c, id) => {
      if (!activeIds.has(id)) {
        c.mesh.visible = false;
        c.outline.visible = false;
      }
    });
  };

  const syncEffects = (world: WorldState, dt: number): void => {
    cameraTrauma = Math.max(0, cameraTrauma - dt * TRAUMA_DECAY);
    const liveKickIds = new Set<string>();
    const isFresh = (ttl: number, maxTtl: number): boolean => maxTtl - ttl <= Math.max(dt, SIM_FIXED_DT) + 1e-3;
    const addTrauma = (id: string, amount: number): void => {
      if (kickedIds.has(id)) return;
      kickedIds.add(id);
      cameraTrauma = Math.min(1, cameraTrauma + amount);
    };
    // Full brightness for most of the short life, then a short tail. Not a linear fade to nothing.
    const streakOpacity = (life: number): number => Math.pow(Math.min(1, life / 0.32), 0.55);

    evidencePool.reset();
    for (const ev of world.evidence) {
      if (ev.cleaned || ev.type === 'cut_fence') continue;
      if (!isEntityShown(ev.floor, ev.pos.x, ev.pos.z)) continue;
      const m = evidencePool.take();
      const h = hashId(ev.id);
      m.material = ev.type === 'footprint' ? footMat : ev.type === 'blood' ? bloodMat : scorchMat;
      const size = ev.type === 'footprint' ? 0.55 : ev.type === 'blood' ? 1.85 : 1.8;
      m.scale.set(size, size, 1);
      m.position.set(ev.pos.x, surfaceY(ev.pos.x, ev.pos.z, ev.floor) + 0.06, ev.pos.z);
      m.rotation.set(-Math.PI / 2, 0, (h % 628) / 100);
    }
    evidencePool.finish();

    tracerPool.reset();
    flashPool.reset();
    for (const p of world.projectiles) {
      liveKickIds.add(p.id);
      if (isFresh(p.ttl, p.maxTtl)) {
        addTrauma(p.id, TRAUMA_SHOT);
        if (p.hit) addTrauma(`${p.id}:hit`, TRAUMA_HIT);
      }
      const from = new THREE.Vector3(p.from.x, p.from.y, p.from.z);
      const to = new THREE.Vector3(p.to.x, p.to.y, p.to.z);
      const len = from.distanceTo(to);
      const life = p.maxTtl > 0 ? Math.max(0, p.ttl / p.maxTtl) : 0;
      // A short round travels the shot. The old full-length box read as a laser.
      const travel = 1 - life;
      const span = Math.min(1.8, Math.max(0.55, len * 0.16));
      const headT = Math.min(1, travel);
      const tailT = Math.max(0, headT - span / Math.max(len, 0.25));
      const head = from.clone().lerp(to, headT);
      const tail = from.clone().lerp(to, tailT);
      const t = tracerPool.take();
      // lookAt ignores a stretched box and leaves the round pointing at the camera.
      t.scale.set(1, 1, 1);
      t.position.copy(tail).lerp(head, 0.5);
      t.lookAt(head);
      t.scale.set(0.14, 0.14, Math.max(0.35, head.distanceTo(tail)));
      const mat = t.material as THREE.MeshBasicMaterial;
      mat.color.set(p.color);
      mat.opacity = streakOpacity(life);
      if (life > 0.72) {
        const f = flashPool.take();
        f.position.copy(from);
        const suppressed = p.color.toLowerCase() === '#a7f3d0';
        f.scale.setScalar(suppressed ? 0.9 : 1.6);
        const muzzleMat = f.material as THREE.SpriteMaterial;
        muzzleMat.color.set('#fff6e0');
        muzzleMat.opacity = 1;
      }
      if (p.hit && life < 0.38) {
        const hitFlash = flashPool.take();
        hitFlash.position.copy(to);
        hitFlash.scale.setScalar(2.1);
        const hitMat = hitFlash.material as THREE.SpriteMaterial;
        hitMat.color.set('#ffb4a8');
        hitMat.opacity = streakOpacity(life);
      }
      // Spark where the round strikes a wall or the ground, once it arrives
      if (p.impact && life < 0.4) {
        const spark = flashPool.take();
        spark.position.copy(to);
        spark.scale.setScalar(0.55);
        const sparkMat = spark.material as THREE.SpriteMaterial;
        sparkMat.color.set('#ffe0a8');
        sparkMat.opacity = Math.min(1, life * 2);
      }
    }
    tracerPool.finish();
    flashPool.finish();

    fireballPool.reset();
    smokePool.reset();
    thrownPool.reset();
    ringPool.reset();
    for (const ex of world.explosions) {
      liveKickIds.add(ex.id);
      if (isFresh(ex.ttl, ex.maxTtl)) addTrauma(ex.id, TRAUMA_BLAST);
      const prog = 1 - ex.ttl / ex.maxTtl;
      for (let i = 0; i < 3; i++) {
        const f = fireballPool.take();
        const r = ex.radius * (0.35 + prog * 0.6) * (1 - i * 0.2);
        f.position.set(ex.pos.x + Math.sin(i * 2.1) * 0.6, ex.pos.y + 0.6 + prog * 2 + i * 0.4, ex.pos.z + Math.cos(i * 2.1) * 0.6);
        f.scale.setScalar(r * 2);
        (f.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - prog * 1.2);
      }
      const ring = ringPool.take();
      ring.position.set(ex.pos.x, surfaceY(ex.pos.x, ex.pos.z, 0) + 0.14, ex.pos.z);
      ring.scale.setScalar(ex.radius * (0.4 + prog * 1.6));
      const rm = ring.material as THREE.MeshBasicMaterial;
      rm.color.set('#ffd9a0');
      rm.opacity = (1 - prog) * 0.8;
      for (let i = 0; i < 4; i++) {
        const s = smokePool.take();
        s.position.set(ex.pos.x + Math.sin(i * 1.7) * 1.4 * prog, ex.pos.y + 1 + prog * 4 + i * 0.5, ex.pos.z + Math.cos(i * 1.7) * 1.4 * prog);
        s.scale.setScalar(2.5 + prog * 4);
        (s.material as THREE.SpriteMaterial).opacity = 0.5 * prog;
        (s.material as THREE.SpriteMaterial).color.set('#3a3632');
      }
    }
    for (const id of kickedIds) {
      const base = id.endsWith(':hit') ? id.slice(0, -4) : id;
      if (!liveKickIds.has(base)) kickedIds.delete(id);
    }
    fireballPool.finish();

    for (const sm of world.smokeClouds) {
      if (!isEntityShown(sm.floor, sm.pos.x, sm.pos.z)) continue;
      const fade = Math.min(1, sm.ttl / 3);
      for (let i = 0; i < 7; i++) {
        const s = smokePool.take();
        const a = i * 0.9 + time * 0.15;
        const r = i === 0 ? 0 : sm.radius * 0.55;
        s.position.set(sm.pos.x + Math.cos(a) * r, floorToY(sm.floor) + 1.0 + (i % 3) * 0.6, sm.pos.z + Math.sin(a) * r);
        s.scale.setScalar(sm.radius * 1.5);
        const mat = s.material as THREE.SpriteMaterial;
        mat.opacity = 0.42 * fade;
        mat.color.set('#cdd2d6');
        mat.rotation = a;
      }
    }
    for (const item of world.thrown) {
      const life = item.maxTtl > 0 ? Math.max(0, item.ttl / item.maxTtl) : 0;
      const travel = 1 - life;
      const x = item.from.x + (item.to.x - item.from.x) * travel;
      const z = item.from.z + (item.to.z - item.from.z) * travel;
      if (!isEntityShown(item.floor, x, z)) continue;
      const dist = Math.hypot(item.to.x - item.from.x, item.to.z - item.from.z);
      const ground = surfaceY(x, z, item.floor);
      const hand = surfaceY(item.from.x, item.from.z, item.floor) + 1.35;
      const land = surfaceY(item.to.x, item.to.z, item.floor) + 0.16;
      const arc = Math.sin(travel * Math.PI) * (1.15 + Math.min(2.4, dist * 0.09));
      const y = hand + (land - hand) * travel + arc;
      const g = thrownPool.take();
      g.position.set(x, ground, z);
      const lure = g.children[0] as THREE.Mesh;
      const canister = g.children[1] as THREE.Mesh;
      const shadow = g.children[2] as THREE.Mesh;
      lure.visible = item.kind === 'lure';
      canister.visible = item.kind === 'smoke';
      const body = item.kind === 'lure' ? lure : canister;
      body.position.set(0, y - ground, 0);
      body.rotation.set(travel * 11, travel * 3, travel * 7);
      shadow.scale.setScalar(0.85 + arc * 0.28);
      if (travel > 0.86) {
        const puff = smokePool.take();
        puff.position.set(item.to.x, land + 0.35, item.to.z);
        puff.scale.setScalar(item.kind === 'smoke' ? 1.6 : 0.7);
        const puffMat = puff.material as THREE.SpriteMaterial;
        puffMat.opacity = item.kind === 'smoke' ? 0.4 : 0.24;
        puffMat.color.set(item.kind === 'smoke' ? '#d5d8dc' : '#cbb892');
      }
    }
    thrownPool.finish();
    smokePool.finish();

    // Hearing distance, drawn at the real radius. One disc per operative for footsteps, so a run reads as one loud circle.
    noiseDiscPool.reset();
    const noiseShown = new Set<string>();
    for (let si = world.sounds.length - 1; si >= 0; si--) {
      const snd = world.sounds[si]!;
      if (snd.sourceSide !== 'player') continue;
      if (!isEntityShown(snd.floor, snd.pos.x, snd.pos.z)) continue;
      const foot = snd.category === 'footstep';
      const key = foot ? `${snd.sourceId}:foot` : snd.id;
      if (noiseShown.has(key)) continue;
      noiseShown.add(key);
      const age = 1 - snd.ttl / 1.2;
      const fade = Math.pow(Math.max(0, 1 - age), 1.15);
      const loudStep = foot && snd.intensity >= 0.7;
      const color = foot
        ? loudStep
          ? '#f2d33a'
          : '#c6ef9a'
        : snd.category === 'explosion'
          ? '#ff6a4a'
          : snd.category === 'distraction'
            ? '#7cc7ff'
            : snd.category === 'engine'
              ? '#e0b15a'
              : snd.category === 'impact'
                ? '#e8dcc0'
                : '#ffd27a';
      const radius = Math.max(0.45, snd.maxRadius);
      const y = surfaceY(snd.pos.x, snd.pos.z, snd.floor) + 0.08;
      const disc = noiseDiscPool.take();
      disc.position.set(snd.pos.x, y, snd.pos.z);
      disc.scale.setScalar(radius * 2);
      const dm = disc.material as THREE.MeshBasicMaterial;
      dm.color.set(color);
      dm.opacity = fade * (foot ? (loudStep ? 0.38 : 0.22) : 0.3);
      const ring = ringPool.take();
      ring.position.set(snd.pos.x, y + 0.03, snd.pos.z);
      ring.scale.setScalar(radius);
      const rm = ring.material as THREE.MeshBasicMaterial;
      rm.color.set(color);
      rm.opacity = fade * (foot && !loudStep ? 0.62 : 0.92);
    }
    noiseDiscPool.finish();
    // Weapon reach around each selected operative while the gun is drawn
    rangeRingPool.reset();
    if (gunDrawn) {
      for (const op of world.operatives) {
        if (!op.selected || !op.alive || op.extracted || !isEntityShown(op.floor, op.pos.x, op.pos.z)) continue;
        const ring = rangeRingPool.take();
        ring.position.set(op.pos.x, surfaceY(op.pos.x, op.pos.z, op.floor) + 0.1, op.pos.z);
        ring.scale.setScalar(op.weapon.range);
      }
    }
    rangeRingPool.finish();
    for (let i = moveRipples.length - 1; i >= 0; i--) {
      const rp = moveRipples[i]!;
      rp.ttl -= dt;
      if (rp.ttl <= 0) {
        moveRipples.splice(i, 1);
        continue;
      }
      const prog = 1 - rp.ttl / rp.maxTtl;
      const ring = ringPool.take();
      ring.position.set(rp.pos.x, surfaceY(rp.pos.x, rp.pos.z, rp.floor) + 0.12, rp.pos.z);
      ring.scale.setScalar(0.3 + prog * 0.9);
      const rm = ring.material as THREE.MeshBasicMaterial;
      rm.color.set(rp.color);
      rm.opacity = (1 - prog) * 0.95;
    }
    // Hover highlight ring
    if (hoverId) {
      const en = world.enemies.find((e) => e.id === hoverId);
      const it = world.interactables.find((x) => x.id === hoverId);
      const door = world.doors.find((d) => d.id === hoverId);
      const veh = world.vehicles.find((x) => x.id === hoverId);
      const target = en
        ? { x: en.pos.x, z: en.pos.z, floor: en.floor, r: 0.8, color: en.archetype === 'civilian' ? '#d8d0b8' : '#ff5a4a' }
        : it
          ? { x: it.pos.x, z: it.pos.z, floor: it.floor, r: Math.max(0.9, it.radius), color: '#f2d33a' }
          : door
            ? { x: door.x, z: door.z, floor: door.floor, r: 1.4, color: '#f2d33a' }
            : veh
              ? { x: veh.pos.x, z: veh.pos.z, floor: veh.floor, r: 2.6, color: '#f2d33a' }
              : null;
      if (target && isEntityShown(target.floor, target.x, target.z)) {
        const ring = ringPool.take();
        ring.position.set(target.x, surfaceY(target.x, target.z, target.floor) + 0.1, target.z);
        ring.scale.setScalar(target.r * (1 + Math.sin(time * 6) * 0.05));
        const rm = ring.material as THREE.MeshBasicMaterial;
        rm.color.set(target.color);
        rm.opacity = 0.9;
      }
    }
    // Sync-action staging markers
    if (world.syncPlan) {
      for (const slot of world.syncPlan.slots) {
        const op = world.operatives.find((o) => o.id === slot.operativeId);
        if (!op || !op.alive) continue;
        const ring = ringPool.take();
        ring.position.set(op.pos.x, surfaceY(op.pos.x, op.pos.z, op.floor) + 0.1, op.pos.z);
        ring.scale.setScalar(0.95 + Math.sin(time * 5) * 0.05);
        const rm = ring.material as THREE.MeshBasicMaterial;
        rm.color.set(slot.ready ? '#4ade80' : '#c084fc');
        rm.opacity = 0.95;
      }
    }
    // Destination crosses for selected operatives
    markerPool.reset();
    for (const op of world.operatives) {
      if (!op.alive || op.extracted || !op.selected || op.pathIndex >= op.path.length) continue;
      for (let index = op.pathIndex; index < op.path.length; index++) {
        const node = op.path[index]!;
        if (!node.waypoint || !isEntityShown(node.floor, node.x, node.z)) continue;
        const ring = ringPool.take();
        ring.position.set(node.x, surfaceY(node.x, node.z, node.floor) + 0.12, node.z);
        ring.scale.setScalar(0.39);
        const material = ring.material as THREE.MeshBasicMaterial;
        material.color.copy(node.pace === 'run' && op.stance !== 'prone' ? routeRun : routeWalk);
        material.opacity = 1;
      }
      const last = op.path[op.path.length - 1]!;
      if (!isEntityShown(last.floor, last.x, last.z)) continue;
      for (const rot of [Math.PI / 4, -Math.PI / 4]) {
        const m = markerPool.take();
        m.position.set(last.x, surfaceY(last.x, last.z, last.floor) + 0.1, last.z);
        m.scale.set(0.9, 0.03, 0.12);
        m.rotation.set(0, rot, 0);
        const mark = m.material as THREE.MeshBasicMaterial;
        mark.color.copy((last.pace ?? op.moveMode) === 'run' && op.stance !== 'prone' ? routeRun : routeWalk);
        mark.opacity = 0.85;
      }
    }
    if (routePreview && routePreview.nodes.length > 0) {
      const end = routePreview.nodes[routePreview.nodes.length - 1]!;
      if (isEntityShown(end.floor, end.x, end.z)) {
        const color = routePreview.run ? routeRun : routeWalk;
        const pulse = 1 + Math.sin(time * 7) * 0.08;
        for (const rot of [Math.PI / 4, -Math.PI / 4]) {
          const m = markerPool.take();
          m.position.set(end.x, surfaceY(end.x, end.z, end.floor) + 0.1, end.z);
          m.scale.set(0.78 * pulse, 0.03, 0.11);
          m.rotation.set(0, rot, 0);
          const mark = m.material as THREE.MeshBasicMaterial;
          mark.color.copy(color);
          mark.opacity = 0.95;
        }
      }
    }
    markerPool.finish();
    ringPool.finish();
  };

  const syncPaths = (world: WorldState): void => {
    routes.count = 0;
    for (const op of world.operatives) {
      if (!op.selected || !op.alive || op.extracted || op.pathIndex >= op.path.length) continue;
      const visual = operatives.get(op.id);
      let startX = visual?.pos.x ?? op.pos.x;
      let startZ = visual?.pos.z ?? op.pos.z;
      let floor = op.floor;
      for (let index = op.pathIndex; index < op.path.length; index++) {
        const node = op.path[index]!;
        const deltaX = node.x - startX;
        const deltaZ = node.z - startZ;
        const length = Math.hypot(deltaX, deltaZ);
        if (floor === node.floor && length > 0.3) {
          const color = (node.pace ?? op.moveMode) === 'run' && op.stance !== 'prone' ? routeRun : routeWalk;
          routeTransform.rotation.set(0, -Math.atan2(deltaZ, deltaX), 0);
          routeTransform.scale.set(Math.min(length * 0.55, 0.38), 0.035, 0.095);
          for (let distance = 0.38; distance < length - 0.1; distance += 0.78) {
            const east = node.x - deltaX * distance / length;
            const south = node.z - deltaZ * distance / length;
            if (!isEntityShown(floor, east, south)) continue;
            if (routes.count === routes.instanceMatrix.count) {
              const larger = createRoutes(routes.count * 2, routeMaterial);
              larger.count = routes.count;
              larger.instanceMatrix.array.set(routes.instanceMatrix.array);
              larger.setColorAt(0, routeWalk);
              larger.instanceColor!.array.set(routes.instanceColor!.array);
              overlayRoot.remove(routes);
              routes.dispose();
              routes = larger;
            }
            routeTransform.position.set(east, surfaceY(east, south, floor) + 0.12, south);
            routeTransform.updateMatrix();
            routes.setMatrixAt(routes.count, routeTransform.matrix);
            routes.setColorAt(routes.count, color);
            routes.count++;
          }
        }
        startX = node.x;
        startZ = node.z;
        floor = node.floor;
      }
    }
    routes.visible = routes.count > 0;
    if (routes.visible) {
      routes.instanceMatrix.needsUpdate = true;
      routes.instanceColor!.needsUpdate = true;
    }

    previewRoutes.count = 0;
    if (routePreview && routePreview.nodes.length > 0) {
      const op = world.operatives.find((item) => item.id === routePreview!.operativeId);
      const visual = op ? operatives.get(op.id) : undefined;
      let startX = routePreview.from?.x ?? visual?.pos.x ?? op?.pos.x ?? routePreview.nodes[0]!.x;
      let startZ = routePreview.from?.z ?? visual?.pos.z ?? op?.pos.z ?? routePreview.nodes[0]!.z;
      let floor = routePreview.from?.floor ?? op?.floor ?? routePreview.nodes[0]!.floor;
      const color = routePreview.run ? routeRun : routeWalk;
      const march = (time * 1.15) % 0.78;
      for (const node of routePreview.nodes) {
        const deltaX = node.x - startX;
        const deltaZ = node.z - startZ;
        const length = Math.hypot(deltaX, deltaZ);
        if (floor === node.floor && length > 0.3) {
          routeTransform.rotation.set(0, -Math.atan2(deltaZ, deltaX), 0);
          routeTransform.scale.set(Math.min(length * 0.55, 0.38), 0.035, 0.095);
          for (let distance = 0.28 + march; distance < length - 0.08; distance += 0.78) {
            const east = node.x - deltaX * distance / length;
            const south = node.z - deltaZ * distance / length;
            if (!isEntityShown(floor, east, south)) continue;
            if (previewRoutes.count === previewRoutes.instanceMatrix.count) {
              const larger = createRoutes(previewRoutes.count * 2, previewMaterial);
              larger.count = previewRoutes.count;
              larger.instanceMatrix.array.set(previewRoutes.instanceMatrix.array);
              larger.setColorAt(0, color);
              larger.instanceColor!.array.set(previewRoutes.instanceColor!.array);
              overlayRoot.remove(previewRoutes);
              previewRoutes.dispose();
              previewRoutes = larger;
            }
            routeTransform.position.set(east, surfaceY(east, south, floor) + 0.13, south);
            routeTransform.updateMatrix();
            previewRoutes.setMatrixAt(previewRoutes.count, routeTransform.matrix);
            previewRoutes.setColorAt(previewRoutes.count, color);
            previewRoutes.count++;
          }
        }
        startX = node.x;
        startZ = node.z;
        floor = node.floor;
      }
    }
    previewRoutes.visible = previewRoutes.count > 0;
    if (previewRoutes.visible) {
      previewRoutes.instanceMatrix.needsUpdate = true;
      previewRoutes.instanceColor!.needsUpdate = true;
    }
  };

  const syncHazardsAndDevices = (world: WorldState): void => {
    const liveHaz = new Set<string>();
    for (const h of world.hazards) {
      if (!h.active || !h.armed) continue;
      if (h.type !== 'mine' && h.type !== 'trap') continue;
      liveHaz.add(h.id);
      let m = hazardMeshes.get(h.id);
      if (!m) {
        const g = new THREE.Group();
        const metal = new THREE.MeshStandardMaterial({ color: h.type === 'mine' ? '#3d4430' : '#5a4a32', roughness: 0.6, metalness: 0.5 });
        const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 12), metal);
        disk.position.y = 0.05;
        g.add(disk);
        if (h.type === 'trap') {
          const jaws = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), metal);
          jaws.rotation.x = Math.PI / 2;
          jaws.position.y = 0.1;
          g.add(jaws);
        } else {
          const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 4), metal);
          prong.position.y = 0.16;
          g.add(prong);
        }
        g.position.set(h.pos.x, surfaceY(h.pos.x, h.pos.z, h.floor) + 0.03, h.pos.z);
        overlayRoot.add(g);
        hazardMeshes.set(h.id, g);
        m = g;
      }
      m.visible = isEntityShown(h.floor, h.pos.x, h.pos.z);
    }
    hazardMeshes.forEach((m, id) => {
      if (!liveHaz.has(id)) m.visible = false;
    });

    for (const d of world.remoteDevices) {
      let m = deviceMeshes.get(d.id);
      if (!m) {
        const g = new THREE.Group();
        const dark = new THREE.MeshStandardMaterial({ color: '#23282b', roughness: 0.5, metalness: 0.6 });
        if (d.type === 'camera') {
          for (let i = 0; i < 3; i++) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), dark);
            const a = (i / 3) * Math.PI * 2;
            leg.position.set(Math.cos(a) * 0.15, 0.42, Math.sin(a) * 0.15);
            leg.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
            g.add(leg);
          }
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.16), dark);
          body.position.y = 0.92;
          g.add(body);
        } else {
          const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 0.5, 6), dark);
          stake.position.y = 0.2;
          g.add(stake);
        }
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 6, 4),
          new THREE.MeshBasicMaterial({ color: d.type === 'camera' ? '#2dd4bf' : '#38bdf8' }),
        );
        lamp.position.y = d.type === 'camera' ? 1.02 : 0.48;
        g.add(lamp);
        const range = new THREE.Mesh(
          new THREE.RingGeometry(d.radius - 0.08, d.radius, 64),
          new THREE.MeshBasicMaterial({ color: d.type === 'camera' ? '#2dd4bf' : '#38bdf8', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
        );
        range.rotation.x = -Math.PI / 2;
        range.position.y = 0.07;
        g.add(range);
        g.position.set(d.pos.x, surfaceY(d.pos.x, d.pos.z, d.floor) + 0.03, d.pos.z);
        overlayRoot.add(g);
        deviceMeshes.set(d.id, g);
        m = g;
      }
      m.visible = d.active && isEntityShown(d.floor, d.pos.x, d.pos.z);
    }
  };

  const syncWeather = (dt: number): void => {
    if (snowPoints) {
      snowPoints.position.set(cameraTarget.x, 0, cameraTarget.z);
      const attr = snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const half = 24;
      for (let i = 0; i < arr.length; i += 3) {
        const sway = Math.sin(time * 0.7 + i) * 0.35;
        arr[i] = arr[i]! + dt * (1.1 + sway);
        arr[i + 1] = arr[i + 1]! - dt * (2.6 + (i % 5) * 0.15);
        arr[i + 2] = arr[i + 2]! + dt * 0.35;
        if (arr[i + 1]! < 0) arr[i + 1] = 16;
        if (arr[i]! > half) arr[i] = -half;
        if (arr[i]! < -half) arr[i] = half;
        if (arr[i + 2]! > half) arr[i + 2] = -half;
        if (arr[i + 2]! < -half) arr[i + 2] = half;
      }
      attr.needsUpdate = true;
    }
    for (const m of mistSprites) {
      m.sprite.position.x += dt * m.speed;
      if (m.sprite.position.x > mapWidth + 8) m.sprite.position.x = -8;
      (m.sprite.material as THREE.SpriteMaterial).opacity = m.baseOpacity * (0.75 + Math.sin(time * 0.3 + m.speed * 10) * 0.25);
    }
  };

  const stepViewYaw = (dt: number): void => {
    const blend = 1 - Math.exp(-dt * 8);
    viewYaw += (yawGoal - viewYaw) * blend;
    if (Math.abs(yawGoal - viewYaw) < 0.0006) viewYaw = yawGoal;
  };

  const syncWorld = (world: WorldState, dt: number): void => {
    if (!renderer || !env) return;
    stepViewYaw(dt);
    spriteFactory?.setViewYaw(viewYaw);
    env.setViewYaw(viewYaw);
    time += dt;
    frameAccum += dt;
    frameCount += 1;
    if (frameAccum >= 0.5) {
      measuredFps = Math.round(frameCount / frameAccum);
      frameAccum = 0;
      frameCount = 0;
    }

    updateBuildingStates(world);
    env.update(world, time, dt);

    syncLamps(world);

    for (const op of world.operatives) {
      const v = operatives.get(op.id);
      if (v) syncOperative(op, v, dt);
    }
    for (const en of world.enemies) {
      syncEnemy(world, en, ensureEnemyVisual(en), dt);
    }
    syncCones(world);
    syncEffects(world, dt);
    syncPaths(world);
    syncHazardsAndDevices(world);
    syncWeather(dt);

    updateCamera(dt);
    renderer.info.reset();
    setUnitMaskEnabled(pipeline.isActive());
    pipeline.render(renderer, scene, camera);
    renderScreenSprites();
  };

  const renderScreenSprites = (): void => {
    if (!renderer || !container) return;
    // Pixel icons keep a fixed on-screen size in whole art pixels regardless of zoom
    const hudPx = Math.max(2, pipeline.getPixelScale());
    const worldPerCssPx = (2 * frustumHalfHeight) / Math.max(1, container.clientHeight);
    for (const s of screenSprites) {
      s.sprite.scale.set(s.artW * hudPx * worldPerCssPx, s.artH * hudPx * worldPerCssPx, 1);
    }
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(screenScene, camera);
    renderer.autoClear = prevAutoClear;
  };

  const worldToScreen = (x: number, y: number, z: number): { x: number; y: number } | null => {
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    const v = new THREE.Vector3(x, y, z).project(camera);
    if (v.z < -1 || v.z > 1) return null;
    return { x: ((v.x + 1) / 2) * rect.width + rect.left, y: ((-v.y + 1) / 2) * rect.height + rect.top };
  };

  const pxPerMeter = (): number => {
    if (!container) return 20;
    return container.clientHeight / (2 * frustumHalfHeight);
  };

  const groundAt = (clientX: number, clientY: number, floor: FloorId): Vec3 | null => {
    if (!container) return null;
    const rect = container.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    let yPlane = floorToY(floor);
    // 3-step fixed-point elevation solver for exact click accuracy on hills, cliffs & quays
    for (let iter = 0; iter < 3; iter++) {
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -yPlane);
      if (!raycaster.ray.intersectPlane(plane, hit)) return null;
      if (!activeMission) break;
      const nextY = floorToY(floor) + sampleTerrainHeight(activeMission, hit.x, hit.z, 'actor');
      if (Math.abs(nextY - yPlane) < 0.02) break;
      yPlane = nextY;
    }
    return { x: hit.x, y: floorToY(floor), z: hit.z };
  };

  const isFloorOnePickable = (world: WorldState, x: number, z: number): boolean => {
    for (const zone of world.floorZones) {
      if (zone.floor !== 1) continue;
      if (x < zone.x || x > zone.x + zone.w || z < zone.z || z > zone.z + zone.d) continue;
      if (zone.surface !== 'interior') {
        const b = zone.buildingId ? env?.buildings.find((bb) => bb.def.id === zone.buildingId) : null;
        if (b && b.state === 'ground') continue;
        return true;
      }
      const b = env?.buildings.find((bb) => bb.def.id === zone.buildingId);
      if (b && b.state === 'upper') return true;
    }
    return false;
  };

  const pickAtScreen = (clientX: number, clientY: number, world: WorldState): PickResult | null => {
    const ppm = pxPerMeter();
    type Candidate = { score: number; priority: number; result: PickResult };
    const candidates: Candidate[] = [];
    const consider = (
      kind: PickResult['kind'],
      id: string,
      pos: Vec3,
      floor: FloorId,
      lift: number,
      radiusM: number,
      priority: number,
    ): void => {
      if (!isEntityShown(floor, pos.x, pos.z)) return;
      const s = worldToScreen(pos.x, surfaceY(pos.x, pos.z, floor) + lift, pos.z);
      if (!s) return;
      const d = Math.hypot(s.x - clientX, s.y - clientY);
      const r = Math.max(8, radiusM * ppm);
      if (d <= r) candidates.push({ score: d / r, priority, result: { kind, id, pos: { ...pos }, floor } });
    };
    for (const op of world.operatives) {
      if (!op.alive || op.extracted || ((op.drivingVehicleId || op.aboardBoatId) && op.selected)) continue;
      consider('operative', op.id, op.pos, op.floor, op.stance === 'prone' ? 0.25 : 0.9, 0.85, 0);
    }
    for (const en of world.enemies) {
      if (en.hiddenInId || en.carriedByOperativeId) continue;
      if (isEntityConcealed(world, en.floor, en.pos.x, en.pos.z)) continue;
      consider('enemy', en.id, en.pos, en.floor, en.bodyState === 'alive' ? 0.9 : 0.2, en.bodyState === 'alive' ? 0.85 : 1.0, 1);
    }
    for (const it of world.interactables) {
      if (it.state === 'rescued' || it.state === 'cut') continue;
      consider('interactable', it.id, it.pos, it.floor, 0.7, Math.max(1.0, it.radius * 0.9), 2);
    }
    for (const door of world.doors) {
      consider('door', door.id, { x: door.x, y: floorToY(door.floor), z: door.z }, door.floor, 1.1, 1.25, 3);
    }
    for (const veh of world.vehicles) {
      const boat = veh.type === 'inflatable_boat';
      consider('vehicle', veh.id, veh.pos, veh.floor, boat ? 0.4 : 1.0, boat ? 1.15 : 2.3, 3);
    }
    for (const ev of world.evidence) {
      if (ev.cleaned || !ev.cleanable) continue;
      consider('evidence', ev.id, ev.pos, ev.floor, 0.05, 0.6, 5);
    }
    if (candidates.length > 0) {
      candidates.sort((left, right) => left.score - right.score + (left.priority - right.priority) * 0.075);
      return candidates[0]!.result;
    }

    const landingPick = (x: number, z: number, floor: FloorId): PickResult | null => {
      const change = floorChangeAt(world, x, z, floor);
      if (!change?.allowed || !isEntityShown(floor, x, z)) return null;
      return {
        kind: 'ground',
        pos: { x: change.landing.x, y: floorToY(change.landingFloor), z: change.landing.z },
        floor: change.landingFloor,
      };
    };

    if (viewMode !== 0) {
      const p1 = groundAt(clientX, clientY, 1);
      if (p1 && isFloorOnePickable(world, p1.x, p1.z)) {
        return landingPick(p1.x, p1.z, 1) ?? { kind: 'ground', pos: p1, floor: 1 };
      }
    }
    const p0 = groundAt(clientX, clientY, 0);
    if (!p0) return null;
    return landingPick(p0.x, p0.z, 0) ?? { kind: 'ground', pos: p0, floor: 0 };
  };

  const getOperativesInScreenRect = (x1: number, y1: number, x2: number, y2: number, world: WorldState): string[] => {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const ids: string[] = [];
    for (const op of world.operatives) {
      if (!op.alive || op.extracted) continue;
      const s = worldToScreen(op.pos.x, surfaceY(op.pos.x, op.pos.z, op.floor) + 0.9, op.pos.z);
      if (s && s.x >= minX && s.x <= maxX && s.y >= minY && s.y <= maxY) ids.push(op.id);
    }
    return ids;
  };

  const setViewMode = (mode: ViewMode): void => {
    viewMode = mode;
  };

  const setQuality = (q: GraphicsQuality): void => {
    quality = q;
    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1));
      renderer.shadowMap.enabled = q !== 'low';
      resize();
    }
    if (sun) sun.castShadow = q !== 'low';
  };

  const applyPixelArtLook = (): void => {
    if (!renderer) return;
    renderer.domElement.style.imageRendering = pixelArt === 'off' ? 'auto' : 'pixelated';
    renderer.shadowMap.type = pixelArt === 'off' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    renderer.shadowMap.needsUpdate = true;
    cones.forEach((c) => setConeStipple(c, pixelArt !== 'off'));
  };

  const setPixelArt = (mode: PixelArtMode): void => {
    if (mode === pixelArt) return;
    pixelArt = mode;
    applyPixelArtLook();
    resize();
  };

  const resize = (): void => {
    if (!container || !renderer) return;
    renderer.setSize(container.clientWidth, container.clientHeight);
    pipeline.resize(container.clientWidth, container.clientHeight, renderer.getPixelRatio(), pixelArt);
    updateCamera(1);
  };

  const dispose = (): void => {
    loadToken += 1;
    clearWorld();
    [flashTex, smokeTex, fireTex, bloodTex, scorchTex, footTex, mistTex, flakeTex].forEach((t) => t.dispose());
    [footMat, bloodMat, scorchMat].forEach((m) => m.dispose());
    unitPlane.dispose();
    unitRing.dispose();
    rangeRingGeo.dispose();
    rangeRingMat.dispose();
    routes.dispose();
    previewRoutes.dispose();
    routeMaterial.dispose();
    previewMaterial.dispose();
    unitBox.dispose();
    unitSphere.dispose();
    lureGeo.dispose();
    canisterGeo.dispose();
    throwShadowGeo.dispose();
    lureMat.dispose();
    canisterMat.dispose();
    lureTex.dispose();
    canisterTex.dispose();
    throwShadowMat.dispose();
    pipeline.dispose();
    renderer?.dispose();
    renderer?.domElement.remove();
    renderer = null;
  };

  return {
    mount,
    loadWorld,
    syncWorld,
    setViewFloor: (floor) => setViewMode(floor >= 1 ? 1 : 0),
    getViewFloor: () => (viewMode === 'auto' ? 0 : viewMode),
    getCameraTarget: () => cameraTarget,
    setViewMode,
    getViewMode: () => viewMode,
    setShowVisionCones: (show) => {
      showVisionCones = show;
    },
    setHoverTarget: (id) => {
      hoverId = id;
    },
    setRoutePreview: (preview) => {
      routePreview = preview;
    },
    getRoutePreviewCount: () => routePreview?.nodes.length ?? 0,
    setExaminedEnemy: (id) => {
      examinedId = id;
    },
    setGunDrawn: (drawn) => {
      gunDrawn = drawn;
    },
    setQuality,
    setPixelArt,
    getPixelScale: () => pipeline.getPixelScale(),
    panCamera: (dx, dz) => {
      const basis = screenBasis(viewYaw);
      const scale = frustumHalfHeight / 15;
      cameraGoal.x += (basis.rightX * dx + basis.upX * dz) * scale;
      cameraGoal.z += (basis.rightZ * dx + basis.upZ * dz) * scale;
      clampCameraGoal();
    },
    dragCamera: (dx, dy) => {
      const basis = screenBasis(viewYaw);
      const scale = 1 / pxPerMeter();
      const depth = dy / Math.sin(ISO_ELEVATION);
      cameraGoal.x = cameraTarget.x + (-basis.rightX * dx + basis.upX * depth) * scale;
      cameraGoal.z = cameraTarget.z + (-basis.rightZ * dx + basis.upZ * depth) * scale;
      clampCameraGoal();
      cameraTarget.copy(cameraGoal);
    },
    rotateMap: (direction) => {
      const step = direction < 0 ? -1 : 1;
      viewQuarter = (viewQuarter + step + 4) % 4;
      yawGoal -= step * (Math.PI / 2);
    },
    getViewQuarter: () => viewQuarter,
    getViewYaw: () => viewYaw,
    zoomCamera: (delta, clientX, clientY) => {
      if (delta === 0) return;
      const limit = overviewFrustumLimit();
      const previous = targetFrustum;
      const anchored = clientX !== undefined && clientY !== undefined && container;
      const next = anchored ? previous * Math.exp(THREE.MathUtils.clamp(delta, -240, 240) * 0.00145) : previous + delta;
      targetFrustum = THREE.MathUtils.clamp(next, MIN_FRUSTUM, limit);
      if (anchored) {
        const rect = anchored.getBoundingClientRect();
        const basis = screenBasis(viewYaw);
        const shift = (2 * (previous - targetFrustum)) / rect.height;
        const right = clientX - rect.left - rect.width / 2;
        const down = (clientY - rect.top - rect.height / 2) / Math.sin(ISO_ELEVATION);
        cameraGoal.x += (basis.rightX * right - basis.upX * down) * shift;
        cameraGoal.z += (basis.rightZ * right - basis.upZ * down) * shift;
      }
      clampCameraGoal();
    },
    focusCameraOn: (x, z) => {
      cameraGoal.x = x;
      cameraGoal.z = z;
      clampCameraGoal();
    },
    pickAtScreen,
    getOperativesInScreenRect,
    worldToScreen,
    getViewportGroundQuad: () => {
      if (!container) return null;
      const rect = container.getBoundingClientRect();
      const corners: Array<[number, number]> = [
        [rect.left, rect.top],
        [rect.right, rect.top],
        [rect.right, rect.bottom],
        [rect.left, rect.bottom],
      ];
      const pts = corners.map(([x, y]) => groundAt(x, y, 0));
      if (pts.some((p) => !p)) return null;
      return pts.map((p) => ({ x: p!.x, z: p!.z }));
    },
    resize,
    spawnMoveRipple: (pos, floor, color = '#7ee08a') => {
      moveRipples.push({ pos: { ...pos }, floor, color, ttl: 0.55, maxTtl: 0.55 });
    },
    getRenderMetrics: () => ({
      fps: measuredFps,
      drawCalls: renderer?.info.render.calls ?? 0,
      triangles: renderer?.info.render.triangles ?? 0,
    }),
    dispose,
  };
};

export { FLOOR_HEIGHT };
