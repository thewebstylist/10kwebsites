// Build what goes live:
//   dist/bunny/showcase/          -> data.js (page + sites + translations), og.jpg, assets/, media/  (Bunny storage: sterling-media/showcase/)
//   dist/siteground/showcase/     -> index.html (permanent loader) + picks.txt         (sterlingcreations.ai/showcase/, uploaded once)
// Every later change (design, sites, translations) is this + tools/deploy-bunny.mjs; SiteGround is never touched again.
// Usage: node showcase/tools/package.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve('showcase');
const dist = path.join(root, 'dist');
const PAGE_URL = 'https://sterlingcreations.ai/showcase/';
const CDN = 'https://sterlingcdn.b-cdn.net/showcase/';

fs.rmSync(dist, { recursive: true, force: true });
const page = path.join(dist, 'siteground', 'showcase');
const bunny = path.join(dist, 'bunny', 'showcase');
fs.mkdirSync(path.join(page, 'assets'), { recursive: true });
fs.mkdirSync(path.join(bunny, 'media'), { recursive: true });

// short content hash: changes the URL browsers see whenever a file is re-captured
const ver = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

// sites with absolute Bunny media URLs; copy only the media that is actually shown
const data = JSON.parse(fs.readFileSync(path.join(root, 'sites.json'), 'utf8'));
for (const s of data.sites) {
  for (const k of ['poster', 'video']) {
    if (!s[k]) continue;
    const src = path.join(root, s[k]);
    fs.copyFileSync(src, path.join(bunny, 'media', path.basename(s[k])));
    s[k] = `${CDN}${s[k]}?v=${ver(src)}`;
  }
}
// translations: ship text only for sites that are visible (hidden/private work never leaves the repo)
const i18n = JSON.parse(fs.readFileSync(path.join(root, 'i18n.json'), 'utf8'));
const visible = new Set(data.sites.map((s) => s.slug));
i18n.blurbs = Object.fromEntries(Object.entries(i18n.blurbs).filter(([slug]) => visible.has(slug)));
fs.writeFileSync(path.join(bunny, 'data.js'), `window.SC_DATA=${JSON.stringify({ data, i18n })};\n`);
fs.copyFileSync(path.join(root, 'assets/og.jpg'), path.join(bunny, 'og.jpg'));

// The live page splits in two so updates never need the web host:
//  - dist/siteground/showcase/index.html is a small permanent loader: title, SEO and share tags, and a script
//    that loads data.js from Bunny. Upload it once; it never changes.
//  - data.js carries the sites, the translations AND the page itself (window.SC_APP: styles, markup, code),
//    so design fixes, new demos and translations all ship with one Bunny upload + purge.
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cut = (a, b, from = 0) => { const i = src.indexOf(a, from); const j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error(`index.html: ${a}…${b} not found`); return [src.slice(i + a.length, j), j + b.length]; };
const [headInner] = cut('<head>', '</head>');
const styleStart = headInner.indexOf('<style>');
const appHead = headInner.slice(styleStart, headInner.indexOf('</style>') + 8);
const [bodyInner] = cut('<body>', '</body>');
const jsStart = bodyInner.lastIndexOf('<script>');
const appJs = bodyInner.slice(jsStart + 8, bodyInner.lastIndexOf('</script>'));
const appBody = bodyInner.slice(0, jsStart) + bodyInner.slice(bodyInner.lastIndexOf('</script>') + 9);
if (/<script/i.test(appBody)) throw new Error('page body has a second <script>: scripts in markup do not run when the loader injects it');
const toCdn = (h) => h.replace(/(["'(])assets\//g, `$1${CDN}assets/`);
const app = { head: toCdn(appHead), body: toCdn(appBody), js: appJs };
fs.writeFileSync(path.join(bunny, 'data.js'),
  `window.SC_DATA=${JSON.stringify({ data, i18n })};\nwindow.SC_APP=${JSON.stringify(app).replace(/<\/script/gi, '<\\/script')};\n`);
fs.mkdirSync(path.join(bunny, 'assets'), { recursive: true });
fs.copyFileSync(path.join(root, 'assets/sc-logo.webp'), path.join(bunny, 'assets/sc-logo.webp'));

// loader: everything in <head> before the page styles (meta, fonts, theme script) + live tags + boot script
const head = [
  `<link rel="canonical" href="${PAGE_URL}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:url" content="${PAGE_URL}">`,
  `<meta property="og:image" content="${CDN}og.jpg">`,
  `<meta property="og:image:width" content="1200">`,
  `<meta property="og:image:height" content="630">`,
  `<meta property="og:image:alt" content="Websites you can't scroll past: cinematic builds by Sterling Creations Ai">`,
  `<meta name="twitter:image" content="${CDN}og.jpg">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<link rel="preconnect" href="https://sterlingcdn.b-cdn.net" crossorigin>`,
].join('\n');
const boot = `<style>html{background:#07091A}html[data-theme="light"]{background:#F6F7FB}.sc-boot{min-height:100vh;display:grid;place-items:center;font:500 13px/1.5 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:#8b93b8;padding:24px;text-align:center}.sc-boot a{color:#FF2EC4}</style>`;
const loader = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
${toCdn(headInner.slice(0, styleStart).trim())}
${head}
${boot}
</head>
<body>
<div class="sc-boot" id="scBoot">Loading the work…</div>
<noscript><div class="sc-boot">This showcase needs JavaScript. <a href="https://sterlingcreations.ai/">sterlingcreations.ai</a></div></noscript>
<script>
// Permanent loader: the page itself (design, code, sites, translations) lives in data.js on the Bunny CDN.
// The CDN ignores the query string; it only makes browsers refetch at most every 10 minutes.
(function () {
  var fail = function () { var b = document.getElementById('scBoot'); if (b) b.innerHTML = 'Couldn\\u2019t load the showcase. <a href="">Try again</a>'; };
  var s = document.createElement('script');
  s.src = '${CDN}data.js?v=' + Math.floor(Date.now() / 600000);
  s.onerror = fail;
  s.onload = function () {
    var a = window.SC_APP; if (!a) return fail();
    document.head.insertAdjacentHTML('beforeend', a.head);
    document.body.innerHTML = a.body;
    var j = document.createElement('script'); j.textContent = a.js; document.body.appendChild(j);
  };
  document.head.appendChild(s);
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(page, 'index.html'), loader);
fs.copyFileSync(path.join(root, 'assets/sc-logo.webp'), path.join(page, 'assets/sc-logo.webp'));
fs.copyFileSync(path.join(root, 'picks.txt'), path.join(page, 'picks.txt'));

const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
console.log(`${data.sites.length} sites | media files: ${fs.readdirSync(path.join(bunny, 'media')).length} | data.js ${kb(path.join(bunny, 'data.js'))}`);
