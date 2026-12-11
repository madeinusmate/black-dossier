import * as THREE from 'three';
import { getOperativeProfile } from '../data/roster';
import { floorToY } from '../sim/math';
import {
  FLOOR_HEIGHT,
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
import { ISO_DIST, ISO_ELEVATION, ISO_FOG_BASELINE, ISO_OFFSET } from './isoCamera';
import { convertToShadowCaster } from './paintedSprites';
import { createPixelPipeline, type PixelArtMode, type PixelGrade } from './pixelPipeline';

export type ViewMode = 'auto' | 0 | 1;

export interface PickResult {
  kind: 'ground' | 'operative' | 'enemy' | 'interactable' | 'door' | 'vehicle' | 'evidence';
  id?: string;
  pos: Vec3;
  floor: FloorId;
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
  setViewMode: (mode: ViewMode) => void;
  getViewMode: () => ViewMode;
  setShowVisionCones: (show: boolean) => void;
  setHoverTarget: (id: string | null) => void;
  setExaminedEnemy: (id: string | null) => void;
  /** Selected operatives raise their weapon and show its reach while the gun is drawn. */
  setGunDrawn: (drawn: boolean) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setPixelArt: (mode: PixelArtMode) => void;
  /** CSS pixels per art pixel of the game view (1 when pixel art is off). */
  getPixelScale: () => number;
  panCamera: (dx: number, dz: number) => void;
  zoomCamera: (delta: number) => void;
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
    hemiSky: '#aebfdc',
    hemiGround: '#4a4234',
    hemi: 1.9,
    sun: '#ffb879',
    sunIntensity: 2.7,
    sunDir: [-0.85, 0.62, 0.3],
    exposure: 1.08,
    pointScale: 70,
    grade: { saturation: 1.16, contrast: 1.08, shadowTint: [-0.01, 0.0, 0.03], highlightTint: [0.03, 0.018, -0.01] },
  },
  harbour_mist: {
    background: '#3a4a4c',
    fog: '#7a8a88',
    hemiSky: '#dfe8e4',
    hemiGround: '#5a5040',
    hemi: 2.0,
    sun: '#ffe2b8',
    sunIntensity: 3.0,
    sunDir: [-0.8, 0.9, 0.35],
    exposure: 1.0,
    pointScale: 55,
    grade: { saturation: 1.14, contrast: 1.07, shadowTint: [-0.012, 0.01, 0.014], highlightTint: [0.035, 0.016, -0.014] },
  },
  arctic_snow: {
    background: '#1c2838',
    fog: '#4e6278',
    hemiSky: '#b7cbe4',
    hemiGround: '#3e4a56',
    hemi: 1.55,
    sun: '#d7e6ff',
    sunIntensity: 1.7,
    sunDir: [-0.55, 0.42, 0.22],
    exposure: 0.96,
    pointScale: 40,
    grade: { saturation: 0.82, contrast: 1.08, shadowTint: [-0.02, 0.0, 0.04], highlightTint: [0.01, 0.02, 0.03] },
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
  let activeMission: MissionDefinition | null = null;
  let viewMode: ViewMode = 'auto';
  let showVisionCones = true;
  let gunDrawn = false;
  let hoverId: string | null = null;
  let examinedId: string | null = null;
  let mapWidth = 60;
  let mapDepth = 48;
  let time = 0;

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
  const pathLines = new Map<string, THREE.Line>();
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
  const ringPool = createPool(overlayRoot, () => {
    const m = new THREE.Mesh(
      unitRing,
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 7;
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
    camera.position.copy(cameraTarget).add(ISO_OFFSET);
    camera.lookAt(cameraTarget);
    if (pipeline.isActive()) {
      // Lock the view to the art-pixel grid so static scenery never shimmers while scrolling
      const unit = (2 * frustumHalfHeight) / pipeline.getVirtualSize().height;
      const right = snapRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      const up = snapUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const px = camera.position.dot(right);
      const py = camera.position.dot(up);
      camera.position.addScaledVector(right, Math.round(px / unit) * unit - px);
      camera.position.addScaledVector(up, Math.round(py / unit) * unit - py);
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
    pathLines.forEach((l) => {
      l.geometry.dispose();
      overlayRoot.remove(l);
    });
    pathLines.clear();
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

    // Build ONE continuous sculpted terrain mesh spanning [-WORLD_MARGIN .. map+WORLD_MARGIN]:
    // crisp 1.0m vertex grid inside the playable map, grading smoothly to 4m across the scenic surround.
    const buildAxis = (len: number, margin: number): number[] => {
      const coords: number[] = [];
      for (let v = -margin; v < -6; v += 4) coords.push(v);
      for (let v = -6; v <= len + 6; v += 1.2) coords.push(Number(v.toFixed(2)));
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
        indices[idx++] = a;
        indices[idx++] = d;
        indices[idx++] = b;
        indices[idx++] = b;
        indices[idx++] = d;
        indices[idx++] = e;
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
    const mistCount = m.weather === 'harbour_mist' ? 8 : m.weather === 'clear_night' ? 5 : 0;
    for (let i = 0; i < mistCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        depthWrite: false,
        opacity: m.weather === 'harbour_mist' ? 0.14 : 0.1,
        color: m.weather === 'clear_night' ? '#9fb3c8' : '#d5e4e2',
      });
      const s = new THREE.Sprite(mat);
      const size = 11 + Math.random() * 8;
      s.scale.set(size, size * 0.28, 1);
      s.position.set(Math.random() * mapWidth, 9 + Math.random() * 6, Math.random() * mapDepth);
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

  const smoothFollow = (v: CharacterVisual, target: Vec3, floor: FloorId, facing: number, dt: number): void => {
    const ty = surfaceY(target.x, target.z, floor);
    if (!v.initialized || v.pos.distanceTo(new THREE.Vector3(target.x, ty, target.z)) > 3.5) {
      v.pos.set(target.x, ty, target.z);
      v.facing = facing;
      v.initialized = true;
    } else {
      const k = 1 - Math.exp(-dt * 16);
      v.pos.x += (target.x - v.pos.x) * k;
      v.pos.z += (target.z - v.pos.z) * k;
      v.pos.y += (ty - v.pos.y) * Math.min(1, dt * 10);
      let d = facing - v.facing;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      v.facing += d * Math.min(1, dt * 12);
    }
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

  const syncOperative = (op: OperativeState, v: CharacterVisual, dt: number): void => {
    const disguised = Boolean(op.disguise && !op.disguise.compromised);
    const active = disguised && v.disguiseRig ? v.disguiseRig : v.rig;
    const inactive = active === v.rig ? v.disguiseRig : v.rig;
    if (inactive) inactive.root.visible = false;
    const shown = !op.extracted && isEntityShown(op.floor, op.pos.x, op.pos.z);
    active.root.visible = shown;
    smoothFollow(v, op.pos, op.floor, op.facing, dt);
    active.root.position.copy(v.pos);
    if (op.aboardBoatId) active.root.position.y += 0.34;
    else if (op.inWater && op.divingKitEquipped) active.root.position.y -= 1.2;
    else if (op.inWater) active.root.position.y -= 0.95;
    active.root.rotation.y = -spriteFacing(v.facing);
    const moving = op.pathIndex < op.path.length && !op.activeAction;
    const down: 'none' | 'dead' = op.alive ? 'none' : 'dead';
    const aiming =
      op.fireCooldown > 0.05 ||
      Boolean(op.overwatch) ||
      op.pendingCommand?.type === 'fire_at' ||
      (gunDrawn && op.selected && !moving && !op.carryingBodyId);
    const sprite = disguised && v.disguiseSprite ? v.disguiseSprite : v.sprite;
    const otherSprite = sprite === v.sprite ? v.disguiseSprite : v.sprite;
    if (otherSprite) otherSprite.root.visible = false;
    if (sprite) {
      sprite.root.visible = shown;
      sprite.root.position.copy(active.root.position);
      sprite.update({
        pose: !op.alive ? 'dead' : op.activeAction ? 'kneel' : op.stance === 'prone' ? 'prone' : aiming ? 'aim' : moving ? 'walk' : 'idle',
        facing: v.facing,
        phase: op.walkCycle,
        moving,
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
        working: Boolean(op.activeAction),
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
      v.ring.rotation.y = time * 0.8;
    }
    if (v.tag) {
      let text = '';
      let progress: number | null = null;
      let color = '#3f7a46';
      if (op.alive && op.activeAction) {
        text = op.activeAction.label;
        progress = op.activeAction.elapsed / Math.max(0.05, op.activeAction.duration);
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
      v.tag.sprite.position.set(v.pos.x, v.pos.y + 2.15, v.pos.z);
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
    const carrier = en.carriedByOperativeId ? world.operatives.find((o) => o.id === en.carriedByOperativeId) : null;
    const hidden = Boolean(en.hiddenInId);
    const shown = !hidden && isEntityShown(en.floor, en.pos.x, en.pos.z) && (!carrier || isEntityShown(carrier.floor, carrier.pos.x, carrier.pos.z));
    rig.root.visible = shown;
    if (v.sprite) v.sprite.root.visible = shown;
    if (v.dogSprite) v.dogSprite.root.visible = shown;
    if (!shown) {
      if (v.status) v.status.sprite.visible = false;
      return;
    }
    if (carrier) {
      const cv = operatives.get(carrier.id);
      const cp = cv?.pos ?? new THREE.Vector3(carrier.pos.x, floorToY(carrier.floor), carrier.pos.z);
      rig.root.position.set(cp.x, cp.y + 1.32, cp.z);
      rig.root.rotation.set(0, -(cv?.facing ?? carrier.facing) + Math.PI / 2, 0);
      v.pos.copy(rig.root.position);
      v.initialized = false;
    } else {
      smoothFollow(v, en.pos, en.floor, en.facing, dt);
      rig.root.position.copy(v.pos);
      rig.root.rotation.set(0, -spriteFacing(v.facing), 0);
    }
    const down =
      en.bodyState === 'dead' ? 'dead' : en.bodyState === 'unconscious' ? (en.restrained ? 'restrained' : 'unconscious') : 'none';
    const searching = en.alertState === 'searching' || en.alertState === 'investigating' || en.alertState === 'suspicious';
    const moving = en.pathIndex < en.path.length && en.bodyState === 'alive';
    const aiming = en.alertState === 'combat' && Boolean(en.combatTargetId);
    if (v.sprite) {
      if (carrier) {
        // Slung across the carrier's shoulders
        v.sprite.root.position.set(v.pos.x, v.pos.y - 0.3, v.pos.z);
      } else {
        v.sprite.root.position.copy(v.pos);
      }
      v.sprite.update({
        pose: carrier ? 'carried' : down === 'dead' ? 'dead' : down !== 'none' ? 'ko' : aiming ? 'aim' : moving ? 'walk' : 'idle',
        facing: v.facing,
        phase: en.walkCycle,
        moving,
        seed: v.seed,
      });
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
      const st = concealed ? { kind: 'none' as StatusIconKind, progress: 0 } : enemyStatus(en);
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
      const emphasis = en.id === examinedId ? 1.25 : en.id === hoverId ? 1.1 : showVisionCones ? 0.85 : 0;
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
    evidencePool.reset();
    for (const ev of world.evidence) {
      if (ev.cleaned || ev.type === 'cut_fence') continue;
      if (!isEntityShown(ev.floor, ev.pos.x, ev.pos.z)) continue;
      const m = evidencePool.take();
      const h = hashId(ev.id);
      m.material = ev.type === 'footprint' ? footMat : ev.type === 'blood' ? bloodMat : scorchMat;
      const size = ev.type === 'footprint' ? 0.55 : ev.type === 'blood' ? 1.3 : 1.8;
      m.scale.set(size, size, 1);
      m.position.set(ev.pos.x, surfaceY(ev.pos.x, ev.pos.z, ev.floor) + 0.06, ev.pos.z);
      m.rotation.set(-Math.PI / 2, 0, (h % 628) / 100);
    }
    evidencePool.finish();

    tracerPool.reset();
    flashPool.reset();
    for (const p of world.projectiles) {
      const from = new THREE.Vector3(p.from.x, p.from.y, p.from.z);
      const to = new THREE.Vector3(p.to.x, p.to.y, p.to.z);
      const len = from.distanceTo(to);
      const t = tracerPool.take();
      t.position.copy(from).lerp(to, 0.5);
      t.lookAt(to);
      t.scale.set(0.05, 0.05, len);
      const mat = t.material as THREE.MeshBasicMaterial;
      mat.color.set(p.color);
      mat.opacity = Math.max(0, p.ttl / p.maxTtl);
      if (p.ttl / p.maxTtl > 0.45) {
        const f = flashPool.take();
        f.position.copy(from);
        f.scale.setScalar(0.9);
        (f.material as THREE.SpriteMaterial).opacity = 1;
      }
      // Spark where the round strikes a wall or the ground
      if (p.impact && p.ttl / p.maxTtl < 0.75) {
        const spark = flashPool.take();
        spark.position.copy(to);
        spark.scale.setScalar(0.5);
        (spark.material as THREE.SpriteMaterial).opacity = Math.min(1, (p.ttl / p.maxTtl) * 2);
      }
    }
    tracerPool.finish();
    flashPool.finish();

    fireballPool.reset();
    smokePool.reset();
    ringPool.reset();
    for (const ex of world.explosions) {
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
    smokePool.finish();

    for (const snd of world.sounds) {
      if (snd.category === 'footstep' || snd.sourceSide !== 'player') continue;
      if (!isEntityShown(snd.floor, snd.pos.x, snd.pos.z)) continue;
      const prog = 1 - snd.ttl / 1.2;
      const ring = ringPool.take();
      ring.position.set(snd.pos.x, surfaceY(snd.pos.x, snd.pos.z, snd.floor) + 0.12, snd.pos.z);
      ring.scale.setScalar(Math.max(0.4, snd.maxRadius * prog * 0.6));
      const rm = ring.material as THREE.MeshBasicMaterial;
      rm.color.set(
        snd.category === 'explosion'
          ? '#ff6a4a'
          : snd.category === 'distraction'
            ? '#7cc7ff'
            : snd.category === 'impact'
              ? '#e8dcc0'
              : '#ffd27a',
      );
      rm.opacity = (1 - prog) * 0.55;
    }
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
    ringPool.finish();

    // Destination crosses for selected operatives
    markerPool.reset();
    for (const op of world.operatives) {
      if (!op.alive || op.extracted || !op.selected || op.pathIndex >= op.path.length) continue;
      const last = op.path[op.path.length - 1]!;
      for (const rot of [Math.PI / 4, -Math.PI / 4]) {
        const m = markerPool.take();
        m.position.set(last.x, surfaceY(last.x, last.z, last.floor) + 0.1, last.z);
        m.scale.set(0.9, 0.03, 0.12);
        m.rotation.set(0, rot, 0);
        (m.material as THREE.MeshBasicMaterial).color.set(op.moveMode === 'run' ? '#f2d33a' : '#7ee08a');
      }
    }
    markerPool.finish();
  };

  const syncPaths = (world: WorldState): void => {
    for (const op of world.operatives) {
      let line = pathLines.get(op.id);
      const show = op.alive && !op.extracted && op.selected && op.pathIndex < op.path.length;
      if (!show) {
        if (line) line.visible = false;
        continue;
      }
      const v = operatives.get(op.id);
      const pts: THREE.Vector3[] = [new THREE.Vector3(v?.pos.x ?? op.pos.x, surfaceY(v?.pos.x ?? op.pos.x, v?.pos.z ?? op.pos.z, op.floor) + 0.14, v?.pos.z ?? op.pos.z)];
      for (let i = op.pathIndex; i < op.path.length; i++) {
        const n = op.path[i]!;
        pts.push(new THREE.Vector3(n.x, surfaceY(n.x, n.z, n.floor) + 0.14, n.z));
      }
      if (!line) {
        line = new THREE.Line(
          new THREE.BufferGeometry(),
          new THREE.LineDashedMaterial({ color: '#a6f0a8', dashSize: 0.45, gapSize: 0.3, transparent: true, opacity: 0.85, depthWrite: false }),
        );
        line.renderOrder = 6;
        overlayRoot.add(line);
        pathLines.set(op.id, line);
      }
      line.geometry.dispose();
      line.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      line.computeLineDistances();
      (line.material as THREE.LineDashedMaterial).color.set(op.moveMode === 'run' ? '#f2d33a' : '#a6f0a8');
      line.visible = true;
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

  const syncWorld = (world: WorldState, dt: number): void => {
    if (!renderer || !env) return;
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

    if (scene.fog instanceof THREE.Fog) {
      env.root.traverse((o) => {
        if (o instanceof THREE.Mesh && o.userData.water) {
          const u = (o.material as THREE.ShaderMaterial).uniforms;
          u.uFogColor!.value.copy((scene.fog as THREE.Fog).color);
          u.uFogNear!.value = (scene.fog as THREE.Fog).near;
          u.uFogFar!.value = (scene.fog as THREE.Fog).far;
        }
      });
    }

    updateCamera(dt);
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
      const r = radiusM * ppm;
      if (d <= r) candidates.push({ score: d / r, priority, result: { kind, id, pos: { ...pos }, floor } });
    };
    for (const op of world.operatives) {
      if (!op.alive || op.extracted) continue;
      consider('operative', op.id, op.pos, op.floor, op.stance === 'prone' ? 0.25 : 0.9, 0.85, 0);
    }
    for (const en of world.enemies) {
      if (en.hiddenInId || en.carriedByOperativeId) continue;
      if (isEntityConcealed(world, en.floor, en.pos.x, en.pos.z)) continue;
      consider('enemy', en.id, en.pos, en.floor, en.bodyState === 'alive' ? 0.9 : 0.2, en.bodyState === 'alive' ? 0.85 : 1.0, en.bodyState === 'alive' ? 1 : 4);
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
      candidates.sort((a, b) => a.priority - b.priority || a.score - b.score);
      return candidates[0]!.result;
    }

    if (viewMode !== 0) {
      const p1 = groundAt(clientX, clientY, 1);
      if (p1 && isFloorOnePickable(world, p1.x, p1.z)) return { kind: 'ground', pos: p1, floor: 1 };
    }
    const p0 = groundAt(clientX, clientY, 0);
    if (!p0) return null;
    return { kind: 'ground', pos: p0, floor: 0 };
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
    unitBox.dispose();
    unitSphere.dispose();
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
    setViewMode,
    getViewMode: () => viewMode,
    setShowVisionCones: (show) => {
      showVisionCones = show;
    },
    setHoverTarget: (id) => {
      hoverId = id;
    },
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
      const right = new THREE.Vector3(1, 0, -1).normalize();
      const forward = new THREE.Vector3(-1, 0, -1).normalize();
      const scale = frustumHalfHeight / 15;
      cameraGoal.addScaledVector(right, dx * scale);
      cameraGoal.addScaledVector(forward, dz * scale);
      clampCameraGoal();
    },
    zoomCamera: (delta) => {
      if (delta === 0) return;
      const limit = overviewFrustumLimit();
      // Wheel notches are ±1.4. Grow the step with the view so pulling back over a
      // full mission is a short scroll, while the close tactical range stays fine.
      const notch = Math.abs(delta) <= 2.5;
      const step = notch ? Math.max(1.35, targetFrustum * 0.12) : Math.abs(delta);
      targetFrustum = THREE.MathUtils.clamp(targetFrustum + Math.sign(delta) * step, MIN_FRUSTUM, limit);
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
