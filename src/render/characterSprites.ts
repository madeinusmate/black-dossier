import * as THREE from 'three';
import type { EnemyArchetype, FactionId, OperativeRole } from '../sim/types';
import { getCharacterImage, type CharacterSheetName } from './assets';
import { markUnitPixelsFlat } from './characters';
import { ISO_ELEVATION, ISO_VIEW_QUATERNION } from './isoCamera';
import type { MaterialLibrary } from './materials';

// Atlas layout written by scripts/build_character_sprites.py
const CELL = 96;
const ANCHOR_Y = 86;
const ANCHOR_LYING_Y = 64;
const GRID = 6;
const STAND_PX = 64;
/** Screen-plane height of a standing figure, matching the old 1.8 m rigs seen from the tactical camera. */
const STAND_WORLD = 1.62;
const PX = STAND_WORLD / STAND_PX;
const CELL_WORLD = CELL * PX;
const SIN_ELEV = Math.sin(ISO_ELEVATION);

export type SpritePose = 'idle' | 'walk' | 'aim' | 'prone' | 'kneel' | 'dead' | 'ko' | 'carried';

const POSE_COL: Record<'idle' | 'aim' | 'prone' | 'kneel', number> = { idle: 0, aim: 3, prone: 4, kneel: 5 };
const WALK_CYCLE = [1, 0, 2, 0];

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

/** Picks the sheet row (0 toward viewer … 4 away) and mirroring for a sim facing seen from the fixed camera. */
export const spriteDirection = (facing: number): { row: number; mirrored: boolean } => {
  const vx = Math.cos(facing);
  const vz = Math.sin(facing);
  const sx = (vx - vz) * Math.SQRT1_2;
  const sy = (vx + vz) * Math.SQRT1_2;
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
  const u0 = col / GRID;
  const u1 = (col + 1) / GRID;
  const v1 = 1 - row / GRID;
  const v0 = 1 - (row + 1) / GRID;
  const [ua, ub] = mirrored ? [u1, u0] : [u0, u1];
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  uv.setXY(0, ua, v1);
  uv.setXY(1, ub, v1);
  uv.setXY(2, ua, v0);
  uv.setXY(3, ub, v0);
  uv.needsUpdate = true;
};

export interface CharacterSpriteFactory {
  create: (sheet: CharacterSheetName, opts?: { tint?: string | null; silhouetteColor?: string; scale?: number }) => CharacterSprite | null;
}

export const createCharacterSpriteFactory = (lib: MaterialLibrary): CharacterSpriteFactory => {
  const textures = new Map<CharacterSheetName, THREE.Texture>();
  const materials = new Map<string, THREE.MeshLambertMaterial>();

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
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, color: tint ?? '#ffffff' });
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
      const cardGeo = new THREE.PlaneGeometry(CELL_WORLD, CELL_WORLD);
      const normals = cardGeo.getAttribute('normal') as THREE.BufferAttribute;
      for (let i = 0; i < normals.count; i++) normals.setXYZ(i, LOCAL_UP.x, LOCAL_UP.y, LOCAL_UP.z);
      lib.track(cardGeo);
      const cardPivot = new THREE.Group();
      cardPivot.quaternion.copy(ISO_VIEW_QUATERNION);
      root.add(cardPivot);
      const card = new THREE.Mesh(cardGeo, mat);
      cardPivot.add(card);

      // Lying frames: the same picture laid on the ground, stretched so the fixed camera sees it unchanged
      const flatGeo = new THREE.PlaneGeometry(CELL_WORLD, CELL_WORLD / SIN_ELEV);
      flatGeo.rotateX(-Math.PI / 2);
      flatGeo.rotateY(Math.PI / 4);
      lib.track(flatGeo);
      const flat = new THREE.Mesh(flatGeo, mat);
      flat.position.y = 0.03;
      root.add(flat);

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
      // Screen-up direction on the ground, for anchoring lying frames
      const groundUp = new THREE.Vector3(-Math.SQRT1_2, 0, -Math.SQRT1_2);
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
          ({ row, mirrored } = spriteDirection(input.facing));
          if (input.pose === 'walk') {
            col = WALK_CYCLE[Math.floor(input.phase / (Math.PI / 4)) & 3]!;
          } else {
            col = POSE_COL[input.pose];
            lying = input.pose === 'prone';
          }
        }
        const anchorY = lying || input.pose === 'carried' ? ANCHOR_LYING_Y : ANCHOR_Y;
        if (lying) {
          setUv(flatGeo, row, col, mirrored);
          // Crawling shuffles the body a few centimetres back and forth
          const shuffle = input.pose === 'prone' && input.moving ? Math.sin(input.phase * 2) * 0.04 : 0;
          const along = ((anchorY - CELL / 2) * PX) / SIN_ELEV;
          flat.position.set(groundUp.x * (along + shuffle), 0.03, groundUp.z * (along + shuffle));
        } else {
          setUv(cardGeo, row, col, mirrored);
          card.position.y = (anchorY - CELL / 2) * PX;
        }
        card.visible = !lying;
        flat.visible = lying;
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
  };
};
