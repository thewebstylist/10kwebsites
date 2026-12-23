// Procedural surface detail, drawn once at start up.
import * as THREE from 'three';

// Small seeded generator so every visitor sees the same grain.
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

function canvas(size) { const c = document.createElement('canvas'); c.width = c.height = size; return [c, c.getContext('2d')]; }

function wrap(tex, u, v) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(u, v); tex.anisotropy = 8; return tex; }

function normalsFrom(height, size, strength) {
  const data = new Uint8Array(size * size * 4);
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    data[i] = (dx / l * 0.5 + 0.5) * 255; data[i + 1] = (dy / l * 0.5 + 0.5) * 255; data[i + 2] = (1 / l * 0.5 + 0.5) * 255; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

// Tiling Voronoi cells read as fine lambskin grain.
export function leatherNormal() {
  const size = 512, cells = 44, r = rng(77), h = new Float32Array(size * size);
  const px = [], py = [];
  for (let i = 0; i < cells * cells; i++) { px.push(r()); py.push(r()); }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * cells, v = (y / size) * cells, cx = Math.floor(u), cy = Math.floor(v);
    let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = ((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells);
      const d = Math.hypot(cx + i + px[k] - u, cy + j + py[k] - v);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    h[y * size + x] = Math.min(1, (b - a) * 2.4);
  }
  const t = normalsFrom(h, size, 1.5);
  return wrap(t, 1, 1);
}

export function weaveNormal() {
  const size = 256, h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x / size) * 40, v = (y / size) * 40;
    const over = (Math.floor(u) + Math.floor(v)) % 2;
    h[y * size + x] = over ? Math.sin((u % 1) * Math.PI) : Math.sin((v % 1) * Math.PI);
  }
  return wrap(normalsFrom(h, size, 1.6), 1, 1);
}

// Concentric lathe marks: noise that only varies along the profile.
export function spunRoughness() {
  const [c, x] = canvas(512), r = rng(9);
  for (let y = 0; y < 512; y++) { const g = 190 + r() * 45; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(0, y, 512, 1); }
  return wrap(new THREE.CanvasTexture(c), 1, 3);
}

export function boardTexture() {
  const S = 1024, [c, x] = canvas(S), r = rng(4242);
  x.fillStyle = '#0d1a17'; x.fillRect(0, 0, S, S);
  x.lineCap = 'round'; x.lineJoin = 'round';
  // Traces step on a 45 degree grid like a real routed board
  for (let i = 0; i < 170; i++) {
    let px = Math.round(r() * 64) * 16, py = Math.round(r() * 64) * 16, d = Math.floor(r() * 8);
    x.strokeStyle = r() > 0.35 ? '#2a4f43' : '#b98a3c'; x.lineWidth = r() > 0.8 ? 6 : 3;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 6; k++) { const n = (2 + Math.floor(r() * 5)) * 16; px += Math.round(Math.cos(d * Math.PI / 4)) * n; py += Math.round(Math.sin(d * Math.PI / 4)) * n; x.lineTo(px, py); if (r() > 0.45) d += r() > 0.5 ? 1 : -1; }
    x.stroke();
    x.fillStyle = '#d9a951'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill();
    x.fillStyle = '#0d1a17'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
  }
  x.strokeStyle = '#d9a951'; x.lineWidth = 12; x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 26, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Sunflower spaced holes
export function perforation() {
  const S = 1024, [c, x] = canvas(S);
  x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.fillStyle = '#000';
  for (let i = 8; i < 620; i++) { const a = i * 2.39996, d = Math.sqrt(i / 620) * S * 0.47; x.beginPath(); x.arc(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 7.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

// Wordmark set around the rim of the cap
export function engraving() {
  const S = 2048, [c, x] = canvas(S);
  x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '500 74px "Jost Variable", Futura, sans-serif';
  const ring = (text, centre, step, flip) => [...text].forEach((ch, i) => {
    const a = centre + (i - (text.length - 1) / 2) * step * (flip ? -1 : 1);
    x.save(); x.translate(S / 2, S / 2); x.rotate(a); x.translate(0, -S * 0.425); if (flip) x.rotate(Math.PI); x.fillText(ch, 0, 0); x.restore();
  });
  // The WordPress theme can set the name.
  const name = (JSON.parse(document.querySelector('#solenne-config')?.textContent || '{}').engraving ?? 'SOLENNE').toUpperCase();
  ring(name, 0, 0.125, false);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; return t;
}
