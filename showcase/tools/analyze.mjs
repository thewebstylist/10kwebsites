// Read each demo's index.html and detect title, description and the motion techniques it uses.
// Usage: node showcase/tools/analyze.mjs <slug> [...]   -> prints JSON lines
const BASE = process.env.BASE || 'https://sterlingcdn.b-cdn.net';

const TECH = [
  ['GSAP', /gsap(\.min)?\.js|from ['"]gsap['"]|\bgsap\./i],
  ['ScrollTrigger', /ScrollTrigger/],
  ['Smooth Scroll', /lenis|locomotive-scroll|smooth-scroll/i],
  ['WebGL / 3D', /three(\.module)?(\.min)?\.js|\bTHREE\.|getContext\(['"](webgl2?|experimental-webgl)|\bogl\b|babylon/i],
  ['Video Hero', /<video[\s>]/i],
  ['Scroll-Scrub Video', /currentTime\s*=|scrub/i],
  ['Canvas Animation', /<canvas[\s>]|getContext\(['"]2d/i],
  ['Parallax', /parallax|data-speed|translate3d/i],
  ['Next.js App', /_next\/static/],
  ['Tailwind', /tailwind/i],
];

const strip = (s = '') => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const pick = (html, re) => (html.match(re) || [])[1];

export async function analyze(arg) {
  // arg is a folder name, or folder@page-path when the homepage isn't index.html
  const [slug, pagePath = 'index.html'] = arg.split('@');
  const url = `${BASE}/${encodeURIComponent(slug)}/${pagePath.split('/').map(encodeURIComponent).join('/')}`;
  const res = await fetch(url);
  if (!res.ok) return { slug, url, ok: false, status: res.status };
  const html = await res.text();
  // Pull first-party JS too, since motion code often lives in a bundle
  let js = '';
  const srcs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);
  for (const s of srcs.filter((s) => !/^https?:/i.test(s)).slice(0, 4)) {
    try { js += await (await fetch(new URL(s, url))).text(); } catch {}
  }
  const hay = html + '\n' + srcs.join('\n') + '\n' + js;
  return {
    slug, url, ok: true,
    lastModified: res.headers.get('last-modified'),
    title: strip(pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i)),
    description: strip(pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)
      || pick(html, /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)/i)),
    h1: strip(pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)).slice(0, 140),
    tech: TECH.filter(([, re]) => re.test(hay)).map(([n]) => n),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const s of process.argv.slice(2)) console.log(JSON.stringify(await analyze(s)));
}
