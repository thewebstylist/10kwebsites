// Capture a hero poster (WebP) and a short auto-scroll preview (MP4) for each demo URL.
// Usage: node showcase/tools/capture.mjs <slug> [<slug> ...]
//   env BASE (default https://sterlingcdn.b-cdn.net), OUT (default showcase/media)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BASE = process.env.BASE || 'https://sterlingcdn.b-cdn.net';
const OUT = path.resolve(process.env.OUT || 'showcase/media');
const VW = 1440, VH = 900;          // desktop viewport
const SETTLE_MS = 3500;             // let intro / hero animations play before the poster
const SCROLL_MS = 7000;             // length of the scroll pass in the preview
const HOLD_MS = 1200;               // hold on the hero before scrolling starts
const SLOW = !!process.env.SLOW;    // longer limits for heavy WebGL pages
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' '));
};

async function captureOne(browser, arg) {
  // arg is a folder name, or folder@page-path when the homepage isn't index.html
  const [slug, pagePath = 'index.html'] = arg.split('@');
  const url = `${BASE}/${encodeURIComponent(slug)}/${pagePath.split('/').map(encodeURIComponent).join('/')}`;
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const result = { slug, url, ok: false };
  try {
    const resp = await page.goto(url, { waitUntil: 'load', timeout: SLOW ? 90000 : 45000 });
    result.status = resp?.status();
    if (!resp || resp.status() >= 400) throw new Error('HTTP ' + resp?.status());
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    // Wait out preloaders (frame-extraction loaders can take ~45s in this headless browser)
    await page.waitForFunction(() => {
      const els = [...document.querySelectorAll('#loader,#preloader,.loader,.preloader,#loading,.loading-screen,[data-loader]')];
      return els.every((el) => {
        const cs = getComputedStyle(el);
        return el.classList.contains('done') || el.classList.contains('loaded') || el.classList.contains('hidden') ||
          cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05 || el.offsetHeight === 0;
      });
    }, null, { timeout: 75000, polling: 1000 }).catch(() => { result.loaderTimeout = true; });
    // Start any autoplay videos that headless blocked.
    await page.evaluate(() => document.querySelectorAll('video').forEach((v) => { v.muted = true; v.play?.().catch(() => {}); }));
    await sleep(SETTLE_MS);

    // Poster
    const png = path.join(os.tmpdir(), `${slug}-poster.png`);
    await page.screenshot({ path: png, timeout: SLOW ? 90000 : 30000 });
    ff(['-i', png, '-vf', 'scale=1200:-1', '-c:v', 'libwebp', '-quality', '82', path.join(OUT, `${slug}.webp`)]);

    // Preview: CDP screencast while scrolling with real wheel events (works with Lenis / GSAP / custom scrollers)
    const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), `${slug}-frames-`));
    const cdp = await ctx.newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', async (f) => {
      const file = path.join(frameDir, `f${String(frames.length).padStart(5, '0')}.jpg`);
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      frames.push({ file, t: f.metadata.timestamp });
      cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: VW, maxHeight: VH, everyNthFrame: 1 });
    await page.mouse.move(VW / 2, VH / 2);
    await sleep(HOLD_MS);
    const docH = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    const has3D = await page.evaluate(() => [...document.querySelectorAll('canvas')].some((c) => c.width * c.height > 300000));
    // Single-screen splash pages and 3D apps (where wheel = zoom) get a live clip instead of a scroll
    result.mode = docH > VH * 1.3 && !(has3D && docH < VH * 2) ? 'scroll' : 'live';
    if (result.mode === 'scroll') {
      const travel = Math.min(Math.max(docH - VH, VH * 3), VH * 6); // 3–6 screens
      const steps = Math.round(SCROLL_MS / 33);
      for (let i = 0; i < steps; i++) {
        const speed = Math.sin(Math.PI * (i / steps)) * 1.57; // ease-in-out
        await page.mouse.wheel(0, (travel / steps) * speed);
        await sleep(33);
      }
    } else {
      // gentle cursor drift so hover/parallax effects come alive
      for (let i = 0; i < 60; i++) { await page.mouse.move(VW * (0.35 + 0.3 * i / 60), VH * (0.45 + 0.1 * Math.sin(i / 9))); await sleep(100); }
    }
    await sleep(600);
    await cdp.send('Page.stopScreencast');
    await sleep(200);

    if (frames.length < 10) {
      // static page (nothing moved): keep the poster, skip the video
      fs.rmSync(frameDir, { recursive: true, force: true });
      fs.rmSync(path.join(OUT, `${slug}.mp4`), { force: true });
      return Object.assign(result, { ok: true, video: false, title: await page.title(), frames: frames.length });
    }
    // concat list honoring real timestamps
    const list = frames.map((f, i) => {
      const next = frames[i + 1]?.t ?? f.t + 1 / 30;
      return `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}`;
    }).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
    const listFile = path.join(frameDir, 'list.txt');
    fs.writeFileSync(listFile, list);
    ff(['-f', 'concat', '-safe', '0', '-i', listFile,
      '-vf', 'fps=30,scale=960:-2:flags=lanczos,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-movflags', '+faststart', '-an',
      path.join(OUT, `${slug}.mp4`)]);
    fs.rmSync(frameDir, { recursive: true, force: true });

    Object.assign(result, {
      ok: true,
      title: await page.title(),
      frames: frames.length,
      docHeight: docH,
    });
  } catch (e) {
    result.error = String(e.message || e);
  } finally {
    await ctx.close();
  }
  return result;
}

const slugs = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader'] });
const results = [];
for (const s of slugs) {
  // hard cap per site so one heavy page can't stall the whole run
  const r = await Promise.race([
    captureOne(browser, s),
    sleep(SLOW ? 300000 : 120000).then(() => ({ slug: s, ok: false, error: 'timed out' })),
  ]);
  console.log(JSON.stringify(r));
  results.push(r);
}
await browser.close();
