// Make the social preview card (og:image) for a finished site: a 1200x630 capture of the hero
// as the visitor first sees it, written to <site>/assets/og.jpg so it ships with the site files.
//
// Usage:
//   node og-card.mjs <site-folder>            local build (served over http so Blob/fetch heroes load)
//   node og-card.mjs <url> [out.jpg]           a page that is already online
//
// Needs Playwright (require('playwright')) and ffmpeg. The page's own tags then point at
// <live-url>/assets/og.jpg (patched at the DEPLOY STEP comment, see references/deploy.md).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(import.meta.url)('playwright');
const [target, outArg] = process.argv.slice(2);
if (!target) { console.error('usage: node og-card.mjs <site-folder | url> [out.jpg]'); process.exit(1); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg' };

let url = target, server, out = outArg;
if (!/^https?:\/\//.test(target)) {
  const dir = path.resolve(target);
  if (!fs.existsSync(path.join(dir, 'index.html'))) { console.error('no index.html in ' + dir); process.exit(1); }
  out ||= path.join(dir, 'assets', 'og.jpg');
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dir, path.normalize(p));
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    const stat = fs.statSync(f), type = TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream';
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (range) { // video elements ask for byte ranges
      const start = +range[1] || 0, end = range[2] ? +range[2] : stat.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
      return fs.createReadStream(f, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/`;
}
out ||= path.resolve('og.jpg');
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
try {
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  // wait out loading rings / preloaders, then let the hero's entrance animation finish
  await page.waitForFunction(() => [...document.querySelectorAll('#loader,#preloader,.loader,.preloader,#loading,.loading-screen,[data-loader]')]
    .every((el) => { const cs = getComputedStyle(el); return cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || el.offsetHeight === 0 || /done|loaded|hidden/.test(el.className); }),
  null, { timeout: 60000, polling: 500 }).catch(() => console.warn('preloader still showing after 60s; capturing anyway'));
  await page.evaluate(() => document.querySelectorAll('video').forEach((v) => { v.muted = true; v.play?.().catch(() => {}); }));
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(3500);
  const png = path.join(os.tmpdir(), `og-${process.pid}.png`);
  await page.screenshot({ path: png });
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', png, '-q:v', '3', out], { stdio: 'inherit' });
  if (r.status) throw new Error('ffmpeg failed');
  fs.rmSync(png, { force: true });
  console.log(`${out}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB  (1200x630)`);
} finally {
  await browser.close();
  server?.close();
}
