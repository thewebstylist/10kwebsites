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

	/* Type fit. Some phones and in-app browsers enlarge text, and enlarge headings several
	   times over. Small text keeps the reader's size, up to 1.35x. Headings go back to the
	   size they were drawn at, so a word can never outgrow the screen. */
	var pen = document.createElement('canvas').getContext('2d');
	var listOf = function (l) { return Array.prototype.slice.call(l); };
	function textOf(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) return n; }
	function drawn(el, node, px) {
		var c = getComputedStyle(el), t = node.data.trim().split(/[\s-]+/).reduce(function (a, b) { return b.length > a.length ? b : a; }), at = node.data.indexOf(t), r = document.createRange();
		r.setStart(node, at); r.setEnd(node, at + t.length);
		var w = listOf(r.getClientRects()).reduce(function (a, b) { return a + b.width; }, 0);
		pen.font = c.fontStyle + ' ' + c.fontWeight + ' 100px ' + c.fontFamily;
		var s = c.textTransform === 'uppercase' ? t.toUpperCase() : t, ls = parseFloat(c.letterSpacing) / parseFloat(c.fontSize) || 0;
		var box = el.closest('.chap,.show__in'); // these are scaled by the scroll
		if (box) w *= box.offsetWidth / box.getBoundingClientRect().width;
		return w ? w / ((pen.measureText(s).width / 100 + s.length * ls) * px) : 1;
	}
	/* the intended size, measured as a plain width, which text enlargement never touches */
	var ruler = document.createElement('div'), sizesOf = {};
	ruler.style.cssText = 'transition:none!important;position:fixed;left:0;top:0;height:0;visibility:hidden;pointer-events:none';
	document.body.appendChild(ruler);
	function meant(el) {
		var v = getComputedStyle(el).getPropertyValue('--fs').trim() || '17px';
		if (!sizesOf[v]) { ruler.style.width = v; sizesOf[v] = ruler.getBoundingClientRect().width || 17; }
		return sizesOf[v];
	}
	var fitting = false;
	function fitType(root) {
		$$('*', root || document.body).forEach(function (el) {
			if (el.closest('script,style,svg,noscript,select,textarea,.sr,.bolts button')) return;
			var node = textOf(el);
			if (!node || !el.getClientRects().length) return;
			var px = meant(el), r = drawn(el, node, px);
			var max = px >= 30 ? 1 : el.matches('.btn') ? 1.1 : px <= 19 ? 1.35 : 1.35 - (px - 19) / 11 * 0.35;
			if (r > 0.95 && r < max + 0.05) return;
			var goal = px * clamp(r, 1, max), set = goal;
			for (var i = 0; i < 3; i++) {
				(el.matches('.w') ? el.parentNode : el).style.setProperty('font-size', set.toFixed(2) + 'px', 'important'); // split words follow their heading
				var off = drawn(el, node, goal);
				if (Math.abs(off - 1) < 0.02) break;
				set /= off;
			}
			fitting = true;
		});
	}
	function resized() { onsize.forEach(function (f) { f(); }); }
	var fitSoon = 0;
	function fitLater() { clearTimeout(fitSoon); fitSoon = setTimeout(function () { fitType(); if (fitting) resized(); }, 120); }
	(document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
		fitType(); if (fitting) resized();
		[300, 1000, 2500].forEach(function (t) { setTimeout(fitLater, t); });
		if (window.ResizeObserver) { var ro = new ResizeObserver(fitLater); $$('.display, .chap h2').forEach(function (e) { ro.observe(e); }); }
	});
	var wasW = vw;
	addEventListener('resize', function () {
		if (innerWidth === wasW) return;
		wasW = innerWidth; sizesOf = {};
		if (fitting) $$('[style*="font-size"]').forEach(function (e) { e.style.removeProperty('font-size'); });
		fitLater();
	});

	/* visibility, shared by everything that only works on screen */
	function watch(el, margin) {
		var s = { on: false };
		new IntersectionObserver(function (e) { s.on = e[e.length - 1].isIntersecting; if (s.fn) s.fn(s.on); }, { rootMargin: margin || '80px' }).observe(el);
		return s;
	}

	/* header and progress line */
	var top = $('[data-top]'), line = $('[data-line]'), lastY = scrollY;
	function head(y) {
		if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 240); lastY = y; }
		line.style.scale = clamp(y / Math.max(1, document.documentElement.scrollHeight - vh), 0, 1).toFixed(4) + ' 1';
	}
	top.addEventListener('focusin', function () { top.classList.remove('away'); });

	/* slide-out menu */
	var menu = $('[data-menu]');
	function shut() {
		if (!menu.open) return;
		menu.classList.add('shut');
		setTimeout(function () { menu.close(); menu.classList.remove('shut'); }, calm ? 0 : 620);
	}
	$('[data-open]').addEventListener('click', function () { menu.showModal(); fitType(menu); document.documentElement.style.overflow = 'hidden'; });
	menu.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
	menu.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
	$('[data-close]').addEventListener('click', shut);
	menu.addEventListener('click', function (e) { if (e.target === menu || e.target.closest('a')) shut(); });
	var mx = null;
	menu.addEventListener('touchstart', function (e) { mx = e.touches[0].clientX; }, { passive: true });
	menu.addEventListener('touchend', function (e) { if (mx !== null && e.changedTouches[0].clientX - mx > 70) shut(); mx = null; }, { passive: true });

	/* headings come into focus, one word after another */
	var focus = new IntersectionObserver(function (es) {
		es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); focus.unobserve(e.target); } });
	}, { rootMargin: '0px 0px -14% 0px' });
	$$('[data-focus]').forEach(function (h) {
		var n = 0;
		(function split(el) {
			listOf(el.childNodes).forEach(function (c) {
				if (c.nodeType === 1) { if (!c.matches('.ai')) split(c); return; }
				if (c.nodeType !== 3 || !c.data.trim()) return;
				var f = document.createDocumentFragment();
				c.data.split(/(\s+)/).forEach(function (t) {
					if (!t.trim()) { if (t) f.appendChild(document.createTextNode(' ')); return; }
					var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = t; f.appendChild(s);
				});
				el.replaceChild(f, c);
			});
		})(h);
		focus.observe(h);
	});

	/* the eye: the iris turns toward the pointer, and wanders when nobody is steering */
	var px = 0, pyy = 0, steer = -9999;
	addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { px = e.clientX / vw * 2 - 1; pyy = e.clientY / vh * 2 - 1; steer = performance.now(); } }, { passive: true });
	if (!calm) $$('[data-eye]').forEach(function (eye) {
		var iris = $('.eye__iris', eye), w = watch(eye), x = 0, y = 0, k = 0;
		tasks.push(function (now, dt) {
			if (!w.on) return;
			if (!k) k = iris.offsetWidth * 0.012; // never far enough to uncover the still below
			var idle = now - steer > 2600, gx = idle ? Math.sin(now * 0.0007) * 0.6 + Math.sin(now * 0.0019) * 0.3 : px, gy = idle ? Math.sin(now * 0.0011) * 0.45 : pyy * 0.7;
			x += (gx - x) * Math.min(1, dt * 5); y += (gy - y) * Math.min(1, dt * 5);
			iris.style.transform = 'translate3d(' + (x * k).toFixed(2) + 'px,' + (y * k).toFixed(2) + 'px,0)';
		});
		onsize.push(function () { k = 0; });
	});

	/* opening: scroll into the pupil, and the work opens out of it */
	var lens = $('[data-lens]');
	if (lens) {
		var eye = $('[data-eye]', lens), ball = $('.eye__ball', lens), film = $('video', lens), say = $('[data-say]', lens), show = $('[data-show]', lens),
			cards = $$('[data-reel] a', lens), tags = $$('[data-tags] > div', lens), amb = $$('[data-amb] > div', lens), ticks = $$('[data-ticks] i', lens),
			tagBox = $('[data-tags]', lens), ltop = 0, cx = 0, cy = 0, far = 0, pupil = 0, on = 0, lp = -1, lw = watch(lens);
		var OPEN = 1.05, STEP = 0.56; // screens of scroll: until the work is open, then for each site
		var sizeLens = function () {
			ltop = lens.getBoundingClientRect().top + scrollY;
			ball.style.transform = '';
			var b = ball.getBoundingClientRect(), e = eye.getBoundingClientRect();
			cx = b.left - e.left + b.width * 0.535; cy = b.top - e.top + b.height * 0.517; pupil = b.width * 0.098;
			far = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 4; lp = -1;
		};
		sizeLens(); onsize.push(sizeLens); addEventListener('load', sizeLens);
		var at = function (i) { return ltop + vh * (OPEN + 0.12 + i * STEP); };
		if (!calm) {
			tasks.push(function (now, dt, y) {
				if (!lw.on) return;
				var goal = clamp((y - ltop) / vh, 0, 20);
				var p = lp < 0 ? goal : lp + (goal - lp) * Math.min(1, dt * 14);
				if (Math.abs(p - goal) < 0.0004) p = goal;
				if (p === lp) return;
				lp = p;
				/* 1. in through the pupil */
				var a = clamp(p / OPEN, 0, 1), z = Math.pow(a, 1.7), s = 1 + z * 6.5, open = clamp((a - 0.3) / 0.7, 0, 1);
				if (a < 1) {
					ball.style.transform = 'scale(' + s.toFixed(4) + ')';
					eye.style.setProperty('--shade', clamp(1 - a * 2.1, 0, 1).toFixed(3));
					var t = clamp(a * 3.4, 0, 1);
					say.style.transform = 'translate3d(0,' + (-t * vh * 0.16).toFixed(1) + 'px,0)'; say.style.opacity = (1 - t * t).toFixed(3); say.style.visibility = t < 1 ? '' : 'hidden';
				}
				eye.style.visibility = a < 1 ? '' : 'hidden';
				/* the hole keeps to the size of the pupil until it takes over the screen */
				var rad = open <= 0 ? 0 : Math.min(far, pupil * s * Math.min(1, open * 5) + far * Math.pow(open, 2.6));
				show.style.clipPath = a < 1 ? 'circle(' + rad.toFixed(1) + 'px at ' + cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px)' : 'none';
				show.style.visibility = rad > 0 ? '' : 'hidden';
				$('.show__in', show).style.transform = a < 1 ? 'scale(' + mix(0.55, 1, Math.pow(open, 0.7)).toFixed(4) + ')' : 'none';
				/* 2. each site rises over the last, which tips back into the dark */
				var q = clamp((p - OPEN - 0.12) / STEP, 0, cards.length - 1), whole = Math.floor(q), f = clamp((q - whole - 0.24) / 0.6, 0, 1), drum = vw <= 940;
				q = whole + f * f * (3 - 2 * f); // each site gets a moment of rest
				var n = Math.round(q);
				tagBox.style.opacity = clamp(1.5 - Math.abs(q - n) * 5, 0, 1).toFixed(3);
				cards.forEach(function (c, i) {
					var d = i - q; // above 0: still to come, below 0: behind
					if (drum) { // phones: a wheel, with the last and the next site in view
						var g = Math.min(Math.abs(d), 2), side = d < 0 ? -1 : 1;
						c.style.visibility = g >= 1.9 ? 'hidden' : '';
						c.style.zIndex = Math.round(10 - g * 4);
						c.style.transform = 'translate3d(0,' + (side * (g * 92 - g * g * 8)).toFixed(2) + '%,' + (-g * 130).toFixed(1) + 'px) rotateX(' + (-side * g * 46).toFixed(2) + 'deg)';
						c.style.setProperty('--dark', clamp(g * 0.6, 0, 1).toFixed(3));
					} else if (d > 0) {
						c.style.zIndex = '';
						var e = clamp(d, 0, 1); e = e * e * (3 - 2 * e);
						c.style.visibility = d >= 1 ? 'hidden' : '';
						c.style.transform = 'translate3d(0,' + (e * (vh * 0.95)).toFixed(1) + 'px,0) rotateX(' + (-e * 34).toFixed(2) + 'deg)';
						c.style.setProperty('--dark', 0);
					} else {
						var b = Math.min(-d, 3);
						c.style.visibility = b > 2 ? 'hidden' : '';
						c.style.transform = 'translate3d(0,' + (-b * 2.3).toFixed(2) + '%,0) scale(' + (1 - b * 0.06).toFixed(4) + ')';
						c.style.setProperty('--dark', clamp(b * 0.62, 0, 0.9).toFixed(3));
					}
				});
				ticks.forEach(function (k, i) { k.style.setProperty('--f', clamp(q - i + 1, 0, 1).toFixed(3)); });
				if (n !== on) { [tags, amb].forEach(function (g) { g[on].classList.remove('on'); g[n].classList.add('on'); }); on = n; fitType(tags[n]); }
			});
			$('[data-to-work]', lens).addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: at(0), behavior: 'smooth' }); });
			cards.forEach(function (c, i) { c.addEventListener('focus', function () { if (c.matches(':focus-visible')) scrollTo({ top: at(i), behavior: 'instant' }); }); });
			/* film: a trip around the world that ends on Los Angeles, then rests */
			var rest = function () { film.classList.add('off'); setTimeout(function () { film.pause(); }, 500); };
			if (scrollY < vh * 0.2) {
				film.src = film.dataset.src;
				film.addEventListener('playing', function () { film.classList.remove('off'); }, { once: true });
				film.addEventListener('ended', rest);
				film.play().catch(function () {});
				tasks.push(function (n, d, y) { if (!film.paused && y > vh * 0.12 && !film.classList.contains('off')) rest(); });
			}
		}
	}

	/* services: the scroll picks the line, the line opens its picture */
	var svc = $('[data-svc]');
	if (svc) {
		var rows = $$('.svc__list li', svc), pics = $$('.svc__stage > div', svc), now1 = 0, sw = watch(svc);
		var pick = function (i) {
			if (i === now1) return;
			rows[now1].classList.remove('on'); pics[now1].classList.remove('on');
			rows[i].classList.add('on'); pics[i].classList.add('on'); now1 = i;
		};
		rows.forEach(function (r, i) { r.addEventListener('focusin', function () { pick(i); }); r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(i); }); });
		tasks.push(function (n, d, y, sv) {
			if (!sw.on || Math.abs(sv) < 1) return;
			var line = vw > 940 ? vh * 0.5 : vh * 0.67 + 44 /* middle of what is left under the picture */, best = 0, gap = 1e9;
			rows.forEach(function (r, i) { var b = r.getBoundingClientRect(), g = Math.abs(b.top + b.height / 2 - line); if (g < gap) { gap = g; best = i; } });
			pick(best);
		});
	}

	/* the circle behind the portrait opens as it arrives */
	var halo = $('[data-halo]');
	if (halo && !calm) {
		var hw = watch(halo), disc = $('i', halo);
		tasks.push(function () {
			if (!hw.on) return;
			var r = halo.getBoundingClientRect(), t = clamp((vh - r.top) / (vh * 0.8), 0, 1);
			disc.style.scale = (0.2 + 0.8 * (1 - Math.pow(1 - t, 3))).toFixed(4);
		});
	}

	/* chapters stack: each one slides over the last, which steps back */
	var chapters = $('[data-chapters]');
	if (chapters && !calm) {
		var chaps = $$('.chap', chapters), cw = watch(chapters);
		var setTops = function () { var st = getComputedStyle(chaps[0]).position === 'sticky'; chaps.forEach(function (c) { c.style.top = st ? Math.min(0, vh - c.offsetHeight) + 'px' : ''; }); };
		setTops(); onsize.push(setTops); addEventListener('load', setTops);
		tasks.push(function () {
			if (!cw.on) return;
			var stack = getComputedStyle(chaps[0]).position === 'sticky';
			chaps.forEach(function (c, i) {
				var b = c.getBoundingClientRect(), next = chaps[i + 1], pic = $('.chap__img > *', c);
				var t = stack && next ? clamp((vh - next.getBoundingClientRect().top) / vh, 0, 1) : 0;
				c.style.scale = (1 - t * 0.06).toFixed(4);
				c.style.filter = t > 0.001 ? 'brightness(' + (1 - t * 0.45).toFixed(3) + ')' : '';
				if (b.top < vh && b.bottom > 0) pic.style.transform = 'scale(' + (1 + 0.14 * clamp(b.top / vh, 0, 1)).toFixed(4) + ')';
			});
		});
	}
	$$('.steps li').forEach(function (li, i) {
		if (calm) return;
		var w = watch(li);
		tasks.push(function () { if (w.on) li.style.setProperty('--f', clamp((vh * 0.88 - li.getBoundingClientRect().top) / (vh * 0.4) - (vw > 940 ? i * 0.22 : 0), 0, 1).toFixed(3)); });
	});

	/* testimonials: the names switch the quote in place */
	var run = $('[data-quotes]');
	if (run) {
		var tabs = $$('[data-quotes-nav] button'), said = $$('figure', run), cur = 0;
		var go = function (i) {
			i = (i + said.length) % said.length;
			tabs[cur].removeAttribute('aria-current'); said[cur].classList.remove('on');
			tabs[i].setAttribute('aria-current', 'true'); said[i].classList.add('on'); cur = i; fitType(said[i]);
		};
		tabs.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
		var qx = 0, qy = 0;
		run.addEventListener('touchstart', function (e) { qx = e.touches[0].clientX; qy = e.touches[0].clientY; }, { passive: true });
		run.addEventListener('touchend', function (e) {
			var dx = e.changedTouches[0].clientX - qx, dy = e.changedTouches[0].clientY - qy;
			if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1));
		}, { passive: true });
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
		var filmOf = function (l) { return $('video', l); };
		bw.fn = function (on) { if (on) play(filmOf(open)); else filmOf(open).pause(); };
		var unroll = function (l) {
			if (l === open) return;
			open.classList.remove('on'); $('button', open).setAttribute('aria-expanded', 'false'); filmOf(open).pause();
			open = l; l.classList.add('on'); $('button', l).setAttribute('aria-expanded', 'true'); setTimeout(function () { fitType(l); }, 800);
			if (bw.on) play(filmOf(l));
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
		var fw2 = watch(fit), GAP = 56;
		var measure = function () {
			var W = box.clientWidth, H = box.clientHeight - GAP;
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
			var off = (box.clientHeight - GAP - h) / 2;
			fr.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)'; tp.style.transform = 'translate3d(0,' + (off + h + 14).toFixed(1) + 'px,0)';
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
