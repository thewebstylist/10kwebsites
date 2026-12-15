// Page entry: tiny on purpose. The 3D scenes load after the page is painted.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
const gl = hasWebGL();
document.documentElement.classList.toggle('no-webgl', !gl);

// ---- nav
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const menuBtn = $('.nav-toggle');
menuBtn?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
$$('.nav-links a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('is-open'); menuBtn?.setAttribute('aria-expanded', 'false'); }));

// ---- reveal on scroll
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px' });
$$('.reveal, .stagger').forEach((el) => io.observe(el));

// ---- count-up figures
const cio = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    if (reduced) { el.textContent = to + suf; continue; }
    const t0 = performance.now(), dur = 1400;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = v + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}, { threshold: 0.6 });
$$('[data-count]').forEach((el) => cio.observe(el));

// ---- contact form (concept site: success state only)
const form = $('#project-form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  form.classList.add('is-sent');
  $('.form-success', form.parentElement)?.focus();
});

// ---- bathroom budget slider (copy + price; bath.js swaps the 3D room)
const bathSec = $('.bath');
const bathRange = $('.bath-range');
if (bathSec && bathRange) {
  const tiers = [[15000, 'refresh', 'Refresh'], [28000, 'signature', 'Signature'], [46000, 'spa', 'Spa']];
  const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const update = () => {
    const v = +bathRange.value;
    let i = 0;
    tiers.forEach((t, k) => { if (v >= t[0]) i = k; });
    $('[data-price]', bathSec).textContent = fmt.format(v);
    $$('[data-tier-name]', bathSec).forEach((el) => { el.textContent = tiers[i][2]; });
    $$('[data-tier-item]', bathSec).forEach((el) => el.classList.toggle('is-active', +el.dataset.tierItem === i));
    bathSec.dataset.tier = tiers[i][1];
    bathRange.setAttribute('aria-valuetext', `${fmt.format(v)}, ${tiers[i][2]} package`);
    bathRange.style.setProperty('--p', ((v - bathRange.min) / (bathRange.max - bathRange.min)) * 100 + '%');
  };
  bathRange.addEventListener('input', update);
  update();
}

// ---- 3D loading
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1800 }) : setTimeout(fn, 600));
function whenNear(el, fn, margin = '800px') {
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margin });
  o.observe(el);
}
const saveData = navigator.connection?.saveData;

if (gl) {
  const hero = $('.xp');
  const startHero = () => import('./hero.js').then((m) => m.initHero(hero)).catch((err) => { console.error(err); hero.classList.add('is-failed'); });
  if (saveData) {
    hero.classList.add('is-manual');
    $('.xp-load')?.addEventListener('click', () => { hero.classList.remove('is-manual'); startHero(); }, { once: true });
  } else {
    if (document.readyState === 'complete') idle(startHero); else addEventListener('load', () => idle(startHero), { once: true });
  }
  const build = $('.build');
  if (build) whenNear(build, () => import('./build.js').then((m) => m.initBuild(build)));
  const bath = $('.bath');
  if (bath) whenNear(bath, () => import('./bath.js').then((m) => m.initBath(bath)));
}

const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
