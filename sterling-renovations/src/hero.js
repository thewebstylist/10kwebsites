// Hero: the walk-through kitchen + living room.
import { Vector3 } from 'three';
import { Stage, applyTime, isTouch, reducedMotion } from './stage.js';
import { buildHouse, makeWorld, DIM } from './house.js';
import { FINISHES, clamp, ease } from './kit.js';
import { createAmbience } from './ambience.js';

const VIEWS = {
  island: { pos: new Vector3(-2.85, 1.6, 1.75), look: new Vector3(0.9, 1.0, -2.4) },
  sofa: { pos: new Vector3(2.95, 1.12, 2.05), look: new Vector3(1.0, 1.2, -3) },
};

export function initHero(root) {
  const canvas = root.querySelector('.xp-canvas');
  const stage = new Stage(canvas, { clip: true });
  const house = buildHouse();
  const world = makeWorld();
  stage.scene.add(house.root, world);
  world.visible = false;
  const cam = stage.camera;

  // ---- state
  const orbit = { az: 0.62, el: 0.5, R: 15, target: new Vector3(0, 0.9, 0), vAz: 0, vEl: 0 };
  const fp = { yaw: 0, pitch: 0, baseYaw: 0, basePitch: 0, pos: new Vector3() };
  let mode = 'model';
  let lightT = 0;
  let lastInteract = -10;
  let modelWall = 0.12;
  const tween = { t: 1, dur: 1.6, fromPos: new Vector3(), fromLook: new Vector3() };
  let offsetCur = 0, offsetY = 0;

  house.setWall(modelWall, true);

  const curPos = new Vector3(), curLook = new Vector3(), goalPos = new Vector3(), goalLook = new Vector3();

  function fitRadius() {
    const a = stage.camera.aspect || 1.6;
    const wide = root.clientWidth > 900;
    return Math.max(wide ? 17.5 : 14.5, 6.4 / (Math.tan((16 * Math.PI) / 180) * a));
  }

  function goal(out, look) {
    if (mode === 'model') {
      const sway = reducedMotion ? 0 : Math.sin(stage.time * 0.35) * 0.07 * clamp((stage.time - lastInteract - 2.5) / 3);
      const az = orbit.az + sway, el = orbit.el;
      look.copy(orbit.target);
      out.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(orbit.R).add(orbit.target);
    } else {
      out.copy(fp.pos);
      const y = fp.baseYaw + fp.yaw, p = fp.basePitch + fp.pitch;
      look.set(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)).add(fp.pos);
    }
  }

  function setMode(next) {
    if (next === mode && tween.t >= 1) return;
    tween.fromPos.copy(curPos); tween.fromLook.copy(curLook); tween.t = reducedMotion ? 0.999 : 0;
    if (mode === 'model' && next !== 'model') modelWall = house.wallHeight;
    mode = next;
    if (next === 'model') {
      house.setWall(modelWall);
    } else {
      const v = VIEWS[next];
      fp.pos.copy(v.pos);
      const d = v.look.clone().sub(v.pos).normalize();
      fp.baseYaw = Math.atan2(d.x, -d.z); fp.basePitch = Math.asin(d.y); fp.yaw = 0; fp.pitch = 0;
      house.setWall(DIM.H);
    }
    root.dataset.mode = next;
    root.querySelectorAll('[data-view]').forEach((b) => b.getAttribute('aria-pressed') !== null && b.setAttribute('aria-pressed', String(b.dataset.view === next)));
    lastInteract = stage.time;
  }

  // ---- pointer controls (drag to orbit / look around)
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0, type: e.pointerType };
    canvas.setPointerCapture(e.pointerId);
    root.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    const vy = drag.type === 'touch' ? 0 : dy;
    if (mode === 'model') {
      orbit.vAz = -dx * 0.0055; orbit.vEl = vy * 0.0042;
      orbit.az += orbit.vAz; orbit.el += orbit.vEl;
    } else {
      fp.yaw = clamp(fp.yaw + dx * 0.0042, -1.25, 1.25);
      fp.pitch = clamp(fp.pitch - vy * 0.0035, -0.5, 0.42);
    }
    lastInteract = stage.time;
  });
  const end = () => { drag = null; root.classList.remove('is-dragging'); };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!k) return;
    e.preventDefault();
    if (mode === 'model') { orbit.az += k[0] * 0.12; orbit.el += k[1] * 0.06; }
    else { fp.yaw = clamp(fp.yaw + k[0] * 0.15, -1.25, 1.25); fp.pitch = clamp(fp.pitch - k[1] * 0.08, -0.5, 0.42); }
    lastInteract = stage.time;
  });

  // ---- UI wiring
  root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.view)));
  root.querySelectorAll('[data-wall]').forEach((b) => b.addEventListener('click', () => {
    house.setDivider(b.dataset.wall === 'open');
    root.querySelectorAll('[data-wall]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  const finishLabel = root.querySelector('[data-finish-label]');
  const finishKeys = Object.keys(FINISHES);
  let finishIdx = finishKeys.indexOf('juniper');
  const setFinish = (key) => {
    finishIdx = finishKeys.indexOf(key);
    house.setCabinet(key);
    finishLabel.textContent = FINISHES[key].label;
    root.querySelectorAll('[data-finish]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.finish === key)));
  };
  root.querySelectorAll('[data-finish]').forEach((b) => b.addEventListener('click', () => setFinish(b.dataset.finish)));

  const range = root.querySelector('.xp-light input');
  const lightLabel = root.querySelector('[data-light-label]');
  const labelFor = (t) => (t < 0.3 ? 'Afternoon' : t < 0.72 ? 'Golden hour' : 'Midnight');
  const onRange = () => {
    lightT = range.value / 100;
    const l = labelFor(lightT);
    lightLabel.textContent = l; range.setAttribute('aria-valuetext', l);
    root.dataset.night = lightT > 0.62 ? '1' : '0';
    root.style.setProperty('--dusk', String(Math.max(0, Math.min(1, (lightT - 0.25) / 0.6))));
  };
  range.addEventListener('input', onRange);
  onRange();

  // ambient sound
  const listen = root.querySelector('[data-listen]');
  let amb = null;
  listen.addEventListener('click', () => {
    if (!amb) amb = createAmbience();
    const on = listen.getAttribute('aria-pressed') !== 'true';
    amb.set(on);
    listen.setAttribute('aria-pressed', String(on));
  });

  // ---- hotspots
  const hot = {};
  root.querySelectorAll('[data-hot]').forEach((el) => { hot[el.dataset.hot] = el; });
  hot.island?.addEventListener('click', () => setMode('island'));
  hot.sofa?.addEventListener('click', () => setMode('sofa'));
  hot.cabinets?.addEventListener('click', () => setFinish(finishKeys[(finishIdx + 1) % finishKeys.length]));
  const wallBtn = hot.wall;
  if (wallBtn) {
    let wd = null;
    wallBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); wallBtn.setPointerCapture(e.pointerId);
      wd = { y: e.clientY, h: house.wallHeight, moved: 0 };
    });
    wallBtn.addEventListener('pointermove', (e) => {
      if (!wd) return;
      const perPx = (2 * orbit.R * Math.tan((cam.fov * Math.PI) / 360)) / stage.h;
      const dy = e.clientY - wd.y; wd.moved = Math.max(wd.moved, Math.abs(dy));
      house.setWall(wd.h - dy * perPx * 1.15, true);
      lastInteract = stage.time;
    });
    wallBtn.addEventListener('pointerup', () => {
      if (wd && wd.moved < 4) house.setWall(house.wallHeight > 1.4 ? 0.12 : DIM.H);
      wd = null;
    });
    wallBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); house.setWall(house.wallHeight + 0.35); }
      if (e.key === 'ArrowDown') { e.preventDefault(); house.setWall(house.wallHeight - 0.35); }
    });
  }
  const proj = new Vector3();
  const wallLabel = wallBtn?.querySelector('[data-wall-label]');
  function placeHot() {
    const show = mode === 'model' && tween.t >= 1;
    for (const [k, el] of Object.entries(hot)) {
      let p;
      if (k === 'wall') p = proj.set(-2.3, Math.max(0.12, house.wallHeight) + 0.32, DIM.D / 2);
      else p = proj.copy(house.anchors[k]);
      p.project(cam);
      const vis = show && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      el.classList.toggle('is-hidden', !vis);
      if (vis) el.style.transform = `translate3d(${((p.x + 1) / 2) * stage.w}px, ${((1 - p.y) / 2) * stage.h}px, 0)`;
    }
    if (wallLabel) wallLabel.textContent = house.wallHeight > 1.4 ? 'Pull down' : 'Pull up';
  }

  // ---- frame loop
  goal(curPos, curLook); cam.position.copy(curPos); cam.lookAt(curLook);
  stage.onFrame((dt, time) => {
    orbit.R = fitRadius();
    if (!drag && mode === 'model') {
      orbit.az += orbit.vAz; orbit.el += orbit.vEl;
      orbit.vAz *= Math.pow(0.0025, dt); orbit.vEl *= Math.pow(0.0025, dt);
    }
    orbit.az = clamp(orbit.az, -1.35, 1.35);
    orbit.el = clamp(orbit.el, 0.18, 1.05);

    goal(goalPos, goalLook);
    if (tween.t < 1) {
      tween.t = Math.min(1, tween.t + dt / tween.dur);
      const e = ease.inOut(tween.t);
      curPos.copy(tween.fromPos).lerp(goalPos, e);
      curLook.copy(tween.fromLook).lerp(goalLook, e);
    } else { curPos.copy(goalPos); curLook.copy(goalLook); }
    cam.position.copy(curPos); cam.lookAt(curLook);

    // world view outside the windows only when inside
    const inside = mode !== 'model' ? ease.out(tween.t) : 1 - ease.out(Math.min(1, tween.t * 2));

    // wider lens when standing in the room
    cam.fov = 32 + (stage.w < 700 ? 38 : 26) * inside;

    // shift the model right of the copy on wide screens
    const wantOff = mode === 'model' && stage.w > 900 ? -stage.w * 0.19 : 0;
    offsetCur += (wantOff - offsetCur) * Math.min(1, dt * 4);
    // phones: drop the model into the space between the headline and the controls
    const wantY = mode === 'model' && stage.w <= 900 ? -stage.h * 0.085 : 0;
    offsetY += (wantY - offsetY) * Math.min(1, dt * 4);
    stage.offsetX = offsetCur; stage.offsetY = offsetY; stage.applyOffset();

    world.visible = inside > 0.01;
    house.ties.visible = inside > 0.5;
    for (const m of world.userData.mats) m.opacity = inside;

    house.update(dt, time);
    applyTime(stage, house, lightT, time, world);
    if (amb) amb.fire(0.25 + lightT * 0.75);
    placeHot();
  });

  canvas.addEventListener('ready', () => root.classList.add('is-ready'), { once: true });
  setMode('model');
  return { stage, house, setMode };
}
