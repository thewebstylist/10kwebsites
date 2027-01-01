// Render the 1200x630 social preview card (Open Graph / iMessage / LinkedIn / X) to showcase/assets/og.jpg
// Usage: node showcase/tools/og.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const root = path.resolve('showcase');
const { sites } = JSON.parse(fs.readFileSync(path.join(root, 'sites.json'), 'utf8'));
// bright, recognizable posters (5 per column)
const pick = ['manhattanactorstudio', 'jmhweiss', 'neonfuelstudio', 'heliabeauty', 'luxuryprivateairport',
  'porsche911', 'neonfranks', 'shackwhipper', 'subhue', 'gourmetcobblerfactory',
  '1985forever', 'carwin-detailing-pasadena', 'allaboutthecinnamon', 'howtheystarted', 'harley',
  'riveroforangeproductions', 'BAM', 'lavisualstudio', 'northform', 'onyx'];
const img = (slug) => 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'media', slug + '.webp')).toString('base64');
const logo = 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'assets/sc-logo.webp')).toString('base64');
const cols = [0, 1, 2, 3].map((c) => pick.slice(c * 5, c * 5 + 5));

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,800;0,900;1,800;1,900&family=JetBrains+Mono:wght@500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#07091A;font-family:Montserrat,sans-serif;color:#F2F6FF;position:relative}
.wall{position:absolute;top:-230px;left:520px;width:1100px;height:1200px;display:flex;gap:16px;transform:rotate(-10deg);transform-origin:0 0}
.col{display:flex;flex-direction:column;gap:16px;width:250px}
.col:nth-child(1){margin-top:60px}.col:nth-child(2){margin-top:-20px}.col:nth-child(3){margin-top:30px}.col:nth-child(4){margin-top:-60px}
.col img{width:250px;height:156px;object-fit:cover;object-position:top;border-radius:12px;border:1px solid rgba(168,198,255,.22);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.fade{position:absolute;inset:0;background:
  linear-gradient(90deg,#07091A 0%,#07091A 40%,rgba(7,9,26,.8) 52%,rgba(7,9,26,.12) 72%,rgba(7,9,26,0) 100%),
  radial-gradient(600px 400px at 8% 105%,rgba(255,46,196,.28),transparent 70%),
  radial-gradient(500px 360px at 40% -10%,rgba(3,153,242,.22),transparent 70%)}
.c{position:absolute;left:64px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:28px}
.brand img{width:58px;height:58px}
.brand b{font-family:'JetBrains Mono',monospace;font-weight:500;font-size:16px;letter-spacing:.3em}
h1{font-weight:900;font-size:86px;line-height:.96;white-space:nowrap;letter-spacing:-.035em}
h1 i{display:inline-block;font-style:italic;padding-right:.08em;background:linear-gradient(100deg,#2a6fe0 0%,#0399F2 28%,#8b5cf6 62%,#FF2EC4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
p{margin-top:24px;font-weight:500;font-size:23px;white-space:nowrap;color:rgba(242,246,255,.78)}
p b{color:#fff;font-weight:800}
.url{margin-top:30px;display:inline-flex;align-self:flex-start;padding:14px 26px;border-radius:999px;font-family:'JetBrains Mono',monospace;font-size:17px;letter-spacing:.06em;color:#fff;
  background:linear-gradient(100deg,#3a5bf0 0%,#0399F2 30%,#b043e0 70%,#FF2EC4 100%);box-shadow:0 10px 40px rgba(255,46,196,.35)}
</style></head><body>
<div class="wall">${cols.map((c) => `<div class="col">${c.map((s) => `<img src="${img(s)}">`).join('')}</div>`).join('')}</div>
<div class="fade"></div>
<div class="c">
  <div class="brand"><img src="${logo}"><b>STERLING CREATIONS Ai</b></div>
  <h1>Websites<br>you can't<br><i>scroll past.</i></h1>
  <p><b>${sites.length} cinematic builds</b> · redesigns &amp; concepts</p>
  <div class="url">sterlingcreations.ai/showcase</div>
</div></body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.setContent(html, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const png = path.join(os.tmpdir(), 'og.png');
await p.screenshot({ path: png });
await b.close();
const out = path.join(root, 'assets/og.jpg');
const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', png, '-q:v', '3', out], { stdio: 'inherit' });
if (r.status) throw new Error('ffmpeg failed');
console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
