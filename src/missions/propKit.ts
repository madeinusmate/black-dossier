import { createRng } from '../sim/rng';
import type { FloorId, PropDef, PropKind, PropVisionBlock } from '../sim/types';

interface PropRule {
  collision: number;
  vision: PropVisionBlock;
  visionRadius: number;
}

// Gameplay footprint per prop kind, scaled by the prop's scale.
const PROP_RULES: Record<PropKind, PropRule> = {
  oak: { collision: 0.45, vision: 'full', visionRadius: 1.05 },
  pine: { collision: 0.4, vision: 'full', visionRadius: 0.85 },
  snow_pine: { collision: 0.4, vision: 'full', visionRadius: 0.85 },
  dead_tree: { collision: 0.3, vision: 'none', visionRadius: 0 },
  bush: { collision: 0, vision: 'low', visionRadius: 1.0 },
  rock: { collision: 0.85, vision: 'full', visionRadius: 0.8 },
  boulder: { collision: 1.45, vision: 'full', visionRadius: 1.35 },
  crate_stack: { collision: 0.95, vision: 'full', visionRadius: 0.85 },
  barrel: { collision: 0.4, vision: 'low', visionRadius: 0.4 },
  fuel_drums: { collision: 0.95, vision: 'low', visionRadius: 0.9 },
  telegraph_pole: { collision: 0.2, vision: 'none', visionRadius: 0 },
  lamp_post: { collision: 0.18, vision: 'none', visionRadius: 0 },
  hedgehog: { collision: 0.75, vision: 'none', visionRadius: 0 },
  wire_coil: { collision: 0.55, vision: 'none', visionRadius: 0 },
  rail_track: { collision: 0, vision: 'none', visionRadius: 0 },
  flag: { collision: 0.15, vision: 'none', visionRadius: 0 },
  snowdrift: { collision: 0, vision: 'low', visionRadius: 1.25 },
  bollard: { collision: 0.22, vision: 'none', visionRadius: 0 },
  junk_boat: { collision: 0, vision: 'none', visionRadius: 0 },
  crane: { collision: 0.8, vision: 'none', visionRadius: 0 },
  antenna_mast: { collision: 0.35, vision: 'none', visionRadius: 0 },
  tire_stack: { collision: 0.5, vision: 'low', visionRadius: 0.5 },
  lantern_string: { collision: 0, vision: 'none', visionRadius: 0 },
  radome: { collision: 2.1, vision: 'full', visionRadius: 2.0 },
};

interface PropOptions {
  rotation?: number;
  scale?: number;
  floor?: FloorId;
  length?: number;
  linkTo?: string;
}

let autoSeq = 0;

export const prop = (kind: PropKind, x: number, z: number, opts: PropOptions = {}, id?: string): PropDef => {
  const rule = PROP_RULES[kind];
  const scale = opts.scale ?? 1;
  autoSeq += 1;
  return {
    id: id ?? `${kind}_${Math.round(x * 10)}_${Math.round(z * 10)}_${autoSeq}`,
    kind,
    x,
    z,
    floor: opts.floor ?? 0,
    rotation: opts.rotation ?? 0,
    scale,
    collisionRadius: rule.collision * scale,
    vision: rule.vision,
    visionRadius: rule.visionRadius * scale,
    length: opts.length,
    linkTo: opts.linkTo,
  };
};

// Deterministic scatter inside a rectangle, rejecting points too close to each other.
export const scatter = (
  kinds: PropKind[],
  rect: { x: number; z: number; w: number; d: number },
  count: number,
  seed: number,
  scaleRange: [number, number] = [0.85, 1.2],
  minSpacing = 2.6,
): PropDef[] => {
  const rng = createRng(seed);
  const placed: PropDef[] = [];
  let attempts = 0;
  while (placed.length < count && attempts < count * 30) {
    attempts += 1;
    const x = rect.x + rng.next() * rect.w;
    const z = rect.z + rng.next() * rect.d;
    if (placed.some((p) => Math.hypot(p.x - x, p.z - z) < minSpacing)) continue;
    const kind = kinds[Math.floor(rng.next() * kinds.length)]!;
    placed.push(
      prop(kind, x, z, {
        rotation: rng.next() * Math.PI * 2,
        scale: scaleRange[0] + rng.next() * (scaleRange[1] - scaleRange[0]),
      }),
    );
  }
  return placed;
};

// A line of telegraph poles linked so the renderer can string wires between them.
export const poleLine = (points: Array<[number, number]>, prefix: string): PropDef[] =>
  points.map(([x, z], i) =>
    prop(
      'telegraph_pole',
      x,
      z,
      { rotation: 0, linkTo: i < points.length - 1 ? `${prefix}_${i + 1}` : undefined },
      `${prefix}_${i}`,
    ),
  );
