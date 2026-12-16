/* =====================================================================
   Procedural textures & painted signs for the 3D space.
   Everything here is drawn in code at load time — no texture files to
   license or download. Colors are passed in from js/world.js.
   ===================================================================== */
import * as THREE from 'three';

let maxAniso = 4;
export function setMaxAnisotropy(n) { maxAniso = Math.min(8, n || 4); }

/* ---------- Seeded random so the room looks the same every visit ---------- */
let seed = 1337;
export function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

/* ---------- Tileable value noise (fbm) ---------- */
function lattice(n) { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rand(); return a; }
export function fbm(w, h, baseCells = 4, octaves = 4, persistence = 0.5) {
  const out = new Float32Array(w * h);
  let amp = 1, total = 0, cells = baseCells;
  for (let o = 0; o < octaves; o++) {
    const L = lattice(cells);
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * cells, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
      const r0 = (y0 % cells) * cells, r1 = ((y0 + 1) % cells) * cells;
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * cells, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
        const c0 = x0 % cells, c1 = (x0 + 1) % cells;
        const a = L[r0 + c0] + (L[r0 + c1] - L[r0 + c0]) * sx;
        const b = L[r1 + c0] + (L[r1 + c1] - L[r1 + c0]) * sx;
        out[y * w + x] += (a + (b - a) * sy) * amp;
      }
    }
    total += amp; amp *= persistence; cells *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function toTexture(canvas, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}
const hex = (c) => { const v = new THREE.Color(c); return [v.r * 255, v.g * 255, v.b * 255]; };

/* Paint pixels from a function (u,v,i) -> [r,g,b] */
function paint(w, h, fn) {
  const c = makeCanvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const p = fn(x / w, y / h, i);
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ---------- Black marble / stone with fine veins ---------- */
export function marble({ base = '#121110', vein = '#8c8076', copper = '#b9784a', size = 512, repeat = [1, 1] } = {}) {
  const n = fbm(size, size, 3, 5), n2 = fbm(size, size, 6, 3);
  const B = hex(base), V = hex(vein), C = hex(copper);
  const c = paint(size, size, (u, v, i) => {
    const t = Math.sin((u * 2 + v * 1) * Math.PI * 2 + n[i] * 9);
    const line = Math.pow(1 - Math.abs(t), 26);
    const t2 = Math.sin((u * 3 - v * 2) * Math.PI * 2 + n2[i] * 7);
    const line2 = Math.pow(1 - Math.abs(t2), 60) * 0.6;
    let col = mix(B, [B[0] * 1.6, B[1] * 1.6, B[2] * 1.6], n2[i] * 0.6);
    col = mix(col, V, Math.min(1, line * 0.55 + line2 * 0.5));
    col = mix(col, C, line2 * 0.35);
    return col;
  });
  return toTexture(c, { repeat });
}

/* ---------- Generic noisy surface (plaster, concrete, leather) ---------- */
export function surface({ a = '#2a2420', b = '#1a1614', cells = 4, size = 512, repeat = [1, 1], speck = 0 } = {}) {
  const n = fbm(size, size, cells, 5, 0.55);
  const A = hex(a), Bc = hex(b);
  const c = paint(size, size, (u, v, i) => {
    let col = mix(Bc, A, n[i]);
    if (speck && rand() < speck) col = mix(col, [230, 220, 210], 0.25);
    return col;
  });
  return toTexture(c, { repeat });
}

/* ---------- Wood planks (dark walnut floor / oak) ---------- */
export function planks({ dark = '#24170f', light = '#4a3020', size = 1024, rows = 8, repeat = [1, 1], gap = '#0b0704' } = {}) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  const grain = fbm(size, size, 4, 4);
  const D = hex(dark), L = hex(light);
  const rh = size / rows;
  g.fillStyle = gap; g.fillRect(0, 0, size, size);
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let r = 0; r < rows; r++) {
    let x = -Math.floor(rand() * size * 0.5);
    while (x < size) {
      const len = size * (0.35 + rand() * 0.4), tone = rand();
      for (let y = Math.floor(r * rh) + 1; y < Math.floor((r + 1) * rh) - 1; y++) {
        for (let xx = Math.max(0, Math.floor(x) + 1); xx < Math.min(size, Math.floor(x + len) - 1); xx++) {
          const i = y * size + xx;
          const gr = grain[(y * 7 % size) * size + xx] * 0.6 + Math.sin(xx * 0.05 + grain[i] * 10) * 0.08;
          const col = mix(D, L, Math.min(1, Math.max(0, tone * 0.55 + gr * 0.6)));
          d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2];
        }
      }
      x += len;
    }
  }
  g.putImageData(img, 0, 0);
  return toTexture(c, { repeat });
}

/* ---------- Tiles (kitchen floor, subway backsplash, pavers) ---------- */
export function tiles({ cols = 4, rows = 4, a = '#1d1b1a', b = '#151312', grout = '#080707', groutPx = 4, size = 512, offsetRows = false, repeat = [1, 1], gloss = false } = {}) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  const n = fbm(size, size, 8, 3);
  g.fillStyle = grout; g.fillRect(0, 0, size, size);
  const tw = size / cols, th = size / rows;
  for (let r = 0; r < rows; r++) for (let k = -1; k < cols + 1; k++) {
    const ox = offsetRows && r % 2 ? tw / 2 : 0;
    const x = k * tw + ox, y = r * th;
    const t = rand();
    const A = hex(a), B = hex(b), col = mix(B, A, t);
    g.fillStyle = `rgb(${col.map(Math.round).join(',')})`;
    g.fillRect(x + groutPx / 2, y + groutPx / 2, tw - groutPx, th - groutPx);
    if (gloss) {
      const grd = g.createLinearGradient(x, y, x, y + th);
      grd.addColorStop(0, 'rgba(255,255,255,0.10)'); grd.addColorStop(0.4, 'rgba(255,255,255,0)');
      g.fillStyle = grd; g.fillRect(x + groutPx / 2, y + groutPx / 2, tw - groutPx, th - groutPx);
    }
  }
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < n.length; i++) { const f = 0.85 + n[i] * 0.3; d[i * 4] *= f; d[i * 4 + 1] *= f; d[i * 4 + 2] *= f; }
  g.putImageData(img, 0, 0);
  return toTexture(c, { repeat });
}

/* ---------- Vertical slats (feature wall) ---------- */
export function slats({ a = '#2b1c12', b = '#1a110b', gap = '#050302', count = 16, size = 512, repeat = [1, 1] } = {}) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  g.fillStyle = gap; g.fillRect(0, 0, size, size);
  const w = size / count, n = fbm(size, size, 4, 3);
  const A = hex(a), B = hex(b);
  const img = g.getImageData(0, 0, size, size), d = img.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const k = x % w; if (k < 3) continue;
    const i = y * size + x, slat = Math.floor(x / w);
    const col = mix(B, A, 0.3 + 0.5 * n[(y * size + ((x * 3 + slat * 40) % size))] + (k < 6 ? 0.15 : 0));
    d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2];
  }
  g.putImageData(img, 0, 0);
  return toTexture(c, { repeat });
}

/* ---------- Soft round contact shadow ---------- */
export function blobShadow() {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, 'rgba(0,0,0,0.75)'); grd.addColorStop(0.55, 'rgba(0,0,0,0.35)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- Brand emblem drawn on a 2D canvas (mirrors the SVG logo) ---------- */
const FLAME = new Path2D('M100 40 C 114 56 121 70 113 86 C 108 96 96 99 91 92 C 85 84 90 75 95 68 C 94 79 98 83 102 81 C 109 77 108 63 100 40 Z');
const BLADE = new Path2D('M82 115 L150 115 Q157 117 153 121 Q122 127 82 125 Z');
function drawTools(g, color) {
  g.fillStyle = color; g.strokeStyle = color;
  g.fill(FLAME);
  g.save(); g.translate(100, 120); g.rotate(-40 * Math.PI / 180); g.translate(-100, -120);
  roundRect(g, 44, 116, 34, 8, 3); g.fill(); roundRect(g, 78, 114.5, 4, 11, 1); g.fill();
  g.lineWidth = 2.2; g.stroke(BLADE); g.restore();
  g.save(); g.translate(100, 120); g.rotate(220 * Math.PI / 180); g.translate(-100, -120);
  roundRect(g, 44, 117, 38, 6, 3); g.fill();
  g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(114, 120, 32, 13, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(114, 120, 32, 7, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(82, 120); g.lineTo(146, 120); g.stroke();
  g.restore();
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
function arcText(g, text, cx, cy, r, centerAngle, top, font, spacing) {
  g.font = font; g.textAlign = 'center'; g.textBaseline = top ? 'alphabetic' : 'top';
  const widths = [...text].map((ch) => g.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0) - spacing;
  let a = centerAngle + (top ? -1 : 1) * (total / 2) / r;
  [...text].forEach((ch, i) => {
    const w = widths[i];
    const mid = a + (top ? 1 : -1) * ((w - spacing) / 2) / r;
    g.save(); g.translate(cx + Math.cos(mid) * r, cy + Math.sin(mid) * r);
    g.rotate(mid + (top ? Math.PI / 2 : -Math.PI / 2)); g.fillText(ch, 0, 0); g.restore();
    a += (top ? 1 : -1) * w / r;
  });
}
export function drawEmblem(g, x, y, size, color) {
  g.save(); g.translate(x, y); g.scale(size / 200, size / 200);
  g.strokeStyle = color; g.fillStyle = color;
  g.lineWidth = 2.4; g.beginPath(); g.arc(100, 100, 97, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 1.2; g.beginPath(); g.arc(100, 100, 68, 0, Math.PI * 2); g.stroke();
  arcText(g, 'YES CHEF STERLING!', 100, 100, 78, -Math.PI / 2, true, '600 17px "Cormorant Garamond", Georgia, serif', 2.2);
  arcText(g, '· PASADENA ·', 100, 100, 80, Math.PI / 2, false, '500 9px Inter, Arial, sans-serif', 4);
  g.save(); g.translate(28, 26); g.scale(0.72, 0.72); drawTools(g, color); g.restore();
  g.restore();
}
export function drawMark(g, x, y, size, color) {
  g.save(); g.translate(x, y); g.scale(size / 200, size / 200); g.strokeStyle = color; g.fillStyle = color;
  g.lineWidth = 7; g.beginPath(); g.arc(100, 100, 94, 0, Math.PI * 2); g.stroke();
  g.save(); g.translate(6, 2); g.scale(0.94, 0.94); drawTools(g, color); g.restore();
  g.restore();
}

/* ---------- Painted signs ---------- */
export function signTexture(w, h, draw) {
  const c = makeCanvas(w, h), g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t;
}

export function chalkboard(w, h, title, lines, { foot = '', accent = '#e6a46e' } = {}) {
  return signTexture(w, h, (g) => {
    const n = fbm(256, 256, 4, 3);
    const tmp = paint(256, 256, (u, v, i) => mix([18, 20, 19], [34, 36, 34], n[i]));
    g.drawImage(tmp, 0, 0, w, h);
    g.strokeStyle = '#6b4a30'; g.lineWidth = w * 0.025; g.strokeRect(0, 0, w, h);
    g.fillStyle = accent; g.textAlign = 'center';
    g.font = `600 ${h * 0.11}px "Cormorant Garamond", Georgia, serif`;
    g.fillText(title, w / 2, h * 0.17);
    g.fillStyle = 'rgba(240,232,220,0.92)';
    const lh = (h * 0.68) / Math.max(lines.length, 4);
    lines.forEach((ln, i) => {
      const yy = h * 0.3 + i * lh;
      g.textAlign = 'left'; g.font = `500 ${lh * 0.5}px Inter, Arial, sans-serif`;
      g.fillText(ln[0], w * 0.08, yy);
      if (ln[1]) { g.textAlign = 'right'; g.fillStyle = accent; g.fillText(ln[1], w * 0.92, yy); g.fillStyle = 'rgba(240,232,220,0.92)'; }
    });
    if (foot) { g.textAlign = 'center'; g.font = `600 ${h * 0.045}px Inter, Arial, sans-serif`; g.fillStyle = '#e9c9a5'; g.fillText(foot, w / 2, h * 0.95); }
  });
}
