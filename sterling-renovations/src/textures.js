// Procedural canvas textures. Everything is drawn in code: no image downloads.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

const cache = new Map();

// Small seeded RNG so textures look identical on every visit.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(key, w, h, draw, { repeat = [1, 1], srgb = true, aniso = 8 } = {}) {
  const k = key + repeat.join('x');
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  cache.set(k, t);
  return t;
}

const hex = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;

function grainLines(g, x, y, w, h, r, base, strength = 0.12, count = 26) {
  for (let i = 0; i < count; i++) {
    const yy = y + r() * h;
    g.strokeStyle = `rgba(${base},${(r() * strength).toFixed(3)})`;
    g.lineWidth = 0.6 + r() * 1.6;
    g.beginPath();
    g.moveTo(x, yy);
    const amp = 1 + r() * 3;
    for (let xx = x; xx <= x + w; xx += 16) g.lineTo(xx, yy + Math.sin(xx * 0.02 + i) * amp);
    g.stroke();
  }
}

// Wide white-oak floor planks.
export function floorPlanks(repeat = [2, 2]) {
  return make('planks', 1024, 1024, (g, w, h) => {
    const r = rng(7);
    const rows = 8, ph = h / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 400;
      while (x < w) {
        const len = 380 + r() * 420;
        const t = 0.9 + r() * 0.2;
        g.fillStyle = hex(196 * t, 150 * t, 104 * t);
        g.fillRect(x, i * ph, len, ph);
        grainLines(g, x, i * ph, len, ph, r, '90,55,25', 0.16, 18);
        g.fillStyle = 'rgba(60,35,15,.55)';
        g.fillRect(x, i * ph, 2, ph);
        x += len;
      }
      g.fillStyle = 'rgba(55,32,14,.6)';
      g.fillRect(0, i * ph, w, 2);
    }
  }, { repeat });
}

// Fine vertical wood grain, tinted at runtime through material.color.
export function woodGrain(repeat = [1, 1]) {
  return make('grain', 512, 512, (g, w, h) => {
    const r = rng(11);
    g.fillStyle = '#d8d8d8';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.translate(-h / 2, -w / 2);
    grainLines(g, 0, 0, h, w, r, '40,40,40', 0.22, 70);
    g.restore();
  }, { repeat });
}

// White marble with soft grey veins.
export function marble(repeat = [1, 1], seed = 3) {
  return make('marble' + seed, 1024, 1024, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#f1efea';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      let x = r() * w, y = 0;
      const drift = (r() - 0.5) * 3;
      g.beginPath(); g.moveTo(x, y);
      while (y < h) { y += 12; x += drift + (r() - 0.5) * 18; g.lineTo(x, y); }
      g.strokeStyle = `rgba(120,118,115,${0.08 + r() * 0.22})`;
      g.lineWidth = 0.6 + r() * 2.6;
      g.filter = 'blur(0.6px)';
      g.stroke();
    }
    g.filter = 'none';
  }, { repeat });
}

// Whitewashed stacked stone for the fireplace.
export function stone(repeat = [1, 1]) {
  return make('stone', 1024, 1024, (g, w, h) => {
    const r = rng(21);
    g.fillStyle = '#9d968c';
    g.fillRect(0, 0, w, h);
    const rowH = 64;
    for (let y = 0; y < h; y += rowH) {
      let x = -r() * 120;
      while (x < w) {
        const bw = 90 + r() * 120;
        const t = 0.86 + r() * 0.16;
        g.fillStyle = hex(236 * t, 229 * t, 216 * t);
        const pad = 4;
        g.beginPath();
        g.roundRect(x + pad, y + pad, bw - pad * 2, rowH - pad * 2, 10);
        g.fill();
        g.fillStyle = `rgba(150,130,110,${r() * 0.15})`;
        g.fillRect(x + pad, y + rowH * 0.55, bw - pad * 2, rowH * 0.3);
        x += bw;
      }
    }
  }, { repeat });
}

// Handmade cream tile for the backsplash.
export function zellige(repeat = [1, 1], tint = [238, 230, 214]) {
  return make('zellige' + tint.join(), 512, 512, (g, w, h) => {
    const r = rng(5);
    const s = 64;
    g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      const t = 0.92 + r() * 0.1;
      g.fillStyle = hex(tint[0] * t, tint[1] * t, tint[2] * t);
      g.fillRect(x + 2, y + 2, s - 4, s - 4);
    }
  }, { repeat });
}

// Brick-pattern subway tile.
export function subway(repeat = [1, 1]) {
  return make('subway', 512, 512, (g, w, h) => {
    const r = rng(8);
    g.fillStyle = '#c9ccce'; g.fillRect(0, 0, w, h);
    const tw = 128, th = 64;
    for (let row = 0, y = 0; y < h; y += th, row++) {
      for (let x = row % 2 ? -tw / 2 : 0; x < w; x += tw) {
        const t = 0.96 + r() * 0.04;
        g.fillStyle = hex(246 * t, 247 * t, 247 * t);
        g.fillRect(x + 3, y + 3, tw - 6, th - 6);
      }
    }
  }, { repeat });
}

// Large-format porcelain slabs.
export function porcelain(repeat = [1, 1], base = [214, 205, 192]) {
  return make('porc' + base.join(), 512, 512, (g, w, h) => {
    const r = rng(13);
    g.fillStyle = hex(base[0] * 0.82, base[1] * 0.82, base[2] * 0.82); g.fillRect(0, 0, w, h);
    const tw = 256, th = 512;
    for (let x = 0; x < w; x += tw) {
      const t = 0.97 + r() * 0.05;
      const grd = g.createLinearGradient(x, 0, x + tw, th);
      grd.addColorStop(0, hex(base[0] * t, base[1] * t, base[2] * t));
      grd.addColorStop(1, hex(base[0] * t * 0.96, base[1] * t * 0.96, base[2] * t * 0.96));
      g.fillStyle = grd;
      g.fillRect(x + 2, 2, tw - 4, th - 4);
    }
  }, { repeat });
}

// Hexagon marble mosaic.
export function hexTile(repeat = [1, 1]) {
  return make('hex', 512, 512, (g, w, h) => {
    const r = rng(17);
    g.fillStyle = '#8f8b86'; g.fillRect(0, 0, w, h);
    const s = 22, hw = Math.sqrt(3) * s;
    for (let row = 0, y = 0; y < h + s; y += s * 1.5, row++) {
      for (let x = row % 2 ? hw / 2 : 0; x < w + hw; x += hw) {
        const t = 0.9 + r() * 0.12;
        g.fillStyle = r() < 0.08 ? hex(70, 70, 72) : hex(240 * t, 238 * t, 234 * t);
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i + Math.PI / 6;
          g.lineTo(x + Math.cos(a) * (s - 1.5), y + Math.sin(a) * (s - 1.5));
        }
        g.fill();
      }
    }
  }, { repeat });
}

// Woven wool rug with a border.
export function rug() {
  return make('rug', 1024, 768, (g, w, h) => {
    const r = rng(31);
    g.fillStyle = '#e9e1d2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(150,130,105,${r() * 0.12})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
    g.strokeStyle = '#7e6a55'; g.lineWidth = 10;
    g.strokeRect(40, 40, w - 80, h - 80);
    g.strokeStyle = '#b79c7e'; g.lineWidth = 4;
    g.strokeRect(70, 70, w - 140, h - 140);
    g.fillStyle = '#7e6a55';
    for (let x = 100; x < w - 100; x += 60) {
      g.save(); g.translate(x, 55); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore();
      g.save(); g.translate(x, h - 55); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore();
    }
  });
}

// The art print above the mantel: mountains under a neon-pink sun (a quiet brand nod).
export function artPrint() {
  return make('art', 640, 480, (g, w, h) => {
    g.fillStyle = '#efe7da'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff5aa8';
    g.beginPath(); g.arc(w * 0.62, h * 0.36, 62, 0, Math.PI * 2); g.fill();
    const layers = [['#8fa39a', 0.62], ['#5d766c', 0.72], ['#3e5249', 0.84]];
    const r = rng(4);
    for (const [col, base] of layers) {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) g.lineTo(x, h * base - Math.sin(x * 0.011 + r() * 2) * 40 - r() * 26);
      g.lineTo(w, h); g.fill();
    }
  });
}

// Panoramic foothills view seen through the windows.
export function landscape() {
  return make('land', 2048, 512, (g, w, h) => {
    const r = rng(9);
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#7fb2dc'); sky.addColorStop(1, '#e8eef0');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const ridge = (col, base, amp, freq, seed) => {
      const rr = rng(seed);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y = h * base - (Math.sin(x * freq) + Math.sin(x * freq * 2.3 + 1.7) * 0.5) * amp - rr() * 6;
        g.lineTo(x, y);
      }
      g.lineTo(w, h); g.fill();
    };
    ridge('#a9bccb', 0.5, 40, 0.006, 1);
    ridge('#8197a6', 0.56, 34, 0.009, 2);
    ridge('#5f7a6a', 0.63, 22, 0.014, 3);
    // pines
    for (let i = 0; i < 260; i++) {
      const x = r() * w, y = h * (0.62 + r() * 0.08), s = 10 + r() * 18;
      g.fillStyle = r() < 0.5 ? '#2f4a3a' : '#3c5a45';
      g.beginPath(); g.moveTo(x, y - s * 2.2); g.lineTo(x - s * 0.6, y); g.lineTo(x + s * 0.6, y); g.fill();
    }
    const field = g.createLinearGradient(0, h * 0.66, 0, h);
    field.addColorStop(0, '#9aa86a'); field.addColorStop(1, '#6f7d48');
    g.fillStyle = field; g.fillRect(0, h * 0.68, w, h);
  }, { repeat: [1, 1] });
}

// Soft radial shadow used under the model.
export function softShadow() {
  return make('shadow', 256, 256, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(0,0,0,.75)');
    grd.addColorStop(0.55, 'rgba(0,0,0,.35)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  }, { srgb: false });
}

// Fabric / boucle noise.
export function fabric(repeat = [2, 2]) {
  return make('fabric', 256, 256, (g, w, h) => {
    const r = rng(41);
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const v = 200 + r() * 55;
      g.fillStyle = hex(v, v, v);
      g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 1.4, 0, 7); g.fill();
    }
  }, { repeat });
}
