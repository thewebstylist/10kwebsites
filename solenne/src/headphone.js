// The product. Everything is generated in code: no model file to download.
// Scale: 1 unit is roughly 4 cm. Cup axis runs along X, +X is outward on the right cup.
import * as THREE from 'three';
import { leatherNormal, spunRoughness, boardTexture, perforation, engraving, weaveNormal } from './textures.js';

const CUP_X = 1.95;

/* ---------- geometry helpers ---------- */

// Polyline of [radius, height, fillet] turned into a smooth lathe around X.
function lathe(points, segments = 128) {
  const out = [];
  points.forEach(([r, h, f = 0], i) => {
    const p = new THREE.Vector2(r, h);
    const a = points[i - 1], b = points[i + 1];
    if (!f || !a || !b) { out.push(p); return; }
    const start = new THREE.Vector2(a[0], a[1]).sub(p).setLength(f).add(p);
    const end = new THREE.Vector2(b[0], b[1]).sub(p).setLength(f).add(p);
    for (let k = 0; k <= 7; k++) {
      const t = k / 7, q = 1 - t;
      out.push(new THREE.Vector2(
        q * q * start.x + 2 * q * t * p.x + t * t * end.x,
        q * q * start.y + 2 * q * t * p.y + t * t * end.y,
      ));
    }
  });
  const g = new THREE.LatheGeometry(out, segments);
  g.rotateZ(-Math.PI / 2);
  return g;
}

// Closed superellipse ring, used for the cushion.
function puffRing(radius, halfW, halfH, n = 2.5, segments = 160) {
  const pts = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    pts.push(new THREE.Vector2(
      radius + halfW * Math.sign(c) * Math.abs(c) ** (2 / n),
      halfH * Math.sign(s) * Math.abs(s) ** (2 / n),
    ));
  }
  const g = new THREE.LatheGeometry(pts, segments);
  g.rotateZ(-Math.PI / 2);
  return g;
}

// Sweep a rounded rectangular section along a planar path.
// path(t) -> {p, n} with p position, n unit normal; width runs along `across`.
function sweep({ path, across, width, thick, steps = 120, sides = 36, power = 4, uvLen = 6 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const { p, n } = path(t);
    const w = width(t), h = thick(t);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      const cw = Math.sign(c) * Math.abs(c) ** (2 / power) * w;
      const ch = Math.sign(s) * Math.abs(s) ** (2 / power) * h;
      pos.push(p.x + across.x * cw + n.x * ch, p.y + across.y * cw + n.y * ch, p.z + across.z * cw + n.z * ch);
      uv.push(t * uvLen, j / sides);
    }
  }
  const row = sides + 1;
  for (let i = 0; i < steps; i++) for (let j = 0; j < sides; j++) {
    const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Rounds the ends of a sweep down to nothing.
const taper = (t, edge) => {
  const d = Math.min(t, 1 - t) / edge;
  return d >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d) ** 2));
};

const faceOut = (g, h = 0) => { g.rotateY(Math.PI / 2); g.translate(h, 0, 0); return g; };

/* ---------- finishes ---------- */

export const FINISHES = {
  umbra:    { name: 'Umbra',    note: 'Graphite aluminium, black lambskin',   metal: '#3a3938', trim: '#8d8882', skin: '#191817', halo: '#ffab3d' },
  moonrock: { name: 'Moonrock', note: 'Raw silver aluminium, chalk lambskin', metal: '#cfcac2', trim: '#f4efe6', skin: '#b9b0a3', halo: '#fff0d2' },
  ember:    { name: 'Ember',    note: 'Red anodised aluminium, oxblood lambskin', metal: '#c2300f', trim: '#ff9a6b', skin: '#4a120b', halo: '#ff7a2e' },
  dusk:     { name: 'Dusk',     note: 'Blue anodised aluminium, slate lambskin', metal: '#2c5168', trim: '#a9c4d1', skin: '#1c2c37', halo: '#bfe6ff' },
};

/* ---------- build ---------- */

export function buildHeadphone({ lite = false } = {}) {
  const seg = lite ? 80 : 144;
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);

  const leather = leatherNormal();
  const leatherFine = leather.clone(); leatherFine.repeat.set(5, 2); leatherFine.needsUpdate = true;
  const weave = weaveNormal();
  const spun = spunRoughness();

  const M = {
    metal: phys({ metalness: 1, roughness: 0.42, color: '#3a3938' }),
    face: phys({ metalness: 1, roughness: 0.5, roughnessMap: spun, color: '#3a3938', anisotropy: lite ? 0 : 0.75, anisotropyRotation: 0 }),
    trim: phys({ metalness: 1, roughness: 0.14, color: '#8d8882' }),
    pad: phys({ metalness: 0, roughness: 0.55, color: '#191817', normalMap: leatherFine, normalScale: new THREE.Vector2(0.32, 0.32), sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8a8078') }),
    skin: phys({ metalness: 0, roughness: 0.58, color: '#191817', normalMap: leather, normalScale: new THREE.Vector2(0.4, 0.4), sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8a8078') }),
    inner: phys({ metalness: 0.2, roughness: 0.7, color: '#121110' }),
    copper: phys({ metalness: 1, roughness: 0.24, color: '#d67a45' }),
    steel: phys({ metalness: 1, roughness: 0.26, color: '#c4c4c2' }),
    dome: phys({ metalness: 1, roughness: 0.3, color: '#d9b36a', clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    cell: phys({ metalness: 0.75, roughness: 0.34, color: '#9aa0a3' }),
    wrap: phys({ metalness: 0, roughness: 0.4, color: '#e8871a' }),
    chip: phys({ metalness: 0.1, roughness: 0.35, color: '#0c0c0d', clearcoat: 0.5 }),
    board: phys({ metalness: 0.35, roughness: 0.42, map: boardTexture() }),
    mesh: phys({ metalness: 0, roughness: 0.9, color: '#1b1a19', normalMap: weave, normalScale: new THREE.Vector2(0.9, 0.9) }),
    perf: phys({ metalness: 0.9, roughness: 0.4, color: '#77736d', alphaMap: perforation(), alphaTest: 0.5, side: THREE.DoubleSide }),
    mark: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.25, color: '#ffffff', alphaMap: engraving(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  };

  // The halo: a lit ring whose lit arc can shrink like a crescent.
  const haloUniforms = { uColor: { value: new THREE.Color('#ffab3d') }, uPower: { value: 1 }, uArc: { value: 1 } };
  M.halo = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uPower, uArc;
      void main(){
        float a = abs(fract(vUv.x + .5) - .5) * 2.;
        float lit = smoothstep(uArc + .015, uArc - .015, a - .02);
        vec3 c = mix(uColor * .014, mix(uColor, vec3(1.), .45), lit * uPower);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  M.glow = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `varying vec2 vP; void main(){ vP = position.zy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec2 vP; uniform vec3 uColor; uniform float uPower, uArc;
      void main(){
        float r = length(vP);
        float ang = abs(atan(-vP.x, -vP.y)) / 3.14159265;
        float lit = smoothstep(uArc + .05, uArc - .05, ang - .02);
        float g = exp(-abs(r - .915) * 15.) * .42 * smoothstep(1.35, 1.05, r);
        gl_FragColor = vec4(uColor * g * lit * uPower, 0.);
      }`,
  });

  const G = {
    cap: lathe([[0, 0.02], [0.3, 0.024, 0.06], [0.76, 0.066, 0.05], [0.835, 0.092, 0.016], [0.872, 0.074, 0.016], [0.872, -0.02, 0.01], [0.8, -0.03, 0.01], [0, -0.03]].reverse(), seg),
    capTrim: lathe([[0.826, 0.085], [0.836, 0.0985, 0.006], [0.866, 0.084, 0.006], [0.876, 0.07]].reverse(), seg),
    pip: lathe([[0, 0.034], [0.035, 0.032, 0.008], [0.045, 0.018]].reverse(), 48),
    halo: lathe([[0.872, 0], [0.878, 0.03, 0.01], [0.926, 0.026, 0.01], [0.93, 0]].reverse(), seg),
    glow: faceOut(new THREE.RingGeometry(0.55, 1.35, 96, 1), 0.06),
    shell: lathe([[0.5, -0.14], [0.86, -0.14, 0.03], [0.87, 0.24, 0.01], [0.94, 0.25, 0.025], [1.0, 0.1, 0.08], [1.03, -0.06, 0.08], [1.0, -0.22, 0.03], [0.5, -0.22]], seg),
    shellTrim: lathe([[1.024, -0.1], [1.04, -0.075, 0.008], [1.036, -0.045, 0.008], [1.02, -0.02]], seg),
    board: faceOut(new THREE.CircleGeometry(0.78, 96), 0.018),
    boardEdge: lathe([[0, -0.018], [0.78, -0.018, 0.004], [0.78, 0.017, 0.004], [0, 0.017]], 96),
    cell: lathe([[0.2, -0.07], [0.68, -0.07, 0.035], [0.7, 0, 0.04], [0.68, 0.07, 0.035], [0.2, 0.07, 0.02], [0.2, -0.07]], 96),
    cellWrap: lathe([[0.703, -0.026], [0.707, -0.02], [0.707, 0.02], [0.703, 0.026]], 96),
    magnet: lathe([[0, -0.09], [0.4, -0.09, 0.02], [0.42, 0.05, 0.02], [0.36, 0.09, 0.02], [0.13, 0.09, 0.02], [0.11, 0.03, 0.02], [0, 0.03]], 96),
    basket: lathe([[0.42, -0.06], [0.7, -0.085, 0.02], [0.74, -0.085, 0.012], [0.74, -0.055, 0.012], [0.7, -0.05, 0.02], [0.42, 0]], 96),
    coil: lathe(Array.from({ length: 57 }, (_, i) => [0.335 + 0.011 * Math.abs(Math.sin((i / 56) * Math.PI * 14)), -0.11 + 0.22 * (i / 56)]), 96),
    coilIn: lathe([[0.315, 0.12], [0.315, -0.12]], 96),
    dome: lathe([
      ...Array.from({ length: 16 }, (_, i) => { const r = (i / 15) * 0.32; return [r, 0.1 * Math.sqrt(Math.max(0, 1 - (r / 0.36) ** 2)) - 0.03]; }),
      ...Array.from({ length: 70 }, (_, i) => { const k = i / 69, r = 0.33 + k * 0.37; return [r, 0.018 * Math.sin(k * Math.PI * 9) * (1 - k * 0.3) + 0.005]; }),
      [0.745, 0.01], [0.745, -0.01], [0, -0.012],
    ].reverse(), 128),
    grille: faceOut(new THREE.CircleGeometry(0.6, 96), -0.2),
    cushion: puffRing(0.755, 0.275, 0.235, 2.6, seg),
    cushionLip: lathe([[0.55, 0.2], [0.99, 0.2, 0.02], [0.99, 0.245, 0.02], [0.55, 0.245]], seg),
    veil: faceOut(new THREE.CircleGeometry(0.56, 64), 0.0),
    mark: faceOut(new THREE.CircleGeometry(0.8, 96), 0.0),
    crown: (() => { const g = new THREE.CylinderGeometry(0.08, 0.08, 0.07, 48, 1); g.rotateX(Math.PI / 2); return g; })(),
    pivot: (() => { const g = new THREE.CylinderGeometry(0.062, 0.07, 0.09, 40); g.rotateX(Math.PI / 2); return g; })(),
  };

  // The engraving follows the dish of the cap.
  { const p = G.mark.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, 0.07); G.mark.computeVertexNormals(); }

  const Xaxis = new THREE.Vector3(1, 0, 0), Zaxis = new THREE.Vector3(0, 0, 1);

  // Fork that carries the cup
  G.fork = sweep({
    across: Xaxis, steps: 90, sides: 28, power: 3.4, uvLen: 4,
    path: (t) => { const a = -0.14 + t * (Math.PI + 0.28); return { p: new THREE.Vector3(0, Math.sin(a) * 1.115, Math.cos(a) * 1.115), n: new THREE.Vector3(0, Math.sin(a), Math.cos(a)) }; },
    width: (t) => (0.055 + 0.075 * Math.sin(Math.PI * t) ** 1.5) * taper(t, 0.03),
    thick: (t) => 0.034 * taper(t, 0.03),
  });

  // Arch of the band
  const A = 1.95, B = 1.72, Y0 = 1.5, N = 2.25;
  const arch = (th, off = 0) => {
    const c = Math.cos(th), s = Math.sin(th);
    const p = new THREE.Vector3(A * Math.sign(c) * Math.abs(c) ** (2 / N), Y0 + B * Math.abs(s) ** (2 / N), 0);
    const n = new THREE.Vector3((Math.sign(c) * Math.abs(p.x / A) ** (N - 1)) / A, Math.abs((p.y - Y0) / B) ** (N - 1) / B, 0).normalize();
    return { p: p.addScaledVector(n, off), n };
  };
  const span = (a, b, off = 0) => (t) => arch(a + (b - a) * t, off);
  const ease = (t) => Math.sin(Math.PI * t);
  G.band = sweep({ across: Zaxis, path: span(0.06, Math.PI - 0.06), steps: 200, width: (t) => 0.135 + 0.125 * ease(t) ** 0.8, thick: () => 0.044, uvLen: 14 });
  G.bandEdge = sweep({ across: Zaxis, path: span(0.06, Math.PI - 0.06), steps: 200, width: (t) => 0.143 + 0.125 * ease(t) ** 0.8, thick: () => 0.016, uvLen: 14 });
  G.pad = sweep({ across: Zaxis, path: span(0.42, Math.PI - 0.42, -0.105), steps: 160, power: 2.6, width: (t) => (0.15 + 0.11 * ease(t)) * taper(t, 0.05), thick: (t) => (0.055 + 0.035 * ease(t)) * taper(t, 0.05), uvLen: 12 });
  const sleeve = (a, b) => sweep({ across: Zaxis, path: span(a, b), steps: 50, width: (t) => 0.165 * (0.93 + 0.07 * taper(t, 0.06)), thick: (t) => 0.062 * (0.9 + 0.1 * taper(t, 0.06)), uvLen: 2 });
  G.sleeveR = sleeve(0.004, 0.3); G.sleeveL = sleeve(Math.PI - 0.3, Math.PI - 0.004);
  G.cap2 = new THREE.BoxGeometry(0.118, 0.012, 0.31);
  G.arm = (() => { const g = new THREE.CapsuleGeometry(0.036, 0.36, 6, 24); g.scale(0.8, 1, 2.1); return g; })();

  const root = new THREE.Group();
  const add = (parent, geo, mat, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadow; m.receiveShadow = shadow;
    parent.add(m); return m;
  };

  function cup(side) {
    const g = new THREE.Group();
    const part = (h) => { const p = new THREE.Group(); p.position.x = h; p.userData.h = h; g.add(p); return p; };
    const P = {
      cap: part(0.262), halo: part(0.235), board: part(0.17), cell: part(0.08),
      magnet: part(0.0), coil: part(-0.02), dome: part(-0.06), shell: part(0), cushion: part(-0.47),
    };
    add(P.cap, G.cap, M.face); add(P.cap, G.capTrim, M.trim); add(P.cap, G.pip, M.trim);
    const mk = add(P.cap, G.mark, M.mark, false); mk.renderOrder = 2;
    add(P.halo, G.halo, M.halo, false); add(P.halo, G.glow, M.glow, false).renderOrder = 3;

    add(P.board, G.boardEdge, M.inner); add(P.board, G.board, M.board);
    const chips = [[0, 0.02, 0.26, 0.26], [0.36, 0.3, 0.16, 0.12], [-0.38, 0.22, 0.13, 0.2], [0.3, -0.36, 0.2, 0.13], [-0.28, -0.4, 0.12, 0.12], [-0.02, 0.5, 0.2, 0.08], [0.55, -0.05, 0.08, 0.16]];
    for (const [y, z, w, h] of chips) { const c = add(P.board, new THREE.BoxGeometry(0.035, w, h), M.chip); c.position.set(0.034, y, z); }
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.3 + (i % 5) * 0.09; const c = add(P.board, new THREE.BoxGeometry(0.02, 0.03, 0.05), i % 3 ? M.steel : M.copper); c.position.set(0.028, Math.sin(a) * r, Math.cos(a) * r); }
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; const c = add(P.board, new THREE.CylinderGeometry(0.03, 0.03, 0.02, 24), M.steel); c.rotation.z = Math.PI / 2; c.position.set(0.028, Math.sin(a) * 0.7, Math.cos(a) * 0.7); }

    add(P.cell, G.cell, M.cell); add(P.cell, G.cellWrap, M.wrap);
    add(P.magnet, G.magnet, M.steel); add(P.magnet, G.basket, M.metal);
    add(P.coil, G.coil, M.copper); const ci = add(P.coil, G.coilIn, M.inner); ci.material.side = THREE.DoubleSide;
    add(P.dome, G.dome, M.dome);
    add(P.shell, G.shell, M.metal); add(P.shell, G.shellTrim, M.trim); add(P.shell, G.grille, M.perf);
    const crown = add(P.shell, G.crown, M.trim); crown.rotation.x = 0.85 * side; crown.position.set(0.02, -0.655, -0.755 * side);
    const v = add(P.cushion, G.veil, M.mesh); v.position.x = -0.02; v.rotation.y = Math.PI;
    add(P.cushion, G.cushion, M.pad); add(P.cushion, G.cushionLip, M.inner);
    return { g, P };
  }

  const right = cup(1), left = cup(-1);
  right.g.position.x = CUP_X; left.g.position.x = -CUP_X; left.g.rotation.y = Math.PI;
  root.add(right.g, left.g);

  for (const s of [1, -1]) {
    const y = new THREE.Group(); y.position.x = s * CUP_X; root.add(y);
    add(y, G.fork, M.metal);
    for (const z of [1, -1]) { const p = add(y, G.pivot, M.trim); p.position.z = z * 1.075; if (z < 0) p.rotation.y = Math.PI; }
    const arm = add(y, G.arm, M.trim); arm.position.y = 1.33;
  }
  add(root, G.band, M.skin); add(root, G.bandEdge, M.trim); add(root, G.pad, M.skin);
  add(root, G.sleeveR, M.metal); add(root, G.sleeveL, M.metal);

  root.position.y = -1.12; // pivot at the visual centre
  const pivot = new THREE.Group(); pivot.add(root);

  // Outward travel of each part when the cup comes apart, outermost first.
  const TRAVEL = { cap: 5.5, halo: 4.85, board: 4.1, cell: 3.35, magnet: 2.6, coil: 1.95, dome: 1.3, shell: 0, cushion: -0.62 };

  return {
    object: pivot, materials: M, halo: haloUniforms, parts: right.P, cupX: CUP_X, cupY: -1.12,
    explode(k) {
      for (const n in TRAVEL) right.P[n].position.x = right.P[n].userData.h + TRAVEL[n] * k;
    },
    paint(f, mix = 1) {
      const c = new THREE.Color();
      for (const m of [M.metal, M.face]) m.color.lerp(c.set(f.metal), mix);
      M.trim.color.lerp(c.set(f.trim), mix);
      M.mark.color.lerp(c.set(f.trim), mix);
      for (const m of [M.skin, M.pad]) m.color.lerp(c.set(f.skin), mix);
      haloUniforms.uColor.value.lerp(c.set(f.halo), mix);
    },
  };
}
