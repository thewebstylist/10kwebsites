/* =====================================================================
   The walk-through: camera, movement, collisions, doors, labels,
   selection and touch controls. Built on Three.js.
   ===================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, SPAWN, ENTRANCE_INSIDE, DESTS } from './world.js';

const EYE = 1.62;            // eye height (m)
const RADIUS = 0.28;         // visitor's body radius (m)
const WALK = 2.1;            // m/s — comfortable walking pace
const RUN = 3.6;             // m/s with Shift
const TURN = 1.9;            // rad/s for arrow-key turning
const LOOK = 0.0032;         // rad per pixel when dragging
const LOCK_LOOK = 0.0022;    // rad per pixel with pointer lock
const REACH = 4.6;           // how far you can select things from (m)
const DOOR_REACH = 2.3;      // how close to a door to get the prompt (m)

export async function createTour(opts) {
  const { stage, labelsEl, tourEl, onOpen, onProgress, isTouch, reducedMotion, onPauseChange, shot } = opts;
  const lowPower = isTouch || (navigator.hardwareConcurrency || 8) <= 4;
  let quality = shot ? 'high' : (lowPower ? 'low' : 'high');

  /* ---------- Renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!shot });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.75 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = quality === 'high' ? 1.12 : 1.28;
  renderer.shadowMap.enabled = quality === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', '3D view of the restaurant. Use W A S D or arrow keys to walk.');
  stage.appendChild(canvas);

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); opts.onError && opts.onError(new Error('WebGL context lost')); });

  const world = await buildWorld(renderer, { onProgress, quality });
  const { scene, colliders, occluders, pickables, interactables, doors, syncDoor } = world;

  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 140);
  camera.rotation.order = 'YXZ';

  /* ---------- Post-processing (desktop only) ---------- */
  let composer = null, bloom = null;
  function setupComposer() {
    if (quality !== 'high' || composer) return;
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.28, 0.4, 0.94);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  setupComposer();

  /* ---------- Player ---------- */
  const P = { x: SPAWN.x, z: SPAWN.z, yaw: SPAWN.yaw, pitch: 0.1, vx: 0, vz: 0 };

  function resolve(px, pz) {
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      for (const c of colliders) {
        if (!c.active) continue;
        const dx = px - c.cx, dz = pz - c.cz;
        const br = Math.abs(c.hx) + Math.abs(c.hz) + RADIUS;
        if (dx > br || dx < -br || dz > br || dz < -br) continue;
        const cr = Math.cos(c.rot), sr = Math.sin(c.rot);
        const ux = cr, uz = -sr, vx = sr, vz = cr;           // box axes in XZ
        const lu = dx * ux + dz * uz, lv = dx * vx + dz * vz;
        const cu = Math.max(-c.hx, Math.min(c.hx, lu)), cv = Math.max(-c.hz, Math.min(c.hz, lv));
        let ex = lu - cu, ev = lv - cv;
        let d2 = ex * ex + ev * ev;
        if (d2 >= RADIUS * RADIUS) continue;
        let nu, nv, push;
        if (d2 > 1e-10) { const d = Math.sqrt(d2); nu = ex / d; nv = ev / d; push = RADIUS - d; }
        else { // centre inside the box: push out along the shallowest side
          const pu = c.hx - Math.abs(lu), pv = c.hz - Math.abs(lv);
          if (pu < pv) { nu = Math.sign(lu) || 1; nv = 0; push = pu + RADIUS; } else { nu = 0; nv = Math.sign(lv) || 1; push = pv + RADIUS; }
        }
        px += (nu * ux + nv * vx) * push; pz += (nu * uz + nv * vz) * push; moved = true;
      }
      if (!moved) break;
    }
    return [px, pz];
  }
  function circleHitsDoor(d, angle) {
    const r = d.baseYaw + angle, ux = Math.cos(r), uz = -Math.sin(r);
    const cx = d.hinge.x + ux * d.width / 2, cz = d.hinge.y + uz * d.width / 2;
    const dx = P.x - cx, dz = P.z - cz;
    const lu = dx * ux + dz * uz, lv = dx * Math.sin(r) + dz * Math.cos(r);
    const cu = Math.max(-d.width / 2, Math.min(d.width / 2, lu)), cv = Math.max(-0.06, Math.min(0.06, lv));
    const ex = lu - cu, ev = lv - cv;
    return ex * ex + ev * ev < (RADIUS + 0.06) ** 2;
  }

  /* ---------- Input ---------- */
  const keys = new Set();
  let active = false, paused = false, locked = false, modal = false;
  const joy = { x: 0, y: 0, id: null, cx: 0, cy: 0 };
  const looks = new Map(); // pointerId -> {x,y,sx,sy,t}

  const blocked = () => !active || paused || modal;
  const typing = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

  function onKeyDown(e) {
    if (!active || modal) return;
    if (typing(document.activeElement)) return;
    const k = e.code;
    if (k === 'Escape') { if (!locked) { e.preventDefault(); setPaused(!paused); } return; }
    if (paused) return;
    const onButton = document.activeElement && document.activeElement !== canvas && /^(BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName);
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(k)) {
      keys.add(k); if (k.startsWith('Arrow')) e.preventDefault();
    } else if (k === 'Space' && !onButton) { e.preventDefault(); toggleNearestDoor(); }
    else if ((k === 'KeyE' || (k === 'Enter' && !onButton))) { e.preventDefault(); activateTarget(); }
    else if (k === 'KeyH') goEntrance();
    else if (k === 'KeyL' && !isTouch) requestLock();
  }
  function onKeyUp(e) { keys.delete(e.code); }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => keys.clear());

  // Drag to look (mouse + touch), tap/click to select
  stage.addEventListener('pointerdown', (e) => {
    if (blocked() || locked) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    looks.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
    stage.classList.add('dragging');
    canvas.focus({ preventScroll: true });
  });
  stage.addEventListener('pointermove', (e) => {
    const l = looks.get(e.pointerId); if (!l || blocked()) return;
    const dx = e.clientX - l.x, dy = e.clientY - l.y; l.x = e.clientX; l.y = e.clientY;
    const s = e.pointerType === 'touch' ? LOOK * 1.25 : LOOK;
    P.yaw -= dx * s; P.pitch = clampPitch(P.pitch - dy * s);
  });
  const endLook = (e) => {
    const l = looks.get(e.pointerId); if (!l) return;
    looks.delete(e.pointerId); if (!looks.size) stage.classList.remove('dragging');
    const moved = Math.hypot(e.clientX - l.sx, e.clientY - l.sy), dt = performance.now() - l.t;
    if (e.type === 'pointerup' && moved < 8 && dt < 450 && !blocked()) pickAt(e.clientX, e.clientY);
  };
  stage.addEventListener('pointerup', endLook);
  stage.addEventListener('pointercancel', endLook);
  const clampPitch = (p) => Math.max(-1.25, Math.min(1.2, p));

  // Pointer lock (only after a deliberate action: the Mouse look button or L)
  function requestLock() { if (!active || paused || modal || isTouch) return; canvas.requestPointerLock?.(); }
  document.addEventListener('pointerlockchange', () => {
    const was = locked; locked = document.pointerLockElement === canvas;
    tourEl.classList.toggle('locked', locked);
    if (was && !locked && active && !modal) setPaused(true); // Esc released the mouse
  });
  document.addEventListener('mousemove', (e) => { if (!locked || blocked()) return; P.yaw -= e.movementX * LOCK_LOOK; P.pitch = clampPitch(P.pitch - e.movementY * LOCK_LOOK); });
  canvas.addEventListener('click', () => { if (locked && !blocked()) activateTarget(); });

  // Virtual joystick (left thumb)
  const joyEl = document.getElementById('joystick'), knob = document.getElementById('joystick-knob');
  joyEl.addEventListener('pointerdown', (e) => {
    if (blocked()) return; e.preventDefault();
    joyEl.setPointerCapture(e.pointerId); joy.id = e.pointerId;
    const r = joyEl.getBoundingClientRect(); joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; moveJoy(e);
  });
  joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) moveJoy(e); });
  const endJoy = (e) => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  joyEl.addEventListener('pointerup', endJoy); joyEl.addEventListener('pointercancel', endJoy);
  function moveJoy(e) {
    const max = 48; let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
    const len = Math.hypot(dx, dy); if (len > max) { dx *= max / len; dy *= max / len; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const dead = 0.12; joy.x = Math.abs(dx / max) < dead ? 0 : dx / max; joy.y = Math.abs(dy / max) < dead ? 0 : dy / max;
  }

  /* ---------- Labels ---------- */
  const labelItems = [];
  for (const it of interactables) labelItems.push({ ...it, el: makeLabel(it.title, it.sub, it.hero), visible: false, los: true, open: () => onOpen(it.kind, { table: it.id, id: it.id }) });
  const doorLabels = [
    { door: doors.find((d) => d.id === 'entranceL'), title: 'Front Doors', anchor: new THREE.Vector3(0, 2.2, 10.0) },
    { door: doors.find((d) => d.id === 'studio'), title: 'Class Studio', anchor: new THREE.Vector3(-4, 2.0, -2.5) },
    { door: doors.find((d) => d.id === 'pantry'), title: 'The Pantry', anchor: new THREE.Vector3(-4, 2.0, 1.5) },
  ];
  for (const dl of doorLabels) labelItems.push({ id: 'door-' + dl.door.id, door: dl.door, anchor: dl.anchor, range: 7, el: makeLabel(dl.title, 'Open door', false), visible: false, los: true, open: () => toggleDoor(dl.door) });
  function makeLabel(title, sub, hero) {
    const el = document.createElement('div');
    el.className = 'label3d hidden' + (hero ? ' is-hero' : '');
    el.innerHTML = `<span></span><small></small>`;
    el.firstChild.textContent = title; el.lastChild.textContent = sub || '';
    labelsEl.appendChild(el);
    return el;
  }
  labelsEl.addEventListener('click', (e) => {
    const el = e.target.closest('.label3d'); if (!el || blocked()) return;
    const it = labelItems.find((x) => x.el === el); if (it) it.open();
  });
  labelsEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  /* ---------- Raycasting ---------- */
  const ray = new THREE.Raycaster(); ray.far = 60;
  doors.forEach((d) => d.pivot.traverse((o) => { if (o.isMesh) { o.userData.doorId = d.id; pickables.push(o); } }));
  const rayTargets = [...new Set([...pickables, ...occluders])];
  function firstHit(origin, dir, far = 60) {
    ray.set(origin, dir); ray.far = far;
    const hits = ray.intersectObjects(rayTargets, false);
    return hits[0] || null;
  }
  function hitInfo(h) {
    if (!h) return null;
    const o = h.object;
    if (o.userData.doorId) return { door: doors.find((d) => d.id === o.userData.doorId), dist: h.distance };
    let iid = o.userData.iid;
    if (o.isInstancedMesh && h.instanceId != null) iid = o.userData.instIids?.[h.instanceId];
    if (iid) return { iid, dist: h.distance };
    return null;
  }
  const ndc = new THREE.Vector2();
  function pickAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); ray.far = 60;
    const info = hitInfo(ray.intersectObjects(rayTargets, false)[0]);
    if (!info) return;
    if (info.door) { if (info.dist < 6) toggleDoor(info.door); else flashToast('Walk a little closer to open the door.'); return; }
    const it = interactables.find((x) => x.id === info.iid);
    if (it && info.dist <= Math.max(REACH * 2.4, 11)) onOpen(it.kind, { table: it.id, id: it.id });
  }

  /* ---------- Doors ---------- */
  function nearestDoor() {
    let best = null, bd = DOOR_REACH;
    for (const d of doors) {
      if (d.pair && d.id === 'entranceR') continue;
      const c = d.pair ? new THREE.Vector3(0, 0, 10) : d.center;
      const dist = Math.hypot(P.x - c.x, P.z - c.z);
      if (dist < bd) { bd = dist; best = d; }
    }
    return best;
  }
  function toggleDoor(d) {
    const next = d.target ? 0 : 1;
    d.target = next; if (d.pair) d.pair.target = next;
    tourEl.dispatchEvent(new CustomEvent('door', { detail: { id: d.id, open: !!next } }));
  }
  function toggleNearestDoor() { const d = nearestDoor(); if (d) toggleDoor(d); }
  function setDoorOpen(id, open, instant = false) {
    const d = doors.find((x) => x.id === id); if (!d) return;
    for (const dd of d.pair ? [d, d.pair] : [d]) { dd.target = open ? 1 : 0; if (instant) { dd.angle = dd.target * dd.openDelta; syncDoor(dd); } }
  }
  let doorWarnT = 0;
  function updateDoors(dt) {
    for (const d of doors) {
      const goal = d.target * d.openDelta;
      if (Math.abs(d.angle - goal) < 1e-4) continue;
      const speed = (reducedMotion ? 6 : 2.1) * dt;
      const next = d.angle + Math.max(-speed, Math.min(speed, goal - d.angle));
      if (circleHitsDoor(d, next) && !circleHitsDoor(d, d.angle)) {
        // never swing through the visitor
        if (performance.now() - doorWarnT > 2500) { flashToast('Step back so the door can move.'); doorWarnT = performance.now(); }
        continue;
      }
      d.angle = next; syncDoor(d);
    }
  }

  /* ---------- Movement ---------- */
  const fwd = new THREE.Vector3();
  function updatePlayer(dt) {
    if (blocked()) { P.vx = P.vz = 0; return; }
    let f = 0, s = 0, turn = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
    if (keys.has('KeyD')) s += 1;
    if (keys.has('KeyA')) s -= 1;
    if (keys.has('ArrowLeft')) turn += 1;
    if (keys.has('ArrowRight')) turn -= 1;
    f -= joy.y; s += joy.x;
    P.yaw += turn * TURN * dt;
    const len = Math.hypot(f, s); if (len > 1) { f /= len; s /= len; }
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? RUN : WALK;
    const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
    const tx = (-sy * f + cy * s) * speed, tz = (-cy * f - sy * s) * speed;
    const k = 1 - Math.exp(-(len > 0 ? 9 : 12) * dt);     // frame-rate independent smoothing
    P.vx += (tx - P.vx) * k; P.vz += (tz - P.vz) * k;
    // sub-steps keep fast frames from tunnelling through thin walls
    const steps = Math.max(1, Math.ceil(Math.hypot(P.vx, P.vz) * dt / 0.08));
    for (let i = 0; i < steps; i++) {
      const [nx, nz] = resolve(P.x + P.vx * dt / steps, P.z + P.vz * dt / steps);
      P.x = nx; P.z = nz;
    }
  }

  /* ---------- Targeting, prompt, labels ---------- */
  const promptEl = document.getElementById('prompt'), promptText = document.getElementById('prompt-text'), promptBtn = document.getElementById('prompt-btn');
  const whereEl = document.getElementById('where');
  let target = null, targetDirect = false, promptAction = null, lastZone = '';
  promptBtn.addEventListener('click', () => { if (promptAction) promptAction(); canvas.focus({ preventScroll: true }); });

  const center = new THREE.Vector2(0, 0);
  function updateTarget() {
    ray.setFromCamera(center, camera); ray.far = REACH * 2.4;
    const info = hitInfo(ray.intersectObjects(rayTargets, false)[0]);
    let t = null;
    if (info && info.iid) {
      const it = interactables.find((x) => x.id === info.iid);
      if (it && info.dist <= (it.hero ? REACH * 2.4 : REACH)) t = it;
    }
    const direct = !!t;                                    // crosshair is on it
    if (!t) t = nearestCentredLabel();
    target = t; targetDirect = direct;
    tourEl.classList.toggle('targeting', !!t);
    for (const li of labelItems) li.el.classList.toggle('is-target', !!t && li.id === t.id);

    const d = targetDirect ? null : nearestDoor();
    if (d) {
      const open = d.target === 1;
      const name = d.pair ? 'the front doors' : d.label.replace(' door', '') + ' door';
      setPrompt(isTouch ? '' : `Press Space to ${open ? 'close' : 'open'} ${name}`, `${open ? 'Close' : 'Open'} ${d.pair ? 'doors' : 'door'}`, () => toggleDoor(d));
    } else if (t) {
      setPrompt(isTouch ? '' : `Press E or click to open ${t.title}`, isTouch ? `Open ${t.title}` : 'Open', () => onOpen(t.kind, { table: t.id, id: t.id }));
    } else setPrompt(null);
  }
  // Forgiving targeting: when the crosshair misses, use the visible label nearest the screen centre.
  function nearestCentredLabel() {
    let best = null, bd = 0.42;
    for (const li of labelItems) {
      if (li.door || !li.visible) continue;
      const dist = camera.position.distanceTo(li.anchor);
      if (dist > (li.hero ? REACH * 2.4 : REACH)) continue;
      v3.copy(li.anchor).project(camera);
      const off = Math.hypot(v3.x, v3.y * 0.7);
      if (off < bd) { bd = off; best = interactables.find((x) => x.id === li.id); }
    }
    return best;
  }
  function setPrompt(text, btn, action) {
    if (text === null) { promptEl.hidden = true; promptAction = null; return; }
    promptEl.hidden = false; promptText.textContent = text; promptBtn.textContent = btn; promptAction = action;
  }
  function activateTarget() {   // same priority as the prompt: crosshair target, then door, then nearby label
    const d = nearestDoor();
    if (target && (targetDirect || !d)) return onOpen(target.kind, { table: target.id, id: target.id });
    if (d) toggleDoor(d);
  }

  const v3 = new THREE.Vector3(), dirV = new THREE.Vector3();
  let losClock = 0;
  function updateLabels(dt) {
    const w = stage.clientWidth, h = stage.clientHeight;
    losClock -= dt;
    const doLos = losClock <= 0; if (doLos) losClock = 0.12;
    for (const li of labelItems) {
      const dist = camera.position.distanceTo(li.anchor);
      let show = dist < li.range;
      if (li.door && show) show = li.door.target === 0 && Math.abs(li.door.angle) < 0.05; // hide once open
      if (show) {
        v3.copy(li.anchor).project(camera);
        show = v3.z < 1 && v3.x > -1.1 && v3.x < 1.1 && v3.y > -1.1 && v3.y < 1.2;
      }
      if (show && doLos) {
        dirV.copy(li.anchor).sub(camera.position).normalize();
        ray.set(camera.position, dirV); ray.far = dist - 0.25;
        const hit = ray.intersectObjects(occluders, false)[0];
        li.los = !hit || (li.door && hit.object.userData.doorId === li.door.id) || !!hit.object.userData.iid;
      }
      show = show && li.los;
      if (show) {
        const sc = Math.max(0.78, Math.min(1, 4.5 / dist));
        li.h = li.h || li.el.offsetHeight || 60; li.w = li.w || li.el.offsetWidth || 140;
        const hw = (li.w * sc) / 2 + 8;
        const x = Math.max(hw, Math.min(w - hw, (v3.x * 0.5 + 0.5) * w)), y = Math.max((-v3.y * 0.5 + 0.5) * h, hudBottom + 10 + li.h * sc); // never under the HUD
        li.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${sc.toFixed(3)})`;
        li.el.style.opacity = String(Math.min(1, (li.range - dist) / 1.5));
      }
      if (show !== li.visible) { li.visible = show; li.el.classList.toggle('hidden', !show); }
    }
  }

  /* ---------- Teleports ---------- */
  const fadeEl = document.getElementById('fade');
  async function teleport(x, z, lookAt, beforeMove) {
    if (!reducedMotion) { fadeEl.classList.add('on'); await wait(320); }
    beforeMove && beforeMove();
    const [nx, nz] = resolve(x, z); P.x = nx; P.z = nz; P.vx = P.vz = 0;
    const dx = lookAt[0] - P.x, dz = lookAt[2] - P.z;
    P.yaw = Math.atan2(-dx, -dz);
    P.pitch = clampPitch(Math.atan2(lookAt[1] - EYE, Math.hypot(dx, dz)));
    applyCamera();
    if (!reducedMotion) { await wait(60); fadeEl.classList.remove('on'); }
  }
  function goEntrance() {
    return teleport(ENTRANCE_INSIDE.x, ENTRANCE_INSIDE.z, [ENTRANCE_INSIDE.x, EYE - 0.1, -6], () => setDoorOpen('entranceL', true, true));
  }
  function goTo(id) {
    const d = DESTS[id]; if (!d) return;
    return teleport(d.x, d.z, d.look, () => { if (d.door) setDoorOpen(d.door, true, true); setDoorOpen('entranceL', true, true); });
  }

  /* ---------- Pause ---------- */
  function setPaused(p) {
    if (p === paused) return;
    paused = p; keys.clear();
    if (paused && locked) document.exitPointerLock?.();
    onPauseChange && onPauseChange(paused);
  }

  /* ---------- Loop ---------- */
  function applyCamera() { camera.position.set(P.x, EYE, P.z); camera.rotation.set(P.pitch, P.yaw, 0); }
  let hudBottom = 0;
  function measureHud() {
    const top = stage.getBoundingClientRect().top;
    hudBottom = Math.max(0, ...['.hud-actions', '#where'].map((s) => { const el = tourEl.querySelector(s); return el ? el.getBoundingClientRect().bottom - top : 0; }));
  }
  function resize() {
    const w = stage.clientWidth || window.innerWidth, h = stage.clientHeight || window.innerHeight;
    measureHud();
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w / h < 0.8 ? 78 : 70; camera.updateProjectionMatrix();
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(renderer.getPixelRatio()); }
  }
  window.addEventListener('resize', resize);

  let fps = 0, fpsN = 0, fpsT = 0;
  let raf = 0, last = performance.now(), t = 0, targetClock = 0, frameSamples = [], adaptDone = !!shot;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.1) dt = 0.1;
    t += dt; fpsN++; fpsT += dt; if (fpsT > 1) { fps = fpsN / fpsT; fpsN = 0; fpsT = 0; }
    updatePlayer(dt);
    updateDoors(dt);
    world.update(reducedMotion ? dt * 0.35 : dt, t);
    applyCamera();
    targetClock -= dt; if (targetClock <= 0 && !blocked()) { targetClock = 0.1; updateTarget(); }
    updateLabels(dt);
    const zone = world.zoneAt(P.x, P.z);
    if (zone !== lastZone) { lastZone = zone; whereEl.textContent = zone; measureHud(); }
    if (composer) composer.render(); else renderer.render(scene, camera);
    // Adaptive quality: if the first seconds are slow, drop bloom and shadows.
    if (!adaptDone && t > 1.5) {
      frameSamples.push(dt);
      if (frameSamples.length > 90) {
        adaptDone = true;
        const avg = frameSamples.reduce((a, b) => a + b, 0) / frameSamples.length;
        if (avg > 1 / 32 && quality === 'high') {
          quality = 'low'; composer = null; renderer.shadowMap.enabled = false; renderer.toneMappingExposure = 1.28;
          scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); resize();
        }
      }
    }
  }

  function start() {
    P.x = SPAWN.x; P.z = SPAWN.z; P.yaw = SPAWN.yaw; P.pitch = 0.1;
    resize(); applyCamera(); setActive(true);
  }
  function setActive(a) {
    active = a;
    if (a && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!a && raf) { cancelAnimationFrame(raf); raf = 0; keys.clear(); if (locked) document.exitPointerLock?.(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else if (!document.hidden && active && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });

  function flashToast(msg) { opts.toast && opts.toast(msg); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const api = {
    start, setActive, resize, goTo, goEntrance, requestLock,
    setModal(m) { modal = m; keys.clear(); if (m && locked) document.exitPointerLock?.(); if (!m) canvas.focus({ preventScroll: true }); },
    setPaused, isPaused: () => paused,
    focus: () => canvas.focus({ preventScroll: true }),
    /* Testing / screenshots */
    debug: { P, scene, renderer, doors, colliders, interactables, setDoorOpen, toggleDoor, applyCamera, render: () => (composer ? composer.render() : renderer.render(scene, camera)), camera, get quality() { return quality; }, get fps() { return fps; }, labelItems },
  };
  return api;
}
