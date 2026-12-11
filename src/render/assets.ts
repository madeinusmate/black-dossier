import type { OperativeRole } from '../sim/types';

export const OPERATIVE_ROLES: OperativeRole[] = [
  'green_beret',
  'marine',
  'sniper',
  'sapper',
  'spy',
  'engineer',
  'radio_operator',
  'medic',
  'weapons_specialist',
  'recon',
];

export type TextureKey =
  | 'grass'
  | 'dirt'
  | 'cobble'
  | 'snow'
  | 'concrete'
  | 'planks'
  | 'roof_tiles'
  | 'roof_slate'
  | 'brick'
  | 'plaster'
  | 'corrugated'
  | 'foliage'
  | 'rock';

export type UiTextureKey = 'leather' | 'wood' | 'canvas' | 'paper';

export type ArtKey = 'menu_desk' | 'mission_berlin' | 'mission_hongkong' | 'mission_arctic';

const TEXTURE_KEYS: TextureKey[] = [
  'grass',
  'dirt',
  'cobble',
  'snow',
  'concrete',
  'planks',
  'roof_tiles',
  'roof_slate',
  'brick',
  'plaster',
  'corrugated',
  'foliage',
  'rock',
];
const UI_KEYS: UiTextureKey[] = ['leather', 'wood', 'canvas', 'paper'];
const ART_KEYS: ArtKey[] = ['menu_desk', 'mission_berlin', 'mission_hongkong', 'mission_arctic'];

export const PROP_SPRITES = [
  'oak', 'fir', 'dead_tree', 'birch', 'snow_fir', 'snow_fir_small', 'snowdrift', 'dead_tree_snow',
  'bush', 'bush_flower', 'rocks', 'boulder', 'crate_stack', 'crate', 'barrel', 'fuel_drums',
  'tyres', 'hedgehog', 'wire_coil', 'sandbags', 'pallet', 'haystack', 'cart_wheel', 'tall_grass',
  'bush_snow', 'rocks_snow', 'boulder_snow', 'ice_block', 'crate_stack_snow', 'barrel_snow', 'fuel_drums_snow', 'tyres_snow',
  'hedgehog_snow', 'wire_coil_snow', 'sandbags_snow', 'snow_pile_shovel', 'sled', 'firewood_snow', 'signpost_snow', 'snow_pile_dirty',
] as const;
export type PropSpriteName = (typeof PROP_SPRITES)[number];

export const GROUND_DECALS = [
  'grass_tuft', 'wildflowers', 'pebbles', 'clover', 'oak_leaves', 'dandelion', 'dry_grass', 'mossy_stone',
  'puddle_mud', 'dirt_patch', 'twigs', 'mushrooms', 'grass_ring', 'poppies', 'stone_slab', 'straw',
  'concrete_cracks', 'oil_stain', 'manhole', 'bricks', 'puddle_asphalt', 'pavement_weeds', 'newspaper', 'coal',
  'snow_clump', 'slush_tracks', 'ice_puddle', 'snowy_rocks', 'footprints_snow', 'wet_snow', 'frost_grass', 'ice_chunks',
] as const;
export type GroundDecalName = (typeof GROUND_DECALS)[number];

export const CHARACTER_SHEETS = [
  'op_green_beret', 'op_marine', 'op_sniper', 'op_sapper', 'op_spy', 'op_engineer', 'op_radio_operator', 'op_medic', 'op_weapons_specialist', 'op_recon',
  'wp_soldier', 'wp_officer', 'wp_elite', 'wp_sniper', 'stasi_agent',
  'jade_soldier', 'jade_officer', 'jade_elite', 'jade_sniper',
  'arctic_soldier', 'arctic_officer', 'arctic_elite', 'arctic_sniper',
  'civilian', 'dog',
] as const;
export type CharacterSheetName = (typeof CHARACTER_SHEETS)[number];

export const assetUrl = (relativePath: string): string => {
  const base = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.BASE_URL : '/';
  return `${base}${relativePath.replace(/^\//, '')}`;
};

export const portraitUrl = (role: OperativeRole): string => assetUrl(`assets/portraits/${role}.webp`);
export const textureUrl = (key: TextureKey): string => assetUrl(`assets/textures/${key}.webp`);
export const uiTextureUrl = (key: UiTextureKey): string => assetUrl(`assets/ui/${key}.webp`);
export const artUrl = (key: ArtKey): string => assetUrl(`assets/art/${key}.webp`);

interface ManifestEntry {
  key: string;
  url: string;
  critical: boolean;
}

const buildManifest = (): ManifestEntry[] => [
  ...TEXTURE_KEYS.map((k) => ({ key: `tex:${k}`, url: textureUrl(k), critical: true })),
  ...UI_KEYS.map((k) => ({ key: `ui:${k}`, url: uiTextureUrl(k), critical: false })),
  ...ART_KEYS.map((k) => ({ key: `art:${k}`, url: artUrl(k), critical: false })),
  ...OPERATIVE_ROLES.map((r) => ({ key: `portrait:${r}`, url: portraitUrl(r), critical: false })),
  ...PROP_SPRITES.map((s) => ({ key: `sprite:${s}`, url: assetUrl(`assets/sprites/props/${s}.webp`), critical: false })),
  ...GROUND_DECALS.map((s) => ({ key: `sprite:${s}`, url: assetUrl(`assets/sprites/ground/${s}.webp`), critical: false })),
  ...CHARACTER_SHEETS.map((s) => ({ key: `char:${s}`, url: assetUrl(`assets/sprites/chars/${s}.webp`), critical: false })),
];

const imageCache = new Map<string, HTMLImageElement>();

export interface PreloadProgress {
  loaded: number;
  total: number;
  currentLabel: string;
}

export interface PreloadResult {
  failedCritical: string[];
  failedOptional: string[];
  durationMs: number;
}

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(img)).catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });

// Loads every bundled image before gameplay (PRD 18.17) and reports real progress.
export const preloadGameAssets = async (
  onProgress: (p: PreloadProgress) => void,
): Promise<PreloadResult> => {
  const t0 = performance.now();
  const manifest = buildManifest();
  let loaded = 0;
  const failedCritical: string[] = [];
  const failedOptional: string[] = [];
  onProgress({ loaded, total: manifest.length, currentLabel: 'Opening dossier' });

  await Promise.all(
    manifest.map(async (entry) => {
      if (imageCache.has(entry.key)) {
        loaded += 1;
        onProgress({ loaded, total: manifest.length, currentLabel: entry.key });
        return;
      }
      try {
        const img = await loadImage(entry.url);
        imageCache.set(entry.key, img);
      } catch {
        (entry.critical ? failedCritical : failedOptional).push(entry.url);
      }
      loaded += 1;
      onProgress({ loaded, total: manifest.length, currentLabel: entry.key });
    }),
  );

  return { failedCritical, failedOptional, durationMs: performance.now() - t0 };
};

export const getTextureImage = (key: TextureKey): HTMLImageElement | null =>
  imageCache.get(`tex:${key}`) ?? null;

export const getSpriteImage = (name: PropSpriteName | GroundDecalName): HTMLImageElement | null =>
  imageCache.get(`sprite:${name}`) ?? null;

export const getCharacterImage = (name: CharacterSheetName): HTMLImageElement | null => imageCache.get(`char:${name}`) ?? null;
