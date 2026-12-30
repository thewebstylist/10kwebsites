(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  /* Header and phone menu */
  const bar = $('.bar'), burger = $('.burger'), menu = $('.menu'), main = $('main');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    menu.inert = !open;
    main.inert = open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', () => setMenu(false));

  /* Reveals, staggered top to bottom */
  const seen = new IntersectionObserver(list => {
    let n = 0;
    for (const e of list) if (e.isIntersecting) {
      e.target.style.setProperty('--d', n++ * 110);
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal],.split').forEach(el => seen.observe(el));

  /* The cut: a pile of panels clears away and one designed page is left */
  const cv = $('#cut'), cx = cv.getContext('2d'), now = $('.now');
  const pic = new Image(); pic.src = 'assets/detail.webp'; pic.onload = () => draw();
  let W = 0, H = 0, at = 0, want = 0, last = 0, raf = 0, near = false;

  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // Parts of the finished page. a = place in the pile, b = place on the page (x, y, w, h).
  const page = [
    { k: 'pic',  a: [.16, .30, .46, .30], b: [.09, .16, .82, .40] },
    { k: 'ink',  a: [.52, .12, .30, .02], b: [.09, .085, .15, .02] },
    { k: 'dim',  a: [.10, .20, .22, .012], b: [.56, .089, .07, .012] },
    { k: 'dim',  a: [.40, .66, .26, .012], b: [.66, .089, .07, .012] },
    { k: 'blue', a: [.68, .74, .20, .05], b: [.79, .075, .12, .04] },
    { k: 'ink',  a: [.12, .70, .50, .03], b: [.09, .625, .46, .036] },
    { k: 'ink',  a: [.34, .84, .44, .03], b: [.09, .685, .33, .036] },
    { k: 'dim',  a: [.20, .54, .40, .012], b: [.09, .765, .36, .012] },
    { k: 'dim',  a: [.50, .44, .36, .012], b: [.09, .793, .30, .012] },
    { k: 'blue', a: [.14, .10, .18, .06], b: [.09, .85, .17, .056] },
    { k: 'card', a: [.44, .08, .34, .26], b: [.60, .625, .145, .281], sx: .02 },
    { k: 'card', a: [.06, .48, .30, .30], b: [.765, .625, .145, .281], sx: .58 }
  ];
  const pile = Array.from({ length: 30 }, (_, i) => {
    const w = .16 + rnd() * .38, h = .07 + rnd() * .22;
    return { x: rnd() * (1 - w), y: rnd() * (1 - h), w, h, hot: i % 9 === 4, rows: 1 + (rnd() * 4 | 0), go: rnd(), side: rnd() < .5 ? -1 : 1 };
  });

  const box = (x, y, w, h, fill, line) => {
    if (w < .5 || h < .5) return;
    if (fill) { cx.fillStyle = fill; cx.fillRect(x, y, w, h); }
    if (line) { cx.strokeStyle = line; cx.lineWidth = 1; cx.strokeRect(Math.round(x) + .5, Math.round(y) + .5, Math.round(w), Math.round(h)); }
  };

  function draw() {
    if (!W) return;
    const p = at;
    cx.clearRect(0, 0, W, H);
    // page ground
    const g = ease(clamp((p - .25) / .6));
    cx.globalAlpha = g;
    box(W * .03, H * .025, W * .94 - 1, H * .95, '#0c1016', '#3a4550');
    // page parts travel from the pile to their place
    page.forEach((o, i) => {
      const t = ease(clamp((p - .12 - i * .018) / .62));
      const [x, y, w, h] = o.a.map((v, j) => (v + (o.b[j] - v) * t) * (j % 2 ? H : W));
      cx.globalAlpha = clamp(t * 1.6);
      if (o.k === 'pic') {
        box(x, y, w, h, '#10161d', t < 1 ? '#4a5662' : null);
        if (pic.complete && pic.naturalWidth && t > .3) {
          cx.globalAlpha = clamp((t - .3) / .7);
          const s = Math.max(w / pic.naturalWidth, h / pic.naturalHeight), sw = w / s, sh = h / s;
          cx.drawImage(pic, (pic.naturalWidth - sw) / 2, (pic.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
        }
      } else if (o.k === 'card') {
        box(x, y, w, h, '#151c24');
        if (pic.complete && pic.naturalWidth) {
          const ph = h * .7, sh = pic.naturalHeight * .8, sw = Math.min(pic.naturalWidth * .4, sh * w / ph);
          cx.drawImage(pic, o.sx * pic.naturalWidth, pic.naturalHeight * .1, sw, sw * ph / w, x, y, w, ph);
        }
        box(x + w * .12, y + h * .79, w * .7, h * .03, '#eef2f6');
        box(x + w * .12, y + h * .87, w * .46, h * .02, '#8793a0');
      }
      else box(x, y, w, h, o.k === 'ink' ? '#eef2f6' : o.k === 'blue' ? '#0096ff' : '#8793a0');
    });
    // everything that is not needed leaves
    pile.forEach(o => {
      const t = ease(clamp((p - o.go * .38) / .5));
      if (t >= 1) return;
      const x = (o.x + o.side * t * .22) * W, y = o.y * H, w = o.w * W, h = o.h * H;
      cx.globalAlpha = 1 - t;
      box(x, y, w - 1, h - 1, '#0b0f14e0', o.hot ? '#e80505' : '#4a5662');
      const top = Math.min(14, h * .22);
      box(x, y, w, o.hot ? 3 : top, o.hot ? '#e80505' : '#27303a');
      const gap = (h - top) / (o.rows + 1);
      for (let r = 1; r <= o.rows; r++) box(x + 10, y + top + gap * r - 2, (w - 20) * (r % 2 ? .82 : .54), 3, '#56626f');
    });
    cx.globalAlpha = 1;
  }

  const aim = () => {
    const v = innerHeight, wide = innerWidth >= 900;
    const r = (wide ? now : cv).getBoundingClientRect(), mid = r.top + r.height / 2;
    want = calm.matches ? 1 : clamp(wide ? (v * 1.12 - mid) / (v * .5) : (v * .74 - mid) / (v * .34));
  };
  const step = t => {
    const dt = Math.min(48, t - (last || t)); last = t;
    at += (want - at) * (1 - Math.exp(-dt / 170));
    if (Math.abs(want - at) < .001) at = want;
    draw();
    if (near && at !== want) raf = requestAnimationFrame(step); else { raf = 0; last = 0; }
  };
  const wake = () => { aim(); if (calm.matches) { at = want; draw(); } else if (near && !raf && at !== want) raf = requestAnimationFrame(step); };

  new ResizeObserver(() => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    aim(); draw();
  }).observe(cv);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }, { rootMargin: '120px' }).observe(cv);

  /* Scroll: header ground and a slow drift on the hero art */
  const art = $('.hero-art img'); let tick = 0;
  const onScroll = () => {
    if (tick) return;
    tick = requestAnimationFrame(() => {
      tick = 0;
      const y = scrollY, v = innerHeight;
      bar.classList.toggle('solid', y > 40);
      if (!calm.matches && y < v * 1.2) art.style.transform = `translate3d(0,${(y * .1).toFixed(1)}px,0) scale(${(1 + y / v * .05).toFixed(4)})`;
      wake();
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  calm.addEventListener('change', wake);
  onScroll();
})();
