// Bathroom: slide the budget and the room upgrades itself, tier by tier.
import {
  Group, Mesh, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, Vector3, CylinderGeometry,
  TorusGeometry, CircleGeometry, PointLight, CatmullRomCurve3, TubeGeometry, Shape, ExtrudeGeometry,
} from 'three';
import { Stage, reducedMotion } from './stage.js';
import { materials, box, cyl, ball, lathe, clamp, ease } from './kit.js';
import * as TX from './textures.js';

const RW = 3.6, RD = 2.8, RH = 2.6, T = 0.12;
const X0 = -RW / 2, Z0 = -RD / 2;

export const TIERS = [
  { key: 'refresh', name: 'Refresh', min: 15000 },
  { key: 'signature', name: 'Signature', min: 28000 },
  { key: 'spa', name: 'Spa', min: 46000 },
];
export const tierFor = (v) => (v >= TIERS[2].min ? 2 : v >= TIERS[1].min ? 1 : 0);

// Arched mirror outline: a rectangle with a half-circle top, centered on x.
function arch(w, h) {
  const s = new Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.absarc(0, h, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return s;
}

function curtain(mat) {
  const g = new PlaneGeometry(1.5, 1.75, 40, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * 0.035);
  g.computeVertexNormals();
  const m = new Mesh(g, mat); m.castShadow = true;
  return m;
}

export function initBath(section) {
  const canvas = section.querySelector('.bath-canvas');
  const stage = new Stage(canvas, { fov: 30, shadowSize: 1536, shadowBox: 4 });
  const M = materials();
  const room = new Group();
  stage.scene.add(room);

  const wallMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
  const floorMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#ff8a3d', emissiveIntensity: 0 });
  const wallTex = [TX.subway([3, 3]), TX.porcelain([3, 1.2], [214, 204, 190]), TX.marble([1, 1], 23)];
  const floorTex = [TX.porcelain([4, 1.6], [186, 186, 184]), TX.hexTile([3, 3]), TX.marble([2, 2], 29)];

  // slab with chrome edge (matches the house)
  box(room, M.slab, RW + 0.4, 0.26, RD + 0.4, 0, -0.27, 0, { r: 0.02 });
  for (const [w, d, x, z] of [[RW + 0.42, 0.012, 0, RD / 2 + 0.205], [RW + 0.42, 0.012, 0, -RD / 2 - 0.205], [0.012, RD + 0.42, -RW / 2 - 0.205, 0], [0.012, RD + 0.42, RW / 2 + 0.205, 0]]) {
    box(room, M.neon, w, 0.012, d, x, -0.275, z, { base: false, cast: false, r: 0 });
  }
  const sh = new Mesh(new PlaneGeometry(RW * 2, RD * 2.2), new MeshBasicMaterial({ map: TX.softShadow(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.3; room.add(sh);
  box(room, floorMat, RW, 0.02, RD, 0, -0.02, 0, { r: 0 });
  box(room, wallMat, RW, RH, T, 0, 0, Z0 + T / 2, { r: 0 });
  box(room, wallMat, T, RH, RD - T, X0 + T / 2, 0, T / 2, { r: 0 });
  box(room, M.oak, RW + 0.02, 0.05, T + 0.03, 0, RH, Z0 + T / 2, { r: 0.006 });
  box(room, M.oak, T + 0.03, 0.05, RD, X0 + T / 2, RH, 0, { r: 0.006 });
  box(room, M.oak, T + 0.03, RH, 0.05, X0 + T / 2, 0, RD / 2, { r: 0.006 });
  box(room, M.oak, 0.05, RH, T + 0.03, RW / 2, 0, Z0 + T / 2, { r: 0.006 });

  const iw = Z0 + T; // inner back wall z
  const ix = X0 + T; // inner left wall x
  const tiers = [new Group(), new Group(), new Group()];
  tiers.forEach((g) => room.add(g));

  // ---------------- Tier 0: Refresh
  {
    const g = tiers[0];
    // alcove tub + curtain
    box(g, M.ceramic, 1.6, 0.56, 0.78, 0.95, 0, iw + 0.39, { r: 0.03 });
    box(g, new MeshStandardMaterial({ color: '#dfe6ea', roughness: 0.15 }), 1.42, 0.02, 0.6, 0.95, 0.54, iw + 0.39, { r: 0.01 });
    cyl(g, M.chrome, 0.012, 0.012, 1.6, 0.95, 2.02, iw + 0.8, { rz: Math.PI / 2, base: false, seg: 8 });
    const c = curtain(new MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.95, side: 2 }));
    c.position.set(0.75, 1.15, iw + 0.8); g.add(c);
    cyl(g, M.chrome, 0.05, 0.03, 0.06, 1.6, 1.75, iw + 0.05, { rx: Math.PI / 2, base: false });
    cyl(g, M.chrome, 0.035, 0.035, 0.04, 1.2, 0.95, iw + 0.02, { rx: Math.PI / 2, base: false });
    // white shaker vanity
    box(g, M.ceramic, 0.55, 0.82, 0.92, ix + 0.28, 0, 0.35, { r: 0.01 });
    box(g, new MeshStandardMaterial({ color: '#f7f7f5', roughness: 0.25 }), 0.6, 0.04, 0.96, ix + 0.3, 0.82, 0.35, { r: 0.008 });
    box(g, M.chrome, 0.02, 0.18, 0.02, ix + 0.4, 0.86, 0.35, { r: 0.006 });
    box(g, M.black, 0.03, 0.95, 0.72, ix + 0.015, 1.25, 0.35, { r: 0.006 });
    box(g, new MeshStandardMaterial({ color: '#c9d3d8', roughness: 0.04, metalness: 1 }), 0.02, 0.87, 0.64, ix + 0.03, 1.29, 0.35, { r: 0 });
    box(g, M.chrome, 0.08, 0.06, 0.6, ix + 0.04, 2.28, 0.35, { r: 0.01 });
  }

  // ---------------- Tier 1: Signature
  {
    const g = tiers[1];
    const glassM = M.glass.clone(); glassM.opacity = 0.2;
    const gp = new Mesh(new PlaneGeometry(1.15, 2.0), glassM); gp.position.set(1.18, 1.0, iw + 1.05); g.add(gp);
    box(g, M.brass, 1.15, 0.03, 0.03, 1.18, 2.0, iw + 1.05, { r: 0.008 });
    box(g, M.brass, 0.03, 0.03, 1.05, 1.74, 2.0, iw + 0.52, { r: 0.008 });
    box(g, new MeshStandardMaterial({ color: '#cfc5b6', roughness: 0.5 }), 0.5, 0.45, 0.42, 1.5, 0, iw + 0.21, { r: 0.02 });
    box(g, M.blackMatte, 0.5, 0.35, 0.02, 0.85, 1.25, iw + 0.005, { r: 0 });
    box(g, M.brass, 0.22, 0.02, 0.22, 0.85, 2.15, iw + 0.25, { r: 0.006 });
    cyl(g, M.brass, 0.012, 0.012, 0.25, 0.85, 2.16, iw + 0.12, { rx: Math.PI / 2, base: false, seg: 8 });
    cyl(g, M.brass, 0.04, 0.04, 0.04, 0.6, 1.1, iw + 0.02, { rx: Math.PI / 2, base: false });
    // floating walnut double vanity
    const walnut = new MeshStandardMaterial({ color: '#7a4c33', roughness: 0.5, map: TX.woodGrain() });
    box(g, walnut, 0.55, 0.48, 1.5, ix + 0.28, 0.34, 0.3, { r: 0.012 });
    box(g, new MeshStandardMaterial({ color: '#f2efe9', roughness: 0.2, map: TX.marble([1, 1], 31) }), 0.58, 0.04, 1.54, ix + 0.29, 0.82, 0.3, { r: 0.008 });
    for (const z of [-0.08, 0.68]) {
      cyl(g, M.ceramic, 0.17, 0.15, 0.012, ix + 0.34, 0.86, z, { seg: 32 });
      const fp = [[0, 0, 0], [0, 0.2, 0], [0.12, 0.26, 0], [0.16, 0.2, 0]].map((p) => new Vector3(...p));
      const tube = new Mesh(new TubeGeometry(new CatmullRomCurve3(fp), 16, 0.011, 8), M.brass);
      tube.position.set(ix + 0.1, 0.86, z); tube.castShadow = true; g.add(tube);
      const frame = new Mesh(new ExtrudeGeometry(arch(0.6, 0.62), { depth: 0.03, bevelEnabled: false, curveSegments: 24 }), M.brass);
      frame.rotation.y = Math.PI / 2; frame.position.set(ix + 0.005, 1.08, z); frame.castShadow = true; g.add(frame);
      const glass = new Mesh(new ExtrudeGeometry(arch(0.52, 0.58), { depth: 0.01, bevelEnabled: false, curveSegments: 24 }), new MeshStandardMaterial({ color: '#cfd8dc', roughness: 0.03, metalness: 1 }));
      glass.rotation.y = Math.PI / 2; glass.position.set(ix + 0.03, 1.12, z); g.add(glass);
      ball(g, M.bulb, 0.05, ix + 0.08, 1.95, z + 0.38 * (z < 0.3 ? -1 : 1));
    }
  }

  // ---------------- Tier 2: Spa
  const spaLight = new PointLight('#ffd7a3', 0, 4, 2);
  {
    const g = tiers[2];
    // window with a view (backlit landscape)
    const view = new Mesh(new PlaneGeometry(1.25, 1.1), new MeshBasicMaterial({ map: TX.landscape() }));
    view.position.set(-0.35, 1.45, iw + 0.004); g.add(view);
    for (const [w, h, x, y] of [[1.33, 0.05, -0.35, 2.0], [1.33, 0.05, -0.35, 0.87], [0.05, 1.18, -1.0, 0.87], [0.05, 1.18, 0.3, 0.87], [0.03, 1.1, -0.35, 0.9]]) box(g, M.black, w, h, 0.06, x, y, iw + 0.03, { r: 0.004 });
    // freestanding tub + floor filler
    lathe(g, M.ceramic, [[0, 0], [0.3, 0], [0.36, 0.08], [0.38, 0.55], [0.36, 0.57], [0.33, 0.12], [0, 0.12]], -0.35, 0, iw + 0.7, { seg: 48 });
    g.children[g.children.length - 1].scale.set(2.1, 1, 1.15);
    const water = new Mesh(new CircleGeometry(0.33, 40), new MeshStandardMaterial({ color: '#cfe3ea', roughness: 0.05, transparent: true, opacity: 0.85 }));
    water.rotation.x = -Math.PI / 2; water.scale.set(2.05, 1.1, 1); water.position.set(-0.35, 0.45, iw + 0.7); g.add(water);
    const fpts = [[0, 0, 0], [0, 0.9, 0], [0, 1.0, 0.08], [0, 0.95, 0.2]].map((p) => new Vector3(...p));
    const filler = new Mesh(new TubeGeometry(new CatmullRomCurve3(fpts), 20, 0.016, 8), M.brass);
    filler.position.set(0.55, 0, iw + 0.55); filler.rotation.y = -1.2; filler.castShadow = true; g.add(filler);
    // curbless rain shower
    const glassM = M.glass.clone(); glassM.opacity = 0.18;
    const gp = new Mesh(new PlaneGeometry(1.0, 2.15), glassM); gp.rotation.y = Math.PI / 2; gp.position.set(0.95, 1.075, iw + 0.5); g.add(gp);
    box(g, M.brass, 0.4, 0.015, 0.4, 1.38, 2.2, iw + 0.55, { r: 0.004 });
    cyl(g, M.brass, 0.01, 0.01, 0.4, 1.38, 2.22, iw + 0.2, { base: false, rx: Math.PI / 2, seg: 8 });
    box(g, M.blackMatte, 0.03, 0.02, 0.8, 1.38, 0.0, iw + 0.5, { r: 0 });
    // oak slat wall + floating oak vanity + backlit round mirror
    for (let z = -0.85; z <= 1.25; z += 0.075) box(g, M.oak, 0.03, RH - 0.02, 0.045, ix + 0.015, 0, z, { r: 0.006 });
    box(g, M.oak, 0.52, 0.32, 1.3, ix + 0.3, 0.52, 0.25, { r: 0.012 });
    box(g, M.marble, 0.55, 0.04, 1.34, ix + 0.31, 0.84, 0.25, { r: 0.008 });
    lathe(g, M.stone, [[0, 0], [0.12, 0], [0.18, 0.06], [0.2, 0.14], [0.18, 0.14], [0.11, 0.04], [0, 0.04]], ix + 0.32, 0.88, 0.25, { seg: 32 });
    cyl(g, M.brass, 0.012, 0.012, 0.2, ix + 0.08, 1.12, 0.25, { rz: Math.PI / 2, base: false, seg: 8 });
    const ringGlow = new MeshStandardMaterial({ color: '#fff3e0', emissive: '#ffd9a8', emissiveIntensity: 2.2 });
    const ring = new Mesh(new TorusGeometry(0.42, 0.018, 12, 64), ringGlow);
    ring.rotation.y = Math.PI / 2; ring.position.set(ix + 0.05, 1.62, 0.25); g.add(ring);
    const mirror = new Mesh(new CircleGeometry(0.41, 48), new MeshStandardMaterial({ color: '#d2dade', roughness: 0.03, metalness: 1 }));
    mirror.rotation.y = Math.PI / 2; mirror.position.set(ix + 0.045, 1.62, 0.25); g.add(mirror);
    spaLight.position.set(ix + 0.4, 1.62, 0.25); g.add(spaLight);
    // towel warmer, plant, stool, rolled towels
    for (let i = 0; i < 6; i++) box(g, M.brass, 0.5, 0.018, 0.018, 1.55, 0.6 + i * 0.16, iw + 0.06, { r: 0.006 });
    for (const x of [1.31, 1.79]) cyl(g, M.brass, 0.012, 0.012, 1.0, x, 0.45, iw + 0.06, { seg: 8 });
    box(g, M.paper, 0.44, 0.5, 0.04, 1.55, 0.95, iw + 0.09, { r: 0.02 });
    cyl(g, M.oakDark, 0.16, 0.18, 0.45, -1.0, 0, 0.95, { seg: 20 });
    for (let i = 0; i < 3; i++) cyl(g, M.paper, 0.06, 0.06, 0.26, -0.95 + (i % 2) * 0.12, 0.42 + 0.12 * Math.floor(i / 2), 0.98, { rz: Math.PI / 2, base: false, seg: 12 });
  }

  // ---------------- lights + camera
  stage.sun.position.set(-4, 7, 5); stage.sun.intensity = 2.6; stage.sun.color.set('#fff2e0');
  stage.hemi.intensity = 0.6; stage.scene.environmentIntensity = 0.6;
  const cam = stage.camera;
  const target = new Vector3(0, 0.95, -0.1);
  let az = 0.62, el = 0.42, vAz = 0, lastT = -9;

  // drag to look around (small range)
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; vAz = -(e.clientX - drag.x) * 0.005; az += vAz; drag.x = e.clientX; lastT = stage.time; });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  // ---------------- tier switching
  const anim = tiers.map((g, i) => ({ g, v: i === 0 ? 1 : 0, to: i === 0 ? 1 : 0 }));
  let current = 0;
  function setTier(i) {
    if (i === current) return;
    current = i;
    anim.forEach((a, k) => { a.to = k === i ? 1 : 0; });
    wallMat.map = wallTex[i]; floorMat.map = floorTex[i];
    wallMat.roughness = [0.3, 0.45, 0.18][i];
    wallMat.needsUpdate = true; floorMat.needsUpdate = true;
    floorMat.emissiveIntensity = i === 2 ? 0.05 : 0;
    section.dataset.tier = TIERS[i].key;
    section.querySelectorAll('[data-tier-item]').forEach((el) => el.classList.toggle('is-active', +el.dataset.tierItem === i));
  }
  wallMat.map = wallTex[0]; floorMat.map = floorTex[0];

  stage.onFrame((dt, time) => {
    if (!drag) { az += vAz; vAz *= Math.pow(0.003, dt); }
    const sway = reducedMotion ? 0 : Math.sin(time * 0.3) * 0.05 * clamp((time - lastT - 2) / 3);
    az = clamp(az, 0.05, 1.3);
    const a = cam.aspect || 1.2;
    const R = Math.max(7.1, 2.85 / (Math.tan((15 * Math.PI) / 180) * a));
    const A = az + sway;
    cam.position.set(Math.cos(el) * Math.sin(A), Math.sin(el), Math.cos(el) * Math.cos(A)).multiplyScalar(R).add(target);
    cam.lookAt(target);
    for (const s of anim) {
      s.v += (s.to - s.v) * Math.min(1, dt * (s.to ? 5 : 9));
      const e = s.to ? ease.back(clamp(s.v)) : s.v;
      s.g.visible = s.v > 0.01;
      s.g.scale.set(1, Math.max(0.001, e), 1);
    }
    spaLight.intensity = anim[2].v * 2.5;
  });
  canvas.addEventListener('ready', () => section.classList.add('is-ready'), { once: true });

  // the price + copy UI lives in main.js so it works before (or without) WebGL
  const range = section.querySelector('.bath-range');
  const sync = () => setTier(tierFor(+range.value));
  range.addEventListener('input', sync);
  sync();
  return { stage };
}
