import * as THREE from 'three';
import type { EnemyArchetype, FactionId, OperativeRole } from '../sim/types';
import { getCharacterImage, type CharacterSheetName } from './assets';
import { markUnitPixelsFlat } from './characters';
import { fillViewQuaternion, ISO_ELEVATION, ISO_VIEW_QUATERNION, ISO_YAW_BASE } from './isoCamera';
import type { MaterialLibrary } from './materials';

// Atlas layout written by scripts/build_character_sprites.py
const CELL = 96;
const ANCHOR_Y = 86;
const ANCHOR_LYING_Y = 64;
const GRID = 6;
const STAND_PX = 64;
/** Screen-plane height of a standing figure at the default tactical camera (ortho half-height 14). */
const STAND_WORLD = 1.9;
const PX = STAND_WORLD / STAND_PX;
const CELL_WORLD = CELL * PX;
const SIN_ELEV = Math.sin(ISO_ELEVATION);
/** Contact ellipse on the ground: long axis across the view, short axis along it. */
const SHADOW_ACROSS = 0.7;
const SHADOW_ALONG = 0.38;

const shadowScaleFor = (pose: SpritePose): { across: number; along: number } => {
  if (pose === 'prone' || pose === 'dead' || pose === 'ko') return { across: 0.58, along: 0.32 };
  if (pose === 'carried') return { across: 0.44, along: 0.55 };
  return { across: 1, along: 1 };
};

const makeContactShadowTexture = (): THREE.CanvasTexture => {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.42, 'rgba(255,255,255,0.62)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

export type SpritePose = 'idle' | 'walk' | 'aim' | 'prone' | 'kneel' | 'dead' | 'ko' | 'carried';

const POSE_COL: Record<'idle' | 'aim' | 'prone' | 'kneel', number> = { idle: 0, aim: 3, prone: 4, kneel: 5 };
// Stay on the stride frames. Column 0 is the planted idle, and dropping onto it mid-step reads as a stop.
const COLUMNS = 12;
const ROWS = 12;

export const sheetForOperative = (role: OperativeRole): CharacterSheetName => `op_${role}` as CharacterSheetName;

export const sheetForEnemy = (archetype: EnemyArchetype, faction: FactionId): { sheet: CharacterSheetName; tint: string | null } => {
  if (archetype === 'civilian' || faction === 'civilian') return { sheet: 'civilian', tint: null };
  if (archetype === 'technician') return { sheet: 'civilian', tint: '#9fb4d0' };
  if (archetype === 'driver') return { sheet: 'civilian', tint: '#c8a888' };
  const prefix = faction === 'jade_syndicate' ? 'jade' : faction === 'soviet_arctic' ? 'arctic' : 'wp';
  if (faction === 'stasi' && archetype !== 'sniper') return { sheet: 'stasi_agent', tint: null };
  const kind = archetype === 'officer' ? 'officer' : archetype === 'elite_soldier' ? 'elite' : archetype === 'sniper' ? 'sniper' : 'soldier';
  return { sheet: `${prefix}_${kind}` as CharacterSheetName, tint: null };
};

/** Picks the sheet row (0 toward viewer … 4 away) and mirroring for a sim facing seen from the current view. */
export const spriteDirection = (facing: number, yaw: number = ISO_YAW_BASE): { row: number; mirrored: boolean } => {
  const vx = Math.cos(facing);
  const vz = Math.sin(facing);
  const sx = vx * Math.sin(yaw) - vz * Math.cos(yaw);
  const sy = vx * Math.cos(yaw) + vz * Math.sin(yaw);
  const octant = (Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) + 8) % 8;
  switch (octant) {
    case 0:
      return { row: 2, mirrored: true };
    case 1:
      return { row: 1, mirrored: true };
    case 2:
      return { row: 0, mirrored: false };
    case 3:
      return { row: 1, mirrored: false };
    case 4:
      return { row: 2, mirrored: false };
    case 5:
      return { row: 3, mirrored: false };
    case 6:
      return { row: 4, mirrored: false };
    default:
      return { row: 3, mirrored: true };
  }
};

export interface SpriteFrameInput {
  pose: SpritePose;
  facing: number;
  phase: number;
  moving: boolean;
  /** A run keeps the feet off the idle frame and lifts higher than a walk. */
  running?: boolean;
  bend?: number;
  load?: number;
  /** 0–1 through a standing throw. The arm cocks, then the body snaps toward the target. */
  toss?: number;
  /** 0–1 tip from standing onto the ground. The feet stay planted. */
  fall?: number;
  /** Stable per-character number so bodies don't all fall the same way. */
  seed: number;
}

export interface CharacterSprite {
  root: THREE.Group;
  update: (input: SpriteFrameInput) => void;
  setSilhouetteVisible: (visible: boolean) => void;
}

const LOCAL_UP = new THREE.Vector3(0, 1, 0).applyQuaternion(ISO_VIEW_QUATERNION.clone().invert());

const setUv = (geo: THREE.PlaneGeometry, row: number, col: number, mirrored: boolean): void => {
  const frame = (row * GRID + col) * 2 + Number(mirrored);
  if (geo.userData.frame === frame) return;
  geo.userData.frame = frame;
  const { widthSegments, heightSegments } = geo.parameters;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let index = 0; index < uv.count; index++) {
    const across = (index % (widthSegments + 1)) / widthSegments;
    const down = Math.floor(index / (widthSegments + 1)) / heightSegments;
    uv.setXY(index, (col + (mirrored ? 1 - across : across)) / GRID, 1 - (row + down) / GRID);
  }
  uv.needsUpdate = true;
};

export interface CharacterSpriteFactory {
  create: (sheet: CharacterSheetName, opts?: { tint?: string | null; silhouetteColor?: string; scale?: number }) => CharacterSprite | null;
  setViewYaw: (yaw: number) => void;
}

export const createCharacterSpriteFactory = (lib: MaterialLibrary): CharacterSpriteFactory => {
  const textures = new Map<CharacterSheetName, THREE.Texture>();
  const materials = new Map<string, THREE.MeshLambertMaterial>();
  let viewYaw = ISO_YAW_BASE;
  const viewQuat = fillViewQuaternion(viewYaw, new THREE.Quaternion());
  const yawQuat = new THREE.Quaternion();
  const rollQuat = new THREE.Quaternion();
  const groundUp = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);
  // Not the unit-pixel shader and no alphaTest: those write the outline mask and ink a hard rectangle.
  const shadowMat = new THREE.MeshBasicMaterial({
    map: lib.track(makeContactShadowTexture()),
    color: '#1a1c0e',
    transparent: true,
    depthWrite: false,
    opacity: 0.42,
  });
  lib.track(shadowMat);
  const shadowGeo = lib.track(new THREE.PlaneGeometry(SHADOW_ACROSS, SHADOW_ALONG));

  const textureFor = (sheet: CharacterSheetName): THREE.Texture | null => {
    const hit = textures.get(sheet);
    if (hit) return hit;
    const img = getCharacterImage(sheet);
    if (!img) return null;
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    lib.track(tex);
    textures.set(sheet, tex);
    return tex;
  };

  const materialFor = (sheet: CharacterSheetName, tex: THREE.Texture, tint: string | null): THREE.MeshLambertMaterial => {
    const key = `${sheet}|${tint ?? ''}`;
    const hit = materials.get(key);
    if (hit) return hit;
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.46, color: tint ?? '#ffffff', emissiveMap: tex, emissive: '#787573' });
    mat.onBeforeCompile = markUnitPixelsFlat;
    mat.customProgramCacheKey = () => 'bd-unit-sprite';
    lib.track(mat);
    materials.set(key, mat);
    return mat;
  };

  return {
    create: (sheet, opts = {}) => {
      const tex = textureFor(sheet);
      if (!tex) return null;
      const mat = materialFor(sheet, tex, opts.tint ?? null);
      const scale = opts.scale ?? 1;
      const root = new THREE.Group();

      // Upright frames: camera-facing card through the feet
      const cardGeo = new THREE.PlaneGeometry(CELL_WORLD, CELL_WORLD, COLUMNS, ROWS);
      const vertices = cardGeo.getAttribute('position') as THREE.BufferAttribute;
      vertices.setUsage(THREE.DynamicDrawUsage);
      const rest = vertices.clone();
      let deformed = false;
      const normals = cardGeo.getAttribute('normal') as THREE.BufferAttribute;
      for (let i = 0; i < normals.count; i++) normals.setXYZ(i, LOCAL_UP.x, LOCAL_UP.y, LOCAL_UP.z);
      lib.track(cardGeo);
      const cardPivot = new THREE.Group();
      cardPivot.quaternion.copy(viewQuat);
      root.add(cardPivot);
      const card = new THREE.Mesh(cardGeo, mat);
      cardPivot.add(card);

      // Lying frames: the same picture laid on the ground, stretched so the fixed camera sees it unchanged.
      const flatGeo = new THREE.PlaneGeometry(CELL_WORLD, CELL_WORLD / SIN_ELEV);
      flatGeo.rotateX(-Math.PI / 2);
      flatGeo.rotateY(Math.PI / 4);
      lib.track(flatGeo);
      const flat = new THREE.Mesh(flatGeo, mat);
      flat.position.y = 0.03;
      root.add(flat);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.035;
      // Yaw before the ground tilt. XYZ order stands the ellipse on edge.
      shadow.rotation.order = 'YXZ';
      shadow.rotation.x = -Math.PI / 2;
      shadow.rotation.y = viewYaw;
      // After the opaque ground. A negative order is painted over by the terrain.
      shadow.renderOrder = 2;
      shadow.castShadow = false;
      shadow.receiveShadow = false;
      root.add(shadow);

      let silhouettes: THREE.Mesh[] = [];
      if (opts.silhouetteColor) {
        const sMat = new THREE.MeshBasicMaterial({
          map: tex,
          color: opts.silhouetteColor,
          alphaTest: 0.5,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          depthFunc: THREE.GreaterDepth,
        });
        lib.track(sMat);
        silhouettes = [new THREE.Mesh(cardGeo, sMat), new THREE.Mesh(flatGeo, sMat)];
        card.add(silhouettes[0]!);
        flat.add(silhouettes[1]!);
        silhouettes.forEach((s) => {
          s.renderOrder = 5;
          s.visible = false;
        });
      }
      root.scale.setScalar(scale);
      let silhouetteWanted = false;

      const update = (input: SpriteFrameInput): void => {
        let row: number;
        let col: number;
        let mirrored: boolean;
        let lying = false;
        if (input.pose === 'dead' || input.pose === 'ko' || input.pose === 'carried') {
          row = 5;
          col = input.pose === 'dead' ? 0 : 1;
          mirrored = input.seed % 2 === 1;
          lying = input.pose !== 'carried';
        } else {
          ({ row, mirrored } = spriteDirection(input.facing, viewYaw));
          if (input.pose === 'walk') {
            col = Math.sin(input.phase * 2) >= 0 ? 1 : 2;
          } else {
            col = POSE_COL[input.pose];
            lying = input.pose === 'prone';
          }
        }
        const anchorY = lying || input.pose === 'carried' ? ANCHOR_LYING_Y : ANCHOR_Y;
        // One lift per footfall. A run stays off the idle frame and comes down harder.
        const walking = input.pose === 'walk' && input.moving;
        const stride = walking ? Math.sin(input.phase * 2) : 0;
        const swing = walking ? Math.cos(input.phase * 2) : 0;
        const load = input.load ?? 0;
        const bend = input.bend ?? 0;
        const toss = input.toss ?? 0;
        const cock = toss <= 0 ? 0 : toss < 0.58 ? toss / 0.58 : Math.max(0, 1 - (toss - 0.58) / 0.42);
        const release = toss <= 0.58 ? 0 : (toss - 0.58) / 0.42;
        // Screen axes of the current view. A single cosine of facing is zero for some throws, so the lean vanished.
        const faceX = Math.cos(input.facing);
        const faceZ = Math.sin(input.facing);
        const screenAcross = faceX * Math.sin(viewYaw) - faceZ * Math.cos(viewYaw);
        const screenDepth = faceX * Math.cos(viewYaw) + faceZ * Math.sin(viewYaw);
        const reach = release * 0.78 - cock * 0.46;
        const heading = Math.cos(input.facing - viewYaw + Math.PI / 2);
        const carried = input.pose === 'carried';
        const deform = walking || carried || bend > 0 || load > 0 || toss > 0;
        if (!lying && (deform || deformed)) {
          for (let index = 0; index < vertices.count; index++) {
            const across = rest.getX(index);
            const height = rest.getY(index);
            const feet = THREE.MathUtils.smoothstep(-height, 0.28, 1.07);
            const torso = THREE.MathUtils.smoothstep(height, -0.92, 0.53);
            const side = THREE.MathUtils.clamp(across * 4.3, -1, 1);
            const lean = bend * 0.21 + load * 0.1 + (walking && input.running ? 0.14 : 0);
            const narrow = Math.abs(heading) * (1 - Math.abs(swing)) * (walking ? 0.58 : 0);
            const lift = Math.max(0, stride * side) * (input.running ? 0.26 : 0.16);
            const bob = stride * stride * (input.running ? 0.095 : 0.056);
            const sag = carried ? load * Math.min(1, across * across) * 0.38 : 0;
            const arm = THREE.MathUtils.smoothstep(height, -0.05, 0.72) * THREE.MathUtils.smoothstep(side, 0.15, 0.9);
            const armLift = arm * (cock * 0.62 + release * 0.2);
            vertices.setXY(
              index,
              across * (1 - narrow * feet) + torso * (heading * lean + stride * 0.043 + screenAcross * reach) + arm * screenAcross * reach,
              height + feet * lift + torso * (bob - bend * 0.25 - load * 0.06 + screenDepth * reach * 0.72) - sag + armLift,
            );
          }
          vertices.needsUpdate = true;
          deformed = deform;
        }
        if (lying) {
          setUv(flatGeo, row, col, mirrored);
          const crawling = input.pose === 'prone' && input.moving;
          const crawl = crawling ? Math.sin(input.phase * 2) : 0;
          // The flat card is baked for the authored yaw. Swing it with the view, then roll along its length.
          groundUp.set(-Math.cos(viewYaw), 0, -Math.sin(viewYaw));
          yawQuat.setFromAxisAngle(yAxis, ISO_YAW_BASE - viewYaw);
          rollQuat.setFromAxisAngle(groundUp, crawl * 0.42);
          flat.quaternion.copy(rollQuat).multiply(yawQuat);
          const along = ((anchorY - CELL / 2) * PX) / SIN_ELEV;
          const inch = crawl * 0.1;
          flat.position.set(
            groundUp.x * along + Math.cos(input.facing) * inch,
            0.08,
            groundUp.z * along + Math.sin(input.facing) * inch,
          );
        } else {
          setUv(cardGeo, row, col, mirrored);
          const fall = input.fall ?? 0;
          const tipDir = Math.abs(screenAcross) > 0.2 ? Math.sign(screenAcross) : (screenDepth >= 0 ? 1 : -1);
          const tip = carried ? 0 : tipDir * fall * (Math.PI / 2);
          const feet = 0.92;
          card.rotation.z = carried ? load * (0.12 + Math.sin(input.phase * 2) * 0.045) : -screenAcross * reach * 1.15 + tip;
          card.position.set(
            carried ? 0 : -feet * Math.sin(tip),
            (anchorY - CELL / 2) * PX - (carried ? 0 : feet * (1 - Math.cos(tip))),
            carried ? 0.14 : 0.04,
          );
        }
        card.visible = !lying;
        flat.visible = lying;
        cardPivot.quaternion.copy(viewQuat);
        shadow.rotation.y = viewYaw;
        const shadowScale = shadowScaleFor(input.pose);
        shadow.visible = !carried;
        shadow.scale.set(shadowScale.across, shadowScale.along, 1);
        if (silhouettes[0]) silhouettes[0].visible = silhouetteWanted && !lying;
        if (silhouettes[1]) silhouettes[1].visible = silhouetteWanted && lying;
      };

      return {
        root,
        update,
        setSilhouetteVisible: (visible) => {
          silhouetteWanted = visible;
          if (silhouettes[0]) silhouettes[0].visible = visible && card.visible;
          if (silhouettes[1]) silhouettes[1].visible = visible && flat.visible;
        },
      };
    },
    setViewYaw: (yaw) => {
      viewYaw = yaw;
      fillViewQuaternion(yaw, viewQuat);
    },
  };
};
