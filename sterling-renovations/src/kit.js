// Shared 3D toolkit: geometry helpers, a geometry merger and the material library.
import {
  BoxGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, Mesh, MeshStandardMaterial,
  MeshBasicMaterial, Matrix4, Vector2, Vector3, Quaternion, Euler, Group, BackSide, Color,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';

const geoCache = new Map();
export function rbox(w, h, d, r = 0.02, seg = 2) {
  const k = `rb${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r}_${seg}`;
  if (!geoCache.has(k)) {
    const rr = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
    geoCache.set(k, rr > 0.001 ? new RoundedBoxGeometry(w, h, d, seg, rr) : new BoxGeometry(w, h, d));
  }
  return geoCache.get(k);
}

// Place a mesh. When base is true, y is the bottom of the object.
export function put(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new Mesh(geo, mat);
  if (o.base !== false && geo.boundingBox === null) geo.computeBoundingBox();
  const lift = o.base === false ? 0 : -geo.boundingBox.min.y;
  m.position.set(x, y + lift, z);
  if (o.ry) m.rotation.y = o.ry;
  if (o.rx) m.rotation.x = o.rx;
  if (o.rz) m.rotation.z = o.rz;
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.receive !== false;
  if (o.name) m.name = o.name;
  parent.add(m);
  return m;
}

export function box(parent, mat, w, h, d, x, y, z, o = {}) {
  return put(parent, rbox(w, h, d, o.r ?? 0.012), mat, x, y, z, o);
}

export function cyl(parent, mat, rt, rb, h, x, y, z, o = {}) {
  const k = `cy${rt}_${rb}_${h}_${o.seg || 24}_${o.open ? 1 : 0}`;
  if (!geoCache.has(k)) geoCache.set(k, new CylinderGeometry(rt, rb, h, o.seg || 24, 1, !!o.open));
  return put(parent, geoCache.get(k), mat, x, y, z, o);
}

export function ball(parent, mat, r, x, y, z, o = {}) {
  const k = `sp${r}_${o.ws || 24}`;
  if (!geoCache.has(k)) geoCache.set(k, new SphereGeometry(r, o.ws || 24, o.hs || 16));
  const m = put(parent, geoCache.get(k), mat, x, y, z, { ...o, base: false });
  if (o.scale) m.scale.set(...o.scale);
  return m;
}

export function lathe(parent, mat, pts, x, y, z, o = {}) {
  const g = new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), o.seg || 32);
  return put(parent, g, mat, x, y, z, { ...o, base: false });
}

// Collect many small parts per material, then emit one mesh per material.
export class Merger {
  constructor() { this.parts = new Map(); }
  add(key, geo, x, y, z, rx = 0, ry = 0, rz = 0, s = null) {
    const m = new Matrix4().compose(
      new Vector3(x, y, z),
      new Quaternion().setFromEuler(new Euler(rx, ry, rz)),
      s ? new Vector3(...s) : new Vector3(1, 1, 1),
    );
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!this.parts.has(key)) this.parts.set(key, []);
    this.parts.get(key).push(g);
  }
  box(key, w, h, d, x, y, z, r = 0.006, ry = 0) { this.add(key, rbox(w, h, d, r), x, y, z, 0, ry); }
  build(mats, parent, o = {}) {
    const out = {};
    for (const [key, geos] of this.parts) {
      const mesh = new Mesh(mergeGeometries(geos), mats[key]);
      mesh.castShadow = o.cast !== false; mesh.receiveShadow = true;
      parent.add(mesh); out[key] = mesh;
    }
    return out;
  }
}

const std = (color, roughness = 0.6, o = {}) => new MeshStandardMaterial({ color, roughness, metalness: 0, ...o });

// Cabinet finishes the visitor can switch between.
export const FINISHES = {
  oak: { label: 'White oak', color: '#e2c39b', roughness: 0.62, grain: true, swatch: '#d8b88d' },
  walnut: { label: 'Walnut', color: '#7a4c33', roughness: 0.55, grain: true, swatch: '#6d4330' },
  juniper: { label: 'Juniper', color: '#4d6a56', roughness: 0.5, grain: false, swatch: '#4f6a57' },
  ink: { label: 'Midnight', color: '#23232c', roughness: 0.42, grain: false, swatch: '#24242e' },
};

export function materials() {
  const grain = TX.woodGrain([1, 1]);
  const M = {
    plaster: std('#f2eee7', 0.94),
    ceiling: std('#f4f1ec', 0.95, { side: BackSide }),
    oak: std('#d7a673', 0.6, { map: grain }),
    oakDark: std('#a8743f', 0.6, { map: grain }),
    lumber: std('#e7c99b', 0.8, { map: grain }),
    slab: std('#9b6b3e', 0.7, { map: grain }),
    floor: std('#ffffff', 0.55, { map: TX.floorPlanks([2.2, 2.2]) }),
    black: std('#1a1a1f', 0.45, { metalness: 0.35 }),
    blackMatte: std('#121216', 0.8),
    brass: std('#c9a055', 0.3, { metalness: 1 }),
    chrome: std('#e4e7ea', 0.14, { metalness: 1 }),
    steel: std('#b9bec2', 0.32, { metalness: 0.9 }),
    glass: new MeshStandardMaterial({ color: '#a8c2d2', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }),
    glassDark: std('#202428', 0.15, { metalness: 0.4 }),
    marble: std('#ffffff', 0.22, { map: TX.marble([1, 1]) }),
    stone: std('#ffffff', 0.9, { map: TX.stone([1, 1.6]) }),
    tile: std('#ffffff', 0.35, { map: TX.zellige([4, 1]) }),
    fabric: std('#efe8dc', 0.98, { map: TX.fabric([3, 3]) }),
    sage: std('#8ea08a', 0.95, { map: TX.fabric([2, 2]) }),
    green: std('#55705a', 0.9, { map: TX.fabric([2, 2]) }),
    terracotta: std('#b9653f', 0.7),
    ceramic: std('#e8e1d4', 0.5),
    clay: std('#cbb79c', 0.85),
    leaf: std('#3d6a3f', 0.55),
    leaf2: std('#5b8a4b', 0.55),
    trunk: std('#6a4a30', 0.9),
    book1: std('#a65a3c', 0.8), book2: std('#d8cbb2', 0.8), book3: std('#3f4d5e', 0.8),
    lemon: std('#e8c43a', 0.5), lime: std('#7fa83a', 0.5),
    rug: std('#ffffff', 1, { map: TX.rug() }),
    art: std('#ffffff', 0.9, { map: TX.artPrint() }),
    paper: std('#f6f1e7', 0.9),
    logs: std('#5a3c26', 0.95),
    cabinet: std('#4d6a56', 0.5),
    // emissive bits whose intensity follows time of day
    bulb: new MeshStandardMaterial({ color: '#fff6e8', emissive: '#ffcf8a', emissiveIntensity: 0.2, roughness: 0.3 }),
    shade: new MeshStandardMaterial({ color: '#f1e7d6', emissive: '#ffbf73', emissiveIntensity: 0.0, roughness: 0.9 }),
    flame: new MeshBasicMaterial({ color: '#ff9a45', transparent: true, opacity: 0.9 }),
    ember: new MeshStandardMaterial({ color: '#2a1408', emissive: '#ff5a1a', emissiveIntensity: 1.2 }),
    neon: new MeshBasicMaterial({ color: '#00D4FF', toneMapped: false }),
    neonPink: new MeshBasicMaterial({ color: '#FF2D95', toneMapped: false }),
  };
  M.grainTex = grain;
  return M;
}

export function applyFinish(mat, key, grainTex) {
  const f = FINISHES[key];
  mat.color.set(f.color);
  mat.roughness = f.roughness;
  mat.map = f.grain ? grainTex : null;
  mat.needsUpdate = true;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
export const tmpColor = new Color();
export { Group };
