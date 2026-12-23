import './style.css';
import gsap from 'gsap';
import { PARTS, MARKS, SPANS, LENGTH, buildStory, initialState } from './story.js';
import { FINISHES } from './headphone.js';
import { CFG, TONES, esc, still } from './config.js';
import { createBag, lineHTML } from './bag.js';
import { createScore } from './audio.js';
import { fitText } from './fit.js';

const $ = (s) => [...document.querySelectorAll(s)];
const one = (s) => document.querySelector(s);
const root = document.documentElement;
let finish = 'umbra', stage = null;

/* ---------- parts list ---------- */
one('.parts').innerHTML = PARTS.map(([id, name, text], i) => `<li class="${i % 2 ? 'dn' : 'up'}" data-part="${id}"><b>${esc(name)}</b><span>${esc(text)}</span></li>`).join('');

/* ---------- finish picker ---------- */
function setFinish(id) {
  finish = id; const f = FINISHES[id];
  root.style.setProperty('--tone', TONES[id][0]); root.style.setProperty('--finish-ink', TONES[id][1]);
  root.style.setProperty('--word', TONES[id][2]); root.style.setProperty('--final', TONES[id][3]);
  one('.finish-note').textContent = f.note;
  one('[data-finish-name]').textContent = f.name;
  const price = one('.price b'); if (f.price) price.textContent = f.price;
  const buy = one('button[data-add]'); if (buy && CFG.soldOut) { buy.disabled = f.stock === false; buy.firstElementChild.textContent = f.stock === false ? CFG.soldOut : CFG.addLabel; }
  stage?.setFinish(f);
  if (!stage) one('#finish .still').src = still(id);
  const word = one('.finish-name');
  if (word.textContent === f.name) return;
  if (!root.classList.contains('live')) { word.textContent = f.name; return; }
  gsap.timeline().to(word, { y: '-6vh', opacity: 0, duration: 0.2, ease: 'power2.in' }).add(() => { word.textContent = f.name; fitText(word.parentNode); }).fromTo(word, { y: '6vh' }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' });
}
setFinish(finish);
$('[name=finish]').forEach((r) => r.addEventListener('change', () => setFinish(r.value)));

/* ---------- bag ---------- */
const sheet = one('.bag-sheet'), said = one('.said'), add = one('button[data-add]');
if (sheet) {
  const say = (text) => { said.textContent = text; };
  const open = () => { if (!sheet.open) sheet.showModal(); fitText(sheet); };
  const bag = createBag({ onChange({ count, total, lines }) {
    one('[data-count]').textContent = count;
    one('.bag').setAttribute('aria-label', `${CFG.bagLabel || 'Bag'}, ${count}`);
    one('[data-total]').textContent = total || '';
    one('.empty').hidden = count > 0; one('[data-checkout]').hidden = !count; one('.sum').hidden = !count;
    one('.lines').innerHTML = lines.map(lineHTML).join('');
  } });
  bag.start();
  add?.addEventListener('click', async () => {
    say(''); add.setAttribute('aria-busy', 'true');
    try { await bag.add(finish); } catch (e) { say(e.message); }
    add.removeAttribute('aria-busy'); open();
  });
  one('.bag').addEventListener('click', () => { say(''); open(); });
  one('.lines').addEventListener('click', async (e) => {
    const { less, more } = e.target.dataset, k = less || more; if (!k || sheet.ariaBusy) return;
    sheet.ariaBusy = 'true';
    try { say(''); await bag.change(k, less ? -1 : 1); } catch (err) { say(err.message); }
    sheet.ariaBusy = null;
    (one(`[data-${less ? 'less' : 'more'}="${CSS.escape(k)}"]`) || one('.bag-sheet .close')).focus();
  });
  one('[data-checkout]').addEventListener('click', async () => say(await bag.checkout()));
}
$('.sheet').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

/* ---------- the film ---------- */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
document.fonts.ready.then(() => { if (!root.classList.contains('live')) fitText(); });
if (!reduced && hasGL) film().catch((err) => { console.error(err); root.classList.remove('live'); });

async function film() {
  const [{ ScrollTrigger }, { default: Lenis }, { createStage }] = await Promise.all([import('gsap/ScrollTrigger'), import('lenis'), import('./stage.js')]);
  await Promise.race([document.fonts.load('500 74px "Jost Variable"'), new Promise((r) => setTimeout(r, 1200))]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual';
  const jump = location.hash.slice(1);

  root.classList.add('live');
  one('.parts').innerHTML = PARTS.map(([id, name], i) => `<li class="${i % 2 ? 'dn' : 'up'}" data-part="${id}"><button type="button"><i></i><span>${esc(name)}</span></button></li>`).join('');

  const isPhone = () => matchMedia('(max-aspect-ratio: 1/1)').matches;
  let phone = isPhone(), S = initialState(phone), tl;
  stage = createStage(one('#stage'), S);
  stage.setFinish(FINISHES[finish], true);
  if (CFG.glow) stage.setGlow(CFG.glow);

  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  gsap.ticker.lagSmoothing(0);
  lenis.on('scroll', ScrollTrigger.update);

  const score = createScore();
  let ctx;
  // Last scene: on a phone the product takes exactly the space between the title and the offer.
  function finale() {
    let geo = { s: 1.12, y: -0.12, sunY: 0.06, sunR: 0.72 }, sx = '58.5%';
    const H = one('#stage').clientHeight;
    if (phone) {
      const px = H / stage.viewH;
      const top = one('.final').getBoundingClientRect().bottom - 6, foot = one('.offer').getBoundingClientRect().top - 22;
      const s = Math.max(0.3, Math.min(0.66, (foot - top) / px / 4.3)), y = (H / 2 - foot) / px + 2.17 * s;
      geo = { s, y, sunY: (y + 0.12 * s) / (stage.viewH / 2), sunR: 0.56 * s }; sx = '50%';
    }
    root.style.setProperty('--sx', sx); root.style.setProperty('--sy', `${(0.5 - geo.sunY / 2) * H}px`); root.style.setProperty('--sr', `${(geo.sunR / 2) * H}px`);
    return geo;
  }
  function mount() {
    ctx?.revert();
    phone = isPhone();
    Object.assign(S, initialState(phone), { intro: S.intro });
    fitText();
    const geo = finale();
    ctx = gsap.context(() => {
      tl = buildStory(S, phone, $, geo);
      ScrollTrigger.create({ trigger: '#reel', start: 'top top', end: 'bottom bottom', animation: tl, scrub: 0.9 });
    });
    tl.progress(0.0001).progress(0);
  }
  mount();

  const place = (t) => (t / LENGTH) * (document.documentElement.scrollHeight - innerHeight);
  function go(id, instant) { if (id in MARKS) lenis.scrollTo(place(MARKS[id]), { immediate: instant, force: true, duration: 2.4, easing: (x) => 1 - (1 - x) ** 4 }); }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]'); if (!a || a.host !== location.host || a.pathname !== location.pathname) return;
    const id = a.hash.slice(1); if (!(id in MARKS)) return;
    e.preventDefault(); a.closest('dialog')?.close(); go(id, a.classList.contains('skip'));
    if (id === 'own') setTimeout(() => one('[data-add]')?.focus({ preventScroll: true }), a.classList.contains('skip') ? 1300 : 2900);
  });
  $('.sheet').forEach((d) => new MutationObserver(() => d.open ? lenis.stop() : lenis.start()).observe(d, { attributes: true, attributeFilter: ['open'] }));

  /* sound */
  const sound = one('.sound'); sound.hidden = false;
  sound.addEventListener('click', () => { const on = score.toggle(); sound.setAttribute('aria-pressed', on); one('.sound-label').textContent = on ? 'Sound on' : 'Sound off'; });

  /* pointer and drag */
  const pointer = { x: 0, y: 0 }; let spin = 0, vel = 0, held = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }
    if (held !== null) { vel = (e.clientX - held) * 0.0075; spin += vel; held = e.clientX; }
  });
  document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
  const grab = one('#finish .front'); grab.classList.add('grab');
  grab.addEventListener('pointerdown', (e) => { if (!e.target.closest('label')) { held = e.clientX; grab.setPointerCapture(e.pointerId); } });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { held = null; });

  /* anatomy labels */
  const items = $('.parts li').map((li) => ({ li, id: li.dataset.part, btn: li.firstElementChild, w: 0 }));
  const measure = () => items.forEach((i) => { i.w = i.btn.offsetWidth; i.h = i.btn.offsetHeight; }); measure();
  const note = one('.part-note'); let active = -1, picked = -1, pickedAt = 0;
  items.forEach((it, i) => it.btn.addEventListener('click', () => { picked = i; pickedAt = tl.time(); }));
  const at = {};
  function labels() {
    const vis = S.labels > 0.01;
    one('.parts').style.visibility = vis ? 'inherit' : 'hidden'; if (!vis) return;
    if (picked >= 0 && Math.abs(tl.time() - pickedAt) > 0.08) picked = -1;
    const now = picked >= 0 ? picked : Math.min(8, Math.floor(S.part));
    if (now !== active) {
      active = now; items.forEach((it, i) => it.li.classList.toggle('on', i === now));
      note.children[0].textContent = PARTS[now][1]; note.children[1].textContent = PARTS[now][2];
      gsap.fromTo(note.children, { x: 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'expo.out', stagger: 0.04, overwrite: true });
    }
    items.forEach((it, i) => {
      stage.locate(it.id, at);
      const k = Math.min(1, Math.max(0, S.labels * 2.2 - i * 0.13));
      it.btn.style.opacity = k;
      if (phone) {
        const len = Math.max(20, innerWidth * 0.62 - at.x - at.r * 0.5);
        it.btn.style.setProperty('--len', `${len * k}px`);
        it.btn.style.transform = `translate(${at.x + at.r * 0.5 + len}px, ${at.y - it.h / 2}px)`;
      } else {
        const up = i % 2 === 0, len = innerHeight * (up ? 0.075 : 0.065), edge = at.r * 1.02;
        it.btn.style.setProperty('--len', `${len * k}px`);
        it.btn.style.transform = `translate(${at.x - it.w / 2}px, ${up ? at.y - edge - len - it.h : at.y + edge + len}px)`;
      }
    });
  }

  /* chapter state */
  const links = $('.bar nav a'), moon = one('#moon-disc'); let chapter = '';
  function chapters(t) {
    let c = 'approach'; for (const [id, s] of SPANS) if (t >= s) c = id;
    if (c !== chapter) { chapter = c; links.forEach((a) => a.dataset.to === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    // The moon crosses the dial and is dead centre at totality
    moon?.setAttribute('cx', (20 + (t < 8.3 ? (t / 8.3 - 1) * 30 : ((t - 8.3) / 3.7) * 30)).toFixed(2));
  }

  /* one clock */
  let last = 0, slow = 0, frames = 0, awake = true;
  function tick(time) {
    lenis.raf(time * 1000);
    const dt = Math.min(0.1, time - last); last = time; if (!awake) return;
    const t = tl.time();
    if (held === null) { spin += vel; vel *= Math.exp(-dt * 3.2); }
    // Off the finish chapter the turntable eases home to the nearest full turn
    if (t < 9.3 || t > 10.7) { const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin += (home - spin) * (1 - Math.exp(-dt * 5)); vel = 0; }
    // Shed resolution on machines that cannot keep up. Before drawing: resizing clears the canvas.
    if (++frames > 60) { slow = slow * 0.95 + dt * 0.05; if (frames % 45 === 0 && slow > 0.026) { if (stage.lower()) slow = 0.016; } }
    stage.render(time, pointer, spin, dt); labels(); chapters(t); score.at(t);
  }
  document.addEventListener('visibilitychange', () => { awake = !document.hidden; score.sleep(document.hidden); });

  let rw = innerWidth, rh = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === rw && Math.abs(innerHeight - rh) < 140) return;   // mobile address bar
    rw = innerWidth; rh = innerHeight;
    const p = scrollY / Math.max(1, root.scrollHeight - innerHeight);
    stage.resize(); mount(); measure(); ScrollTrigger.refresh(); lenis.resize();
    lenis.scrollTo(p * (root.scrollHeight - innerHeight), { immediate: true });
  });

  gsap.set('.hero span', { opacity: 0 });
  await stage.compile();
  gsap.ticker.add(tick);
  if (jump in MARKS && jump !== 'approach') { go(jump, true); }
  // WordPress Customizer: stay on the chapter being edited when the preview reloads
  if (CFG.preview) {
    const key = 'solenne-at', at = Number(sessionStorage.getItem(key) || 0);
    if (at) lenis.scrollTo(place(at), { immediate: true, force: true });
    lenis.on('scroll', () => sessionStorage.setItem(key, (scrollY / place(1)).toFixed(3)));
    addEventListener('solenne:go', (e) => go(e.detail, true));
  }
  // First light
  gsap.to(S, { intro: 1, duration: 2.2, ease: 'power2.out' });
  gsap.fromTo('.hero span', { opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)', duration: 1.5, ease: 'power2.out', stagger: 0.14, clearProps: 'filter' });
  if (location.search.includes('debug')) window.__film = { S, stage, tl, lenis, place, pointer };
}
