// Build what goes live:
//   dist/bunny/showcase/          -> data.js (sites + translations), og.jpg, media/   (Bunny storage: sterling-media/showcase/)
//   dist/siteground/showcase/     -> index.html + picks.txt + assets/sc-logo.webp      (sterlingcreations.ai/showcase/, uploaded once)
// The page reads its data from Bunny, so adding sites only means re-running this and tools/deploy-bunny.mjs.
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

// index.html: data source, canonical and social preview tags for the live address
const head = [
  `<meta name="sc:data" content="${CDN}data.js">`,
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
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('<meta name="theme-color"', `${head}\n<meta name="theme-color"`);
fs.writeFileSync(path.join(page, 'index.html'), html);
fs.copyFileSync(path.join(root, 'assets/sc-logo.webp'), path.join(page, 'assets/sc-logo.webp'));
fs.copyFileSync(path.join(root, 'picks.txt'), path.join(page, 'picks.txt'));

const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
console.log(`${data.sites.length} sites | media files: ${fs.readdirSync(path.join(bunny, 'media')).length} | data.js ${kb(path.join(bunny, 'data.js'))}`);
