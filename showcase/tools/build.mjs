// Merge curation (names, blurbs, tags) + capture media + upload dates into showcase/sites.json.
// Usage: node showcase/tools/build.mjs [dates.txt]
//   dates.txt lines: YYYY-MM-DD|status|slug  (from the CDN Last-Modified scan or the storage listing)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('showcase');
const cur = JSON.parse(fs.readFileSync(path.join(root, 'curation.json'), 'utf8'));
const { exclude } = JSON.parse(fs.readFileSync(path.join(root, 'exclude.json'), 'utf8'));
const old = fs.existsSync(path.join(root, 'sites.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'sites.json'), 'utf8')) : { sites: [] };

const dates = new Map(old.sites.map((s) => [s.slug, s.date]));
const datesFile = process.argv[2];
if (datesFile) {
  for (const line of fs.readFileSync(datesFile, 'utf8').split('\n')) {
    const [d, , slug] = line.split('|');
    if (d && slug) dates.set(slug.trim(), d.trim());
  }
}
const excluded = (slug) => exclude.some((p) => (p.endsWith('*') ? slug.startsWith(p.slice(0, -1)) : slug === p));
const has = (f) => fs.existsSync(path.join(root, f));

const sites = [];
const skipped = [];
for (const [slug, c] of Object.entries(cur)) {
  if (c.hide || excluded(slug)) { skipped.push(`${slug} (hidden)`); continue; }
  const poster = `media/${slug}.webp`, video = `media/${slug}.mp4`;
  if (!has(poster)) { skipped.push(`${slug} (no capture)`); continue; }
  if (!dates.get(slug)) { skipped.push(`${slug} (no date)`); continue; }
  const url = c.page ? `https://sterlingcdn.b-cdn.net/${encodeURIComponent(slug)}/${c.page.split('/').map(encodeURIComponent).join('/')}` : undefined;
  sites.push({ slug, ...c, ...(url && { url }), date: dates.get(slug), poster, video: has(video) ? video : null });
}
sites.sort((a, b) => b.date.localeCompare(a.date));

const out = { updated: new Date().toISOString().slice(0, 10), base: 'https://sterlingcdn.b-cdn.net', sites };
fs.writeFileSync(path.join(root, 'sites.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`sites.json: ${sites.length} sites`);
if (skipped.length) console.log('skipped:', skipped.join(', '));
