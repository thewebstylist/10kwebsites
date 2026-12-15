// The Sterling Renovations show house: an open kitchen + living room, built entirely in code.
// Every part is grouped and tagged with a build stage so the scroll section can assemble it.
import {
  Group, Mesh, Shape, Path, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute, Vector3,
  CatmullRomCurve3, TubeGeometry, SphereGeometry, InstancedMesh, Object3D, Plane, PointLight,
  LineSegments, LineBasicMaterial, CylinderGeometry, MeshBasicMaterial, PlaneGeometry, BackSide,
  CircleGeometry, BoxGeometry, MeshStandardMaterial,
} from 'three';
import { box, cyl, ball, lathe, put, rbox, Merger, materials, applyFinish } from './kit.js';
import * as TX from './textures.js';

export const DIM = { W: 9, D: 6.4, T: 0.16, H: 2.8, HR: 4.1 };
const { W, D, T, H, HR } = DIM;
const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
export const roofY = (x) => H + (HR - H) * (1 - Math.abs(x) / (W / 2));

function wallGeo(w, h, holes, gable = false) {
  const s = new Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h);
  if (gable) s.lineTo(0, HR);
  s.lineTo(-w / 2, h); s.closePath();
  for (const [cx, cy, hw, hh] of holes) {
    const p = new Path();
    p.moveTo(cx - hw / 2, cy - hh / 2); p.lineTo(cx - hw / 2, cy + hh / 2);
    p.lineTo(cx + hw / 2, cy + hh / 2); p.lineTo(cx + hw / 2, cy - hh / 2); p.closePath();
    s.holes.push(p);
  }
  return new ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 1 });
}

// Black steel window frame + glass + oak sill, in the wall's local space.
function windowUnit(parent, M, cx, cy, w, h, inner) {
  const fz = T / 2, fd = T + 0.03, b = 0.055;
  box(parent, M.black, w + b, b, fd, cx, cy - h / 2 - b / 2, fz, { base: false, r: 0.004 });
  box(parent, M.black, w + b, b, fd, cx, cy + h / 2 + b / 2, fz, { base: false, r: 0.004 });
  box(parent, M.black, b, h, fd, cx - w / 2 - b / 2, cy, fz, { base: false, r: 0.004 });
  box(parent, M.black, b, h, fd, cx + w / 2 + b / 2, cy, fz, { base: false, r: 0.004 });
  const cols = Math.max(2, Math.round(w / 0.55));
  for (let i = 1; i < cols; i++) box(parent, M.black, 0.03, h, 0.05, cx - w / 2 + (w / cols) * i, cy, fz, { base: false, r: 0.003 });
  box(parent, M.black, w, 0.03, 0.05, cx, cy + h * 0.18, fz, { base: false, r: 0.003 });
  const glass = new Mesh(new PlaneGeometry(w, h), M.glass);
  glass.position.set(cx, cy, fz); glass.renderOrder = 2;
  parent.add(glass);
  const sz = inner === 0 ? -0.06 : T + 0.06;
  box(parent, M.oak, w + 0.16, 0.04, 0.14, cx, cy - h / 2 - 0.06, sz, { base: false });
}

// Shaker door (frame + recessed panel) into a Merger. facing: +1 faces +z, -1 faces -z.
function shaker(mg, key, x, y, z, w, h, facing = 1, pull = 'v') {
  const f = facing;
  mg.box(key, w - 0.01, h - 0.01, 0.012, x, y, z + f * 0.006, 0.002);
  const s = 0.062;
  mg.box(key, s, h, 0.024, x - w / 2 + s / 2, y, z + f * 0.012, 0.004);
  mg.box(key, s, h, 0.024, x + w / 2 - s / 2, y, z + f * 0.012, 0.004);
  mg.box(key, w - 2 * s, s, 0.024, x, y - h / 2 + s / 2, z + f * 0.012, 0.004);
  mg.box(key, w - 2 * s, s, 0.024, x, y + h / 2 - s / 2, z + f * 0.012, 0.004);
  if (pull === 'v') mg.box('brass', 0.016, Math.min(0.16, h * 0.4), 0.016, x + (w / 2 - 0.06) * (pull === 'v' ? 1 : 0), y + h / 2 - 0.16, z + f * 0.045, 0.006);
  else if (pull === 'h') mg.box('brass', Math.min(0.2, w * 0.4), 0.016, 0.016, x, y + h / 2 - 0.06, z + f * 0.045, 0.006);
}

const dummy = new Object3D();

function plant(parent, M, x, z, o = {}) {
  const g = new Group(); g.position.set(x, o.y || 0, z); parent.add(g);
  const ph = o.pot || 0.46, pr = o.potR || 0.22;
  lathe(g, o.potMat || M.clay, [[0, 0], [pr * 0.78, 0], [pr, ph * 0.9], [pr * 1.02, ph], [pr * 0.92, ph], [0, ph * 0.94]], 0, 0, 0);
  const tall = o.tall || 1.4, n = o.leaves || 38;
  if (o.trunk !== false) cyl(g, M.trunk, 0.018, 0.026, tall * 0.85, 0, ph * 0.9, 0, { seg: 6 });
  const leafGeo = new SphereGeometry(1, 10, 6);
  const im = new InstancedMesh(leafGeo, o.leafMat || M.leaf, n);
  const r = TX.rng(o.seed || 3);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const yy = ph + tall * (o.bush ? 0.15 + r() * 0.5 : 0.35 + t * 0.62);
    const a = r() * Math.PI * 2, rad = (o.bush ? 0.12 + r() * 0.3 : 0.06 + r() * 0.24) * (o.spread || 1);
    dummy.position.set(Math.cos(a) * rad, yy, Math.sin(a) * rad);
    dummy.rotation.set((r() - 0.5) * 1.2, a, (r() - 0.2) * 0.9);
    const s = (o.leafSize || 1) * (0.8 + r() * 0.5);
    dummy.scale.set(0.085 * s, 0.012 * s, 0.13 * s);
    dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
  }
  im.castShadow = true; im.receiveShadow = true;
  g.add(im);
  return g;
}

export function buildHouse({ staged: isStaged = false } = {}) {
  const M = materials();
  const root = new Group();
  const staged = [];
  const sub = (stage, order = 0, mode = 'rise') => {
    const g = new Group(); root.add(g);
    if (isStaged) staged.push({ obj: g, stage, order, mode });
    return g;
  };
  const anchors = {};

  // ---------- slab, floor, chrome reveal, soft shadow
  const base = sub(0);
  box(base, M.slab, W + 0.5, 0.3, D + 0.5, 0, -0.32, 0, { r: 0.02 });
  const sh = new Mesh(new PlaneGeometry(W * 1.7, D * 1.9), new MeshBasicMaterial({ map: TX.softShadow(), transparent: true, depthWrite: false, opacity: 0.9 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.36; base.add(sh);
  const nl = 0.024, ny = -0.325;
  box(base, M.neon, W + 0.53, nl, nl, 0, ny, Z1 + 0.265, { base: false, cast: false, r: 0 });
  box(base, M.neon, W + 0.53, nl, nl, 0, ny, Z0 - 0.265, { base: false, cast: false, r: 0 });
  box(base, M.neon, nl, nl, D + 0.53, X0 - 0.265, ny, 0, { base: false, cast: false, r: 0 });
  box(base, M.neon, nl, nl, D + 0.53, X1 + 0.265, ny, 0, { base: false, cast: false, r: 0 });
  // poured concrete visible during the build
  if (isStaged) box(base, new MeshStandardMaterial({ color: '#5d6068', roughness: 0.96 }), W + 0.3, 0.02, D + 0.3, 0, -0.03, 0, { r: 0 });

  const floor = sub(4, 0, 'sweep');
  box(floor, M.floor, W - 0.02, 0.03, D - 0.02, 0, -0.03, 0, { r: 0 });

  // ---------- blueprint lines + framing (build scene only)
  let blueprint = null;
  if (isStaged) {
    blueprint = makeBlueprint();
    const bp = sub(1, 0, 'draw'); bp.add(blueprint);
    makeFraming(sub, M);
  }

  // ---------- walls
  const backG = sub(3, 0);
  const back = put(backG, wallGeo(W, H, [], true), M.plaster, 0, 0, Z0, { base: false });
  // oak trim on the gable edges
  const gl = Math.hypot(W / 2, HR - H), ga = Math.atan2(HR - H, W / 2);
  box(backG, M.oak, gl + 0.06, 0.06, T + 0.04, -W / 4, (H + HR) / 2 + 0.03, Z0 + T / 2, { base: false, rz: ga, r: 0.006 });
  box(backG, M.oak, gl + 0.06, 0.06, T + 0.04, W / 4, (H + HR) / 2 + 0.03, Z0 + T / 2, { base: false, rz: -ga, r: 0.006 });

  const sideWall = (x, rot, holes, inner, stage) => {
    const g = sub(3, stage);
    const m = put(g, wallGeo(D, H, holes), M.plaster, x, 0, 0, { base: false, ry: rot });
    for (const [cx, cy, w, h] of holes) windowUnit(m, M, cx, cy, w, h, inner);
    box(g, M.oak, T + 0.04, 0.06, D + 0.04, x + T / 2, H, 0, { r: 0.006 });
    box(g, M.oak, T + 0.04, H, 0.06, x + T / 2, 0, Z1 + 0.01, { r: 0.006 });
    return g;
  };
  // left wall (kitchen): local u = -z
  sideWall(X0, Math.PI / 2, [[1.05, 1.62, 1.1, 1.4], [-0.75, 1.62, 1.1, 1.4]], T, 1);
  // right wall (living): one big picture window
  sideWall(X1 - T, Math.PI / 2, [[-0.75, 1.45, 2.3, 1.85]], 0, 2);

  // front wall: the cutaway you can pull up and down (hero only)
  let frontWall = null;
  if (!isStaged) {
    const clip = [new Plane(new Vector3(0, 1, 0), 0.0)];
    const fM = { ...M };
    for (const k of ['plaster', 'black', 'oak', 'glass']) { fM[k] = M[k].clone(); fM[k].clippingPlanes = clip; }
    frontWall = new Group(); root.add(frontWall);
    const holes = [[-2.8, 1.62, 1.1, 1.4], [-0.6, 1.62, 1.1, 1.4], [2.6, 1.5, 2.0, 1.7]];
    const fw = put(frontWall, wallGeo(W, H, holes), fM.plaster, 0, 0, Z1 - T, { base: false });
    for (const [cx, cy, w, h] of holes) windowUnit(fw, fM, cx, cy, w, h, 0);
    box(frontWall, fM.oak, W + 0.04, 0.06, T + 0.04, 0, H, Z1 - T / 2, { r: 0.006 });
  }

  // roof underside (only visible from inside) + exposed beams
  if (!isStaged) {
    const roof = new Group(); root.add(roof);
    const quad = (a, b, c, d) => {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
      g.computeVertexNormals();
      const n = g.attributes.normal.array;
      if (n[1] < 0) { // make the front face point up and out so it disappears from above
        g.setAttribute('position', new Float32BufferAttribute([...a, ...c, ...b, ...a, ...d, ...c], 3));
        g.computeVertexNormals();
      }
      const m = new Mesh(g, M.ceiling); m.receiveShadow = true; roof.add(m);
    };
    quad([X0 - 0.1, H - 0.03, Z0 - 0.1], [0, HR - 0.03, Z0 - 0.1], [0, HR - 0.03, Z1 + 0.1], [X0 - 0.1, H - 0.03, Z1 + 0.1]);
    quad([X1 + 0.1, H - 0.03, Z0 - 0.1], [0, HR - 0.03, Z0 - 0.1], [0, HR - 0.03, Z1 + 0.1], [X1 + 0.1, H - 0.03, Z1 + 0.1]);
  }
  const beams = sub(2, 3, 'drop');
  const ties = new Group(); beams.add(ties); // hidden in the dollhouse view so the kitchen reads
  for (const z of [-1.7, 0.05, 1.8]) box(ties, M.oakDark, 7.5, 0.2, 0.16, 0, 2.98, z, { r: 0.01 });
  box(beams, M.oakDark, 0.18, 0.22, D + 0.1, 0, HR - 0.26, 0, { r: 0.01 });

  // ---------- kitchen cabinetry (merged per material for speed)
  const kitchen = sub(5, 0);
  const mg = new Merger();
  const fz = Z0 + T + 0.58; // base fronts
  const baseRun = [[-3.25, -2.31], [-1.49, -0.4]];
  for (const [a, b] of baseRun) {
    const w = b - a, cx = (a + b) / 2;
    mg.box('cab', w, 0.78, 0.56, cx, 0.49, Z0 + T + 0.28, 0.004);
    mg.box('dark', w - 0.04, 0.1, 0.5, cx, 0.05, Z0 + T + 0.24, 0.002);
    mg.box('marble', w + 0.02, 0.04, 0.63, cx, 0.9, Z0 + T + 0.31, 0.004);
    const n = Math.max(1, Math.round(w / 0.48)), dw = w / n;
    for (let i = 0; i < n; i++) {
      const x = a + dw * (i + 0.5);
      shaker(mg, 'cab', x, 0.79, fz, dw - 0.012, 0.17, 1, 'h');
      shaker(mg, 'cab', x, 0.41, fz, dw - 0.012, 0.56, 1, 'v');
    }
  }
  const upRun = [[-3.25, -2.45], [-1.35, -0.4]];
  for (const [a, b] of upRun) {
    const w = b - a, cx = (a + b) / 2, uz = Z0 + T + 0.34;
    mg.box('cab', w, 0.9, 0.32, cx, 1.93, Z0 + T + 0.16, 0.004);
    const n = Math.max(1, Math.round(w / 0.46)), dw = w / n;
    for (let i = 0; i < n; i++) shaker(mg, 'cab', a + dw * (i + 0.5), 1.93, uz, dw - 0.012, 0.88, 1, 'n');
    mg.box('oak', w + 0.04, 0.05, 0.38, cx, 2.405, Z0 + T + 0.19, 0.004);
  }
  // island: drawers toward the kitchen, fluted panel toward the seats
  const ix = -1.9, iz = -0.45;
  mg.box('cab', 2.5, 0.78, 0.88, ix, 0.49, iz, 0.004);
  mg.box('dark', 2.44, 0.1, 0.8, ix, 0.05, iz, 0.002);
  for (let i = 0; i < 3; i++) {
    const x = ix - 0.83 + i * 0.83;
    shaker(mg, 'cab', x, 0.79, iz - 0.44, 0.8, 0.17, -1, 'h');
    shaker(mg, 'cab', x, 0.41, iz - 0.44, 0.8, 0.56, -1, 'h');
  }
  for (let x = ix - 1.22; x <= ix + 1.22; x += 0.052) mg.add('cab', new CylinderGeometry(0.024, 0.024, 0.76, 8, 1), x, 0.49, iz + 0.45, 0, 0, 0, [1, 1, 0.6]);
  mg.box('marble', 2.76, 0.05, 1.22, ix, 0.905, iz + 0.12, 0.008);
  mg.box('black', 0.74, 0.012, 0.42, ix, 0.932, iz - 0.12, 0.004);
  const cabMeshes = mg.build({ cab: M.cabinet, dark: M.blackMatte, marble: M.marble, brass: M.brass, oak: M.oak, black: M.black }, kitchen);

  // faucet
  const fpts = [[0, 0, 0], [0, 0.3, 0], [0, 0.4, 0.07], [0, 0.39, 0.16], [0, 0.3, 0.2]].map((p) => new Vector3(...p));
  const fau = new Mesh(new TubeGeometry(new CatmullRomCurve3(fpts), 24, 0.013, 8), M.brass);
  fau.position.set(ix, 0.93, iz - 0.4); fau.castShadow = true; kitchen.add(fau);
  cyl(kitchen, M.brass, 0.025, 0.03, 0.05, ix, 0.93, iz - 0.4);

  // range, hood, backsplash, pantry door
  const rx = -1.9, rz = Z0 + T + 0.31;
  box(kitchen, M.steel, 0.8, 0.86, 0.62, rx, 0.02, rz, { r: 0.01 });
  box(kitchen, M.glassDark, 0.78, 0.02, 0.6, rx, 0.88, rz, { r: 0.004 });
  for (const dx of [-0.2, 0.2]) for (const dz of [-0.13, 0.13]) cyl(kitchen, M.black, 0.075, 0.085, 0.02, rx + dx, 0.9, rz + dz, { seg: 12 });
  box(kitchen, M.glassDark, 0.6, 0.32, 0.02, rx, 0.3, rz + 0.31, { r: 0.004 });
  box(kitchen, M.chrome, 0.62, 0.025, 0.04, rx, 0.68, rz + 0.33, { r: 0.006 });
  for (let i = 0; i < 5; i++) cyl(kitchen, M.black, 0.022, 0.022, 0.03, rx - 0.28 + i * 0.14, 0.8, rz + 0.32, { rx: Math.PI / 2, base: false });
  const hood = new Mesh(new CylinderGeometry(0.3, 0.62, 0.64, 4, 1), M.oak);
  hood.rotation.y = Math.PI / 4; hood.scale.z = 0.6; hood.position.set(rx, 1.86, Z0 + T + 0.27); hood.castShadow = true;
  kitchen.add(hood);
  box(kitchen, M.oak, 0.44, H - 2.18, 0.3, rx, 2.18, Z0 + T + 0.15, { r: 0.004 });
  box(kitchen, M.tile, 2.86, 0.6, 0.012, -1.82, 0.92, Z0 + T + 0.006, { r: 0, cast: false });
  {
    const s = new Shape();
    s.moveTo(-0.4, 0); s.lineTo(0.4, 0); s.lineTo(0.4, 1.85); s.absarc(0, 1.85, 0.4, 0, Math.PI, false); s.lineTo(-0.4, 0);
    const door = put(kitchen, new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }), M.oak, -3.85, 0, Z0 + T, { base: false });
    const s2 = new Shape();
    s2.moveTo(-0.29, 1.0); s2.lineTo(0.29, 1.0); s2.lineTo(0.29, 1.85); s2.absarc(0, 1.85, 0.29, 0, Math.PI, false); s2.lineTo(-0.29, 1.0);
    const pane = new Mesh(new ExtrudeGeometry(s2, { depth: 0.012, bevelEnabled: false, curveSegments: 24 }), M.glassDark);
    pane.position.z = 0.045; door.add(pane);
    ball(kitchen, M.brass, 0.028, -3.55, 1.0, Z0 + T + 0.08);
  }
  anchors.cabinets = new Vector3(-2.85, 1.95, Z0 + T + 0.36);
  anchors.island = new Vector3(ix, 1.2, iz);

  // ---------- divider half wall with ledge + fluted post
  const divider = sub(3, 3);
  box(divider, M.plaster, T, 1.1, 2.2, 0.75, 0, -1.94, { r: 0.004 });
  box(divider, M.oak, 0.24, 0.05, 2.26, 0.75, 1.1, -1.94, { r: 0.006 });
  const post = new Group(); divider.add(post);
  for (let i = 0; i < 5; i++) cyl(post, M.oak, 0.022, 0.022, 3.1, 0.68 + i * 0.035, 0, -0.8, { seg: 8 });

  // ---------- island stools, pendants, fruit
  const life = sub(6, 0);
  for (const sx of [ix - 0.85, ix, ix + 0.85]) {
    const sz = iz + 0.88;
    box(life, M.fabric, 0.42, 0.075, 0.4, sx, 0.62, sz, { r: 0.03 });
    box(life, M.fabric, 0.4, 0.2, 0.05, sx, 0.72, sz + 0.19, { r: 0.022 });
    for (const [dx, dz] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) cyl(life, M.oakDark, 0.017, 0.017, 0.62, sx + dx, 0, sz + dz, { seg: 8 });
    box(life, M.brass, 0.36, 0.018, 0.018, sx, 0.24, sz - 0.16, { r: 0.006 });
  }
  const bowl = lathe(life, M.ceramic, [[0, 0], [0.12, 0], [0.16, 0.05], [0.17, 0.08], [0.15, 0.08], [0.11, 0.03], [0, 0.03]], ix + 0.75, 0.93, iz + 0.15);
  const fr = TX.rng(2);
  for (let i = 0; i < 6; i++) ball(life, i % 2 ? M.lemon : M.lime, 0.042, ix + 0.75 + (fr() - 0.5) * 0.16, 1.0 + fr() * 0.03, iz + 0.15 + (fr() - 0.5) * 0.16, { ws: 12, hs: 8, scale: [1, 0.9, 1] });
  box(life, M.oak, 0.38, 0.025, 0.26, ix - 0.6, 0.93, iz + 0.2, { r: 0.01 });

  const lamps = sub(6, 2, 'drop');
  for (const px of [ix - 0.62, ix + 0.62]) {
    const top = roofY(px) - 0.25;
    cyl(lamps, M.black, 0.006, 0.006, top - 2.2, px, 2.2, iz, { seg: 6, cast: false });
    cyl(lamps, M.brass, 0.045, 0.06, 0.06, px, 2.18, iz, { seg: 16 });
    ball(lamps, M.bulb, 0.165, px, 2.03, iz, { cast: false });
  }

  // ---------- living room: fireplace, built-ins, art
  const fp = sub(5, 2);
  const cx = 2.6, cz = Z0 + T + 0.22;
  box(fp, M.stone, 2.0, 3.05, 0.44, cx, 0, cz, { r: 0.01 });
  box(fp, M.stone, 2.1, 0.24, 0.5, cx, 0, cz + 0.42, { r: 0.02 });
  box(fp, M.blackMatte, 1.0, 0.72, 0.06, cx, 0.3, cz + 0.21, { r: 0.01 });
  box(fp, M.oakDark, 2.15, 0.14, 0.28, cx, 1.24, cz + 0.3, { r: 0.012 });
  const fire = new Group(); fire.position.set(cx, 0.32, cz + 0.27); fp.add(fire);
  cyl(fire, M.logs, 0.045, 0.045, 0.62, 0, 0.03, 0, { rz: Math.PI / 2, base: false });
  cyl(fire, M.logs, 0.04, 0.04, 0.55, 0.02, 0.09, 0.03, { rz: Math.PI / 2 - 0.15, base: false });
  box(fire, M.ember, 0.6, 0.02, 0.1, 0, 0.0, 0, { r: 0.005, cast: false });
  const flames = [];
  for (let i = 0; i < 5; i++) {
    const f = new Mesh(new CylinderGeometry(0, 0.06 + (i % 2) * 0.02, 0.26 + (i % 3) * 0.06, 8), M.flame);
    f.position.set(-0.2 + i * 0.1, 0.22, 0.02); f.userData.p = i * 1.7;
    fire.add(f); flames.push(f);
  }
  const art = sub(6, 4, 'drop');
  box(art, M.oak, 1.1, 0.84, 0.04, cx, 1.55, cz + 0.24, { r: 0.006 });
  box(art, M.art, 1.0, 0.74, 0.012, cx, 1.6, cz + 0.265, { r: 0 });
  lathe(art, M.ceramic, [[0, 0], [0.06, 0], [0.08, 0.1], [0.04, 0.2], [0.03, 0.26], [0, 0.26]], cx - 0.82, 1.38, cz + 0.32);
  lathe(art, M.terracotta, [[0, 0], [0.05, 0], [0.07, 0.07], [0.03, 0.15], [0, 0.15]], cx + 0.85, 1.38, cz + 0.32);

  const builtins = sub(5, 3);
  for (const [a, b] of [[0.97, 1.58], [3.63, 4.32]]) {
    const w = b - a, bx = (a + b) / 2;
    box(builtins, M.oak, w, 0.82, 0.42, bx, 0, Z0 + T + 0.21, { r: 0.008 });
    for (const y of [1.22, 1.64, 2.06]) box(builtins, M.oak, w, 0.04, 0.3, bx, y, Z0 + T + 0.15, { r: 0.006 });
  }
  const decor = sub(6, 5, 'drop');
  const dr = TX.rng(12);
  for (const [a, b] of [[0.97, 1.58], [3.63, 4.32]]) {
    for (const y of [0.82, 1.26, 1.68, 2.1]) {
      const bx = a + 0.12 + dr() * (b - a - 0.4);
      if (dr() < 0.55) {
        for (let k = 0; k < 4; k++) box(decor, [M.book1, M.book2, M.book3][k % 3], 0.04, 0.2 + dr() * 0.06, 0.18, bx + k * 0.045, y, Z0 + T + 0.14, { r: 0.004 });
        lathe(decor, M.ceramic, [[0, 0], [0.05, 0], [0.06, 0.08], [0.035, 0.14], [0, 0.14]], bx + 0.3, y, Z0 + T + 0.15);
      } else {
        lathe(decor, dr() < 0.5 ? M.terracotta : M.ceramic, [[0, 0], [0.06, 0], [0.09, 0.1], [0.05, 0.22], [0.03, 0.24], [0, 0.24]], bx + 0.1, y, Z0 + T + 0.15);
      }
    }
  }
  plant(decor, M, -3.0, Z0 + T + 0.28, { y: 0.92, pot: 0.14, potR: 0.07, potMat: M.ceramic, tall: 0.22, leaves: 14, bush: true, leafSize: 0.5, trunk: false, seed: 5 });
  plant(decor, M, 1.2, Z0 + T + 0.15, { y: 2.1, pot: 0.12, potR: 0.07, potMat: M.terracotta, tall: 0.2, leaves: 12, bush: true, leafSize: 0.45, trunk: false, seed: 8 });

  // ---------- living furniture
  const rugG = sub(6, 0, 'sweep');
  const rugM = new Mesh(new PlaneGeometry(3.3, 2.5), M.rug);
  rugM.rotation.x = -Math.PI / 2; rugM.position.set(cx, 0.006, 0.75); rugM.receiveShadow = true; rugG.add(rugM);

  const sofa = sub(6, 1);
  const sx = cx, sz = 1.75;
  for (const dx of [-1.02, 1.02]) for (const dz of [-0.38, 0.38]) cyl(sofa, M.oakDark, 0.022, 0.018, 0.1, sx + dx, 0, sz + dz, { seg: 8 });
  box(sofa, M.fabric, 2.3, 0.28, 0.96, sx, 0.1, sz, { r: 0.05 });
  box(sofa, M.fabric, 1.06, 0.14, 0.74, sx - 0.54, 0.38, sz - 0.08, { r: 0.06 });
  box(sofa, M.fabric, 1.06, 0.14, 0.74, sx + 0.54, 0.38, sz - 0.08, { r: 0.06 });
  box(sofa, M.fabric, 2.16, 0.46, 0.26, sx, 0.36, sz + 0.35, { r: 0.1 });
  box(sofa, M.fabric, 0.22, 0.5, 0.96, sx - 1.05, 0.1, sz, { r: 0.08 });
  box(sofa, M.fabric, 0.22, 0.5, 0.96, sx + 1.05, 0.1, sz, { r: 0.08 });
  box(sofa, M.sage, 0.42, 0.38, 0.13, sx - 0.7, 0.5, sz + 0.17, { r: 0.06, rx: -0.2 });
  box(sofa, M.green, 0.4, 0.36, 0.13, sx + 0.72, 0.5, sz + 0.17, { r: 0.06, rx: -0.2 });
  anchors.sofa = new Vector3(sx, 1.0, sz);

  const table = sub(6, 2);
  cyl(table, M.oakDark, 0.32, 0.34, 0.36, cx, 0, 0.6, { seg: 32 });
  cyl(table, M.marble, 0.52, 0.52, 0.04, cx, 0.36, 0.6, { seg: 40 });
  box(table, M.book3, 0.3, 0.04, 0.22, cx - 0.15, 0.4, 0.55, { r: 0.004, ry: 0.3 });
  box(table, M.book2, 0.26, 0.035, 0.2, cx - 0.15, 0.44, 0.55, { r: 0.004, ry: 0.2 });
  lathe(table, M.ceramic, [[0, 0], [0.07, 0], [0.11, 0.05], [0.1, 0.08], [0, 0.07]], cx + 0.18, 0.4, 0.65);

  const chair = sub(6, 3);
  {
    const g = new Group(); g.position.set(3.85, 0, 0.35); g.rotation.y = -Math.PI / 2 + 0.35; chair.add(g);
    for (const dx of [-0.3, 0.3]) for (const dz of [-0.28, 0.28]) cyl(g, M.oakDark, 0.02, 0.02, 0.36, dx, 0, dz, { seg: 8 });
    box(g, M.oakDark, 0.06, 0.06, 0.66, -0.33, 0.5, 0, { r: 0.02 });
    box(g, M.oakDark, 0.06, 0.06, 0.66, 0.33, 0.5, 0, { r: 0.02 });
    box(g, M.green, 0.62, 0.14, 0.6, 0, 0.32, 0, { r: 0.05 });
    box(g, M.green, 0.6, 0.5, 0.12, 0, 0.42, -0.3, { r: 0.05, rx: 0.15 });
  }

  const side = sub(6, 4);
  cyl(side, M.oakDark, 0.2, 0.22, 0.52, 1.25, 0, 1.75, { seg: 24 });
  ball(side, M.terracotta, 0.11, 1.25, 0.63, 1.75);
  cyl(side, M.brass, 0.008, 0.008, 0.2, 1.25, 0.7, 1.75, { seg: 6 });
  cyl(side, M.shade, 0.13, 0.17, 0.22, 1.25, 0.86, 1.75, { open: true, seg: 28 }).material.side = 2;

  const plants = sub(6, 6);
  plant(plants, M, -3.85, 2.55, { tall: 1.45, leaves: 42, seed: 3 });
  plant(plants, M, 4.0, 2.6, { tall: 0.8, leaves: 36, bush: true, spread: 1.4, leafMat: M.leaf2, seed: 6, pot: 0.38, potR: 0.24, potMat: M.ceramic });
  plant(plants, M, 0.3, 2.6, { tall: 1.05, leaves: 30, seed: 9, pot: 0.34, potR: 0.18, potMat: M.terracotta, spread: 0.8 });

  // ---------- lights
  const lights = {
    pendant: new PointLight('#ffc98f', 0, 7, 2),
    lamp: new PointLight('#ffbe7a', 0, 5, 2),
    fire: new PointLight('#ff7a33', 0, 6, 2),
  };
  lights.pendant.position.set(ix, 1.85, iz);
  lights.lamp.position.set(1.25, 0.9, 1.75);
  lights.fire.position.set(cx, 0.6, cz + 0.6);
  for (const l of Object.values(lights)) root.add(l);

  anchors.wall = new Vector3(0, 0.4, Z1);

  // ---------- controls
  let wallH = H, wallTarget = H, dividerT = 1, dividerTarget = 1;
  const api = {
    root, M, staged, lights, anchors, frontWall, divider, flames, blueprint, cabMeshes, ties,
    get wallHeight() { return wallH; },
    setWall(h, instant = false) { wallTarget = Math.max(0.12, Math.min(H, h)); if (instant) wallH = wallTarget; },
    setDivider(open) { dividerTarget = open ? 0 : 1; },
    setCabinet(key) { applyFinish(M.cabinet, key, M.grainTex); },
    update(dt, time) {
      wallH += (wallTarget - wallH) * Math.min(1, dt * 9);
      if (frontWall) { frontWall.position.y = wallH - H; frontWall.visible = wallH > 0.13; }
      dividerT += (dividerTarget - dividerT) * Math.min(1, dt * 6);
      if (!isStaged) { divider.scale.y = Math.max(0.001, dividerT); divider.visible = dividerT > 0.01; }
      for (const f of flames) {
        const s = 0.85 + Math.sin(time * 9 + f.userData.p) * 0.12 + Math.sin(time * 23 + f.userData.p * 3) * 0.06;
        f.scale.set(1, s, 1);
      }
    },
  };
  api.setCabinet('juniper');
  return api;
}

// Neon-blue floor plan drawn on the slab (build stage 1).
function makeBlueprint() {
  const v = [];
  const rect = (x0, z0, x1, z1, y = 0.012) => {
    v.push(x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0);
  };
  const line = (x0, z0, x1, z1, y = 0.012) => v.push(x0, y, z0, x1, y, z1);
  rect(X0, Z0, X1, Z1); rect(X0 + T, Z0 + T, X1 - T, Z1 - T);
  rect(-3.25, Z0 + T, -0.4, Z0 + T + 0.6);
  rect(-3.15, -0.9, -0.65, 0.0);
  rect(0.67, Z0 + T, 0.83, -0.84);
  rect(1.6, Z0 + T, 3.6, Z0 + T + 0.44); rect(1.55, Z0 + T + 0.44, 3.65, Z0 + T + 0.92);
  rect(1.45, 1.27, 3.75, 2.23);
  // window swings and door arc
  for (const zc of [-1.05, 0.75]) line(X0 + 0.25, zc - 0.55, X0 + 0.25, zc + 0.55);
  const arc = (cx, cz, r, a0, a1, n = 20) => { for (let i = 0; i < n; i++) { const t0 = a0 + (a1 - a0) * i / n, t1 = a0 + (a1 - a0) * (i + 1) / n; line(cx + Math.cos(t0) * r, cz + Math.sin(t0) * r, cx + Math.cos(t1) * r, cz + Math.sin(t1) * r); } };
  arc(2.6, 0.6, 0.52, 0, Math.PI * 2, 36);
  arc(-4.25, Z0 + T, 0.8, 0, Math.PI / 2);
  // dimension line along the front with ticks
  const dz = Z1 + 0.18;
  line(X0, dz, X1, dz);
  for (let x = X0; x <= X1 + 0.001; x += W / 6) line(x, dz - 0.08, x, dz + 0.08);
  // grid
  for (let x = X0 + 1; x < X1; x += 1) line(x, Z0 + T, x, Z1 - T, 0.008);
  for (let z = Z0 + 1; z < Z1; z += 1) line(X0 + T, z, X1 - T, z, 0.008);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(v, 3));
  const ls = new LineSegments(g, new LineBasicMaterial({ color: '#efe2cb', transparent: true, opacity: 1, toneMapped: false }));
  ls.userData.count = v.length / 3;
  return ls;
}

// Raw lumber framing (build stage 2).
function makeFraming(sub, M) {
  const unit = new BoxGeometry(1, 1, 1);
  const mk = (list, stage, order) => {
    const g = sub(stage, order);
    const im = new InstancedMesh(unit, M.lumber, list.length);
    list.forEach(([x, y, z, sx, sy, sz], i) => {
      dummy.position.set(x, y + sy / 2, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    });
    im.castShadow = true; im.receiveShadow = true;
    g.add(im);
  };
  const s = 0.045, d = 0.09;
  const backL = [], leftL = [], rightL = [], divL = [];
  for (let x = X0 + 0.05; x <= X1 - 0.04; x += 0.4) backL.push([x, 0, Z0 + T / 2, s, roofY(x) - 0.06, d]);
  backL.push([0, 0, Z0 + T / 2, W, 0.045, d]);
  for (let z = Z0 + 0.05; z <= Z1 - 0.04; z += 0.4) { leftL.push([X0 + T / 2, 0, z, d, H, s]); rightL.push([X1 - T / 2, 0, z, d, H, s]); }
  leftL.push([X0 + T / 2, H - 0.045, 0, d, 0.045, D]); rightL.push([X1 - T / 2, H - 0.045, 0, d, 0.045, D]);
  for (let z = Z0 + T; z <= -0.84; z += 0.4) divL.push([0.75, 0, z, d, 1.1, s]);
  mk(backL, 2, 0); mk(leftL, 2, 1); mk(rightL, 2, 2); mk(divL, 2, 2);
  // rafters
  const g = sub(2, 4, 'drop');
  g.userData.until = 4.6; // rafters give way once the finishes go in
  const ga = Math.atan2(HR - H, W / 2), len = Math.hypot(W / 2, HR - H);
  for (let z = Z0 + 0.1; z <= Z1; z += 0.6) {
    for (const sgn of [-1, 1]) {
      const m = new Mesh(unit, M.lumber);
      m.scale.set(len, 0.14, 0.045);
      m.position.set(sgn * W / 4, (H + HR) / 2, z);
      m.rotation.z = -sgn * ga;
      m.castShadow = true; g.add(m);
    }
  }
}

// The outdoor view (only shown when the camera is inside the room).
export function makeWorld() {
  const g = new Group();
  const tex = TX.landscape();
  const skyMat = new MeshBasicMaterial({ map: tex, side: BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const sky = new Mesh(new CylinderGeometry(34, 34, 26, 48, 1, true), skyMat);
  sky.position.y = 6.5; g.add(sky);
  const groundMat = new MeshBasicMaterial({ color: '#6f7d48', transparent: true, opacity: 0, depthWrite: false });
  const ground = new Mesh(new CircleGeometry(34, 48), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.4; g.add(ground);
  skyMat.userData.base = skyMat.color.clone();
  groundMat.userData.base = groundMat.color.clone();
  g.userData.mats = [skyMat, groundMat];
  return g;
}
