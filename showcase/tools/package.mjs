// Build the two upload packages for going live:
//   dist/siteground/showcase/  -> page + data, uploaded to sterlingcreations.ai/showcase/
//   dist/bunny/showcase/media/ -> posters + previews, uploaded to sterling-media/showcase/media/
// Usage: node showcase/tools/package.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve('showcase');
const dist = path.join(root, 'dist');
const PAGE_URL = 'https://sterlingcreations.ai/showcase/';
const MEDIA_URL = 'https://sterlingcdn.b-cdn.net/showcase/';

fs.rmSync(dist, { recursive: true, force: true });
const page = path.join(dist, 'siteground', 'showcase');
const media = path.join(dist, 'bunny', 'showcase', 'media');
fs.mkdirSync(path.join(page, 'assets'), { recursive: true });
fs.mkdirSync(media, { recursive: true });

// sites.json with absolute Bunny media URLs; copy only the media that is actually shown
const data = JSON.parse(fs.readFileSync(path.join(root, 'sites.json'), 'utf8'));
for (const s of data.sites) {
  for (const k of ['poster', 'video']) {
    if (!s[k]) continue;
    fs.copyFileSync(path.join(root, s[k]), path.join(media, path.basename(s[k])));
    s[k] = MEDIA_URL + s[k];
  }
}
fs.writeFileSync(path.join(page, 'sites.json'), JSON.stringify(data, null, 2) + '\n');
fs.copyFileSync(path.join(root, 'i18n.json'), path.join(page, 'i18n.json'));
for (const f of ['sc-logo.webp', 'og.jpg']) fs.copyFileSync(path.join(root, 'assets', f), path.join(page, 'assets', f));

// index.html with canonical + social preview tags for the live address
const head = [
  `<link rel="canonical" href="${PAGE_URL}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:url" content="${PAGE_URL}">`,
  `<meta property="og:image" content="${PAGE_URL}assets/og.jpg">`,
  `<meta property="og:image:width" content="1200">`,
  `<meta property="og:image:height" content="630">`,
  `<meta property="og:image:alt" content="Websites you can't scroll past: ${data.sites.length} cinematic builds by Sterling Creations Ai">`,
  `<meta name="twitter:image" content="${PAGE_URL}assets/og.jpg">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<link rel="preconnect" href="https://sterlingcdn.b-cdn.net" crossorigin>`,
].join('\n');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('<meta name="theme-color"', `${head}\n<meta name="theme-color"`);
fs.writeFileSync(path.join(page, 'index.html'), html);

// zips (SiteGround's File Manager can extract a zip in place)
const zip = (cwd, name, what) => {
  const r = spawnSync('zip', ['-qr', '-X', path.join(dist, name), what], { cwd, stdio: 'inherit' });
  if (r.status !== 0) throw new Error('zip failed: ' + name);
};
zip(path.join(dist, 'siteground'), 'showcase-page-for-siteground.zip', 'showcase');
zip(path.join(dist, 'bunny', 'showcase'), 'showcase-media-for-bunny.zip', 'media');

const n = fs.readdirSync(media).length;
console.log(`page: ${data.sites.length} sites | media files: ${n}`);
for (const f of fs.readdirSync(dist).filter((f) => f.endsWith('.zip')))
  console.log(f, (fs.statSync(path.join(dist, f)).size / 1048576).toFixed(1) + ' MB');
