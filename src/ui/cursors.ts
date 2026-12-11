import { assetUrl } from '../render/assets';

export type CursorKind =
  | 'default'
  | 'walk'
  | 'run'
  | 'subdue'
  | 'knife'
  | 'shoot'
  | 'interact'
  | 'key'
  | 'examine'
  | 'carry'
  | 'ability'
  | 'forbidden'
  | 'sync';

// Hotspots (in the 32x32 rendered cursor) match public/assets/px/cursors/hotspots.json
const HOTSPOTS: Record<CursorKind, [number, number]> = {
  default: [0, 0],
  shoot: [14, 14],
  forbidden: [12, 14],
  walk: [4, 4],
  run: [4, 4],
  subdue: [12, 8],
  knife: [26, 4],
  interact: [28, 12],
  key: [6, 6],
  examine: [10, 10],
  carry: [16, 16],
  ability: [16, 16],
  sync: [16, 16],
};

const cache = new Map<string, string>();

/** The armed weapon, tool or gadget becomes the pointer, as in Commandos; its centre is the hotspot. */
export const itemCursorCss = (icon: string): string => {
  const key = `item:${icon}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const css = `url("${assetUrl(`assets/px/icons/${icon}.png`)}") 16 16, crosshair`;
  cache.set(key, css);
  return css;
};

export const cursorCss = (kind: CursorKind): string => {
  const hit = cache.get(kind);
  if (hit) return hit;
  const [hx, hy] = HOTSPOTS[kind];
  const css = `url("${assetUrl(`assets/px/cursors/${kind}.png`)}") ${hx} ${hy}, ${kind === 'forbidden' ? 'not-allowed' : 'auto'}`;
  cache.set(kind, css);
  return css;
};
