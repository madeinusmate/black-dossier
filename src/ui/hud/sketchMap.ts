import { createRng } from '../../sim/rng';
import type { FloorId, WorldState } from '../../sim/types';

export interface SketchMapOptions {
  width: number;
  height: number;
  floor: FloorId;
  padding: number;
  viewport?: Array<{ x: number; z: number }> | null;
  detailed: boolean;
}

export interface SketchTransform {
  toCanvas: (x: number, z: number) => [number, number];
  toWorld: (cx: number, cy: number) => { x: number; z: number };
  scale: number;
}

const GRAPHITE = 'rgba(48, 46, 52, 0.85)';
const GRAPHITE_LIGHT = 'rgba(48, 46, 52, 0.4)';
const RED = 'rgba(176, 34, 26, 0.9)';
const BLUE = 'rgba(28, 63, 138, 0.92)';
const GREEN = 'rgba(30, 110, 52, 0.95)';
const ROUTE_WALK = 'rgba(20, 52, 120, 0.92)';
const ROUTE_RUN = 'rgba(122, 78, 18, 0.94)';

export const computeSketchTransform = (world: WorldState, opts: SketchMapOptions): SketchTransform => {
  const mw = world.missionDef.mapWidth;
  const md = world.missionDef.mapDepth;
  const scale = Math.min((opts.width - opts.padding * 2) / mw, (opts.height - opts.padding * 2) / md);
  const ox = (opts.width - mw * scale) / 2;
  const oz = (opts.height - md * scale) / 2;
  return {
    scale,
    toCanvas: (x, z) => [ox + x * scale, oz + z * scale],
    toWorld: (cx, cy) => ({ x: (cx - ox) / scale, z: (cy - oz) / scale }),
  };
};

// Hand-drawn line: a few overlapping jittered strokes like a soft pencil.
const pencilLine = (
  ctx: CanvasRenderingContext2D,
  rng: ReturnType<typeof createRng>,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width = 1.3,
  color = GRAPHITE,
  passes = 2,
  jitter = 0.7,
): void => {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let p = 0; p < passes; p++) {
    ctx.lineWidth = width * (0.7 + rng.next() * 0.5);
    const j = jitter;
    ctx.beginPath();
    ctx.moveTo(x1 + (rng.next() - 0.5) * j, y1 + (rng.next() - 0.5) * j);
    const mx = (x1 + x2) / 2 + (rng.next() - 0.5) * j * 1.5;
    const my = (y1 + y2) / 2 + (rng.next() - 0.5) * j * 1.5;
    ctx.quadraticCurveTo(mx, my, x2 + (rng.next() - 0.5) * j, y2 + (rng.next() - 0.5) * j);
    ctx.stroke();
  }
};

const scribbleCircle = (
  ctx: CanvasRenderingContext2D,
  rng: ReturnType<typeof createRng>,
  cx: number,
  cy: number,
  r: number,
  color = GRAPHITE,
  width = 1.2,
): void => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  const turns = 1.15;
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 * turns + rng.next() * 0.05;
    const rr = r * (0.88 + rng.next() * 0.22);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
};

const hatchRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing: number,
  color = GRAPHITE_LIGHT,
): void => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  for (let d = -h; d < w + h; d += spacing) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h, y + h);
    ctx.stroke();
  }
  ctx.restore();
};

interface RouteMark {
  x: number;
  z: number;
  waypoint: boolean;
  destination: boolean;
  stair: boolean;
}

const nodeIsWaypoint = (node: object): boolean =>
  'waypoint' in node && (node as { waypoint?: boolean }).waypoint === true;

const drawDestinationMark = (
  ctx: CanvasRenderingContext2D,
  canvasX: number,
  canvasY: number,
  ink: string,
  detailed: boolean,
): void => {
  const arm = detailed ? 6 : 4;
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = detailed ? 1.8 : 1.5;
  ctx.beginPath();
  ctx.arc(canvasX, canvasY, arm + 2.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(canvasX - arm, canvasY - arm);
  ctx.lineTo(canvasX + arm, canvasY + arm);
  ctx.moveTo(canvasX + arm, canvasY - arm);
  ctx.lineTo(canvasX - arm, canvasY + arm);
  ctx.stroke();
  ctx.restore();
};

const drawWaypointMark = (
  ctx: CanvasRenderingContext2D,
  canvasX: number,
  canvasY: number,
  ink: string,
  detailed: boolean,
): void => {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = detailed ? 1.5 : 1.2;
  ctx.beginPath();
  ctx.arc(canvasX, canvasY, detailed ? 4.5 : 3.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
};

const LINK_INK = '#6a3414';

const drawFloorLinkMark = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: 'stairs' | 'ladder' | 'climb_wall' | 'water_ramp',
  detailed: boolean,
): void => {
  const box = detailed ? 16 : 11;
  ctx.save();
  ctx.fillStyle = 'rgba(246, 236, 208, 0.96)';
  ctx.strokeStyle = LINK_INK;
  ctx.lineWidth = detailed ? 1.6 : 1.2;
  ctx.fillRect(x - box / 2, y - box / 2, box, box);
  ctx.strokeRect(x - box / 2, y - box / 2, box, box);
  ctx.beginPath();
  if (type === 'ladder') {
    ctx.moveTo(x - 3, y - 5);
    ctx.lineTo(x - 3, y + 5);
    ctx.moveTo(x + 3, y - 5);
    ctx.lineTo(x + 3, y + 5);
    for (const rung of [-2.5, 0, 2.5]) {
      ctx.moveTo(x - 3, y + rung);
      ctx.lineTo(x + 3, y + rung);
    }
  } else if (type === 'climb_wall') {
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x - 3, y + 1);
    ctx.lineTo(x + 3, y - 1);
    ctx.lineTo(x, y - 5);
  } else {
    for (const step of [-3.5, -0.5, 2.5]) {
      ctx.moveTo(x - 5, y + step);
      ctx.lineTo(x + 2 + step, y + step);
    }
  }
  ctx.stroke();
  if (detailed) {
    const word = type === 'ladder' ? 'Ladder' : type === 'climb_wall' ? 'Climb' : type === 'water_ramp' ? 'Ramp' : 'Stairs';
    ctx.font = "bold 13px 'Reenie Beanie', cursive";
    ctx.fillStyle = LINK_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(word, x, y + box / 2 + 1);
  }
  ctx.restore();
};

const drawStairMark = (
  ctx: CanvasRenderingContext2D,
  canvasX: number,
  canvasY: number,
  detailed: boolean,
): void => {
  const originX = canvasX + (detailed ? 11 : 8);
  ctx.save();
  ctx.strokeStyle = GRAPHITE;
  ctx.lineWidth = 1.1;
  for (const rung of [-3, 0, 3]) {
    ctx.beginPath();
    ctx.moveTo(originX - 4, canvasY + rung);
    ctx.lineTo(originX + 4, canvasY + rung);
    ctx.stroke();
  }
  ctx.restore();
};

const drawSelectedRoutes = (
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  transform: SketchTransform,
  floor: FloorId,
  detailed: boolean,
  mapWidth: number,
): void => {
  for (const operative of world.operatives) {
    if (!operative.alive || operative.extracted || !operative.selected) continue;
    const path = operative.path;
    if (operative.pathIndex >= path.length) continue;
    const ink = operative.moveMode === 'run' ? ROUTE_RUN : ROUTE_WALK;
    const runs: RouteMark[][] = [];
    let run: RouteMark[] = [];
    const commitRun = (): void => {
      if (run.length === 0) return;
      runs.push(run);
      run = [];
    };
    let previousFloor: FloorId = operative.floor;
    if (operative.floor === floor) {
      run.push({ x: operative.pos.x, z: operative.pos.z, waypoint: false, destination: false, stair: false });
    }
    for (let index = operative.pathIndex; index < path.length; index += 1) {
      const node = path[index];
      if (!node) continue;
      const destination = index === path.length - 1;
      if (node.floor !== floor) {
        const leaving = run[run.length - 1];
        if (leaving) leaving.stair = true;
        commitRun();
        previousFloor = node.floor;
        continue;
      }
      run.push({
        x: node.x,
        z: node.z,
        waypoint: !destination && nodeIsWaypoint(node),
        destination,
        stair: previousFloor !== floor,
      });
      previousFloor = node.floor;
    }
    commitRun();

    for (const points of runs) {
      if (points.length >= 2) {
        ctx.save();
        ctx.setLineDash(detailed ? [8, 5] : [4, 3]);
        ctx.lineWidth = detailed ? 2.15 : 1.65;
        ctx.strokeStyle = ink;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let index = 0; index < points.length; index += 1) {
          const point = points[index];
          if (!point) continue;
          const [canvasX, canvasY] = transform.toCanvas(point.x, point.z);
          if (index === 0) ctx.moveTo(canvasX, canvasY);
          else ctx.lineTo(canvasX, canvasY);
        }
        ctx.stroke();
        ctx.restore();
      }
      for (const point of points) {
        const [canvasX, canvasY] = transform.toCanvas(point.x, point.z);
        if (point.destination) drawDestinationMark(ctx, canvasX, canvasY, ink, detailed);
        else if (point.waypoint) drawWaypointMark(ctx, canvasX, canvasY, ink, detailed);
        if (point.stair) drawStairMark(ctx, canvasX, canvasY, detailed);
        if (detailed && point.destination) {
          ctx.save();
          ctx.fillStyle = ink;
          ctx.font = "bold 15px 'Reenie Beanie', cursive";
          const label = operative.codename.slice(0, 3);
          ctx.fillText(label, Math.max(4, Math.min(canvasX + 8, mapWidth - 28)), Math.max(14, canvasY - 8));
          ctx.restore();
        }
      }
    }
  }
};

export const drawSketchMap = (
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  opts: SketchMapOptions,
): SketchTransform => {
  const t = computeSketchTransform(world, opts);
  const rng = createRng(world.missionDef.index * 101 + opts.floor);
  const s = t.scale;
  const overview = !opts.detailed && s < 0.6;
  const inkJitter = opts.detailed ? 0.7 : 0.16;
  const frameWidth = opts.detailed ? 1.4 : 1.7;
  const framePasses = opts.detailed ? 2 : 1;
  ctx.clearRect(0, 0, opts.width, opts.height);

  // Map border like a hand-ruled frame
  const [bx0, by0] = t.toCanvas(0, 0);
  const [bx1, by1] = t.toCanvas(world.missionDef.mapWidth, world.missionDef.mapDepth);
  pencilLine(ctx, rng, bx0, by0, bx1, by0, frameWidth, GRAPHITE, framePasses, inkJitter);
  pencilLine(ctx, rng, bx1, by0, bx1, by1, frameWidth, GRAPHITE, framePasses, inkJitter);
  pencilLine(ctx, rng, bx1, by1, bx0, by1, frameWidth, GRAPHITE, framePasses, inkJitter);
  pencilLine(ctx, rng, bx0, by1, bx0, by0, frameWidth, GRAPHITE, framePasses, inkJitter);

  // Water & ice (supports curved polygons and rounded coastlines)
  const traceMapZone = (z: (typeof world.floorZones)[number]): void => {
    ctx.beginPath();
    if (z.polygon && z.polygon.length >= 3) {
      z.polygon.forEach(([px, pz], idx) => {
        const [cx, cy] = t.toCanvas(px, pz);
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.closePath();
    } else {
      const [x, y] = t.toCanvas(z.x, z.z);
      const r = Math.min((z.cornerRadius ?? 0) * s, z.w * s * 0.45, z.d * s * 0.45);
      if (r > 0.5) ctx.roundRect(x, y, z.w * s, z.d * s, r);
      else ctx.rect(x, y, z.w * s, z.d * s);
    }
  };

  for (const z of world.floorZones) {
    if (z.floor !== 0) continue;
    if (z.isShadow && z.surface === 'grass') {
      traceMapZone(z);
      ctx.fillStyle = 'rgba(61, 103, 62, 0.13)';
      ctx.fill();
      continue;
    }
    if (z.surface === 'water') {
      ctx.save();
      traceMapZone(z);
      ctx.fillStyle = 'rgba(42, 108, 152, 0.2)';
      ctx.fill();
      ctx.clip();
      const [x, y] = t.toCanvas(z.x, z.z);
      ctx.strokeStyle = 'rgba(35, 84, 138, 0.45)';
      ctx.lineWidth = 0.9;
      for (let wy = y + 6; wy < y + z.d * s - 2; wy += 9) {
        ctx.beginPath();
        for (let wx = x + 2; wx < x + z.w * s - 2; wx += 4) {
          const yy = wy + Math.sin(wx * 0.32) * 1.4;
          if (wx === x + 2) ctx.moveTo(wx, yy);
          else ctx.lineTo(wx, yy);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else if (z.surface === 'ice') {
      traceMapZone(z);
      ctx.fillStyle = 'rgba(130, 178, 212, 0.32)';
      ctx.fill();
    } else if ((z.surface === 'concrete' || z.surface === 'wood' || z.surface === 'cobble' || z.surface === 'grass' || z.surface === 'wade') && (z.polygon || z.cornerRadius)) {
      traceMapZone(z);
      ctx.fillStyle = z.surface === 'wood' ? 'rgba(165, 132, 88, 0.45)' : 'rgba(225, 212, 180, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 36, 22, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Paths from the ground paint
  if (opts.detailed) {
    for (const stroke of world.missionDef.groundPaint) {
      if (stroke.kind !== 'path' && stroke.kind !== 'tracks') continue;
      ctx.setLineDash([4, 4]);
      for (let i = 0; i < stroke.points.length - 1; i++) {
        const [ax, ay] = t.toCanvas(stroke.points[i]![0], stroke.points[i]![1]);
        const [cx2, cy2] = t.toCanvas(stroke.points[i + 1]![0], stroke.points[i + 1]![1]);
        pencilLine(ctx, rng, ax, ay, cx2, cy2, 0.8, GRAPHITE_LIGHT, 1);
      }
      ctx.setLineDash([]);
    }
  }

  // Floor zones of interest (interiors hatched)
  for (const z of world.floorZones) {
    if (z.floor !== opts.floor) continue;
    if (z.surface === 'interior' || (opts.floor === 1 && z.surface === 'roof')) {
      const [x, y] = t.toCanvas(z.x, z.z);
      if (overview) {
        ctx.fillStyle = 'rgba(48, 46, 52, 0.42)';
        ctx.fillRect(x, y, z.w * s, z.d * s);
      } else hatchRect(ctx, x, y, z.w * s, z.d * s, opts.detailed ? 6 : 5);
    }
  }

  // Walls & fences
  for (const w of world.walls) {
    if (w.floor !== opts.floor) continue;
    if (overview && (w.buildingId || w.lowCover)) continue;
    const [x1, y1] = t.toCanvas(w.x1, w.z1);
    const [x2, y2] = t.toCanvas(w.x2, w.z2);
    if (overview) {
      pencilLine(ctx, rng, x1, y1, x2, y2, 0.8, GRAPHITE_LIGHT, 1, 0);
    } else if (w.material === 'fence') {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.floor(len / 6));
      ctx.strokeStyle = GRAPHITE;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < n; i++) {
        const tx = x1 + ((x2 - x1) * (i + 0.5)) / n;
        const ty = y1 + ((y2 - y1) * (i + 0.5)) / n;
        ctx.beginPath();
        ctx.moveTo(tx - 2.2, ty - 2.2);
        ctx.lineTo(tx + 2.2, ty + 2.2);
        ctx.moveTo(tx + 2.2, ty - 2.2);
        ctx.lineTo(tx - 2.2, ty + 2.2);
        ctx.stroke();
      }
    } else {
      const wallWidth = Math.min(w.lowCover ? 1.15 : 2, Math.max(0.65, s));
      const wallPasses = opts.detailed ? (w.lowCover ? 1 : 2) : 1;
      pencilLine(ctx, rng, x1, y1, x2, y2, wallWidth, GRAPHITE, wallPasses, inkJitter);
    }
  }

  // Doors
  for (const d of world.doors) {
    if (d.floor !== opts.floor) continue;
    if (overview && d.state !== 'locked') continue;
    const [x, y] = t.toCanvas(d.x, d.z);
    const doorSize = Math.min(5, Math.max(2, 2.8 * s));
    ctx.fillStyle = d.state === 'locked' ? RED : d.state === 'open' ? 'rgba(236,226,196,1)' : GRAPHITE;
    ctx.fillRect(x - doorSize / 2, y - doorSize / 2, doorSize, doorSize);
  }

  // Props: trees, rocks
  if (!overview) for (const p of world.missionDef.props) {
    if (p.floor !== opts.floor) continue;
    const [x, y] = t.toCanvas(p.x, p.z);
    const tree = p.kind === 'oak' || p.kind === 'pine' || p.kind === 'snow_pine' || p.kind === 'palm_tree' || p.kind === 'banyan_tree';
    const shrub = p.kind === 'bush';
    const rock = p.kind === 'rock' || p.kind === 'boulder' || p.kind === 'crate_stack' || p.kind === 'radome';
    if (!tree && !shrub && !rock) continue;
    const radius = Math.max(0.8, (tree ? 1.3 * p.scale : shrub ? 0.9 * p.scale : p.collisionRadius) * s);
    const color = shrub ? GRAPHITE_LIGHT : GRAPHITE;
    const stroke = tree ? 1 : shrub ? 0.9 : 1.4;
    if (opts.detailed) scribbleCircle(ctx, rng, x, y, radius, color, stroke);
    else {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = stroke;
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // District names go in the gutter along the north edge of each block.
  if (opts.detailed && s >= 0.75) {
    ctx.save();
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#efe4c6';
    ctx.fillStyle = '#4d4233';
    for (const mk of world.markers) {
      if (mk.type !== 'waypoint' || !mk.id.startsWith('district_')) continue;
      const [x, y] = t.toCanvas(mk.pos.x, mk.pos.z - 33);
      ctx.strokeText(mk.label, x, y + 3, 80 * s);
      ctx.fillText(mk.label, x, y + 3, 80 * s);
    }
    ctx.restore();
  }

  // Stairs, ladders, and climbs. A boxed mark, so they don't disappear into the wall ink.
  for (const link of world.missionDef.floorLinks) {
    if (overview) break;
    if (link.fromFloor !== opts.floor && link.toFloor !== opts.floor) continue;
    const pos = link.fromFloor === opts.floor ? link.fromPos : link.toPos;
    const [x, y] = t.toCanvas(pos.x, pos.z);
    drawFloorLinkMark(ctx, x, y, link.type, opts.detailed);
  }

  // Tactical markers (resupply, danger zones)
  for (const mk of world.markers) {
    if (mk.floor !== opts.floor) continue;
    const [x, y] = t.toCanvas(mk.pos.x, mk.pos.z);
    if (mk.type === 'danger_zone' && mk.radius) {
      ctx.setLineDash(mk.confirmed ? [] : [4, 3]);
      scribbleCircle(ctx, rng, x, y, mk.radius * s, RED, 1.2);
      ctx.setLineDash([]);
    } else if (mk.type === 'resupply') {
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x - 4, y - 4, 8, 8);
      ctx.beginPath();
      ctx.moveTo(x, y - 3);
      ctx.lineTo(x, y + 3);
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + 3, y);
      ctx.stroke();
    } else if (mk.type === 'insertion') {
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 6);
      ctx.lineTo(x + 4, y - 4);
      ctx.moveTo(x + 4, y - 4);
      ctx.lineTo(x - 1, y - 4);
      ctx.moveTo(x + 4, y - 4);
      ctx.lineTo(x + 4, y + 1);
      ctx.stroke();
    }
  }

  // Extraction X
  const ex = world.missionDef.extractionPoint;
  if (ex.floor === opts.floor) {
    const [x, y] = t.toCanvas(ex.pos.x, ex.pos.z);
    const r = Math.max(opts.detailed ? 6 : 3.5, ex.radius * s * 0.6);
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.stroke();
    scribbleCircle(ctx, rng, x, y, r * 1.5, GREEN, 1.2);
  }

  // Objectives: red circles numbered, struck through once complete
  let objNum = 0;
  for (const obj of world.objectives) {
    if (obj.hiddenUntilUnlocked || !obj.targetPos || obj.type === 'extract') continue;
    objNum += 1;
    if ((obj.targetFloor ?? 0) !== opts.floor) continue;
    const [x, y] = t.toCanvas(obj.targetPos.x, obj.targetPos.z);
    const color = obj.kind === 'primary' ? RED : 'rgba(176, 110, 26, 0.9)';
    scribbleCircle(ctx, rng, x, y, opts.detailed ? 9 : 6, color, 1.6);
    if (opts.detailed) {
      ctx.fillStyle = color;
      ctx.font = "bold 13px 'Reenie Beanie', cursive";
      ctx.fillText(String(objNum), x + 9, y - 7);
    }
    if (obj.status === 'completed') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 7);
      ctx.lineTo(x + 7, y + 7);
      ctx.stroke();
    }
  }

  // Enemies: confirmed contacts, uncertain estimates, revealed patrols
  for (const en of world.enemies) {
    if (en.floor !== opts.floor) continue;
    if (en.patrolRevealed && en.patrolRoute.length > 1 && en.bodyState === 'alive') {
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(176, 34, 26, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      en.patrolRoute.forEach((wp, i) => {
        const [x, y] = t.toCanvas(wp.x, wp.z);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (en.spottedByPlayer) {
      const [x, y] = t.toCanvas(en.pos.x, en.pos.z);
      if (en.bodyState !== 'alive') {
        ctx.strokeStyle = GRAPHITE;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - 2.5, y - 2.5);
        ctx.lineTo(x + 2.5, y + 2.5);
        ctx.moveTo(x + 2.5, y - 2.5);
        ctx.lineTo(x - 2.5, y + 2.5);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = en.archetype === 'civilian' ? GRAPHITE_LIGHT : RED;
      ctx.beginPath();
      ctx.arc(x, y, opts.detailed ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(en.facing) * 7, y + Math.sin(en.facing) * 7);
      ctx.stroke();
    } else if (en.uncertainPos) {
      const [x, y] = t.toCanvas(en.uncertainPos.x, en.uncertainPos.z);
      ctx.setLineDash([2, 2]);
      scribbleCircle(ctx, rng, x, y, opts.detailed ? 8 : 6, RED, 1);
      ctx.setLineDash([]);
      ctx.fillStyle = RED;
      ctx.font = "bold 14px 'Reenie Beanie', cursive";
      ctx.fillText('?', x - 2.5, y + 4);
    }
  }

  // Remote recon devices
  for (const d of world.remoteDevices) {
    if (d.floor !== opts.floor || !d.active) continue;
    const [x, y] = t.toCanvas(d.pos.x, d.pos.z);
    ctx.setLineDash([2, 3]);
    scribbleCircle(ctx, rng, x, y, d.radius * s, 'rgba(20, 120, 110, 0.6)', 1);
    ctx.setLineDash([]);
  }

  drawSelectedRoutes(ctx, world, t, opts.floor, opts.detailed, opts.width);

  // Operatives
  for (const op of world.operatives) {
    if (!op.alive || op.extracted || op.floor !== opts.floor) continue;
    const [x, y] = t.toCanvas(op.pos.x, op.pos.z);
    ctx.fillStyle = BLUE;
    ctx.beginPath();
    ctx.arc(x, y, opts.detailed ? 4 : 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (op.selected) {
      if (opts.detailed) scribbleCircle(ctx, rng, x, y, 7, BLUE, 1.1);
      else {
        ctx.beginPath();
        ctx.strokeStyle = BLUE;
        ctx.lineWidth = 1.45;
        ctx.arc(x, y, 5.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (opts.detailed) {
      ctx.font = "bold 15px 'Reenie Beanie', cursive";
      ctx.fillText(op.codename.slice(0, 3), x + 6, y + 4);
    }
  }

  // Current camera view
  if (opts.viewport && opts.viewport.length === 4) {
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = opts.detailed ? 'rgba(28, 63, 138, 0.55)' : 'rgba(20, 52, 120, 0.82)';
    ctx.lineWidth = opts.detailed ? 1.2 : 1.55;
    ctx.beginPath();
    opts.viewport.forEach((p, i) => {
      const [x, y] = t.toCanvas(p.x, p.z);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  }

  return t;
};
