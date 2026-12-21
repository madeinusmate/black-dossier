import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
// With pnpm dev running, use node scripts/architecture-review.mjs [directory] [quarter turns].
// BD_URL and CHROME_PATH follow the mission screenshot harness.
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  // Load the Vite modules without starting a second renderer in the game UI.
  await page.setRequestInterception(true);
  page.on('request', (request) =>
    request.isNavigationRequest()
      ? request.respond({ contentType: 'text/html', body: '<link rel="icon" href="data:,">' })
      : request.continue(),
  );
  await page.goto(process.env.BD_URL ?? 'http://localhost:5173/');

  const total = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js');
    const { architectureById } = await import('/src/render/architecture/catalog.ts');
    const { createMaterialLibrary } = await import('/src/render/materials.ts');
    await (await import('/src/render/assets.ts')).preloadGameAssets(() => {});
    const { ISO_ELEVATION, ISO_YAW_BASE } = await import('/src/render/isoCamera.ts');
    const items = [...architectureById.values()].sort((a, b) => parseInt(a.id.slice(1)) - parseInt(b.id.slice(1)));
    const r = new T.WebGLRenderer({ antialias: true });
    r.setSize(360, 320);
    const scene = new T.Scene(),
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 500);
    scene.background = new T.Color(0x989386);
    const sun = new T.DirectionalLight(0xffedd4, 2.3);
    sun.position.set(-4, 8, 5);
    scene.add(sun, new T.HemisphereLight(0xfffaff, 0xdec4a4, 1.85));
    window.sheet = (start, yaw) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1800;
      canvas.height = 1680;
      const ctx = canvas.getContext('2d'),
        audit = [];
      for (let i = 0; i < 100; i++) {
        const e = items[start + i];
        if (!e) break;
        const lib = createMaterialLibrary(4),
          g = e.build(lib);
        scene.add(g);
        const b = new T.Box3().setFromObject(g, true),
          c = b.getCenter(new T.Vector3());
        const angle = ISO_YAW_BASE + (yaw * Math.PI) / 2;
        cam.position.set(Math.cos(angle), Math.tan(ISO_ELEVATION), Math.sin(angle)).multiplyScalar(160).add(c);
        cam.lookAt(c);
        cam.updateMatrixWorld();
        const view = new T.Box3();
        let count = 0;
        g.traverse((o) => {
          if (!o.isMesh) return;
          count++;
          const p = o.geometry.attributes.position,
            v = new T.Vector3(),
            m = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld);
          const worldView = m.clone();
          for (let instance = 0; instance < (o.isInstancedMesh ? o.count : 1); instance++) {
            if (o.isInstancedMesh) {
              o.getMatrixAt(instance, m);
              m.premultiply(worldView);
            }
            for (let j = 0; j < p.count; j++) view.expandByPoint(v.fromBufferAttribute(p, j).applyMatrix4(m));
          }
        });
        const size = view.getSize(new T.Vector3()),
          mid = view.getCenter(new T.Vector3()),
          h = Math.max(size.x / 1.125, size.y) * 0.55;
        Object.assign(cam, {
          left: mid.x - h * 1.125,
          right: mid.x + h * 1.125,
          top: mid.y + h,
          bottom: mid.y - h,
        });
        cam.updateProjectionMatrix();
        r.render(scene, cam);
        const x = (i % 10) * 180,
          y = Math.floor(i / 10) * 168;
        ctx.drawImage(r.domElement, x, y, 180, 160);
        ctx.fillStyle = '#28251f';
        ctx.fillRect(x, y + 148, 180, 20);
        ctx.fillStyle = 'white';
        ctx.font = '13px sans-serif';
        ctx.fillText(e.id, x + 3, y + 163, 174);
        audit.push({
          id: e.id,
          count,
          overflow: [-b.min.x, -b.min.z, b.max.x - e.footprint.w, b.max.z - e.footprint.d],
          base: b.min.y,
          calls: r.info.render.calls,
          triangles: r.info.render.triangles,
        });
        scene.remove(g);
        lib.dispose();
      }
      return { audit, url: canvas.toDataURL() };
    };
    return items.length;
  });
  const out = process.argv[2] ?? '/tmp/architecture';
  fs.mkdirSync(out, { recursive: true });
  for (let start = 0; start < total; start += 100) {
    const { audit, url } = await page.evaluate((s, y) => window.sheet(s, y), start, Number(process.argv[3] ?? 0));
    fs.writeFileSync(out + '/' + start + '.png', Buffer.from(url.split(',')[1], 'base64'));
    fs.writeFileSync(out + '/' + start + '.json', JSON.stringify(audit));
    console.log(start, audit.length);
    for (const item of audit) {
      if (!Number.isFinite(item.base) || !item.triangles || Math.max(...item.overflow) > 0.001 || item.base > 0.04)
        errors.push(JSON.stringify(item));
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
} finally {
  await browser.close();
}
