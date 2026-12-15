// Scroll-driven build: the same house assembles itself in six stages as you scroll.
import { Vector3 } from 'three';
import { Stage, applyTime, reducedMotion } from './stage.js';
import { buildHouse } from './house.js';
import { clamp, ease } from './kit.js';

export function initBuild(section) {
  const canvas = section.querySelector('.build-canvas');
  const stage = new Stage(canvas, { shadowSize: 1536 });
  const house = buildHouse({ staged: true });
  house.setCabinet('juniper');
  house.ties.visible = false; // keep the finished room readable from above
  stage.scene.add(house.root);
  const cam = stage.camera;
  const target = new Vector3(0, 1.15, 0);

  for (const s of house.staged) {
    s.base = { y: s.obj.position.y, sx: s.obj.scale.x, sy: s.obj.scale.y };
  }
  const bp = house.blueprint;
  const total = bp.userData.count;

  let shown = reducedMotion ? 6 : 0; // smoothed stage value
  let wanted = shown;

  const steps = [...section.querySelectorAll('.build-step')];
  const cards = [...section.querySelectorAll('[data-stage]')];
  const counter = section.querySelector('[data-stage-num]');
  const bar = section.querySelector('.build-bar i');
  let activeIdx = -1;

  function scrollProgress() {
    const r = section.getBoundingClientRect();
    const span = r.height - innerHeight;
    return clamp(-r.top / Math.max(1, span));
  }

  cards.forEach((c) => c.addEventListener('click', () => {
    const n = +c.dataset.stage;
    const r = section.getBoundingClientRect();
    const span = r.height - innerHeight;
    const y = scrollY + r.top + span * ((n - 0.35) / 6.2);
    window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
  }));

  function applyStages(s) {
    for (const it of house.staged) {
      if (it.stage === 0) continue;
      let l = clamp((s - (it.stage - 1) + 0.3) * 1.6 - it.order * 0.08);
      if (it.obj.userData.until) l = Math.min(l, clamp((it.obj.userData.until - s) * 2.2));
      const e = it.mode === 'drop' || it.mode === 'rise' ? ease.out(l) : ease.inOut(l);
      const o = it.obj;
      o.visible = l > 0.001;
      if (it.mode === 'rise') { o.scale.y = Math.max(0.001, e); o.position.y = it.base.y + (1 - e) * 0.25; }
      else if (it.mode === 'drop') { o.position.y = it.base.y + (1 - e) * 1.8; }
      else if (it.mode === 'sweep') { o.scale.x = Math.max(0.001, e); }
      else if (it.mode === 'draw') {
        o.visible = true;
        bp.geometry.setDrawRange(0, Math.floor(total * clamp(s * 1.3)) & ~1);
        bp.material.opacity = 1 - clamp((s - 3.1) / 0.8) * 0.92;
      }
    }
  }

  stage.onFrame((dt, time) => {
    wanted = reducedMotion ? 6 : scrollProgress() * 6.25;
    shown += (wanted - shown) * Math.min(1, dt * 6);
    const s = Math.min(6, shown);
    applyStages(s);

    // slow cinematic orbit tied to progress
    const p = clamp(shown / 6.25);
    const az = -0.55 + p * 1.25, el = 0.72 - p * 0.24;
    const a = stage.camera.aspect || 1.5;
    const R = Math.max(stage.w > 900 ? 20 : 15.5, 6.6 / (Math.tan((16 * Math.PI) / 180) * a)) - p * 0.6;
    cam.position.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(R).add(target);
    cam.lookAt(target);
    stage.offsetX = stage.w > 900 ? -stage.w * 0.155 : 0;
    stage.offsetY = stage.w > 900 ? 0 : stage.h * 0.08; stage.applyOffset();

    house.update(dt, time);
    // daylight while building, golden hour with the lamps on at the end
    applyTime(stage, house, clamp((s - 5) * 0.55) * 0.55, time);

    const idx = Math.min(5, Math.max(0, Math.floor(wanted + 0.05)));
    if (idx !== activeIdx) {
      activeIdx = idx;
      steps.forEach((el, i) => el.classList.toggle('is-active', i === idx));
      cards.forEach((el, i) => { el.classList.toggle('is-active', i === idx); el.classList.toggle('is-done', i < idx); el.setAttribute('aria-current', i === idx ? 'step' : 'false'); });
      if (counter) counter.textContent = String(idx + 1).padStart(2, '0');
    }
    if (bar) bar.style.transform = `scaleX(${clamp(s / 6)})`;
  });
  addEventListener('scroll', () => stage.kick(), { passive: true });
  canvas.addEventListener('ready', () => section.classList.add('is-ready'), { once: true });
  return { stage, house };
}
