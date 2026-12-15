// A small renderer wrapper: sizing, visibility-gated render loop, environment light.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, SRGBColorSpace, ACESFilmicToneMapping,
  PCFShadowMap, DirectionalLight, HemisphereLight, Color, Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const isTouch = matchMedia('(hover: none)').matches;
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Stage {
  constructor(canvas, { fov = 32, shadows = true, clip = false, shadowSize = 2048, shadowBox = 7 } = {}) {
    this.canvas = canvas;
    const r = this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 1.75));
    r.outputColorSpace = SRGBColorSpace;
    r.toneMapping = ACESFilmicToneMapping;
    r.toneMappingExposure = 1;
    r.shadowMap.enabled = shadows;
    r.shadowMap.type = PCFShadowMap;
    r.localClippingEnabled = clip;
    r.setClearColor(0x000000, 0);

    this.scene = new Scene();
    const pm = new PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.camera = new PerspectiveCamera(fov, 1, 0.05, 200);

    this.sun = new DirectionalLight('#fff3e2', 3);
    this.sun.castShadow = shadows;
    const s = this.sun.shadow;
    s.mapSize.set(isTouch ? Math.min(1024, shadowSize) : shadowSize, isTouch ? Math.min(1024, shadowSize) : shadowSize);
    s.camera.left = s.camera.bottom = -shadowBox; s.camera.right = s.camera.top = shadowBox;
    s.camera.near = 0.5; s.camera.far = 40; s.bias = -0.0004; s.normalBias = 0.025; s.radius = 3;
    this.scene.add(this.sun, this.sun.target);
    this.hemi = new HemisphereLight('#dfe9ff', '#7a6450', 0.6);
    this.scene.add(this.hemi);

    this.callbacks = [];
    this.visible = true;
    this.last = performance.now();
    this.time = 0;
    this.offsetX = 0;
    this.resize = this.resize.bind(this);
    new ResizeObserver(this.resize).observe(canvas.parentElement);
    this.resize();
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.kick(); }, { rootMargin: '120px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.kick(); });
    this.frame = this.frame.bind(this);
    this.running = false;
    this.kick();
  }
  resize() {
    const p = this.canvas.parentElement;
    const w = p.clientWidth, h = p.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.applyOffset();
  }
  applyOffset() {
    const oy = this.offsetY || 0;
    if (Math.abs(this.offsetX) > 0.5 || Math.abs(oy) > 0.5) this.camera.setViewOffset(this.w, this.h, this.offsetX, oy, this.w, this.h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }
  onFrame(fn) { this.callbacks.push(fn); }
  kick() {
    if (this.running) return;
    this.running = true; this.last = performance.now();
    requestAnimationFrame(this.frame);
  }
  frame(now) {
    if (!this.visible || document.hidden) { this.running = false; return; }
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.time += dt;
    for (const fn of this.callbacks) fn(dt, this.time);
    this.renderer.render(this.scene, this.camera);
    if (!this.firstFrame) { this.firstFrame = true; this.canvas.dispatchEvent(new Event('ready')); }
    requestAnimationFrame(this.frame);
  }
}

// Time-of-day keyframes: afternoon (0), golden hour (0.5), midnight (1).
const KEYS = [
  { sun: new Vector3(-7, 11, 8), sunC: new Color('#fff1de'), sunI: 3.1, sky: new Color('#e4eeff'), gnd: new Color('#87705a'), hemiI: 0.75, env: 0.62, lamps: 0, tint: new Color('#ffffff'), exp: 1.0 },
  { sun: new Vector3(10, 3.6, 6), sunC: new Color('#ffad66'), sunI: 2.9, sky: new Color('#ffd3a8'), gnd: new Color('#5d4232'), hemiI: 0.45, env: 0.32, lamps: 0.55, tint: new Color('#ffc493'), exp: 1.02 },
  { sun: new Vector3(-6, 9, 4), sunC: new Color('#7f9fff'), sunI: 0.34, sky: new Color('#2a3866'), gnd: new Color('#0f0f16'), hemiI: 0.2, env: 0.07, lamps: 1, tint: new Color('#1c2444'), exp: 1.12 },
];
const tmp = { sun: new Vector3(), sunC: new Color(), sky: new Color(), gnd: new Color(), tint: new Color() };

export function timeOfDay(t) {
  const seg = t <= 0.5 ? 0 : 1;
  const k = seg === 0 ? t / 0.5 : (t - 0.5) / 0.5;
  const a = KEYS[seg], b = KEYS[seg + 1];
  const L = (x, y) => x + (y - x) * k;
  return {
    sun: tmp.sun.copy(a.sun).lerp(b.sun, k), sunC: tmp.sunC.copy(a.sunC).lerp(b.sunC, k), sunI: L(a.sunI, b.sunI),
    sky: tmp.sky.copy(a.sky).lerp(b.sky, k), gnd: tmp.gnd.copy(a.gnd).lerp(b.gnd, k), hemiI: L(a.hemiI, b.hemiI),
    env: L(a.env, b.env), lamps: L(a.lamps, b.lamps), tint: tmp.tint.copy(a.tint).lerp(b.tint, k), exp: L(a.exp, b.exp),
  };
}

export function applyTime(stage, house, t, time = 0, world = null) {
  const k = timeOfDay(t);
  stage.sun.position.copy(k.sun); stage.sun.color.copy(k.sunC); stage.sun.intensity = k.sunI;
  stage.hemi.color.copy(k.sky); stage.hemi.groundColor.copy(k.gnd); stage.hemi.intensity = k.hemiI;
  stage.scene.environmentIntensity = k.env;
  stage.renderer.toneMappingExposure = k.exp;
  const L = house.lights, M = house.M;
  const flick = 0.85 + Math.sin(time * 11) * 0.08 + Math.sin(time * 27) * 0.07;
  L.pendant.intensity = k.lamps * 7;
  L.lamp.intensity = k.lamps * 4.5;
  L.fire.intensity = (0.8 + k.lamps * 7) * flick;
  M.bulb.emissiveIntensity = 0.25 + k.lamps * 3.2;
  M.shade.emissiveIntensity = k.lamps * 1.4;
  M.ember.emissiveIntensity = 1 + k.lamps * 2;
  M.flame.opacity = 0.55 + k.lamps * 0.4;
  if (world) for (const m of world.userData.mats) m.color.copy(m.userData.base).multiply(k.tint);
  return k;
}
