/* =====================================================================
   App wiring: landing page → 3D tour / Classic View, menus, panels.
   ===================================================================== */
import * as UI from './ui.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');                       // used only to render the preview image
const isTouch = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (isTouch) document.documentElement.classList.add('is-touch');

const landing = $('#landing'), tourEl = $('#tour'), classic = $('#classic');
let tour = null, tourLoading = null, helpShown = false;

/* ---------- WebGL support ---------- */
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}
const webgl = hasWebGL();
if (!webgl) {
  const note = $('#webgl-note');
  note.hidden = false;
  note.textContent = 'Your browser can’t show the 3D tour, so “Enter Now” opens the Classic View with everything on one page.';
}

/* ---------- Views ---------- */
function setView(v) {
  document.body.dataset.view = v;
  landing.hidden = v !== 'landing';
  tourEl.hidden = v !== 'tour';
  classic.hidden = v !== 'classic';
  if (v !== 'tour' && tour) tour.setActive(false);
}
function push(hash) { const url = location.pathname + location.search + hash; if (location.hash !== hash) history.pushState(null, '', url); }

function showLanding(record = true) {
  setView('landing'); if (record) push('');
  window.scrollTo(0, 0);
}
function showClassic(record = true) {
  UI.renderClassic(); setView('classic'); if (record) push('#classic');
  window.scrollTo(0, 0); classic.focus({ preventScroll: true });
}

async function enterTour(record = true) {
  if (!webgl) { showClassic(); UI.toast('Showing the Classic View — 3D isn’t available in this browser.'); return; }
  setView('tour'); if (record) push('#tour');
  if (tour) { tour.setActive(true); tour.resize(); tour.focus(); return; }
  if (tourLoading) return tourLoading;
  $('#loader').classList.remove('done'); $('#tour-error').hidden = true;
  tourLoading = (async () => {
    try {
      if (document.fonts && document.fonts.load) {
        await Promise.race([
          Promise.all([document.fonts.load('600 64px "Cormorant Garamond"'), document.fonts.load('italic 600 64px "Cormorant Garamond"'), document.fonts.load('500 32px Inter'), document.fonts.load('600 32px Inter')]),
          new Promise((r) => setTimeout(r, 2500)),
        ]);
      }
      const mod = await import('./tour.js');
      tour = await mod.createTour({
        stage: $('#stage'), labelsEl: $('#labels'), tourEl, isTouch, reducedMotion, shot,
        onProgress: (p, msg) => { $('#loader-bar').style.width = `${Math.round(p * 100)}%`; if (msg) $('#loader-text').textContent = msg; },
        onOpen: openFromScene,
        onPauseChange: (p) => { $('#pause').hidden = !p; if (p) $('#pause-resume').focus(); else tour && tour.focus(); },
        onError: (err) => showTourError(err),
        toast: UI.toast,
      });
      window.__tour = tour;                     // handy for testing in the console
      tour.start();
      $('#loader').classList.add('done');
      if (document.body.dataset.view !== 'tour') tour.setActive(false);
      if (!shot && !helpShown) showHelp(); else tour.focus();
    } catch (err) {
      showTourError(err);
    } finally { tourLoading = null; }
  })();
  return tourLoading;
}
function showTourError(err) {
  console.error('[3D tour]', err);
  $('#loader').classList.add('done');
  $('#tour-error').hidden = false;
  $('#tour-error .btn').focus();
}
$('#tour-retry').addEventListener('click', () => { location.hash = ''; location.reload(); });

/* ---------- Help overlay ---------- */
function showHelp() {
  helpShown = true; const h = $('#help'); h.hidden = false; tour.setModal(true); $('#help-ok').focus();
}
function closeHelp() { $('#help').hidden = true; if (tour) tour.setModal(false); }
$('#help-ok').addEventListener('click', closeHelp);
$('#help').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeHelp(); } });

/* ---------- Pause overlay ---------- */
$('#pause-resume').addEventListener('click', () => tour && tour.setPaused(false));
$('#btn-pause').addEventListener('click', () => tour && tour.setPaused(true));
$('#btn-entrance').addEventListener('click', () => tour && tour.goEntrance());
$('#btn-lock').addEventListener('click', () => tour && tour.requestLock());

/* ---------- Things selected inside the 3D space ---------- */
function openFromScene(kind, o = {}) {
  if (kind === 'table') return UI.openPanel('reserve', { table: o.table });
  UI.openPanel(kind, o);
}

/* Panels and the drawer freeze movement while open. */
const syncModal = () => { if (tour && document.body.dataset.view === 'tour') tour.setModal(UI.isPanelOpen() || UI.isDrawerOpen() || !$('#help').hidden); };
UI.onPanelOpen(syncModal); UI.onPanelClose(syncModal);
document.addEventListener('drawer', syncModal);

/* ---------- One click handler for every [data-action] ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-action]'); if (!a) return;
  const act = a.dataset.action, d = a.dataset;
  if (a.tagName === 'A') e.preventDefault();
  const inTour = document.body.dataset.view === 'tour';
  if (UI.isDrawerOpen()) UI.closeDrawer(false);
  if (tour && tour.isPaused() && act !== 'home' && act !== 'classic') tour.setPaused(false);
  switch (act) {
    case 'book': return UI.openPanel('book', { service: d.service || 'private', package: d.package || '' });
    case 'reserve': return UI.openPanel('reserve', { table: d.table || '' });
    case 'classes': case 'catering': case 'menu': case 'contact': case 'mealprep': return UI.openPanel(act);
    case 'join': return UI.openPanel('join', { classId: d.class });
    case 'quote': return UI.openPanel('quote', { type: d.type, item: d.item });
    case 'classic': UI.closePanel(); if (tour) tour.setPaused(false); return showClassic();
    case 'home': UI.closePanel(); if (tour) tour.setPaused(false); return showLanding();
    case 'enter': UI.closePanel(); return enterTour();
    case 'entrance': UI.closePanel(); if (!inTour) return enterTour().then(() => tour && tour.goEntrance()); return tour && tour.goEntrance();
    case 'goto': UI.closePanel(); if (!inTour) return enterTour().then(() => tour && tour.goTo(d.dest)); return tour && tour.goTo(d.dest);
  }
});
$('#enter-btn').addEventListener('click', () => enterTour());

/* ---------- Back / forward buttons ---------- */
function route(record = false) {
  const h = location.hash;
  if (h === '#classic') showClassic(record);
  else if (h === '#tour' && tour) enterTour(record);
  else { if (h === '#tour') history.replaceState(null, '', location.pathname + location.search); showLanding(false); }
}
window.addEventListener('popstate', () => { UI.closePanel(); UI.closeDrawer(false); route(false); });

/* ---------- Broken images fall back gracefully ---------- */
document.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG') t.style.visibility = 'hidden'; }, true);

/* ---------- Boot ---------- */
UI.initPanel();
UI.initDrawer();
route(false);
if (shot) enterTour(false);

// Warm the 3D code in the background once the landing page is idle.
if (webgl && !shot) {
  const warm = () => { import('./tour.js').catch(() => {}); };
  ('requestIdleCallback' in window) ? requestIdleCallback(warm, { timeout: 4000 }) : setTimeout(warm, 2500);
}
