// Visual QA harness: drives the installed Chrome against the dev server and saves screenshots.
// Usage: node scripts/screenshot.mjs <name>=<query>[::<actions>] [...]
//   e.g. node scripts/screenshot.mjs m1="screen=mission&m=1" map="screen=mission&m=1::key:m"
//   actions are comma separated: key:<Key>, hold:<Key>:<ms>, click:<visible text>, wait:<ms>,
//   focus:<x>:<z>, zoom:<delta>, examine:<enemyId>  (the last three use the dev-only window.__BD_DEBUG hook)
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BD_URL ?? 'http://localhost:5173/';
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.resolve('scripts/previews');
fs.mkdirSync(OUT, { recursive: true });

const shots = process.argv.slice(2).map((arg) => {
  const [name, ...rest] = arg.split('=');
  const [query, actions = ''] = rest.join('=').split('::');
  return { name, query, actions: actions ? actions.split(',') : [] };
});

const runAction = async (page, action) => {
  const [kind, ...valueParts] = action.split(':');
  const value = valueParts.join(':');
  if (kind === 'key') await page.keyboard.press(value);
  else if (kind === 'hold') {
    const [key, ms = '600'] = value.split(':');
    await page.keyboard.down(key);
    await new Promise((r) => setTimeout(r, Number(ms)));
    await page.keyboard.up(key);
  }
  else if (kind === 'wait') await new Promise((r) => setTimeout(r, Number(value)));
  else if (kind === 'focus') {
    const [x, z] = value.split(':').map(Number);
    await page.evaluate((fx, fz) => window.__BD_DEBUG?.focus(fx, fz), x, z);
    await new Promise((r) => setTimeout(r, 1200));
  } else if (kind === 'move') {
    const [x, y] = value.split(':').map(Number);
    await page.mouse.move(x, y, { steps: 4 });
  } else if (kind === 'wing') {
    const hit = value !== 'still';
    const posed = await page.evaluate(() => {
      const world = window.__BD_DEBUG?.world();
      const enemy = world?.enemies.find((e) => e.bodyState === 'alive' && e.floor === 0 && e.id === 'en_b_gate')
        ?? world?.enemies.find((e) => e.bodyState === 'alive' && e.floor === 0);
      if (!enemy) return null;
      enemy.path = [];
      enemy.pathIndex = 0;
      enemy.patrolRoute = [];
      window.__BD_DEBUG.focus(enemy.pos.x, enemy.pos.z);
      window.__BD_DEBUG.zoom(-16);
      return { id: enemy.id, x: enemy.pos.x, z: enemy.pos.z };
    });
    if (!posed) throw new Error('no living guard to wing');
    await new Promise((r) => setTimeout(r, 900));
    if (hit) {
      await page.evaluate((id) => {
        const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
        enemy.hp = Math.max(1, Math.round(enemy.maxHp * 0.55));
        enemy.facing = 0;
      }, posed.id);
      await new Promise((r) => setTimeout(r, 60));
    }
    console.log(`${hit ? 'winged' : 'held'} ${posed.id} @${posed.x.toFixed(0)},${posed.z.toFixed(0)}`);
    return;
  } else if (kind === 'fell') {
    const hold = Number(value || '180');
    const posed = await page.evaluate(() => {
      const world = window.__BD_DEBUG?.world();
      const enemy = world?.enemies.find((e) => e.bodyState === 'alive' && e.floor === 0);
      if (!enemy) return null;
      window.__BD_DEBUG.focus(enemy.pos.x, enemy.pos.z);
      window.__BD_DEBUG.zoom(-16);
      return { id: enemy.id, x: enemy.pos.x, z: enemy.pos.z };
    });
    if (!posed) throw new Error('no living guard to drop');
    await new Promise((r) => setTimeout(r, 900));
    await page.evaluate((id) => {
      const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
      enemy.hp = 0;
      enemy.bodyState = 'dead';
    }, posed.id);
    console.log(`dropped ${posed.id} @${posed.x.toFixed(0)},${posed.z.toFixed(0)} hold ${hold}`);
    await new Promise((r) => setTimeout(r, hold));
    return;
  } else if (kind === 'lob') {
    const [x, z, kindName = 'lure', hold = '700'] = value.split(':');
    const started = await page.evaluate((wx, wz, which) => window.__BD_DEBUG?.throwAt?.(wx, wz, which), Number(x), Number(z), kindName);
    if (!started) throw new Error(`could not throw at ${x},${z}`);
    console.log(`threw ${kindName} toward ${x},${z}`);
    await new Promise((r) => setTimeout(r, Number(hold)));
    const state = await page.evaluate(() => {
      const world = window.__BD_DEBUG.world();
      const op = world.operatives.find((o) => o.selected) ?? world.operatives[0];
      return {
        thrown: world.thrown.map((item) => ({
          kind: item.kind,
          ttl: Number(item.ttl.toFixed(2)),
          max: Number(item.maxTtl.toFixed(2)),
          from: `${item.from.x.toFixed(1)},${item.from.z.toFixed(1)}`,
          to: `${item.to.x.toFixed(1)},${item.to.z.toFixed(1)}`,
        })),
        sounds: world.sounds.filter((s) => s.category === 'distraction').map((s) => `${s.text ?? ''}@${s.pos.x.toFixed(1)},${s.pos.z.toFixed(1)} r${s.maxRadius}`),
        feedback: op?.lastFeedback,
        action: op?.activeAction?.abilityId ?? null,
        screen: world.thrown[0]
          ? window.__BD_DEBUG.screen(
            world.thrown[0].from.x + (world.thrown[0].to.x - world.thrown[0].from.x) * (1 - world.thrown[0].ttl / world.thrown[0].maxTtl),
            2.4,
            world.thrown[0].from.z + (world.thrown[0].to.z - world.thrown[0].from.z) * (1 - world.thrown[0].ttl / world.thrown[0].maxTtl),
          )
          : null,
      };
    });
    console.log(JSON.stringify(state));
    return;
  } else if (kind === 'aim-ground') {
    const [tx, tz] = value.split(':').map(Number);
    const pos = await page.evaluate((gx, gz) => {
      const debug = window.__BD_DEBUG;
      let best = null;
      for (let y = 130; y < 760; y += 16) {
        for (let x = 70; x < 1500; x += 20) {
          const hit = debug.pick(x, y);
          if (!hit || hit.kind !== 'ground') continue;
          const dist = Math.hypot(hit.x - gx, hit.z - gz);
          if (!best || dist < best.dist) best = { dist, sx: x, sy: y, x: hit.x, z: hit.z };
        }
      }
      return best;
    }, tx, tz);
    if (!pos) throw new Error(`no visible ground near ${tx},${tz}`);
    console.log(`aim ground ${pos.x.toFixed(1)},${pos.z.toFixed(1)} (${pos.dist.toFixed(1)}m off) @${pos.sx},${pos.sy}`);
    await page.mouse.move(pos.sx, pos.sy, { steps: 8 });
    await new Promise((r) => setTimeout(r, 400));
    const count = await page.evaluate(() => window.__BD_DEBUG.previewCount());
    console.log(`preview nodes ${count}`);
  } else if (kind === 'cursor') {
    const [x, z, y = '0.2', mode = ''] = value.split(':');
    const pos = await page.evaluate((wx, wy, wz) => window.__BD_DEBUG?.screen(wx, wy, wz), Number(x), Number(y), Number(z));
    if (!pos) throw new Error(`cursor target ${x},${z} is off screen`);
    if (mode === 'run') await page.keyboard.down('Shift');
    await page.mouse.move(pos.x, pos.y, { steps: 8 });
    await new Promise((r) => setTimeout(r, 320));
    if (mode === 'run') await page.keyboard.up('Shift');
  } else if (kind === 'lclick') {
    const [x, y] = value.split(':').map(Number);
    await page.mouse.move(x, y, { steps: 3 });
    await page.mouse.down();
    await page.mouse.up();
  } else if (kind === 'altrclick') {
    const [x, y] = value.split(':').map(Number);
    await page.mouse.move(x, y);
    await page.keyboard.down('Alt');
    await page.mouse.click(x, y, { button: 'right' });
    await page.keyboard.up('Alt');
  } else if (kind === 'hover-enemy') {
    const pos = await page.evaluate((id) => {
      const w = window.__BD_DEBUG?.world();
      const en = w?.enemies.find((e) => e.id === id);
      return en ? window.__BD_DEBUG.screen(en.pos.x, en.floor * 4 + 0.9, en.pos.z) : null;
    }, value);
    if (!pos) throw new Error(`enemy ${value} not on screen`);
    await page.mouse.move(pos.x, pos.y, { steps: 4 });
  } else if (kind === 'fire-when') {
    const [enemyId, codename = 'VANGUARD'] = value.split(':');
    let open = false;
    for (let step = 0; step < 24; step++) {
      await new Promise((r) => setTimeout(r, 500));
      const sight = await page.evaluate((id, name) => window.__BD_DEBUG?.sight?.(name, id), enemyId, codename);
      if (!sight?.alive) {
        console.log(`${codename} is down`);
        break;
      }
      if (step % 2 === 0) console.log(`${step}: ${sight.blocked} ${sight.dist.toFixed(1)}m`);
      if (sight.blocked === 'none' && sight.dist + 0.4 <= sight.range) {
        open = true;
        await page.evaluate((id, name) => {
          const seen = window.__BD_DEBUG.sight(name, id);
          window.__BD_DEBUG.focus(seen.ex, seen.ez);
          window.__BD_DEBUG.zoom(-4);
        }, enemyId, codename);
        break;
      }
    }
    if (!open) {
      console.log('still out of range or blocked');
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
    for (let attempt = 0; attempt < 8; attempt++) {
      await page.evaluate((id) => {
        const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
        window.__BD_DEBUG.fire(enemy.pos.x, enemy.pos.z, enemy.id);
      }, enemyId);
      await new Promise((r) => setTimeout(r, 250));
      const sight = await page.evaluate((id, name) => window.__BD_DEBUG.sight(name, id), enemyId, codename);
      console.log(`shot ${attempt + 1}: ${sight.body} hp=${sight.hp}`);
      if (sight.body !== 'alive') break;
      await new Promise((r) => setTimeout(r, 1200));
    }
    await new Promise((r) => setTimeout(r, 400));
    return;
  } else if (kind === 'path') {
    const [x, z, codename = 'VANGUARD'] = value.split(':');
    const text = await page.evaluate((ox, oz, name) => {
      window.__BD_DEBUG?.order?.(ox, oz, 'run', name);
      const op = window.__BD_DEBUG?.world()?.operatives.find((o) => o.codename === name);
      const pts = (op?.path ?? []).slice(0, 14).map((p) => `${p.x.toFixed(0)},${p.z.toFixed(0)}`);
      return `${name} ${pts.length} waypoints: ${pts.join(' > ') || 'none'}`;
    }, Number(x), Number(z), codename);
    console.log(text);
  } else if (kind === 'drop') {
    const [enemyId, codename = 'LONGBOW'] = value.split(':');
    const spot = await page.evaluate((id, name) => {
      const spots = window.__BD_DEBUG?.nest?.(id) ?? [];
      const op = window.__BD_DEBUG?.world()?.operatives.find((o) => o.codename === name);
      if (!op || spots.length === 0) return null;
      let best = null;
      let bestDist = Infinity;
      for (const entry of spots) {
        const [x, z] = entry.split(',').map(Number);
        const dist = Math.hypot(x - op.pos.x, z - op.pos.z);
        if (dist < bestDist) {
          bestDist = dist;
          best = { x, z, dist };
        }
      }
      if (best) window.__BD_DEBUG.order(best.x, best.z, 'run', name);
      return best;
    }, enemyId, codename);
    if (!spot) throw new Error(`no clear spot for ${codename} on ${enemyId}`);
    console.log(`${codename} running to ${spot.x},${spot.z} (${spot.dist.toFixed(1)}m)`);
    let open = false;
    for (let step = 0; step < 40; step++) {
      await new Promise((r) => setTimeout(r, 700));
      const sight = await page.evaluate((id, name) => window.__BD_DEBUG?.sight?.(name, id), enemyId, codename);
      if (!sight?.alive) {
        console.log(`${codename} is down`);
        break;
      }
      if (step % 2 === 0) console.log(`${step}: ${sight.blocked} ${sight.dist.toFixed(1)}m @${sight.x.toFixed(0)},${sight.z.toFixed(0)}`);
      if (sight.blocked === 'none' && sight.dist + 0.4 <= sight.range) {
        open = true;
        break;
      }
    }
    if (!open) {
      console.log('never got a clear shot');
      return;
    }
    await page.evaluate((id, name) => {
      const sight = window.__BD_DEBUG.sight(name, id);
      window.__BD_DEBUG.focus((sight.x + sight.ex) / 2, (sight.z + sight.ez) / 2);
      window.__BD_DEBUG.zoom(-2);
    }, enemyId, codename);
    await new Promise((r) => setTimeout(r, 600));
    for (let attempt = 0; attempt < 5; attempt++) {
      await page.evaluate((id) => {
        const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
        window.__BD_DEBUG.fire(enemy.pos.x, enemy.pos.z, enemy.id);
      }, enemyId);
      await new Promise((r) => setTimeout(r, 280));
      const sight = await page.evaluate((id, name) => window.__BD_DEBUG.sight(name, id), enemyId, codename);
      console.log(`drop shot ${attempt + 1}: ${sight.body} hp=${sight.hp} blocked=${sight.blocked}`);
      if (sight.body !== 'alive') {
        await page.evaluate((id) => {
          const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
          window.__BD_DEBUG.focus(enemy.pos.x, enemy.pos.z);
          window.__BD_DEBUG.zoom(-5);
        }, enemyId);
        await new Promise((r) => setTimeout(r, 700));
        break;
      }
      await new Promise((r) => setTimeout(r, 1400));
    }
    return;
  } else if (kind === 'bag') {
    const enemyId = value;
    const spot = await page.evaluate((id) => {
      const spots = window.__BD_DEBUG?.nest?.(id) ?? [];
      const op = window.__BD_DEBUG?.world()?.operatives.find((o) => o.codename === 'VANGUARD');
      if (!op || spots.length === 0) return null;
      let best = null;
      let bestDist = Infinity;
      for (const spot of spots) {
        const [x, z] = spot.split(',').map(Number);
        const dist = Math.hypot(x - op.pos.x, z - op.pos.z);
        if (dist < bestDist) {
          bestDist = dist;
          best = { x, z };
        }
      }
      if (best) window.__BD_DEBUG.order(best.x, best.z, 'run');
      return best ? { ...best, dist: bestDist } : null;
    }, enemyId);
    if (!spot) throw new Error(`no clear spot on ${enemyId}`);
    console.log(`running to ${spot.x},${spot.z} (${spot.dist.toFixed(1)}m)`);
    let placed = false;
    for (let step = 0; step < 14; step++) {
      await new Promise((r) => setTimeout(r, 600));
      const ready = await page.evaluate((id) => {
        const world = window.__BD_DEBUG.world();
        const op = world.operatives.find((o) => o.codename === 'VANGUARD');
        const enemy = world.enemies.find((e) => e.id === id);
        const dist = Math.hypot(op.pos.x - enemy.pos.x, op.pos.z - enemy.pos.z);
        const onSpot = (window.__BD_DEBUG.nest(id) ?? []).some((s) => {
          const [x, z] = s.split(',').map(Number);
          return Math.hypot(x - op.pos.x, z - op.pos.z) < 2.4;
        });
        return { dist: Number(dist.toFixed(1)), onSpot, x: op.pos.x, z: op.pos.z };
      }, enemyId);
      console.log(`step ${step}: ${JSON.stringify(ready)}`);
      if (ready.onSpot && ready.dist <= 13) {
        placed = true;
        break;
      }
    }
    if (!placed) console.log('never reached a clear spot');
    await page.evaluate((id) => {
      const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
      window.__BD_DEBUG.focus(enemy.pos.x, enemy.pos.z);
      window.__BD_DEBUG.zoom(-3);
    }, enemyId);
    await new Promise((r) => setTimeout(r, 800));
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.evaluate((id) => {
        const enemy = window.__BD_DEBUG.world().enemies.find((e) => e.id === id);
        window.__BD_DEBUG.fire(enemy.pos.x, enemy.pos.z, enemy.id);
      }, enemyId);
      await new Promise((r) => setTimeout(r, 200));
      const state = await page.evaluate((id) => {
        const world = window.__BD_DEBUG.world();
        const enemy = world.enemies.find((e) => e.id === id);
        const shot = world.projectiles[0];
        return { hp: enemy.hp, body: enemy.bodyState, round: shot ? `${shot.hit ? 'hit' : 'miss'}@${shot.to.x.toFixed(1)},${shot.to.z.toFixed(1)}` : 'none' };
      }, enemyId);
      console.log(`bag shot ${attempt + 1}: ${JSON.stringify(state)}`);
      if (state.body !== 'alive') break;
      await new Promise((r) => setTimeout(r, 1400));
    }
    await new Promise((r) => setTimeout(r, 400));
    return;
  } else if (kind === 'nest') {
    const spots = await page.evaluate((id) => window.__BD_DEBUG?.nest?.(id) ?? [], value);
    console.log(spots.length ? spots.join('\n') : 'no clear nest');
  } else if (kind === 'probe') {
    const lines = await page.evaluate((id) => window.__BD_DEBUG?.probe?.(id) ?? [], value);
    console.log(lines.length ? lines.join('\n') : 'no probe');
  } else if (kind === 'lanes') {
    const lines = await page.evaluate(() => window.__BD_DEBUG?.lanes?.() ?? []);
    console.log(lines.length ? lines.join('\n') : 'no clear shot');
  } else if (kind === 'dump-ops') {
    const list = await page.evaluate(() =>
      (window.__BD_DEBUG?.world()?.operatives ?? []).map((o) => `${o.codename} ${o.role} ${o.weapon.name} ${o.weapon.range}m @${o.pos.x.toFixed(0)},${o.pos.z.toFixed(0)} sel=${o.selected}`),
    );
    console.log(list.join('\n'));
  } else if (kind === 'dump-enemies') {
    const list = await page.evaluate(() =>
      (window.__BD_DEBUG?.world()?.enemies ?? []).map((e) => `${e.id} ${e.archetype}${e.hasDog ? '+dog' : ''} ${e.faction} @${e.pos.x.toFixed(0)},${e.pos.z.toFixed(0)} f${e.floor}`),
    );
    console.log(list.join('\n'));
  } else if (kind === 'focus-enemy') {
    const found = await page.evaluate((match) => {
      const w = window.__BD_DEBUG?.world();
      const en = w?.enemies.find((e) => e.id === match || e.archetype === match || (match === 'dog' && e.hasDog));
      if (!en) return null;
      window.__BD_DEBUG.focus(en.pos.x, en.pos.z);
      return en.id;
    }, value);
    if (!found) throw new Error(`no enemy matching ${value}`);
    await new Promise((r) => setTimeout(r, 1200));
  } else if (kind === 'close-on') {
    const closed = await page.evaluate((match) => {
      const debug = window.__BD_DEBUG;
      const world = debug?.world();
      const lead = world?.operatives.find((o) => o.selected && o.alive) ?? world?.operatives.find((o) => o.alive);
      if (!debug || !world || !lead) return null;
      const alive = world.enemies.filter((e) => e.bodyState === 'alive' && (e.archetype === match || e.id === match));
      const list = alive.length > 0 ? alive : world.enemies.filter((e) => e.bodyState === 'alive');
      let enemy = null;
      let best = Infinity;
      for (const candidate of list) {
        const dist = Math.hypot(candidate.pos.x - lead.pos.x, candidate.pos.z - lead.pos.z);
        if (dist < best) {
          best = dist;
          enemy = candidate;
        }
      }
      if (!enemy) return null;
      const dx = enemy.pos.x - lead.pos.x;
      const dz = enemy.pos.z - lead.pos.z;
      const dist = Math.hypot(dx, dz) || 1;
      const reach = Math.max(0, dist - 8);
      debug.order(lead.pos.x + (dx / dist) * reach, lead.pos.z + (dz / dist) * reach, 'run');
      debug.focus(enemy.pos.x - (dx / dist) * 6, enemy.pos.z - (dz / dist) * 6);
      return `${enemy.id} closing ${dist.toFixed(1)}m`;
    }, value);
    if (!closed) throw new Error(`no enemy matching ${value}`);
    console.log(closed);
  } else if (kind === 'fire-enemy') {
    const fired = await page.evaluate((match) => {
      const debug = window.__BD_DEBUG;
      const world = debug?.world();
      const lead = world?.operatives.find((o) => o.selected && o.alive) ?? world?.operatives.find((o) => o.alive);
      if (!debug || !world || !lead) return null;
      const alive = world.enemies.filter((e) => e.bodyState === 'alive' && e.floor === lead.floor);
      const pool = alive.filter((e) => e.archetype === match || e.id === match);
      const list = pool.length > 0 ? pool : alive;
      let enemy = null;
      let best = Infinity;
      for (const candidate of list) {
        const dist = Math.hypot(candidate.pos.x - lead.pos.x, candidate.pos.z - lead.pos.z);
        if (dist < best) {
          best = dist;
          enemy = candidate;
        }
      }
      if (!enemy) return null;
      const shooter = world.operatives
        .filter((o) => o.alive && Math.hypot(o.pos.x - enemy.pos.x, o.pos.z - enemy.pos.z) + 0.4 <= o.weapon.range)
        .sort((a, b) => b.weapon.range - a.weapon.range)[0] ?? lead;
      const gap = Math.hypot(shooter.pos.x - enemy.pos.x, shooter.pos.z - enemy.pos.z);
      debug.focus((shooter.pos.x + enemy.pos.x) / 2, (shooter.pos.z + enemy.pos.z) / 2);
      if (gap > 18) debug.zoom(Math.min(12, gap * 0.28));
      const guns = world.operatives
        .filter((o) => o.alive)
        .map((o) => `${o.codename}:${o.weapon.range}m@${Math.hypot(o.pos.x - enemy.pos.x, o.pos.z - enemy.pos.z).toFixed(1)}`)
        .join(' ');
      return {
        id: enemy.id,
        x: enemy.pos.x,
        z: enemy.pos.z,
        label: `${enemy.id} via ${shooter.codename} gap=${gap.toFixed(1)} [${guns}]`,
      };
    }, value);
    if (!fired) throw new Error(`no enemy matching ${value}`);
    console.log(`aiming ${fired.label}`);
    await new Promise((r) => setTimeout(r, 1000));
    let outcome = 'still standing';
    for (let attempt = 0; attempt < 4; attempt++) {
      await page.evaluate((aim) => window.__BD_DEBUG?.fire?.(aim.x, aim.z, aim.id), fired);
      await new Promise((r) => setTimeout(r, 80));
      const state = await page.evaluate((id) => {
        const world = window.__BD_DEBUG?.world();
        const enemy = world?.enemies.find((e) => e.id === id);
        const shooter = world?.operatives.find((o) => o.codename === 'LONGBOW');
        return {
          hp: enemy?.hp,
          body: enemy?.bodyState,
          x: enemy?.pos.x,
          z: enemy?.pos.z,
          shots: world?.stats.shotsFired,
          feedback: shooter?.lastFeedback,
          cooldown: shooter?.fireCooldown,
          projectiles: (world?.projectiles ?? []).map((p) => `${p.hit ? 'hit' : 'miss'}@${p.to.x.toFixed(1)},${p.to.z.toFixed(1)}`).join('|') || 'none',
        };
      }, fired.id);
      console.log(`shot ${attempt + 1}: ${JSON.stringify(state)}`);
      if (state && state.body !== 'alive') {
        outcome = `${state.body} hp=${state.hp}`;
        await page.evaluate((at) => {
          window.__BD_DEBUG?.focus(at.x, at.z);
          window.__BD_DEBUG?.zoom(-4);
        }, state);
        await new Promise((r) => setTimeout(r, 700));
        break;
      }
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1300));
    }
    console.log(`result ${outcome}`);
    return;
  } else if (kind === 'fire') {
    const [x, z] = value.split(':').map(Number);
    await page.evaluate((ox, oz) => window.__BD_DEBUG?.fire?.(ox, oz), x, z);
    await new Promise((r) => setTimeout(r, 90));
    return;
  } else if (kind === 'order') {
    const [x, z, mode = 'walk', codename] = value.split(':');
    await page.evaluate((ox, oz, om, name) => window.__BD_DEBUG?.order?.(ox, oz, om, name || undefined), Number(x), Number(z), mode, codename);
  } else if (kind === 'runstep' || kind === 'walkstep') {
    const mode = kind === 'runstep' ? 'run' : 'walk';
    await page.evaluate((moveMode) => {
      const op = window.__BD_DEBUG?.world()?.operatives.find((o) => o.codename === 'VANGUARD' && o.alive);
      if (!op) return;
      window.__BD_DEBUG.order(op.pos.x + Math.cos(op.facing) * 8, op.pos.z + Math.sin(op.facing) * 8, moveMode, 'VANGUARD');
      window.__BD_DEBUG.focus(op.pos.x, op.pos.z);
      window.__BD_DEBUG.zoom(-5);
    }, mode);
    await new Promise((r) => setTimeout(r, 480));
    return;
  } else if (kind === 'aboutface') {
    await page.evaluate(() => {
      const op = window.__BD_DEBUG?.world()?.operatives.find((o) => o.codename === 'VANGUARD' && o.alive);
      if (!op) return;
      const away = op.facing + Math.PI;
      window.__BD_DEBUG.order(op.pos.x + Math.cos(away) * 6, op.pos.z + Math.sin(away) * 6, 'run', 'VANGUARD');
      window.__BD_DEBUG.focus(op.pos.x, op.pos.z);
      window.__BD_DEBUG.zoom(-8);
    });
    await new Promise((r) => setTimeout(r, 100));
    return;
  } else if (kind === 'stance') {
    await page.evaluate(() => window.__BD_DEBUG?.stance?.());
  } else if (kind === 'enter') {
    const [x, z] = value.split(':').map(Number);
    await page.evaluate((px, pz) => {
      const world = window.__BD_DEBUG?.world();
      const op = world?.operatives.find((o) => o.selected && o.alive) ?? world?.operatives.find((o) => o.alive);
      if (!op) return;
      op.pos.x = px;
      op.pos.z = pz;
      op.path = [];
      op.pathIndex = 0;
      op.targetPos = null;
      window.__BD_DEBUG.focus(px, pz);
      window.__BD_DEBUG.zoom(-6);
    }, x, z);
    await new Promise((r) => setTimeout(r, 700));
    return;
  } else if (kind === 'hoist') {
    // Freeze the mission clock so the posed lift does not play out before the shot.
    await page.keyboard.press('p');
    await new Promise((r) => setTimeout(r, 350));
    const full = value === 'full' || value === 'up';
    const posed = await page.evaluate((complete) => {
      const debug = window.__BD_DEBUG;
      const world = debug?.world();
      const op = world?.operatives.find((o) => o.alive && !o.extracted);
      const enemy = world?.enemies.find((e) => e.floor === 0 && e.archetype === 'regular_guard')
        ?? world?.enemies.find((e) => e.floor === 0);
      if (!debug || !op || !enemy) return null;
      const facing = Math.PI / 4;
      const bodyX = 22;
      const bodyZ = 72;
      enemy.bodyState = 'dead';
      enemy.hp = 0;
      enemy.carriedByOperativeId = complete ? op.id : null;
      enemy.hiddenInId = null;
      enemy.floor = 0;
      enemy.pos.x = bodyX;
      enemy.pos.z = bodyZ;
      enemy.pos.y = 0;
      enemy.path = [];
      enemy.pathIndex = 0;
      op.floor = 0;
      op.alive = true;
      op.stance = 'standing';
      op.facing = facing;
      op.path = [];
      op.pathIndex = 0;
      op.targetPos = null;
      op.climbTimer = 0;
      op.drivingVehicleId = null;
      op.aboardBoatId = null;
      op.pos.x = bodyX - Math.cos(facing) * 1.1;
      op.pos.z = bodyZ - Math.sin(facing) * 1.1;
      op.pos.y = 0;
      op.carryingBodyId = complete ? enemy.id : null;
      op.activeAction = {
        abilityId: 'carry_body',
        label: 'Lifting',
        targetEntityId: enemy.id,
        targetPos: { x: enemy.pos.x, y: enemy.pos.y, z: enemy.pos.z },
        targetFloor: 0,
        elapsed: complete ? 0.96 : 0.55,
        duration: 0.96,
        interruptible: true,
        bodyOrder: { type: 'carry_body', targetEnemyId: enemy.id },
      };
      const cx = (op.pos.x + enemy.pos.x) / 2;
      const cz = (op.pos.z + enemy.pos.z) / 2;
      debug.focus(cx, cz);
      debug.zoom(-8);
      return `${op.codename} ${complete ? 'full' : 'mid'} ${enemy.id} @${op.pos.x.toFixed(2)},${op.pos.z.toFixed(2)} body ${bodyX},${bodyZ}`;
    }, full);
    if (!posed) throw new Error('could not pose a body lift');
    console.log(posed);
    await new Promise((r) => setTimeout(r, 250));
    return;
  } else if (kind === 'alert') {
    const [id, state = 'combat'] = value.split(':');
    const found = await page.evaluate((enemyId, alert) => {
      const enemy = window.__BD_DEBUG?.world()?.enemies.find((e) => e.id === enemyId);
      if (!enemy) return false;
      enemy.alertState = alert;
      enemy.suspicion = alert === 'suspicious' ? 40 : 100;
      return true;
    }, id, state);
    if (!found) throw new Error(`no enemy ${id}`);
    await new Promise((r) => setTimeout(r, 400));
    return;
  } else if (kind === 'zoom') await page.evaluate((d) => window.__BD_DEBUG?.zoom(d), Number(value));
  else if (kind === 'examine') await page.evaluate((id) => window.__BD_DEBUG?.examine(id), value);
  else if (kind === 'click') {
    const clicked = await page.evaluate((text) => {
      const candidates = [...document.querySelectorAll('button, [role="button"], a, label')];
      const el = candidates.find((c) => c.textContent?.trim().toLowerCase().includes(text.toLowerCase()));
      if (!el) return false;
      el.click();
      return true;
    }, value);
    if (!clicked) throw new Error(`no clickable element with text "${value}"`);
  }
  await new Promise((r) => setTimeout(r, 450));
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1600,900', '--hide-scrollbars'],
  defaultViewport: { width: 1600, height: 900 },
});

for (const shot of shots) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`);
  });
  const url = `${BASE}?${shot.query}`;
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  const wantsScene = shot.query.includes('screen=mission');
  if (wantsScene) {
    await page.waitForFunction('window.__BD_READY === true', { timeout: 60000 }).catch(() => errors.push('scene never became ready'));
  }
  const settle = Number(process.env.BD_SETTLE ?? (wantsScene ? 2500 : 1200));
  await new Promise((r) => setTimeout(r, settle));
  for (const action of shot.actions) {
    await runAction(page, action).catch((e) => errors.push(`action ${action}: ${e.message}`));
  }
  if (process.env.BD_EVAL) {
    await page.evaluate(process.env.BD_EVAL).catch((e) => errors.push(`eval: ${e}`));
    await new Promise((r) => setTimeout(r, 800));
  }
  const file = path.join(OUT, `${shot.name}.png`);
  await page.screenshot({ path: file });
  console.log(`${shot.name}: ${file}${errors.length ? `\n  errors: ${errors.slice(0, 6).join('\n  ')}` : ''}`);
  await page.close();
}

await browser.close();
