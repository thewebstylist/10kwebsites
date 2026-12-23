// The film. One timeline, 12 units, one unit per viewport of scroll.
import gsap from 'gsap';

export const LENGTH = 12;
// Where a chapter link should land: the frame that shows the chapter at its best.
export const MARKS = { approach: 0, form: 2.0, anatomy: 5.6, totality: 8.5, finish: 10.0, own: 12 };
export const SPANS = [['approach', 0], ['form', 1.35], ['anatomy', 4.3], ['totality', 7.05], ['finish', 9.2], ['own', 11.05]];

export const PARTS = [
  ['cushion', 'Cushion', 'Lambskin over slow foam, stitched with no visible seam where it meets your skin.'],
  ['shell', 'Shell', 'One block of aluminium, milled to 1.1 mm at its thinnest. The fork, dial and hinge all mount here.'],
  ['dome', 'Diaphragm', 'A 40 mm gold coated dome with nine ripples, so it moves like a piston and never like a drum skin.'],
  ['coil', 'Voice coil', 'Fourteen turns of copper ribbon, wound edge on and lighter than a grain of rice.'],
  ['magnet', 'Motor', 'A neodymium ring in a steel basket. It keeps the coil in an even field for its whole travel.'],
  ['cell', 'Battery', 'A ring shaped cell, because the air behind the driver matters more than a bigger battery.'],
  ['board', 'Processor', 'Reads eight microphones 48,000 times a second and writes the opposite wave.'],
  ['halo', 'Halo', 'Sixty amber diodes behind one light guide. The only display you need.'],
  ['cap', 'Cap', 'Spun on a lathe, dished by two millimetres. Tap it, turn it, or cover it with your palm to talk.'],
];

export function initialState(m) {
  return {
    x: 0, y: m ? (innerHeight < 690 ? 0.3 : -0.12) : -0.12, s: m ? (innerHeight < 690 ? 0.52 : 0.62) : 1.18, rx: 0.1, ry: -0.5, rz: 0,
    explode: 0, env: 0.62, envR: 0.5, key: 1.1, rim: 5.2, amb: 0, ar: 1, ag: 1, ab: 1,
    halo: 1, arc: 1, corona: 0, diamond: 0, crescent: 0, free: 0, sunX: 0, sunY: 0, sunR: 0.5,
    shadow: 0, float: 1, tilt: 1, intro: 0, spin: 0, part: 0, labels: 0, level: 0,
  };
}

const TAU = Math.PI * 2;

export function buildStory(S, m, $, geo) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const pose = (at, dur, vals, ease = 'power2.inOut') => tl.to(S, { ...vals, duration: dur, ease }, at);
  const sky = (name, at, dur = 0.75, from = '50% 50%') =>
    tl.fromTo(`[data-sky=${name}]`, { clipPath: `circle(0vmax at ${from})` }, { clipPath: `circle(${from === '50% 50%' ? 76 : 120}vmax at ${from})`, duration: dur, ease: 'power2.in' }, at);
  const ink = (at, c, bg) => tl.set(document.documentElement, { '--fg': c, '--bg-now': bg }, at);
  const show = (sel, a, b) => { tl.set(sel, { visibility: 'inherit' }, a); if (b) tl.set(sel, { visibility: 'hidden' }, b); };
  // Everything enters from one side, drifts, and leaves by the other: a transit.
  const cross = (el, a, b, { by = 14, drift = 1.4, fade = 0.32 } = {}) => {
    tl.fromTo(el, { x: `${by}vw`, autoAlpha: 0 }, { x: `${drift}vw`, autoAlpha: 1, duration: fade, ease: 'power3.out' }, a);
    if (b) {
      tl.to(el, { x: `${-drift}vw`, duration: b - a - fade * 2 }, a + fade);
      tl.to(el, { x: `${-by}vw`, autoAlpha: 0, duration: fade, ease: 'power3.in' }, b - fade);
    }
  };
  const acts = ['approach', 'form', 'anatomy', 'totality', 'finish', 'own'];
  const windows = { approach: [0, 1.4], form: [1.2, 4.6], anatomy: [4.3, 7.3], totality: [6.9, 9.3], finish: [9.0, 11.2], own: [11, null] };
  gsap.set(acts.map((a) => `#${a} .back, #${a} .front`).join(','), { visibility: 'hidden' });
  gsap.set('#approach .back, #approach .front', { visibility: 'inherit' });
  for (const a of acts) { const [s, e] = windows[a]; const t = `#${a} .back, #${a} .front`; if (a === 'approach') tl.set(t, { visibility: 'hidden' }, e); else show(t, s, e); }

  /* 0  Approach */
  const [h1, h2, h3] = $('.hero span');
  if (h1) tl.to(h1, { x: '-34vw', duration: 1.15, ease: 'power2.in' }, 0.1);
  if (h2) tl.to(h2, { y: '-70vh', duration: 1.15, ease: 'power2.in' }, 0.1);
  if (h3) tl.to(h3, { x: '40vw', duration: 1.15, ease: 'power2.in' }, 0.1);
  tl.to('#approach .front > *', { x: '-10vw', autoAlpha: 0, duration: 0.5, ease: 'power2.in', stagger: 0.06 }, 0.06);
  pose(0, 1.35, { ry: -1.2, rx: 0.02, s: m ? 0.72 : 1.3, y: m ? 0.3 : 0.1, rim: 6.5 });

  /* 1  Form: a full turn in sunlight */
  sky('form', 0.72);
  ink(1.28, 'var(--on-sun, #14110f)', 'var(--sun)');
  pose(0.85, 0.65, { amb: 1.5, ar: 1, ag: 0.72, ab: 0.34, env: 0.95, key: 3, rim: 2.6, shadow: m ? 0 : 0.5 });
  // Profile
  $('.word').forEach((el, i) => {
    const a = 1.3 + i * 0.98, b = a + 0.97, far = m ? '135vw' : '100vw';
    tl.fromTo(el, { x: far }, { x: m ? '3vw' : '5vw', duration: 0.42, ease: 'power3.out' }, a);
    tl.to(el, { x: m ? '-3vw' : '-5vw', duration: b - a - 0.76 }, a + 0.42);
    tl.to(el, { x: `-${far}`, duration: 0.34, ease: 'power3.in' }, b - 0.34);
    cross($(`[data-beat="${i}"]`), a + 0.14, b - 0.02, { by: 8, drift: 0.6, fade: 0.24 });
  });
  pose(1.35, 0.75, { ry: -1.42, y: m ? 0.35 : 0.05 }, 'none');
  // Back, seen from below
  pose(2.1, 0.55, { ry: -Math.PI - 0.55, rx: -0.3, rz: m ? 0 : -0.08, s: m ? 0.7 : 1.22, x: m ? 0 : -0.7 });
  pose(2.65, 0.45, { ry: -Math.PI - 0.85 }, 'none');
  // Close on the halo
  pose(3.1, 0.55, { ry: -TAU - 1.0, rx: 0.06, rz: 0, s: m ? 1.12 : 2.0, x: m ? -0.35 : 0.75, y: m ? 1.0 : 1.75, shadow: 0, amb: 1.1, env: 0.8 });
  pose(3.55, 0.42, { arc: 0.22, ry: -TAU - 1.12 }, 'power1.inOut');

  /* 2  Anatomy */
  const wide = Math.min(1, innerWidth / innerHeight / 1.68); // the spread needs room on squarer screens
  sky('anatomy', 3.98);
  ink(4.5, 'var(--on-day, #14110f)', 'var(--day)');
  const open = m
    ? { rz: Math.PI / 2, ry: -TAU - 0.42, rx: 0.0, s: 0.47, x: -0.62, y: -1.44 }
    : { rz: 0, ry: -TAU - 0.42, rx: 0.1, s: 0.96 * wide, x: -2.5 * wide, y: 0.42 };
  pose(4.0, 0.95, { ...open, arc: 1, env: 1.0, key: 3.4, rim: 2.4, amb: 1.2, ar: 0.92, ag: 0.97, ab: 1, tilt: 0.45, float: 0.4 });
  pose(4.55, 0.85, { explode: 1 }, 'power2.inOut');
  cross('#h-anatomy', 4.6, 6.75, { by: 12, drift: 0.8 });
  pose(5.05, 0.35, { labels: 1 }, 'power1.out');
  tl.fromTo('.part-note', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 5.15);
  tl.fromTo(S, { part: 0 }, { part: 8.99, duration: 1.4 }, 5.2);
  tl.to('.part-note', { autoAlpha: 0, duration: 0.15 }, 6.5);
  pose(6.45, 0.2, { labels: 0 }, 'power1.in');
  pose(6.55, 0.7, { explode: 0 }, 'power3.inOut');

  /* 3  Totality: the cup turns face on and puts out the light */
  const full = m ? 0.95 : 1.62;
  pose(6.75, 0.95, { ry: -TAU - Math.PI / 2, rx: 0, rz: 0, x: 0, y: (m ? 1.12 : 1.12) * full + (m ? 0.35 : 0), s: full, tilt: 0.12, float: 0 });
  sky('totality', 6.95, 0.7, m ? '50% 45%' : '50% 50%');
  ink(7.5, 'var(--bone)', '#030303');
  pose(7.0, 0.65, { env: 0.02, key: 0, amb: 0, rim: 0.05, halo: 0.0, level: 1 });
  cross('.hush-a', 7.5, 7.92, { by: 6, drift: 0.4, fade: 0.14 });
  cross('.hush-b', 7.8, 8.18, { by: 6, drift: 0.4, fade: 0.14 });
  pose(7.85, 0.5, { corona: 1.25 }, 'power2.in');
  cross('.hush-c', 8.14, 9.0, { by: 7, drift: 0.5, fade: 0.2 });
  cross('.hush-d', 8.22, 8.98, { by: 7, drift: 0.5, fade: 0.2 });
  pose(8.3, 0.5, { corona: 1.5 }, 'none');
  pose(8.72, 0.42, { diamond: 1.5 }, 'power3.in');

  /* 4  Finish: the light comes back */
  sky('finish', 8.98, 0.62, m ? '60% 30%' : '50% 20%');
  pose(9.02, 0.3, { corona: 0 }, 'none'); pose(9.1, 0.22, { diamond: 0 }, 'none');
  tl.set(document.documentElement, { '--fg': 'var(--finish-ink, #14110f)', '--bg-now': 'var(--tone, #97a3a6)' }, 9.36);
  pose(9.05, 0.85, { ry: -TAU - 0.62, rx: 0.1, x: 0, y: m ? 0.05 : 0.06, s: m ? 0.64 : 1.1, env: 1.05, key: 3.4, rim: 2.6, amb: 1.0, ar: 1, ag: 1, ab: 1, halo: 1, shadow: m ? 0 : 0.42, tilt: 1, float: 1 });
  tl.fromTo('.finish-name', { x: '100vw' }, { x: 0, duration: 0.5, ease: 'power3.out' }, 9.35);
  tl.to('.finish-name', { x: '-110vw', duration: 0.45, ease: 'power3.in' }, 10.68);
  tl.fromTo('#finish .front > *', { x: '8vw', autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out', stagger: 0.05 }, 9.45);
  tl.to('#finish .front > *', { x: '-8vw', autoAlpha: 0, duration: 0.25, ease: 'power3.in' }, 10.68);

  /* 5  Own it: a sun about to emerge */
  sky('own', 10.6, 0.65);
  ink(11.12, 'var(--bone)', 'var(--night)');
  pose(10.6, 1.1, { ry: -TAU * 2 - 0.36, rx: -0.12, s: geo.s, x: m ? 0 : 1.1, y: geo.y, env: 0.75, key: 1.8, rim: 7, amb: 0.12, ar: 1, ag: 0.6, ab: 0.3, shadow: 0 });
  tl.set(S, { free: 1, crescent: 1, sunX: m ? 0 : 0.17, sunY: geo.sunY, sunR: geo.sunR }, 10.5);
  pose(11.05, 0.7, { corona: 1.05 }, 'power2.out');
  tl.fromTo('.final', { x: '70vw', autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 11.05);
  tl.fromTo('.offer > *', { x: '9vw', autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out', stagger: 0.05 }, 11.2);
  tl.fromTo('.colophon', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 11.6);
  tl.to({}, { duration: 0.001 }, LENGTH - 0.001);
  return tl;
}
