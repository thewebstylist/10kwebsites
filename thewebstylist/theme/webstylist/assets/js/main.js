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
			if (!w.on || eye.classList.contains('world')) return;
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
		var eye = $('[data-eye]', lens), ball = $('.eye__ball', lens), say = $('[data-say]', lens), show = $('[data-show]', lens),
			cards = $$('[data-reel] a', lens), tags = $$('[data-tags] > div', lens), amb = $$('[data-amb] > div', lens), ticks = $$('[data-ticks] i', lens),
			tagBox = $('[data-tags]', lens), ltop = 0, cx = 0, cy = 0, far = 0, pupil = 0, on = 0, lp = -1, lw = watch(lens);
		var room = 0; // spare height around a card on the wheel: the first card leans up, the last one down
		var q0 = function (p) { return clamp((p - OPEN - 0.12) / (STEP * (cards.length - 1)), 0, 1); };
		var OPEN = 1.05, STEP = 0.56; // screens of scroll: until the work is open, then for each site
		var sizeLens = function () {
			ltop = lens.getBoundingClientRect().top + scrollY;
			ball.style.transform = '';
			var b = ball.getBoundingClientRect(), e = eye.getBoundingClientRect();
			cx = b.left - e.left + b.width * 0.535; cy = b.top - e.top + b.height * 0.517; pupil = b.width * 0.098;
			far = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 4; lp = -1;
			room = Math.max(0, (cards[0].parentNode.offsetHeight - cards[0].offsetHeight) / 2 - 24) * 0.8;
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
				var q = clamp((p - OPEN - 0.12) / STEP, 0, cards.length - 1), whole = Math.floor(q), f = clamp((q - whole - 0.24) / 0.6, 0, 1), drum = vw <= 940, lean = drum && cards.length > 1 ? (q0(p) * 2 - 1) * room : 0;
				q = whole + f * f * (3 - 2 * f); // each site gets a moment of rest
				var n = Math.round(q);
				tagBox.style.opacity = clamp(1.5 - Math.abs(q - n) * 5, 0, 1).toFixed(3);
				cards.forEach(function (c, i) {
					var d = i - q; // above 0: still to come, below 0: behind
					if (drum) { // phones: a wheel, with the last and the next site in view
						var g = Math.min(Math.abs(d), 2), side = d < 0 ? -1 : 1;
						c.style.visibility = g >= 1.9 ? 'hidden' : '';
						c.style.zIndex = Math.round(10 - g * 4);
						c.style.transform = 'translate3d(0,' + 'calc(' + (side * (g * 92 - g * g * 8)).toFixed(2) + '% + ' + lean.toFixed(1) + 'px),' + (-g * 130).toFixed(1) + 'px) rotateX(' + (-side * g * 46).toFixed(2) + 'deg)';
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
		}
	}

	/* the living eye: the pupil breathes, and every few seconds the next eye opens out of it.
	   All the eyes share one pupil position, so the trip never jumps. WebGL draws it;
	   where that is not available, two pictures and a growing circle do the same trip. */
	(function () {
		var root = $('[data-world]');
		if (!root || calm) return;
		var ball = $('.eye__ball', root), still = $('img', ball), dir = root.dataset.world, tail = vw <= 940 ? '-m.webp' : '.webp', w = watch(root, '0px');
		var list = ['eye-la', 'eye-aurora', 'eye-dubai', 'eye-forest', 'eye-rio', 'eye-tokyo', 'eye-savanna', 'eye-london', 'eye-market', 'eye-harbor', 'eye-world'];
		var HOLD = 1.9, TRIP = 1.7, cur = 0, wait = 1.5, p = -1, ready = false, gl = null, cv, tex = [], loc = {}, lookX = 0, lookY = 0, next, back, sharp = 1, pace = 0.016;
		var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
		var FS = 'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float p,t;uniform vec2 o;' +
			'const vec2 C=vec2(.535,.517);' +
			'vec2 fold(vec2 u){return 1.-abs(mod(u,2.)-1.);}' +
			/* q: distance from the pupil, in picture widths */
			'vec3 eye(sampler2D T,vec2 q,float z,float d){q/=z;float r=length(q),n=clamp(r/.29,0.,1.);' +
			'q*=1.-d*(1.-n)*(1.-n);' + // pupil opens and closes
			'float w=1.-smoothstep(.17,.29,r);q-=o*w;' + // iris turns
			'q+=normalize(q+1e-5)*sin(r*70.-t*1.5)*.0011*w;' + // wet surface
			'return texture2D(T,fold(C+q*vec2(1.,1.6667))).rgb;}' +
			'void main(){vec2 q=(v-C)*vec2(1.,.6);float r=length(q);' +
			'float d=.16*sin(t*.9)+.07*sin(t*2.3);' +
			'if(p<=0.){gl_FragColor=vec4(eye(A,q,1.,d),1.);return;}' +
			'float e=p*p*(3.-2.*p),R=.082*smoothstep(0.,.16,p)*(1.+p)+pow(p,2.3)*1.05,s=p*(1.-p)*4.;' +
			'float za=1.+p*p*2.4,zb=mix(.24,1.,1.-pow(1.-e,1.6)),f=r-R;' +
			'float m=1.-smoothstep(-.004,.004,f);vec3 c;' +
			'float rim=exp(-abs(f)*38.);vec2 n=normalize(q+1e-5);' +
			'if(m<1.){vec2 g=q-n*rim*.03;c=vec3(eye(A,g,za*(1.+.018*s),d-.5*p).r,eye(A,g,za,d-.5*p).g,eye(A,g,za*(1.-.018*s),d-.5*p).b);c*=1.-.35*p;}' +
			'if(m>0.){vec2 g=q+n*rim*.045;float k=.022*s*(1.-p*.6);vec3 b=vec3(eye(B,g,zb*(1.+k),d).r,eye(B,g,zb,d).g,eye(B,g,zb*(1.-k),d).b);b*=1.-.96*smoothstep(.2,.3,r/zb)*(1.-smoothstep(.45,.95,p));c=mix(c,b,m);}' +
			'c+=rim*s*.16*vec3(1.,.93,.8);gl_FragColor=vec4(c,1.);}';
		function load(i, done) {
			var im = new Image(); im.crossOrigin = 'anonymous';
			im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { done(im); }); };
			im.onerror = function () { if (im.crossOrigin) { im.crossOrigin = null; im.src = dir + list[i] + tail; if (gl) plain(); } };
			im.src = dir + list[i] + tail;
		}
		function put(slot, im) {
			var x = tex[slot] || (tex[slot] = gl.createTexture());
			gl.bindTexture(gl.TEXTURE_2D, x);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
			[[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
		}
		function start() {
			cv = document.createElement('canvas'); cv.className = 'eye__gl'; cv.setAttribute('aria-hidden', 'true');
			var g = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
			if (!g) return false;
			var pr = g.createProgram();
			[[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(function (k) { var s = g.createShader(k[0]); g.shaderSource(s, k[1]); g.compileShader(s); g.attachShader(pr, s); });
			g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr);
			if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false;
			g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
			g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
			['A', 'B', 'p', 't', 'o'].forEach(function (n) { loc[n] = g.getUniformLocation(pr, n); });
			g.uniform1i(loc.A, 0); g.uniform1i(loc.B, 1);
			cv.addEventListener('webglcontextlost', plain);
			gl = g; return true;
		}
		function plain() { // the same trip without WebGL
			gl = null; if (cv) cv.remove(); cv = null;
			if (next) return;
			back = still.cloneNode(); next = still.cloneNode(); [back, next].forEach(function (m) { m.removeAttribute('srcset'); m.src = dir + list[cur] + tail; m.alt = ''; ball.appendChild(m); });
			next.className = 'eye__next'; next.style.transformOrigin = back.style.transformOrigin = '53.5% 51.7%'; ready = false; p = -1; fetchNext();
		}
		function fetchNext() {
			ready = false;
			load((cur + 1) % list.length, function (im) {
				if (gl) { try { put(1, im); } catch (e) { plain(); return; } } else { next.src = im.src; }
				ready = true;
			});
		}
		function size() { if (cv) { var k = Math.min(devicePixelRatio || 1, 2), wd = Math.round(Math.min(ball.offsetWidth * k, vw <= 940 ? 1000 : 1440) * sharp); if (cv.width !== wd) { cv.width = wd; cv.height = Math.round(wd * 0.6); gl.viewport(0, 0, cv.width, cv.height); } } }
		onsize.push(size);
		function begin() {
			if (!start()) { root.classList.add('world'); plain(); return; }
			load(0, function (im) {
				if (!gl) { root.classList.add('world'); return; }
				try { put(0, im); } catch (e) { root.classList.add('world'); plain(); return; }
				ball.appendChild(cv); size(); draw(0); root.classList.add('world'); cv.classList.add('on'); fetchNext();
			});
		}
		function draw(now) {
			gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
			gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1] || tex[0]);
			gl.uniform1f(loc.p, Math.max(0, p)); gl.uniform1f(loc.t, now * 0.001); gl.uniform2f(loc.o, lookX * 0.011, lookY * 0.007);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
		function land() {
			p = -1; cur = (cur + 1) % list.length; wait = HOLD;
			if (gl) tex.reverse(); else { back.src = next.src; back.style.transform = ''; next.style.visibility = 'hidden'; }
			fetchNext();
		}
		tasks.push(function (now, dt, y) {
			if (!w.on || !root.classList.contains('world') || document.hidden) return;
			if (y > vh * 1.05) return; // the work covers it from here
			var idle = now - steer > 2600, k = Math.min(1, dt * 5);
			lookX += ((idle ? Math.sin(now * 0.0007) * 0.7 + Math.sin(now * 0.0019) * 0.3 : px) - lookX) * k;
			lookY += ((idle ? Math.sin(now * 0.0011) * 0.5 : pyy * 0.8) - lookY) * k;
			if (p < 0) { wait -= dt; if (wait <= 0 && ready && y < vh * 0.08) p = 0; } else p += dt / TRIP;
			if (p >= 1) land();
			if (gl) {
				pace += (dt - pace) * 0.03; // a slow device gets a lighter picture, not a slower page
				if (pace > 0.03 && sharp > 0.4) { sharp *= 0.7; pace = 0.016; size(); }
				draw(now);
			}
			else if (p >= 0) {
				var e = p * p * (3 - 2 * p), z = mix(0.3, 1, e);
				next.style.visibility = 'visible'; next.style.transform = 'scale(' + z.toFixed(4) + ')'; back.style.transform = 'scale(' + (1 + p * p * 1.6).toFixed(4) + ')';
				var edge = 0.28 + Math.pow(clamp((p - 0.7) / 0.3, 0, 1), 2) * 0.6; // stay inside the picture until it fills the frame
				next.style.clipPath = 'circle(' + (Math.min(edge, (0.075 * Math.min(1, p * 6) * (1 + p) + Math.pow(p, 2.3)) / z) * ball.offsetWidth).toFixed(1) + 'px at 53.5% 51.7%)';
			}
		});
		if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
	})();

	/* client gallery: each site stands up as it arrives */
	var wall = $('[data-wall]');
	if (wall && !calm) {
		var ww = watch(wall, '200px'), tiles = $$('li', wall), spot = [];
		var place = function () { spot = tiles.map(function (l) { var y = l.offsetTop, o = l.offsetParent; while (o) { y += o.offsetTop; o = o.offsetParent; } return [y, l.offsetLeft]; }); };
		place(); onsize.push(place); addEventListener('load', place);
		tasks.push(function (n, d, y) {
			if (!ww.on) return;
			tiles.forEach(function (l, i) {
				var t = clamp((y + vh * 1.02 - spot[i][0] - spot[i][1] / vw * vh * 0.12) / (vh * 0.5), 0, 1), e = Math.pow(1 - t, 2.4);
				l.style.transform = e ? 'translate3d(0,' + (e * 90).toFixed(1) + 'px,0) rotateX(' + (-e * 42).toFixed(2) + 'deg) scale(' + (1 - e * 0.08).toFixed(4) + ')' : 'none';
				l.style.opacity = clamp(t * 3, 0, 1).toFixed(3);
			});
		});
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

	/* concept sites: one open at a time. On phones the tapped name stays under the finger */
	var bolts = $('[data-bolts]');
	if (bolts) {
		var items = $$('li', bolts), open = items[0], bw = watch(bolts, '0px'), hold = null;
		var filmOf = function (l) { return $('video', l); };
		var set = function (l, on) { l.classList.toggle('on', on); $('button', l).setAttribute('aria-expanded', on); if (!on) filmOf(l).pause(); };
		bw.fn = function (on) { if (open) { if (on) play(filmOf(open)); else filmOf(open).pause(); } };
		var unroll = function (l, tap) {
			var small = vw <= 940;
			if (l === open) { if (small && tap) { set(l, false); open = null; } return; }
			if (small) hold = { b: l, y: l.getBoundingClientRect().top + scrollY, end: performance.now() + 800 };
			if (open) set(open, false);
			open = l; set(l, true); setTimeout(function () { fitType(l); }, 800);
			if (bw.on) play(filmOf(l));
		};
		tasks.push(function (now) {
			if (!hold) return;
			var y = hold.b.getBoundingClientRect().top + scrollY, by = y - hold.y;
			if (Math.abs(by) >= 1) { scrollBy({ top: by, behavior: 'instant' }); hold.y = y; }
			if (now > hold.end) hold = null;
		});
		items.forEach(function (l) {
			l.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && vw > 940) unroll(l); });
			$('button', l).addEventListener('click', function () { unroll(l, true); });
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
