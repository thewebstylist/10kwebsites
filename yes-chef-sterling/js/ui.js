/* =====================================================================
   Panels, demo forms, drawer and Classic View.
   The same panels open from the 3D space, the top menu and the Classic
   View, so a visitor sees one consistent set of forms everywhere.

   DEMO MODE: forms validate and show a preview, then store the request
   only in this browser (localStorage). Nothing is sent or booked.
   ===================================================================== */
import { BRAND, CHEF, MENU, TABLES, PRIVATE_CHEF, CATERING, MEAL_PREP, CLASSES, DESTINATIONS } from './content.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sampleTag = (on) => (on ? '<span class="sample-tag" title="Demonstration content — replace with your real details">Sample</span>' : '');

/* ------------------------------ Dates in Pasadena time ------------------------------ */
const TZ = BRAND.timeZone;
function todayLA() { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
function addDays(iso, n) { const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); }
function dow(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
function prettyDate(iso) { const [y, m, d] = iso.split('-').map(Number); return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d))); }
export function upcomingSessions(day, count = 4) {
  const out = []; let iso = addDays(todayLA(), 1);
  for (let i = 0; i < 60 && out.length < count; i++, iso = addDays(iso, 1)) if (dow(iso) === day) out.push(iso);
  return out;
}
function timeSlots(startH, endH, stepMin = 30) {
  const out = [];
  for (let m = startH * 60; m <= endH * 60; m += stepMin) {
    const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1;
    out.push([`${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`]);
  }
  return out;
}

/* ------------------------------ Panel shell ------------------------------ */
const panel = () => $('#panel');
let lastFocus = null;
let closeHandlers = [];
let openHandlers = [];
export function onPanelClose(fn) { closeHandlers.push(fn); }
export function onPanelOpen(fn) { openHandlers.push(fn); }
export function isPanelOpen() { return !panel().hidden; }

function trapFocus(container, e) {
  if (e.key !== 'Tab') return;
  const f = [...container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function showPanel(html) {
  const p = panel();
  const wasOpen = !p.hidden;
  if (!wasOpen) lastFocus = document.activeElement;
  $('#panel-body').innerHTML = html;
  p.hidden = false;
  $('.panel-card', p).scrollTop = 0;
  const title = $('#panel-title', p);
  if (title) { title.setAttribute('tabindex', '-1'); title.focus({ preventScroll: true }); }
  if (!wasOpen) openHandlers.forEach((fn) => fn());
}
export function closePanel() {
  const p = panel(); if (p.hidden) return;
  p.hidden = true; $('#panel-body').innerHTML = '';
  closeHandlers.forEach((fn) => fn());
  if (lastFocus && document.contains(lastFocus) && lastFocus.offsetParent !== null) lastFocus.focus({ preventScroll: true });
}

export function initPanel() {
  const p = panel();
  $('#panel-close').addEventListener('click', closePanel);
  p.addEventListener('click', (e) => { if (e.target === p) closePanel(); });
  p.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePanel(); }
    trapFocus($('.panel-card', p), e);
  });
}

/* ------------------------------ Drawer ------------------------------ */
let drawerFocus = null;
export function initDrawer() {
  const d = $('#drawer'), btn = $('#menu-btn');
  const open = () => { drawerFocus = document.activeElement; d.hidden = false; btn.setAttribute('aria-expanded', 'true'); $('.drawer-cta', d).focus(); document.dispatchEvent(new CustomEvent('drawer', { detail: true })); };
  btn.addEventListener('click', () => (d.hidden ? open() : closeDrawer()));
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close-drawer]')) closeDrawer(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDrawer(); } trapFocus($('.drawer-card', d), e); });
  const gotoHTML = DESTINATIONS.map((x) => `<li><button type="button" class="goto-btn" data-action="goto" data-dest="${x.id}"><span>${esc(x.name)}</span><small>${esc(x.blurb)}</small></button></li>`).join('');
  $('#goto-list').innerHTML = gotoHTML;
  $('#goto-pause').innerHTML = gotoHTML;
}
export function closeDrawer(restore = true) {
  const d = $('#drawer'); if (d.hidden) return;
  d.hidden = true; $('#menu-btn').setAttribute('aria-expanded', 'false');
  document.dispatchEvent(new CustomEvent('drawer', { detail: false }));
  if (restore && drawerFocus && drawerFocus.offsetParent !== null) drawerFocus.focus({ preventScroll: true });
}
export function isDrawerOpen() { return !$('#drawer').hidden; }

/* ------------------------------ Toast ------------------------------ */
let toastT = 0;
export function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}

/* ------------------------------ Content blocks ------------------------------ */
const img = (src, alt, cls = '') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" width="1024" height="768" class="${cls}">`;

function dishCards(dishes) {
  return `<div class="dish-grid">${dishes.map((d) => `
    <article class="dish">${img(d.img, d.name)}
      <div class="dish-body"><h3>${esc(d.name)} <span class="price">${esc(d.price)}</span></h3><p>${esc(d.desc)}</p></div>
    </article>`).join('')}</div>`;
}
function pkgList(list, action, extra = '') {
  return `<ul class="pkg-list">${list.map((p) => `
    <li class="pkg"><h3>${esc(p.name)}</h3><span class="price">${esc(p.price)}</span><p>${esc(p.desc)}</p>
      <button type="button" class="btn btn-ghost" ${action(p)}>${extra || 'Request this'}</button></li>`).join('')}</ul>`;
}
function chefPhoto() {
  if (CHEF.photo) return `<div class="chef-photo" style="padding:0;border-style:solid">${img(CHEF.photo, CHEF.name)}</div>`;
  return `<div class="chef-photo" role="img" aria-label="Placeholder for Chef Sterling’s photo">
    <svg aria-hidden="true"><use href="#mark"/></svg>
    <strong>Chef Sterling’s photo goes here</strong>
    <span>Add a real headshot at <code>assets/img/chef-sterling.webp</code> (see README).</span></div>`;
}
const hoursTable = () => `<table class="hours"><caption class="drawer-label" style="text-align:left">Hours ${sampleTag(BRAND.hours.sample)}</caption>
  ${BRAND.hours.rows.map(([d, h]) => `<tr><th scope="row">${esc(d)}</th><td>${esc(h)}</td></tr>`).join('')}</table>`;

/* ------------------------------ Panels ------------------------------ */
export function openPanel(kind, opts = {}) {
  switch (kind) {
    case 'book': return showForm(bookingForm(opts));
    case 'reserve': case 'table': return showForm(reserveForm(opts));
    case 'join': return showForm(joinForm(opts));
    case 'quote': return showForm(quoteForm(opts));
    case 'contact': return showForm(contactForm(opts));
    case 'host': return showForm(contactForm({ ...opts, welcome: true }));
    case 'menu': return showPanel(menuPanel());
    case 'counter': return showPanel(counterPanel());
    case 'classes': return showPanel(classesPanel());
    case 'catering': return showPanel(cateringPanel());
    case 'mealprep': return showPanel(mealPrepPanel());
    default: return showPanel(`<h2 id="panel-title">${esc(kind)}</h2>`);
  }
}

function menuPanel() {
  return `<div class="panel-hero">${img('assets/img/ribeye.webp', 'Dry-aged ribeye with bone-marrow butter')}</div>
    <h2 id="panel-title">${esc(MENU.title)} ${sampleTag(MENU.sample)}</h2>
    <p class="intro">Fire, copper and the Pasadena farmers markets. Dishes and prices shown are samples.</p>
    ${dishCards(MENU.dishes)}
    <div class="panel-actions"><button type="button" class="btn btn-primary" data-action="reserve">Reserve a Table</button>
    <button type="button" class="btn btn-ghost" data-action="book">Book Chef Sterling at home</button></div>`;
}

function counterPanel() {
  return `<div class="panel-hero">${img('assets/img/privatedinner.webp', 'A candlelit private chef dinner set for eight')}</div>
    <p class="eyebrow">The Chef’s Counter</p>
    <h2 id="panel-title">Book <em>Chef Sterling</em></h2>
    <div class="two-col" style="margin-bottom:1.6rem">
      ${chefPhoto()}
      <div><p class="intro" style="margin-bottom:1rem">${esc(CHEF.bio.text)} ${sampleTag(CHEF.bio.sample)}</p>
        <button type="button" class="btn btn-primary btn-xl" data-action="book" style="width:100%">Book Chef Sterling</button>
        <p class="hint" style="color:var(--muted);margin-top:.7rem">Private dinners at home, or catering for your event. Chef replies to confirm availability.</p></div>
    </div>
    <h3 style="font-size:1.8rem;margin-bottom:.8rem">Private Chef ${sampleTag(PRIVATE_CHEF.sample)}</h3>
    ${pkgList(PRIVATE_CHEF.packages, (p) => `data-action="book" data-service="private" data-package="${p.id}"`, 'Book this dinner')}
    <h3 style="font-size:1.8rem;margin:1.6rem 0 .8rem">Catering ${sampleTag(CATERING.sample)}</h3>
    ${pkgList(CATERING.packages, (p) => `data-action="book" data-service="catering" data-package="${p.id}"`, 'Request catering')}
    <div class="panel-actions"><button type="button" class="btn btn-ghost" data-action="reserve" data-table="C1">Reserve a seat at the counter</button></div>`;
}

function classesPanel() {
  return `<div class="panel-hero">${img(CLASSES.img, 'Hands rolling fresh pasta in the class studio')}</div>
    <p class="eyebrow">Class Studio</p>
    <h2 id="panel-title">Cooking Classes ${sampleTag(CLASSES.sample)}</h2>
    <p class="intro">Small groups, four stations, one chef. You cook, then you eat. Upcoming dates are listed in ${esc(BRAND.timeZoneLabel)}.</p>
    <ul class="pkg-list">${CLASSES.list.map((c) => {
      const next = upcomingSessions(c.day, 1)[0];
      return `<li class="pkg"><h3>${esc(c.name)}</h3><span class="price">${esc(c.price)}</span>
        <p>${esc(c.desc)}<br><strong style="color:var(--cream)">Next: ${prettyDate(next)} · ${esc(c.time)} · ${esc(c.length)}</strong></p>
        <button type="button" class="btn btn-ghost" data-action="join" data-class="${c.id}">Join this class</button></li>`;
    }).join('')}</ul>`;
}

function cateringPanel() {
  return `<div class="panel-hero">${img('assets/img/grazing.webp', 'A chef-made grazing table with charcuterie, cheese and fruit')}</div>
    <p class="eyebrow">The Pantry</p>
    <h2 id="panel-title">Catering ${sampleTag(CATERING.sample)}</h2>
    <p class="intro">From a grazing table for twenty to a full-service dinner for two hundred.</p>
    <div class="dish-grid">${CATERING.packages.map((p) => `<article class="dish">${img(p.img, p.name)}
      <div class="dish-body"><h3>${esc(p.name)}</h3><span class="price">${esc(p.price)}</span><p>${esc(p.desc)}</p>
      <button type="button" class="btn btn-ghost" style="margin-top:.6rem" data-action="book" data-service="catering" data-package="${p.id}">Request a quote</button></div></article>`).join('')}</div>
    <div class="panel-actions"><button type="button" class="btn btn-primary" data-action="book" data-service="catering">Request catering</button>
      <button type="button" class="btn btn-ghost" data-action="mealprep">See weekly meal prep</button></div>`;
}

function mealPrepPanel() {
  return `<div class="panel-hero">${img(MEAL_PREP.img, 'Four chef-made meal prep containers')}</div>
    <p class="eyebrow">The Pantry</p>
    <h2 id="panel-title">Weekly Meal Prep ${sampleTag(MEAL_PREP.sample)}</h2>
    <p class="intro">Restaurant cooking for your weeknights. Delivered around Pasadena every Sunday.</p>
    ${pkgList(MEAL_PREP.plans, (p) => `data-action="quote" data-type="mealprep" data-item="${p.id}"`, 'Start this plan')}
    <div class="panel-actions"><button type="button" class="btn btn-ghost" data-action="catering">See catering</button></div>`;
}

/* ------------------------------ Form engine ------------------------------ */
let current = null; // { def, values }

function fieldHTML(f, values) {
  const id = `f-${f.name}`, v = values[f.name] ?? f.value ?? '';
  const req = f.required ? ' required aria-required="true"' : '';
  const hint = f.hint ? `<p class="hint" id="${id}-hint">${f.hint}</p>` : '';
  const desc = `aria-describedby="${f.hint ? id + '-hint ' : ''}${id}-err"`;
  const tz = f.tz ? `<span class="tz">${esc(BRAND.timeZoneLabel)}</span>` : '';
  const label = `<label for="${id}">${esc(f.label)}${f.required ? '' : ' <span style="color:var(--muted);font-weight:400">(optional)</span>'}${tz}</label>`;
  let control = '';
  if (f.type === 'choice') {
    return `<fieldset class="field"><legend>${esc(f.label)}</legend><div class="choice-row">${f.options.map(([val, lab]) => `
      <label class="choice"><input type="radio" name="${f.name}" value="${esc(val)}" ${String(v) === String(val) ? 'checked' : ''}><span>${esc(lab)}</span></label>`).join('')}</div></fieldset>`;
  }
  if (f.type === 'select') {
    control = `<select id="${id}" name="${f.name}"${req} ${desc}>${f.placeholder ? `<option value="">${esc(f.placeholder)}</option>` : ''}${f.options.map(([val, lab]) => `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
  } else if (f.type === 'textarea') {
    control = `<textarea id="${id}" name="${f.name}" maxlength="1000"${req} ${desc}>${esc(v)}</textarea>`;
  } else {
    const extra = Object.entries(f.attrs || {}).map(([k, val]) => `${k}="${esc(val)}"`).join(' ');
    control = `<input id="${id}" name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" ${extra}${req} ${desc}>`;
  }
  return `<div class="field">${label}${hint}${control}<p class="err" id="${id}-err" role="alert"></p></div>`;
}

function showForm(def, values = {}) {
  current = { def, values };
  const rows = def.fields.map((row) => Array.isArray(row)
    ? `<div class="form-row">${row.map((f) => fieldHTML(f, values)).join('')}</div>`
    : fieldHTML(row, values)).join('');
  showPanel(`${def.hero ? `<div class="panel-hero">${img(def.hero[0], def.hero[1])}</div>` : ''}
    ${def.eyebrow ? `<p class="eyebrow">${esc(def.eyebrow)}</p>` : ''}
    <h2 id="panel-title">${def.title}</h2>
    ${def.intro ? `<p class="intro">${def.intro}</p>` : ''}
    ${def.before || ''}
    <p class="demo-banner" role="note"><span aria-hidden="true">ⓘ</span><span><strong>Demo form.</strong> Requests stay in your browser for this preview — nothing is booked or sent to the restaurant.</span></p>
    <form class="form" id="demo-form" novalidate>${rows}
      <div class="form-foot"><button type="submit" class="btn btn-primary btn-xl" id="form-submit">${esc(def.submit)}</button>
      <small>We only ask for what’s needed to reply.</small></div>
    </form>`);
  const form = $('#demo-form');
  form.addEventListener('submit', onSubmit);
  form.addEventListener('change', (e) => def.onChange && def.onChange(e, form));
  form.addEventListener('input', (e) => { const el = e.target; if (el.getAttribute('aria-invalid') === 'true') validateField(el, form); });
  def.onChange && def.onChange({ target: null }, form);
}

function readValues(form) { const fd = new FormData(form); const o = {}; for (const [k, v] of fd.entries()) o[k] = String(v).trim(); return o; }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(el, form) {
  const f = current.def.flat.find((x) => x.name === el.name); if (!f) return true;
  const v = el.value.trim(); let msg = '';
  if (f.required && !v) msg = f.requiredMsg || `Please add ${f.label.toLowerCase()}.`;
  else if (v && f.type === 'email' && !EMAIL.test(v)) msg = 'Please enter an email like name@example.com.';
  else if (v && f.validate) msg = f.validate(v, readValues(form)) || '';
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  const err = $(`#f-${f.name}-err`); if (err) err.textContent = msg;
  return !msg;
}

function onSubmit(e) {
  e.preventDefault();
  const form = e.currentTarget, btn = $('#form-submit');
  if (btn.getAttribute('aria-busy') === 'true') return;            // no double submits
  let firstBad = null;
  for (const f of current.def.flat) {
    const el = form.elements[f.name];
    if (!el || el instanceof RadioNodeList) continue;
    if (!validateField(el, form) && !firstBad) firstBad = el;
  }
  if (firstBad) { firstBad.focus(); toast('Please check the highlighted fields.'); return; }
  const values = readValues(form);
  btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Preparing preview…';
  setTimeout(() => showPreview(values), 550);
}

function showPreview(values) {
  const def = current.def;
  const rows = def.flat.filter((f) => values[f.name]).map((f) => {
    let shown = values[f.name];
    if (f.options) shown = (f.options.find(([v]) => String(v) === shown) || [0, shown])[1];
    if (f.type === 'date') shown = prettyDate(shown);
    if (f.tz) shown += ` · ${BRAND.timeZoneLabel}`;
    return `<dt>${esc(f.label)}</dt><dd>${esc(shown)}</dd>`;
  }).join('');
  const record = { type: def.kind, subject: def.subject(values), values, savedAt: new Date().toISOString(), demo: true };
  try {
    const all = JSON.parse(localStorage.getItem('ycs-demo-requests') || '[]');
    all.unshift(record); localStorage.setItem('ycs-demo-requests', JSON.stringify(all.slice(0, 20)));
  } catch { /* storage may be blocked — preview still works */ }
  showPanel(`<p class="eyebrow">${esc(def.eyebrow || 'Request')}</p>
    <h2 id="panel-title">Preview of your request</h2>
    <div class="preview" role="status">
      <span class="stamp">Demo preview</span>
      <h3>${esc(record.subject)}</h3>
      <p style="margin:0"><strong>Nothing has been booked, reserved or sent.</strong> This is a demonstration of the request form.
      On the live site, this would go to the ${esc(BRAND.name)} team, who reply by email to confirm availability.</p>
      <dl>${rows}</dl>
    </div>
    <div class="panel-actions">
      <button type="button" class="btn btn-ghost" id="edit-req">Edit request</button>
      <button type="button" class="btn btn-primary" id="done-req">Done</button>
    </div>`);
  $('#edit-req').addEventListener('click', () => showForm(def, values));
  $('#done-req').addEventListener('click', closePanel);
}

function finalize(def) { def.flat = def.fields.flat(); return def; }

const nameF = { name: 'name', label: 'Your name', required: true, attrs: { autocomplete: 'name', maxlength: 80 } };
const emailF = { name: 'email', label: 'Email for our reply', type: 'email', required: true, attrs: { autocomplete: 'email', inputmode: 'email', maxlength: 120 } };
const notesF = (label = 'Anything we should know?', hint = 'Allergies, occasion, questions.') => ({ name: 'notes', label, type: 'textarea', hint });
const futureDate = (v) => (v < todayLA() ? 'Please choose today or a later date.' : '');

/* Book Chef Sterling (private chef or catering) — the main action */
function bookingForm({ service = 'private', package: pkg = '' } = {}) {
  const pkgOptions = (svc) => (svc === 'catering' ? CATERING.packages : PRIVATE_CHEF.packages).map((p) => [p.id, `${p.name} — ${p.price}`]);
  return finalize({
    kind: 'booking',
    eyebrow: 'Book Chef Sterling',
    title: 'Book <em>Chef Sterling</em>',
    intro: 'Tell us about your dinner or event. Chef Sterling replies to confirm availability and details.',
    hero: ['assets/img/privatedinner.webp', 'A candlelit private chef dinner'],
    submit: 'Request Chef Sterling',
    subject: (v) => `${v.service === 'catering' ? 'Catering request' : 'Private chef request'} — ${prettyDate(v.date)}, ${v.guests} guests`,
    fields: [
      { name: 'service', label: 'What would you like?', type: 'choice', options: [['private', 'Private chef dinner'], ['catering', 'Catering for an event']], value: service },
      { name: 'package', label: 'Package', type: 'select', placeholder: 'Not sure yet', options: pkgOptions(service), value: pkg },
      [{ name: 'date', label: 'Date', type: 'date', required: true, attrs: { min: todayLA() }, validate: futureDate },
       { name: 'time', label: 'Start time', type: 'select', required: true, tz: true, placeholder: 'Choose a time', options: timeSlots(10, 21) }],
      [{ name: 'guests', label: 'Guests', type: 'number', required: true, attrs: { min: 1, max: 400, inputmode: 'numeric' },
         validate: (v) => (!(+v >= 1 && +v <= 400) ? 'Please enter between 1 and 400 guests.' : '') },
       { name: 'area', label: 'City or neighborhood', required: true, hint: 'e.g. Pasadena, Altadena, San Marino', attrs: { autocomplete: 'address-level2', maxlength: 80 } }],
      [nameF, emailF],
      notesF('Tell us about the occasion', 'Allergies, style of service, anything special.'),
    ],
    onChange(e, form) {
      if (!e.target || e.target.name !== 'service') return;
      const sel = form.elements.package;
      sel.innerHTML = `<option value="">Not sure yet</option>` + pkgOptions(e.target.value).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
      this.fields[1].options = pkgOptions(e.target.value);
    },
  });
}

/* Reserve a table */
function reserveForm({ table = '' } = {}) {
  const t = TABLES.find((x) => x.id === table);
  return finalize({
    kind: 'reservation',
    eyebrow: 'Reserve a Table',
    title: t ? `Reserve <em>${esc(t.label)}</em>` : 'Reserve a <em>Table</em>',
    intro: t ? `${esc(t.note)} · seats up to ${t.seats}. We’ll reply to confirm.` : 'Choose a table or let us pick the best one. We’ll reply to confirm availability.',
    submit: 'Request this table',
    subject: (v) => `Table request — ${(TABLES.find((x) => x.id === v.table) || { label: 'Any table' }).label}, ${prettyDate(v.date)} ${v.time}`,
    fields: [
      { name: 'table', label: 'Table', type: 'select', options: [['any', 'Best available'], ...TABLES.map((x) => [x.id, `${x.label} — seats ${x.seats} (${x.note})`])], value: table || 'any' },
      [{ name: 'date', label: 'Date', type: 'date', required: true, attrs: { min: todayLA() },
         validate: (v) => futureDate(v) || (dow(v) === 1 ? 'We’re closed on Mondays (sample hours). Please pick another day.' : '') },
       { name: 'time', label: 'Time', type: 'select', required: true, tz: true, placeholder: 'Choose a time', options: timeSlots(17, 21) }],
      { name: 'party', label: 'Party size', type: 'number', required: true, attrs: { min: 1, max: 14, inputmode: 'numeric' }, value: t ? Math.min(2, t.seats) : 2,
        validate: (v, all) => { const tt = TABLES.find((x) => x.id === all.table); const max = tt ? tt.seats : 14; return !(+v >= 1 && +v <= max) ? `This table seats 1 to ${max}.` : ''; } },
      [nameF, emailF],
      notesF(),
    ],
  });
}

/* Join a class */
function joinForm({ classId = '' } = {}) {
  const c = CLASSES.list.find((x) => x.id === classId) || CLASSES.list[0];
  const sessions = (cls) => upcomingSessions(cls.day, 4).map((d) => [d, `${prettyDate(d)} · ${cls.time}`]);
  return finalize({
    kind: 'class',
    eyebrow: 'Class Studio',
    title: `Join <em>${esc(c.name)}</em>`,
    intro: `${esc(c.desc)} ${esc(c.price)} · ${esc(c.length)}. ${sampleTag(CLASSES.sample)}`,
    hero: [CLASSES.img, 'Hands rolling pasta in the class studio'],
    submit: 'Request my spot',
    subject: (v) => `Class request — ${(CLASSES.list.find((x) => x.id === v.class) || c).name}, ${prettyDate(v.session)}`,
    fields: [
      { name: 'class', label: 'Class', type: 'select', options: CLASSES.list.map((x) => [x.id, `${x.name} — ${x.price}`]), value: c.id },
      [{ name: 'session', label: 'Date', type: 'select', required: true, tz: true, options: sessions(c) },
       { name: 'seats', label: 'Spots', type: 'select', options: [['1', '1 person'], ['2', '2 people'], ['3', '3 people'], ['4', '4 people']], value: '1' }],
      [nameF, emailF],
      notesF('Questions or dietary needs?', ''),
    ],
    onChange(e, form) {
      if (!e.target || e.target.name !== 'class') return;
      const cls = CLASSES.list.find((x) => x.id === e.target.value);
      const opts = sessions(cls);
      form.elements.session.innerHTML = opts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
      this.fields[1][0].options = opts;
    },
  });
}

/* Meal prep / catering quote */
function quoteForm({ type = 'mealprep', item = '' } = {}) {
  return finalize({
    kind: 'quote',
    eyebrow: 'The Pantry',
    title: 'Start <em>Meal Prep</em>',
    intro: 'Pick a plan and a start week. We’ll reply with the menu and delivery details.',
    hero: [MEAL_PREP.img, 'Chef-made meal prep containers'],
    submit: 'Request this plan',
    subject: (v) => `Meal prep request — ${(MEAL_PREP.plans.find((p) => p.id === v.plan) || { name: 'Plan' }).name}, starting ${prettyDate(v.start)}`,
    fields: [
      { name: 'plan', label: 'Plan', type: 'select', options: MEAL_PREP.plans.map((p) => [p.id, `${p.name} — ${p.price}`]), value: item || MEAL_PREP.plans[0].id },
      [{ name: 'start', label: 'First delivery (a Sunday)', type: 'select', required: true, options: upcomingSessions(0, 4).map((d) => [d, prettyDate(d)]) },
       { name: 'area', label: 'Delivery city or neighborhood', required: true, attrs: { autocomplete: 'address-level2', maxlength: 80 } }],
      [nameF, emailF],
      notesF('Allergies or preferences?', 'e.g. no shellfish, extra vegetables'),
    ],
  });
}

/* Contact (also shown at the host stand) */
function contactForm({ welcome = false } = {}) {
  const info = `<div class="two-col" style="margin-bottom:1.6rem">
      <div>${hoursTable()}</div>
      <div><p class="drawer-label">Find us ${sampleTag(BRAND.address.sample)}</p>
        <p style="margin:.2rem 0">${esc(BRAND.address.text)}</p>
        <p style="margin:.2rem 0">${esc(BRAND.phone.text)}</p>
        <p style="margin:.2rem 0">${esc(BRAND.email.text)}</p>
        <div class="panel-actions" style="margin-top:1rem"><button type="button" class="btn btn-primary" data-action="book">Book Chef Sterling</button>
        <button type="button" class="btn btn-ghost" data-action="reserve">Reserve a Table</button></div></div>
    </div>`;
  return finalize({
    kind: 'contact',
    eyebrow: welcome ? 'Host Stand' : 'Contact',
    title: welcome ? 'Welcome to <em>Yes Chef Sterling!</em>' : 'Say <em>hello</em>',
    intro: welcome ? 'Hours, how to reach us, and a quick note to the team.' : 'Questions about the restaurant, private dinners, catering, classes or meal prep.',
    before: info,
    submit: 'Send message',
    subject: (v) => `Website message — ${v.topic}`,
    fields: [
      { name: 'topic', label: 'Topic', type: 'select', options: [['General question', 'General question'], ['Restaurant', 'Restaurant'], ['Private chef', 'Private chef'], ['Catering', 'Catering'], ['Classes', 'Classes'], ['Meal prep', 'Meal prep'], ['Press or partnerships', 'Press or partnerships']], value: 'General question' },
      [nameF, emailF],
      { name: 'message', label: 'Message', type: 'textarea', required: true, requiredMsg: 'Please write a short message.' },
    ],
  });
}

/* ------------------------------ Classic View ------------------------------ */
export function renderClassic() {
  const el = $('#classic'); if (el.dataset.ready) return; el.dataset.ready = '1';
  el.innerHTML = `
  <section class="c-hero" aria-labelledby="c-title">
    <img src="assets/img/hero-preview.webp" alt="" width="1920" height="1080">
    <div class="c-wrap" style="width:100%">
      <p class="eyebrow">${esc(BRAND.city)}</p>
      <h1 id="c-title" class="display">Yes Chef <em>Sterling!</em></h1>
      <p class="lede" style="text-align:left">${esc(BRAND.tagline)}</p>
      <p class="service-line" style="margin-bottom:0">${BRAND.services.map(esc).join(' <span>·</span> ')}</p>
      <div class="cta-row"><button type="button" class="btn btn-primary btn-xl" data-action="book">Book Chef Sterling</button>
        <button type="button" class="btn btn-ghost btn-xl" data-action="reserve">Reserve a Table</button>
        <button type="button" class="btn btn-ghost btn-xl" data-action="enter">Walk through in 3D</button></div>
    </div>
  </section>

  <section class="c-section" id="c-chef" aria-labelledby="c-chef-t"><div class="c-wrap">
    <header><p class="eyebrow">Private Chef &amp; Catering</p><h2 id="c-chef-t">Book <em>Chef Sterling</em></h2>
      <p class="intro">${esc(CHEF.bio.text)} ${sampleTag(CHEF.bio.sample)}</p></header>
    <div class="two-col">
      <div>${chefPhoto()}</div>
      <div>
        <h3 style="font-size:1.8rem;margin-bottom:.8rem">Private Chef ${sampleTag(PRIVATE_CHEF.sample)}</h3>
        ${pkgList(PRIVATE_CHEF.packages, (p) => `data-action="book" data-service="private" data-package="${p.id}"`, 'Book this dinner')}
        <h3 style="font-size:1.8rem;margin:1.6rem 0 .8rem">Catering ${sampleTag(CATERING.sample)}</h3>
        ${pkgList(CATERING.packages, (p) => `data-action="book" data-service="catering" data-package="${p.id}"`, 'Request catering')}
      </div>
    </div>
  </div></section>

  <section class="c-section" id="c-menu" aria-labelledby="c-menu-t"><div class="c-wrap">
    <header><p class="eyebrow">The Restaurant</p><h2 id="c-menu-t">${esc(MENU.title)} ${sampleTag(MENU.sample)}</h2>
      <p class="intro">An open kitchen, a wood-fired oven and a copper-hooded range. Dishes and prices shown are samples.</p></header>
    ${dishCards(MENU.dishes)}
    <div class="panel-actions"><button type="button" class="btn btn-primary" data-action="reserve">Reserve a Table</button></div>
  </div></section>

  <section class="c-section" id="c-classes" aria-labelledby="c-classes-t"><div class="c-wrap">
    <header><p class="eyebrow">Class Studio</p><h2 id="c-classes-t">Cooking Classes ${sampleTag(CLASSES.sample)}</h2>
      <p class="intro">Small groups, four stations, one chef. Times are ${esc(BRAND.timeZoneLabel)}.</p></header>
    <div class="two-col"><div class="c-media">${img(CLASSES.img, 'Hands rolling fresh pasta in the class studio')}</div>
      <ul class="pkg-list">${CLASSES.list.map((c) => `<li class="pkg"><h3>${esc(c.name)}</h3><span class="price">${esc(c.price)}</span>
        <p>${esc(c.desc)}<br><strong style="color:var(--cream)">Next: ${prettyDate(upcomingSessions(c.day, 1)[0])} · ${esc(c.time)}</strong></p>
        <button type="button" class="btn btn-ghost" data-action="join" data-class="${c.id}">Join this class</button></li>`).join('')}</ul></div>
  </div></section>

  <section class="c-section" id="c-pantry" aria-labelledby="c-pantry-t"><div class="c-wrap">
    <header><p class="eyebrow">The Pantry</p><h2 id="c-pantry-t">Catering &amp; <em>Meal Prep</em></h2>
      <p class="intro">Grazing tables, passed bites and full-service events — plus weekly meals for your fridge.</p></header>
    <div class="dish-grid">${CATERING.packages.map((p) => `<article class="dish">${img(p.img, p.name)}<div class="dish-body"><h3>${esc(p.name)}</h3><span class="price">${esc(p.price)}</span><p>${esc(p.desc)}</p></div></article>`).join('')}</div>
    <div class="two-col" style="margin-top:2.4rem"><div class="c-media">${img(MEAL_PREP.img, 'Chef-made meal prep containers')}</div>
      <div><h3 style="font-size:1.8rem;margin-bottom:.8rem">Weekly Meal Prep ${sampleTag(MEAL_PREP.sample)}</h3>
        ${pkgList(MEAL_PREP.plans, (p) => `data-action="quote" data-type="mealprep" data-item="${p.id}"`, 'Start this plan')}</div></div>
  </div></section>

  <section class="c-section" id="c-visit" aria-labelledby="c-visit-t"><div class="c-wrap">
    <header><p class="eyebrow">Visit</p><h2 id="c-visit-t">Find <em>us</em></h2></header>
    <div class="two-col"><div>${hoursTable()}</div>
      <div><p style="margin:.2rem 0">${esc(BRAND.address.text)} ${sampleTag(BRAND.address.sample)}</p>
        <p style="margin:.2rem 0">${esc(BRAND.phone.text)}</p><p style="margin:.2rem 0">${esc(BRAND.email.text)}</p>
        <div class="panel-actions"><button type="button" class="btn btn-primary" data-action="contact">Send us a message</button></div></div></div>
  </div></section>

  <footer class="c-footer">
    <svg class="brand-mark" aria-hidden="true"><use href="#mark"/></svg>
    <p style="margin:0">© ${new Date().getFullYear()} ${esc(BRAND.name)} · ${esc(BRAND.city)}</p>
    <p style="margin:0">Items marked <span class="sample-tag">Sample</span> are demonstration content. Forms on this site are demos — nothing is booked or sent.</p>
  </footer>
  <button type="button" class="btn btn-primary btn-xl c-sticky" data-action="book">Book Chef Sterling</button>`;
}
