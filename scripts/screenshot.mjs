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
