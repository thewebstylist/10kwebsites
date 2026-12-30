/* The Web Stylist. One clock, no libraries. */
(function () {
	'use strict';
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
	var mix = function (a, b, t) { return a + (b - a) * t; };
	var tasks = [];           // each: function (now, dt, scrollY, scrollVelocity)
	var vh = innerHeight, vw = innerWidth;
	var onsize = [];
	addEventListener('resize', function () { vh = innerHeight; vw = innerWidth; onsize.forEach(function (f) { f(); }); });

	/* visibility, shared by everything that only works on screen */
	function watch(el, margin) {
		var s = { on: false };
		new IntersectionObserver(function (e) { s.on = e[e.length - 1].isIntersecting; if (s.fn) s.fn(s.on); }, { rootMargin: margin || '80px' }).observe(el);
		return s;
	}

	/* header */
	var top = $('[data-top]'), lastY = scrollY;
	function head(y) {
		top.classList.toggle('solid', y > (vw > 940 ? 70 : 40));
		if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 240); lastY = y; }
	}
	top.addEventListener('focusin', function () { top.classList.remove('away'); });

	/* tape: pulled by the scroll, creeping when idle */
	var tape = $('[data-tape]'), tapeW = 0;
	var sizeTape = function () { tapeW = tape.firstElementChild.offsetWidth; };
	sizeTape(); onsize.push(sizeTape);
	if (!calm) tasks.push(function (now, dt, y) {
		tape.style.transform = 'translate3d(' + -((y * 0.45 + now * 0.012) % tapeW).toFixed(2) + 'px,0,0)';
	});

	/* slide-out menu */
	var menu = $('[data-menu]');
	function shut() {
		if (!menu.open) return;
		menu.classList.add('shut');
		setTimeout(function () { menu.close(); menu.classList.remove('shut'); }, calm ? 0 : 380);
	}
	$('[data-open]').addEventListener('click', function () { menu.showModal(); document.documentElement.style.overflow = 'hidden'; });
	menu.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
	menu.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
	$('[data-close]').addEventListener('click', shut);
	menu.addEventListener('click', function (e) { if (e.target === menu || e.target.closest('a')) shut(); });
	var mx = null;
	menu.addEventListener('touchstart', function (e) { mx = e.touches[0].clientX; }, { passive: true });
	menu.addEventListener('touchend', function (e) { if (mx !== null && e.changedTouches[0].clientX - mx > 70) shut(); mx = null; }, { passive: true });

	/* headings drop in */
	var drops = new IntersectionObserver(function (es) {
		es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); drops.unobserve(e.target); } });
	}, { rootMargin: '0px 0px -12% 0px' });
	$$('[data-drop]').forEach(function (el) { drops.observe(el); });

	/* hero film and drifting images */
	var film = $('[data-film] video');
	if (film) {
		var fw = watch(film);
		fw.fn = function (on) { if (calm || !on) film.pause(); else film.play().catch(function () {}); };
		if (calm) film.removeAttribute('autoplay');
		else tasks.push(function (n, d, y) { if (fw.on) film.style.transform = 'translate3d(0,' + (y * 0.16 - vh * 0.02).toFixed(1) + 'px,0) scale(1.03)'; });
	}
	if (!calm) $$('[data-drift]').forEach(function (el) {
		var k = +el.dataset.drift, w = watch(el), img = el.firstElementChild;
		tasks.push(function () {
			if (!w.on) return;
			var r = el.getBoundingClientRect();
			img.style.transform = 'translate3d(0,' + (Math.max(0, r.top + r.height - vh) * k).toFixed(1) + 'px,0)';
		});
	});

	/* the rack: every piece is a small pendulum on the rail */
	var rack = $('[data-rack]');
	if (rack) {
		var rw = watch(rack), left = rack.scrollLeft, vel = 0;
		var pieces = $$('.piece', rack).map(function (el, i) { return { el: el, a: 0, v: 0, k: 46 + (i * 37 % 13), p: i * 1.7 }; });
		if (!calm) tasks.push(function (now, dt, y, sv) {
			if (!rw.on) return;
			var l = rack.scrollLeft, nv = (l - left) / dt, acc = clamp(nv - vel, -900, 900);
			left = l; vel = nv;
			pieces.forEach(function (p) {
				p.v += (-p.k * p.a - 2.6 * p.v) * dt + acc * 0.022 + clamp(sv, -2400, 2400) * 0.00055 * Math.cos(p.p);
				p.a = clamp(p.a + p.v * dt, -11, 11);
				p.el.style.transform = 'rotate(' + (p.a + Math.sin(now * 0.0011 + p.p) * 0.35).toFixed(3) + 'deg)';
			});
		});
		var nudges = $$('[data-nudge]');
		var ends = function () {
			nudges[0].disabled = rack.scrollLeft < 8;
			nudges[1].disabled = rack.scrollLeft > rack.scrollWidth - rack.clientWidth - 8;
		};
		var step = function (d) { rack.scrollBy({ left: d * (pieces[0].el.offsetWidth + 30), behavior: calm ? 'auto' : 'smooth' }); };
		nudges.forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.nudge); }); });
		rack.addEventListener('scroll', ends, { passive: true }); ends();
		rack.addEventListener('keydown', function (e) {
			if (e.target === rack && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
		});
		/* mouse drag; touch keeps native scrolling */
		var from = null, glide = 0;
		rack.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, l: rack.scrollLeft, t: 0, last: e.clientX }; });
		addEventListener('pointermove', function (e) {
			if (!from) return;
			if (Math.abs(e.clientX - from.x) > 5) rack.classList.add('drag');
			if (rack.classList.contains('drag')) { rack.scrollLeft = from.l - (e.clientX - from.x); glide = from.last - e.clientX; from.last = e.clientX; }
		});
		var drop = function () {
			if (!from) return;
			from = null;
			if (rack.classList.contains('drag')) setTimeout(function () { rack.classList.remove('drag'); }, 0);
		};
		addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
		tasks.push(function () { if (!from && Math.abs(glide) > 0.4) { rack.scrollLeft += glide; glide *= 0.93; } });
	}

	/* services list drives the picture beside it */
	var svc = $('[data-svc]'), stage = $('[data-stage]');
	if (svc && stage) $$('li', svc).forEach(function (li, i) {
		var show = function () { [svc, stage].forEach(function (p) { $$(':scope > .on', p).forEach(function (o) { o.classList.remove('on'); }); p.children[i].classList.add('on'); }); };
		li.addEventListener('pointerenter', show); li.addEventListener('focusin', show);
	});

	/* testimonials: native sideways scroller with names as controls */
	var run = $('[data-quotes]');
	if (run) {
		var tabs = $$('[data-quotes-nav] button'), cur = 0;
		var go = function (i) { run.scrollTo({ left: clamp(i, 0, tabs.length - 1) * run.clientWidth, behavior: calm ? 'auto' : 'smooth' }); };
		tabs.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
		run.addEventListener('scroll', function () {
			var i = Math.round(run.scrollLeft / run.clientWidth);
			if (i !== cur && tabs[i]) { tabs[cur].removeAttribute('aria-current'); tabs[i].setAttribute('aria-current', 'true'); cur = i; }
		}, { passive: true });
		run.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
	}

	/* video helpers: nothing downloads until it is needed */
	function play(v) {
		if (calm || !v) return;
		if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('go'); }, { once: true }); }
		v.play().catch(function () {});
	}
	$$('video[data-play]').forEach(function (v) { watch(v, '200px').fn = function (on) { if (on) play(v); else v.pause(); }; });

	/* bolts of cloth */
	var bolts = $('[data-bolts]');
	if (bolts) {
		var items = $$('li', bolts), open = items.filter(function (l) { return l.classList.contains('on'); })[0], bw = watch(bolts, '0px');
		var film2 = function (l) { return $('video', l); };
		bw.fn = function (on) { if (on) play(film2(open)); else film2(open).pause(); };
		var unroll = function (l) {
			if (l === open) return;
			open.classList.remove('on'); $('button', open).setAttribute('aria-expanded', 'false'); film2(open).pause();
			open = l; l.classList.add('on'); $('button', l).setAttribute('aria-expanded', 'true');
			if (bw.on) play(film2(l));
		};
		items.forEach(function (l) {
			l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') unroll(l); });
			$('button', l).addEventListener('click', function () { unroll(l); });
		});
	}

	/* the fitting: one site, refitted from desktop to phone */
	var fit = $('[data-fit]');
	if (fit && !calm) {
		var fr = $('[data-fit-frame]'), box = $('[data-fit-stage]'), tp = $('[data-fit-tape]'), out = $('[data-fit-out]'), sizes = $$('img', fr), t = [], shown = 0, ftop = 0, flen = 1, eased = 0;
		var fw2 = watch(fit);
		var measure = function () {
			var W = box.clientWidth, H = box.clientHeight - 62;
			t = sizes.map(function (im) { var w = +im.dataset.w, h = +im.dataset.h, s = Math.min(W / w, H / h); return { w: w, bw: w * s, bh: h * s }; });
			ftop = fit.getBoundingClientRect().top + scrollY; flen = fit.offsetHeight - vh;
		};
		measure(); onsize.push(measure); addEventListener('load', measure);
		tasks.push(function (now, dt, y) {
			if (!fw2.on) return;
			var goal = clamp((y - ftop) / flen * 1.12 - 0.05, 0, 1) * (t.length - 1);
			eased += (goal - eased) * Math.min(1, dt * 9);
			var i = Math.min(t.length - 2, Math.floor(eased)), f = eased - i;
			f = clamp((f - 0.22) / 0.56, 0, 1); f = f * f * (3 - 2 * f); // rest at each size, then move
			var a = t[i], b = t[i + 1], w = mix(a.bw, b.bw, f), h = mix(a.bh, b.bh, f), n = f > 0.5 ? i + 1 : i;
			fr.style.width = w.toFixed(1) + 'px'; fr.style.height = h.toFixed(1) + 'px';
			tp.style.width = Math.max(w, 178).toFixed(1) + 'px'; var off = vw > 940 ? (box.clientHeight - 62 - h) / 2 : 0;
			fr.style.top = off.toFixed(1) + 'px'; tp.style.top = (off + h + 12).toFixed(1) + 'px';
			out.textContent = Math.round(mix(a.w, b.w, f)) + ' px, ' + sizes[n].dataset.n;
			if (n !== shown) { sizes[shown].classList.remove('on'); sizes[n].classList.add('on'); shown = n; }
		});
	}

	/* form: Sterling Forms sends it. This only runs if the plugin is not there. */
	var form = $('#project-form');
	if (form) form.addEventListener('submit', function (e) {
		e.preventDefault();
		var c = window.SterlingForms && window.SterlingForms.connector;
		if (c) { c.prepare(form); c.handle(form); return; }
		$('[data-sterling-fallback]', form).hidden = false;
		var s = $('[data-sterling-status]', form);
		s.setAttribute('data-stf-tone', 'error');
		s.textContent = 'The secure form is unavailable right now. Your answers are still here.';
		s.focus();
	});

	/* the clock */
	var prev = performance.now(), py = scrollY;
	(function tick(now) {
		var dt = clamp((now - prev) / 1000, 0.001, 0.05), y = scrollY, sv = (y - py) / dt;
		prev = now; py = y;
		head(y);
		for (var i = 0; i < tasks.length; i++) tasks[i](now, dt, y, sv);
		requestAnimationFrame(tick);
	})(prev);
})();
