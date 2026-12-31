// Publish dist/bunny/showcase/ (from tools/package.mjs) to Bunny storage sterling-media/showcase/,
// uploading only new or changed media, then purge the CDN copies of everything that changed.
// Writes ONLY inside showcase/ in the storage zone; never touches demo folders.
// Needs the environment's network secrets for la.storage.bunnycdn.com (AccessKey = storage password)
// and, for the purge, api.bunny.net (AccessKey = account API key). Node fetch needs NODE_USE_ENV_PROXY=1.
// Usage: NODE_USE_ENV_PROXY=1 node showcase/tools/deploy-bunny.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';

const STORAGE = 'https://la.storage.bunnycdn.com/sterling-media/showcase/';
const CDN = 'https://sterlingcdn.b-cdn.net/showcase/';
const local = path.resolve('showcase/dist/bunny/showcase');
const dry = process.argv.includes('--dry');
if (!fs.existsSync(path.join(local, 'data.js'))) throw new Error('run tools/package.mjs first');

const list = async (dir) => {
  const r = await fetch(STORAGE + dir);
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(`storage list ${dir || '/'}: HTTP ${r.status}`);
  return r.json();
};
const remote = new Map();
for (const dir of ['', 'assets/', 'media/']) for (const o of await list(dir)) if (!o.IsDirectory) remote.set(dir + o.ObjectName, o.Length);

const files = ['data.js', 'og.jpg', 'assets/sc-logo.webp', ...fs.readdirSync(path.join(local, 'media')).map((f) => 'media/' + f)];
const changed = files.filter((f) => {
  if (f === 'data.js' || f === 'og.jpg') return true; // small, always refreshed
  return remote.get(f) !== fs.statSync(path.join(local, f)).size;
});
console.log(`${files.length} files, ${changed.length} to upload${dry ? ' (dry run)' : ''}`);
if (dry) { console.log(changed.join('\n')); process.exit(0); }

let up = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (changed.length > up) {
    const f = changed[up++];
    const r = await fetch(STORAGE + f, { method: 'PUT', body: fs.readFileSync(path.join(local, f)), headers: { 'Content-Type': 'application/octet-stream' } });
    if (r.status !== 201) throw new Error(`upload ${f}: HTTP ${r.status}`);
    console.log('uploaded', f);
  }
}));

// purge the CDN copies (the pull zone caches for 30 days and ignores query strings)
let purged = 0, purgeError = '';
for (const f of changed) {
  const r = await fetch(`https://api.bunny.net/purge?url=${encodeURIComponent(CDN + f)}&async=false`, { method: 'POST' });
  if (r.ok) purged++; else { purgeError = `HTTP ${r.status}`; break; }
}
console.log(purgeError
  ? `UPLOADED, but the CDN purge failed (${purgeError}): changed files can show their old version until the cache expires. Check the api.bunny.net network secret.`
  : `uploaded and purged ${purged} file(s)`);
