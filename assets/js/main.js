/* Astra Vita theme effects. No dependencies. */
(() => {
	'use strict';

	const doc = document.documentElement;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const $ = (s, c = document) => c.querySelector(s);
	const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
	// Pages open without a reload (pages.js). What one page listens to on window or document ends with that page.
	let life = new AbortController(), scrolled = () => {};
	const on = (target, name, fn) => target.addEventListener(name, fn, { signal: life.signal });

	/* ---------- Quality: full, light or still (assets/css/fx.css) ---------- */
	// Everything is shown first. Measuring starts when the presentation is over (the logo has drawn itself and
	// the first-visit demo of the looks has ended), and only a device that stays slow gets a lighter level.
	const LEVELS = ['full', 'light', 'still'];
	const fx = () => doc.dataset.fx || 'full';
	const plainLook = () => /^(minimal|access|terminal|matrix|linux|windows)$/.test(doc.dataset.look);
	const calm = () => reduce || fx() === 'still' || plainLook();   // nothing moves by itself
	if (!reduce && !doc.dataset.fxFixed) {
		const keep = l => { try { localStorage.setItem('astravita-fx2', JSON.stringify({ l, t: Date.now() })); } catch (e) { /* private mode */ } };
		// Pictures a second that are too few. A battery saver holds a fast computer at 30: that is not slow.
		const LOW = { full: 24, light: 14 }, SECONDS = 5;
		let from = 0, frames = 0, slow = 0, good = 0, before = 0;
		const start = t => { from = t; frames = 0; };
		const watch = t => {
			if (fx() === 'still') return;
			requestAnimationFrame(watch);
			// not a fair moment: the tab was away, or the look is just changing
			const busy = t - before > 1500 || document.querySelector('.look-switch.is-demo') || doc.classList.contains('look-turn');
			before = t;
			if (busy) { start(t); slow = 0; return; }
			frames++;
			if (t - from < 1000) return;
			const fps = frames * 1000 / (t - from);
			start(t);
			if (fps >= LOW[fx()]) { slow = 0; if (++good === 5) keep(fx()); return; }   // it copes: remember that
			good = 0;
			if (++slow < SECONDS) return;
			slow = 0;
			doc.dataset.fxLate = '1';   // fades and pauses instead of starting over (fx.css)
			doc.dataset.fx = LEVELS[LEVELS.indexOf(fx()) + 1];
			keep(fx());
			window.dispatchEvent(new Event('astravita:fx'));
		};
		const begin = () => setTimeout(() => requestAnimationFrame(t => { before = t; start(t); watch(t); }), doc.dataset.fxOpening ? 10000 : 3000);
		if (document.readyState === 'complete') begin(); else window.addEventListener('load', begin, { once: true });
	}

	/* ---------- Header: hide on scroll down, progress bar ---------- */
	const header = $('.site-header');
	const progress = $('.progress');
	let lastY = window.scrollY;
	let ticking = false;
	const onScroll = () => {
		const y = window.scrollY;
		const max = doc.scrollHeight - window.innerHeight;
		if (progress) progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
		if (header && !document.body.classList.contains('nav-open')) {
			header.classList.toggle('is-scrolled', y > 30);
			header.classList.toggle('is-hidden', y > 400 && y > lastY);
		}
		lastY = y;
		scrolled();
		ticking = false;
	};
	window.addEventListener('scroll', () => {
		if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
	}, { passive: true });

	/* ---------- Mobile menu ---------- */
	const toggle = $('.menu-toggle');
	if (toggle) {
		const close = () => { document.body.classList.remove('nav-open'); toggle.setAttribute('aria-expanded', 'false'); };
		toggle.addEventListener('click', () => {
			const open = document.body.classList.toggle('nav-open');
			toggle.setAttribute('aria-expanded', String(open));
		});
		$$('.main-nav a').forEach(a => a.addEventListener('click', close));
		document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
	}

	/* ---------- Cursor glow ---------- */
	const glow = $('.cursor-glow');
	const pointer = { x: -9999, y: -9999 };
	window.addEventListener('pointermove', e => {
		pointer.x = e.clientX; pointer.y = e.clientY;
		if (glow && finePointer && !reduce && fx() === 'full') {
			glow.style.setProperty('--cx', e.clientX + 'px');
			glow.style.setProperty('--cy', e.clientY + 'px');
		}
	}, { passive: true });

	/* ---------- Constellation starfield ---------- */
	const skies = [];
	const rnd = (a, b) => a + Math.random() * (b - a);

	// Soft glow with a four-point lens flare, drawn once per colour and then stamped (cheap every frame)
	const flares = {};
	const flare = col => {
		if (flares[col]) return flares[col];
		const S = 96, m = S / 2, c = document.createElement('canvas'), g = c.getContext('2d');
		c.width = c.height = S;
		const glow = g.createRadialGradient(m, m, 0, m, m, m * 0.5);
		glow.addColorStop(0, `rgba(${col},.55)`); glow.addColorStop(0.35, `rgba(${col},.14)`); glow.addColorStop(1, `rgba(${col},0)`);
		g.fillStyle = glow; g.fillRect(0, 0, S, S);
		for (const [dx, dy] of [[m, 0], [0, m]]) {
			const l = g.createLinearGradient(m - dx, m - dy, m + dx, m + dy);
			l.addColorStop(0, `rgba(${col},0)`); l.addColorStop(0.5, 'rgba(255,255,255,1)'); l.addColorStop(1, `rgba(${col},0)`);
			g.fillStyle = l;
			g.beginPath();   // thin diamond: wide in the middle, sharp at the tips
			g.moveTo(m - dx, m - dy); g.lineTo(m + (dy ? 1.6 : 0), m + (dx ? 1.6 : 0)); g.lineTo(m + dx, m + dy); g.lineTo(m - (dy ? 1.6 : 0), m - (dx ? 1.6 : 0));
			g.fill();
		}
		return (flares[col] = c);
	};

	// Paper look: a folded five-point paper star, drawn once per colour and then stamped
	const folded = {};
	const PAPERS = { gold: ['#ffe27a', '#f5b52e', '#8a5a00'], red: ['#f7a3a8', '#e0606a', '#8e1a25'], blue: ['#b9dcf7', '#7db6e4', '#1f4f86'] };
	const foldedStar = key => {
		if (folded[key]) return folded[key];
		const S = 96, m = S / 2, c = document.createElement('canvas'), g = c.getContext('2d'), [light, dark, pen] = PAPERS[key];
		c.width = c.height = S;
		g.strokeStyle = pen; g.lineWidth = 1.6; g.lineJoin = 'round';
		const pt = i => { const a = i * Math.PI / 5, r = (i % 2 ? 0.47 : 1) * (m - 3); return [m + Math.sin(a) * r, m - Math.cos(a) * r]; };
		for (let i = 0; i < 10; i++) {
			g.fillStyle = i % 2 ? dark : light;
			g.beginPath(); g.moveTo(m, m); g.lineTo(...pt(i)); g.lineTo(...pt(i + 1)); g.closePath(); g.fill(); g.stroke();
		}
		return (folded[key] = c);
	};

	// Flowers look: blossoms and loose petals, drawn once and then stamped
	const blooms = {};
	const bloom = key => {
		if (blooms[key]) return blooms[key];
		const S = 128, c = document.createElement('canvas'), g = c.getContext('2d');
		c.width = c.height = S;
		g.translate(S / 2, S / 2);
		const petals = (n, len, wd, col, turn) => {
			g.fillStyle = col;
			for (let i = 0; i < n; i++) {
				g.save(); g.rotate((i + (turn || 0)) * Math.PI * 2 / n);
				g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-wd, -len * 0.35, -wd, -len, 0, -len); g.bezierCurveTo(wd, -len, wd, -len * 0.35, 0, 0); g.fill();
				g.restore();
			}
		};
		const dot = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); };
		if (key === 'daisy') { petals(13, 60, 13, '#cfdbe4', 0.5); petals(13, 60, 12, '#ffffff'); dot(17, '#f0ae1c'); dot(10, '#f8cc4a'); }
		else if (key === 'cornflower') { petals(9, 60, 22, '#2f4cb8'); petals(9, 42, 14, '#5b78e0', 0.5); dot(13, '#3a2a86'); }
		else if (key === 'poppy') { petals(4, 62, 58, '#b81c26'); petals(4, 60, 44, '#e23a3c'); dot(15, '#33060f'); dot(6, '#f5c542'); }
		else { g.translate(0, 34); petals(1, 72, 34, key === 'pink' ? '#f7a8bd' : '#e0474b'); }   // one loose petal
		return (blooms[key] = c);
	};
	const KINDS = ['daisy', 'cornflower', 'poppy'];

	/* Woven look: the morning star in cross-stitch, sewn once per thread colour */
	const STAR8 = 'M-66 -196L0 -131L66 -196V-66H196L131 0L196 66H66V196L0 131L-66 196V66H-196L-131 0L-196 -66H-66Z';
	const sewnStars = {};
	const sewnStar = (dark, lite) => {
		if (sewnStars[lite]) return sewnStars[lite];
		const S = 132, n = 11, u = S / n, c = document.createElement('canvas'), g = c.getContext('2d'), p = new Path2D(STAR8);
		c.width = c.height = S; g.lineWidth = u * 0.3; g.lineCap = 'round';
		for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
			const x = (i + 0.5) * u, y = (j + 0.5) * u, a = u * 0.33;
			if (!g.isPointInPath(p, (i - 5) * 38, (j - 5) * 38)) continue;
			g.strokeStyle = dark; g.beginPath(); g.moveTo(x - a, y + a); g.lineTo(x + a, y - a); g.stroke();
			g.strokeStyle = lite; g.beginPath(); g.moveTo(x - a, y - a); g.lineTo(x + a, y + a); g.stroke();
		}
		return (sewnStars[lite] = c);
	};
	const THREADS = [['#7c0e1d', '#b01a30'], ['#223766', '#3c5a9c'], ['#8a4c0a', '#c67a1c']];

	/* Amber look: polished pebbles of amber */
	const pebbles = [];
	const pebble = i => {
		if (pebbles[i]) return pebbles[i];
		const S = 112, c = document.createElement('canvas'), g = c.getContext('2d'), r = [40, 33, 37][i];
		c.width = c.height = S; g.translate(S / 2, S / 2);
		const path = () => { g.beginPath(); for (let a = 0; a <= 40; a++) { const q = a / 40 * Math.PI * 2, d = r * (1 + 0.13 * Math.sin(q * 2 + i) + 0.07 * Math.sin(q * 3 + i * 2)); g.lineTo(Math.cos(q) * d * 1.12, Math.sin(q) * d * 0.88); } g.closePath(); };
		const f = g.createRadialGradient(-r * 0.2, -r * 0.2, 2, 0, 0, r * 1.25);
		f.addColorStop(0, ['#ffd268', '#ffe28e', '#f39a22'][i]); f.addColorStop(0.6, ['#e58a12', '#efa52c', '#b9560a'][i]); f.addColorStop(0.9, '#9c4504'); f.addColorStop(1, '#ffc04e');
		path(); g.fillStyle = f; g.fill(); g.strokeStyle = '#7f3a03'; g.lineWidth = 2; g.stroke();
		g.fillStyle = 'rgba(255,250,220,.85)'; g.beginPath(); g.ellipse(-r * 0.36, -r * 0.4, r * 0.32, r * 0.13, -0.5, 0, Math.PI * 2); g.fill();
		return (pebbles[i] = c);
	};

	/* Frutiger Aero look: glass bubbles (empty, or with a sprout, a fish or a drop inside), drawn once and then stamped */
	const fishAt = (g, x, y, r, body, fin) => {   // swims to the right; r is half its length
		g.save(); g.translate(x, y); g.scale(r / 30, r / 30);
		g.fillStyle = fin;
		g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-30, -18, -31, -12); g.quadraticCurveTo(-25, 0, -31, 12); g.quadraticCurveTo(-30, 18, -14, 0); g.fill();
		g.beginPath(); g.moveTo(-10, -9); g.quadraticCurveTo(2, -25, 12, -9); g.fill();
		const f = g.createLinearGradient(0, -15, 0, 15);
		f.addColorStop(0, '#fff3c9'); f.addColorStop(0.35, body); f.addColorStop(1, fin);
		g.fillStyle = f; g.beginPath(); g.ellipse(6, 0, 24, 14, 0, 0, Math.PI * 2); g.fill();
		g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(6, -7, 15, 4, 0, 0, Math.PI * 2); g.fill();
		g.fillStyle = '#fff'; g.beginPath(); g.arc(20, -2, 4.4, 0, Math.PI * 2); g.fill();
		g.fillStyle = '#0a2c45'; g.beginPath(); g.arc(21, -2, 2.4, 0, Math.PI * 2); g.fill();
		g.restore();
	};
	const glass = {};
	const bubble = kind => {
		if (glass[kind]) return glass[kind];
		const S = 144, R = 66, TAU = Math.PI * 2, c = document.createElement('canvas'), g = c.getContext('2d');
		c.width = c.height = S; g.translate(S / 2, S / 2);
		const f = g.createRadialGradient(0, 0, R * 0.45, 0, 0, R);
		f.addColorStop(0, 'rgba(255,255,255,.1)'); f.addColorStop(0.72, 'rgba(150,224,252,.3)'); f.addColorStop(0.93, 'rgba(46,150,214,.55)'); f.addColorStop(1, 'rgba(255,255,255,.95)');
		g.fillStyle = f; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
		if (kind === 'sprout') {
			g.strokeStyle = '#3f8f0c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 38); g.quadraticCurveTo(4, 18, 0, 4); g.stroke();
			for (const s of [-1, 1]) {
				const l = g.createLinearGradient(0, -30, 0, 10); l.addColorStop(0, '#d9ff7e'); l.addColorStop(1, '#4ea512'); g.fillStyle = l;
				g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(s * 6, -26, s * 26, -32, s * 40, -30); g.bezierCurveTo(s * 40, -8, s * 24, 8, 0, 6); g.fill();
			}
		} else if (kind === 'fish') fishAt(g, 0, 2, 37, '#ff9a1f', '#d4490a');
		else if (kind === 'drop') {
			const l = g.createLinearGradient(0, -36, 0, 34); l.addColorStop(0, '#c4f3ff'); l.addColorStop(0.5, '#37b1ee'); l.addColorStop(1, '#0a66b8'); g.fillStyle = l;
			g.beginPath(); g.moveTo(0, -38); g.bezierCurveTo(12, -14, 27, -2, 27, 13); g.arc(0, 13, 27, 0, Math.PI); g.bezierCurveTo(-27, -2, -12, -14, 0, -38); g.fill();
			g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-11, 10, 5, 12, 0.3, 0, TAU); g.fill();
		}
		// colours of a soap film, a window of light above and its echo below
		g.lineWidth = 5; g.lineCap = 'round';
		g.strokeStyle = 'rgba(255,170,226,.6)'; g.beginPath(); g.arc(0, 0, R - 7, 0.1, 0.9); g.stroke();
		g.strokeStyle = 'rgba(206,255,120,.75)'; g.beginPath(); g.arc(0, 0, R - 7, 1.1, 2.1); g.stroke();
		const w = g.createLinearGradient(0, -R, 0, -R * 0.15); w.addColorStop(0, 'rgba(255,255,255,.95)'); w.addColorStop(1, 'rgba(255,255,255,0)');
		g.fillStyle = w; g.beginPath(); g.ellipse(0, -R * 0.52, R * 0.68, R * 0.38, 0, 0, TAU); g.fill();
		return (glass[kind] = c);
	};
	const INSIDE = ['sprout', 'fish', 'drop'];
	const balloon = () => {   // 100 x 150, drawn once
		if (glass.balloon) return glass.balloon;
		const c = document.createElement('canvas'), g = c.getContext('2d'), TAU = Math.PI * 2;
		c.width = 200; c.height = 300; g.scale(2, 2); g.translate(50, 50);
		const skin = new Path2D('M0 -46C30 -46 46 -24 46 -2C46 24 20 42 11 58H-11C-20 42 -46 24 -46 -2C-46 -24 -30 -46 0 -46Z');
		g.strokeStyle = '#5b3a16'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 58); g.lineTo(-6, 74); g.moveTo(10, 58); g.lineTo(6, 74); g.stroke();
		g.fillStyle = '#a8692a'; g.beginPath(); g.roundRect(-8, 73, 16, 12, 3); g.fill();
		g.save(); g.clip(skin);
		[['#0f74c8', 46], ['#fff', 34], ['#7ccf22', 22], ['#fff', 10]].forEach(([col, rx]) => { g.fillStyle = col; g.beginPath(); g.ellipse(0, 4, rx, 62, 0, 0, TAU); g.fill(); });
		const s = g.createRadialGradient(-16, -22, 4, 0, 0, 62);
		s.addColorStop(0, 'rgba(255,255,255,.7)'); s.addColorStop(0.4, 'rgba(255,255,255,.05)'); s.addColorStop(1, 'rgba(4,50,100,.5)');
		g.fillStyle = s; g.fillRect(-50, -50, 100, 120);
		g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-12, -30, 20, 9, -0.35, 0, TAU); g.fill();
		g.restore(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.stroke(skin);
		return (glass.balloon = c);
	};

	class Sky {
		constructor(canvas) {
			this.c = canvas;
			this.ctx = canvas.getContext('2d');
			this.density = parseFloat(canvas.dataset.density || '1');
			this.running = false;
			this.mouse = { x: -9999, y: -9999 };
			this.shooting = null;
			this.w = this.h = this.goal = this.goalExtra = 0;
			this.stars = [];
			this.extra = [];     // added layer: fine star dust and bright flare stars
			this.comets = [];
			this.nextComet = performance.now() + rnd(1500, 3500);
			this.nextGreat = performance.now() + rnd(9000, 16000);
			this.mine = [];      // stars the visitor places
			this.placed = 0;     // how many so far
			this.bursts = [];    // expanding rings
			this.hearts = [];    // heart constellations
			this.warp = 0;
			skies.push(this);
			this.resize();
			if (canvas.hasAttribute('data-interactive')) this.interactive();
			on(window, 'resize', () => this.resize());
			on(window, 'astravita:fx', () => { this.resize(); if (this.running) { this.stop(); this.start(); } });
			canvas.parentElement.addEventListener('pointermove', e => {
				const r = this.c.getBoundingClientRect();
				this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
			});
			canvas.parentElement.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = -9999; });
			if (reduce) { this.draw(0); return; }
			new IntersectionObserver(([en]) => { this.seen = en.isIntersecting; this.seen ? this.start() : this.stop(); }).observe(canvas);
			on(document, 'visibilitychange', () => document.hidden || !this.seen ? this.stop() : this.start());
		}
		interactive() {
			const host = this.c.parentElement;
			const pos = e => { const r = this.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
			const skip = e => e.target.closest('a,button,input,textarea,select,label,.hero-title,.hero-sub,.hero-tagline,.hero-logo,.sky-hint,.hero-signup');
			let clickTimer = null;
			host.addEventListener('click', e => {
				if (skip(e)) return;
				if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; heart(e); return; }   // second click/tap = heart
				const [x, y] = pos(e);
				clickTimer = setTimeout(() => {   // wait: a double click makes a heart instead
					clickTimer = null;
					// its number stays with it: kind, colour and angle come from that, not from the place in the row
					this.mine.push({ x, y, t0: performance.now(), id: this.placed++, a: 1 });
					this.retire(this.mine, 24);
					this.bursts.push({ x, y, t0: performance.now(), col: '240,192,106' });
					host.classList.add('has-stars');
					this.wake();
				}, 230);
			});
			const heart = e => {
				const [x, y] = pos(e);
				const k = Math.min(this.w, this.h) / 120;
				const pts = [];
				for (let i = 0; i < 16; i++) {
					const t = (i / 16) * Math.PI * 2;
					pts.push([x + 16 * Math.pow(Math.sin(t), 3) * k * 0.55,
						y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k * 0.55]);
				}
				this.hearts.push({ pts, t0: performance.now(), a: 1 });
				this.retire(this.hearts, 3);
				this.bursts.push({ x, y, t0: performance.now(), col: '255,51,72' });
				host.classList.add('has-stars');
				this.wake();
				const note = host.querySelector('.love-note');
				if (note) { note.classList.remove('show'); void note.offsetWidth; note.classList.add('show'); }
			};
		}
		resize() {
			const full = fx() === 'full', some = full ? 1 : 0.55;   // lighter levels: fewer stars, fewer pixels
			const dpr = Math.min(window.devicePixelRatio || 1, full ? 1.5 : 1);
			const r = this.c.getBoundingClientRect();
			if (!r.width || !r.height) return;   // hidden just now: keep everything as it is
			const ow = this.w, oh = this.h;
			this.w = r.width; this.h = r.height;
			this.c.width = r.width * dpr; this.c.height = r.height * dpr;
			this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const n = Math.round(Math.min(220, (this.w * this.h) / 6500) * this.density * some);
			const colors = ['255,255,255', '255,255,255', '255,255,255', '240,192,106', '92,200,255', '255,51,72'];
			// stars that are there stay where they are; too many go out one by one (draw)
			this.goal = n;
			if (ow && oh) for (const s of this.stars) { s.x *= this.w / ow; s.y *= this.h / oh; }
			const more = Array.from({ length: Math.max(0, n - this.stars.length) }, () => ({
				x: Math.random() * this.w,
				y: Math.random() * this.h,
				z: Math.random() * 0.9 + 0.1,          // depth for parallax
				r: Math.random() * 1.4 + 0.3,
				tw: Math.random() * Math.PI * 2,       // twinkle phase
				vx: (Math.random() - 0.5) * 0.06,
				vy: (Math.random() - 0.5) * 0.06,
				col: colors[Math.floor(Math.random() * colors.length)]
			}));
			this.stars.push(...more);
			// added layer: keep its stars on resize, only spread them over the new size
			const m = Math.round(Math.min(260, (this.w * this.h) / 4600) * this.density * some);
			if (ow && oh) for (const e of this.extra) { e.x *= this.w / ow; e.y *= this.h / oh; }
			while (this.extra.length < m) this.extra.push(this.star(this.extra.length % 13 === 12));
			this.goalExtra = m;
			if (reduce) this.draw(0); else if (this.seen && !document.hidden) { if (calm()) this.wake(); else this.start(); }
		}
		// Added stars: mostly tiny dim dust; one in thirteen is bright, with a flare
		star(bright) {
			const tint = Math.random();
			const col = bright
				? (tint < 0.55 ? '255,255,255' : tint < 0.78 ? '240,192,106' : tint < 0.94 ? '140,205,255' : '255,110,120')
				: (tint < 0.8 ? '210,225,255' : tint < 0.92 ? '255,226,176' : '150,215,255');
			const s = {
				x: Math.random() * this.w, y: Math.random() * this.h,
				z: bright ? rnd(0.6, 1) : rnd(0.1, 0.9),   // depth for parallax
				r: bright ? rnd(1.2, 1.9) : rnd(0.3, 1.15),
				a: bright ? rnd(0.5, 0.75) : rnd(0.12, 0.42),   // resting brightness
				ta: rnd(0.1, 0.3),                              // how much it twinkles
				sp: bright ? rnd(0.0007, 0.0018) : rnd(0.0004, 0.0013),
				tw: Math.random() * Math.PI * 2,
				vx: rnd(-0.03, 0.03), vy: rnd(-0.03, 0.03),
				fl: bright ? rnd(9, 20) : 0,                    // flare length
				bright, col
			};
			this.plan(s, performance.now() - rnd(0, 5000));
			return s;
		}
		// Next moment this star flashes
		plan(s, t) {
			s.s0 = t + (s.bright ? rnd(500, 4500) : rnd(900, 8000));
			s.s1 = s.s0 + (s.bright ? rnd(400, 1200) : rnd(200, 800));
			s.sa = s.bright ? rnd(0.4, 0.75) : rnd(0.15, 0.4);
		}
		start() {
			if (this.running) return;
			this.running = true; this.last = 0;
			this.raf = requestAnimationFrame(t => this.loop(t));
		}
		stop() { this.running = false; cancelAnimationFrame(this.raf); }
		// something happened: with a still sky, move long enough to show it
		wake() { if (reduce) { this.draw(performance.now()); return; } this.until = performance.now() + 1800; this.start(); }
		loop(t) {
			if (!this.running) return;
			if (calm() && t > (this.until || 0)) { this.draw(t); this.running = false; return; }   // one last picture
			this.raf = requestAnimationFrame(tt => this.loop(tt));
			const gap = t - this.last;
			if (gap < (fx() === 'full' ? 12 : 30)) return;   // at most about 60 pictures a second, lighter: 30
			this.step = Math.min(3, Math.max(1, Math.round(gap / 16.7)));   // so slower pictures do not mean slower flight
			this.last = t;
			this.draw(t);
		}
		// Too many: the oldest fade out where they are, the others stay as they were
		retire(list, max) {
			const now = performance.now(), here = list.filter(m => !m.gone);
			here.slice(0, Math.max(0, here.length - max)).forEach(m => { m.gone = now; });
		}
		fade(list) {
			const now = performance.now();
			for (const m of list) if (m.gone) m.a = reduce ? 0 : Math.max(0, 1 - (now - m.gone) / 900);
			while (list.length && !list[0].a) list.shift();
		}
		draw(t) {
			this.fade(this.mine); this.fade(this.hearts);
			const { ctx, w, h, stars, mouse } = this;
			ctx.clearRect(0, 0, w, h);
			if (stars.length > this.goal) stars.pop();
			if (this.extra.length > this.goalExtra) this.extra.pop();
			if (document.documentElement.dataset.look === 'access') return;   // no scenery
			if (document.documentElement.dataset.look === 'minimal') { this.drawMinimal(); return; }
			if (/^(terminal|matrix|linux|windows)$/.test(document.documentElement.dataset.look)) { this.drawComputer(document.documentElement.dataset.look); return; }
			if (document.documentElement.dataset.look === 'paper') { this.drawPaper(t); return; }
			if (document.documentElement.dataset.look === 'flowers') { this.drawFlowers(t); return; }
			if (document.documentElement.dataset.look === 'woven') { this.drawWoven(t); return; }
			if (document.documentElement.dataset.look === 'amber') { this.drawAmber(t); return; }
			if (document.documentElement.dataset.look === 'aero') { this.drawAero(t); return; }
			this.drawExtra(t);
			const px = mouse.x > -999 ? (mouse.x / w - 0.5) : 0;
			const py = mouse.y > -999 ? (mouse.y / h - 0.5) : 0;
			const pts = [];
			for (const s of stars) {
				s.x += s.vx; s.y += s.vy;
				if (s.x < 0) s.x += w; if (s.x > w) s.x -= w;
				if (s.y < 0) s.y += h; if (s.y > h) s.y -= h;
				const x = s.x - px * 30 * s.z;
				const y = s.y - py * 30 * s.z;
				const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.0012 * s.z + s.tw));
				ctx.beginPath();
				ctx.fillStyle = `rgba(${s.col},${a})`;
				ctx.arc(x, y, s.r * s.z + 0.2, 0, Math.PI * 2);
				ctx.fill();
				if (s.r > 1.45) { // a few bright stars get a cross glint
					ctx.strokeStyle = `rgba(${s.col},${a * 0.35})`;
					ctx.lineWidth = 0.6;
					ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
				}
				pts.push([x, y, s.z]);
			}
			// constellation lines near the cursor
			const R = 150;
			const near = pts.filter(p => (p[0] - mouse.x) ** 2 + (p[1] - mouse.y) ** 2 < R * R);
			ctx.lineWidth = 0.7;
			for (let i = 0; i < near.length; i++) {
				const p = near[i];
				const dm = Math.hypot(p[0] - mouse.x, p[1] - mouse.y);
				ctx.strokeStyle = `rgba(240,192,106,${(1 - dm / R) * 0.55})`;
				ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p[0], p[1]); ctx.stroke();
				for (let j = i + 1; j < near.length; j++) {
					const q = near[j];
					const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
					if (d < 90) {
						ctx.strokeStyle = `rgba(200,212,255,${(1 - d / 90) * 0.35})`;
						ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
					}
				}
			}
			// static faint constellation between neighbours (every frame, cheap: only first 60 stars)
			const lim = fx() === 'full' ? Math.min(60, pts.length) : 0;
			for (let i = 0; i < lim; i++) {
				for (let j = i + 1; j < lim; j++) {
					const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
					if (d < 70) {
						ctx.strokeStyle = `rgba(160,175,230,${(1 - d / 70) * 0.12})`;
						ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
					}
				}
			}
			// warp speed: stars stream out from the centre
			if (this.warp > 0.01) {
				const cx = w / 2, cy = h * 0.42;
				ctx.lineWidth = 1.2;
				for (const s of stars) {
					const dx = s.x - cx, dy = s.y - cy, d = Math.hypot(dx, dy) || 1;
					const v = this.warp * (6 + d * 0.06) * s.z;
					s.x += dx / d * v; s.y += dy / d * v;
					ctx.strokeStyle = `rgba(${s.col},${Math.min(1, this.warp * 1.2)})`;
					ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - dx / d * v * 5, s.y - dy / d * v * 5); ctx.stroke();
					if (s.x < 0 || s.x > w || s.y < 0 || s.y > h) { s.x = cx + (Math.random() - 0.5) * 80; s.y = cy + (Math.random() - 0.5) * 80; }
				}
				this.warp *= 0.965;
			}
			// the visitor's own constellation
			const now = performance.now();
			const mine = this.mine;
			if (mine.length) {
				ctx.lineWidth = 1.2;
				for (let i = 1; i < mine.length; i++) {
					const a = mine[i - 1], b = mine[i];
					ctx.globalAlpha = a.a;
					const k = Math.min(1, (now - b.t0) / 600);
					const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
					g.addColorStop(0, 'rgba(240,192,106,.75)'); g.addColorStop(1, 'rgba(255,51,72,.75)');
					ctx.strokeStyle = g;
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
				}
				for (const m of mine) {
					ctx.globalAlpha = m.a;
					const p = 0.6 + 0.4 * Math.sin((now - m.t0) * 0.004);
					const rg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 16);
					rg.addColorStop(0, `rgba(255,244,214,${p})`); rg.addColorStop(1, 'rgba(255,180,80,0)');
					ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(m.x, m.y, 16, 0, Math.PI * 2); ctx.fill();
					ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2); ctx.fill();
				}
			}
			// heart constellations (double click)
			for (const hz of this.hearts) {
				ctx.globalAlpha = hz.a;
				const k = Math.min(1, (now - hz.t0) / 1400);
				const n = hz.pts.length, upto = k * n;
				ctx.strokeStyle = 'rgba(255,90,110,.8)'; ctx.lineWidth = 1.4;
				ctx.shadowColor = '#ff3348'; ctx.shadowBlur = 10;
				ctx.beginPath();
				for (let i = 0; i <= Math.floor(upto) && i <= n; i++) {
					const [x, y] = hz.pts[i % n];
					if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
				}
				if (upto < n) {
					const i = Math.floor(upto), f = upto - i, [x1, y1] = hz.pts[i % n], [x2, y2] = hz.pts[(i + 1) % n];
					ctx.lineTo(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f);
				}
				ctx.stroke(); ctx.shadowBlur = 0;
				hz.pts.forEach(([x, y], i) => {
					if (i > upto) return;
					const tw = 0.6 + 0.4 * Math.sin(now * 0.005 + i);
					ctx.fillStyle = `rgba(255,236,240,${tw})`; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
				});
			}
			// bursts
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 900);
			for (const b of this.bursts) {
				const k = (now - b.t0) / 900;
				ctx.strokeStyle = `rgba(${b.col},${1 - k})`; ctx.lineWidth = 1.5;
				ctx.beginPath(); ctx.arc(b.x, b.y, 6 + k * 60, 0, Math.PI * 2); ctx.stroke();
				ctx.beginPath(); ctx.arc(b.x, b.y, 3 + k * 28, 0, Math.PI * 2); ctx.stroke();
			}
			// shooting star
			if (!calm()) {
				if (!this.shooting && Math.random() < 0.004) {
					this.shooting = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, l: 0, v: 9 + Math.random() * 6 };
				}
				const s = this.shooting;
				if (s) {
					const n = this.step || 1; s.l += n; s.x += s.v * n; s.y += s.v * 0.45 * n;
					const g = ctx.createLinearGradient(s.x, s.y, s.x - 110, s.y - 50);
					g.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - s.l / 60)})`);
					g.addColorStop(1, 'rgba(255,255,255,0)');
					ctx.strokeStyle = g; ctx.lineWidth = 1.6;
					ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - 110, s.y - 50); ctx.stroke();
					if (s.l > 60 || s.x > w) this.shooting = null;
				}
			}
			if (!calm()) this.drawComets(t);
		}

		/* Paper look: the same sky (stars, clicks, hearts, comets) with pen and folded paper */
		drawPaper(t) {
			const { ctx, w, h, mouse, mine } = this, now = performance.now(), TAU = Math.PI * 2;
			const px = mouse.x > -999 ? (mouse.x / w - 0.5) : 0, py = mouse.y > -999 ? (mouse.y / h - 0.5) : 0;
			const step = Math.floor(t / 260);   // things turn in small jerks, like stop motion
			const stamp = (key, x, y, r, turn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(foldedStar(key), -r, -r, r * 2, r * 2); ctx.restore(); };
			const pen = (col, wd, dash) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash || []); };
			ctx.lineCap = ctx.lineJoin = 'round';
			const near = [];
			// pen stars: small crosses and asterisks that twinkle
			this.stars.forEach((s, i) => {
				s.x = (s.x + s.vx + w) % w; s.y = (s.y + s.vy + h) % h;
				if (this.warp > 0.01) {
					const dx = s.x - w / 2, dy = s.y - h * 0.42;
					s.x += dx * this.warp * 0.05; s.y += dy * this.warp * 0.05;
				}
				if (i % 2) return;
				const x = s.x - px * 30 * s.z, y = s.y - py * 30 * s.z, tw = Math.abs(Math.sin(t * 0.0012 * s.z + s.tw));
				const r = (2 + s.r * 2.6) * (0.65 + tw * 0.5), arms = i % 4 ? 2 : 3;
				pen(`rgba(${s.col === '255,51,72' ? '201,48,60' : s.col === '240,192,106' ? '176,112,10' : '43,58,120'},${0.3 + tw * 0.5})`, 1.2);
				ctx.beginPath();
				for (let k = 0; k < arms; k++) { const a = s.tw + k * Math.PI / arms; ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
				ctx.stroke();
				if (Math.hypot(x - mouse.x, y - mouse.y) < 150) near.push([x, y]);
			});
			this.warp = this.warp > 0.01 ? this.warp * 0.965 : 0;
			// folded paper stars, rocking a little
			for (const s of this.extra) {
				if (!s.bright) continue;
				s.x = (s.x + s.vx + w) % w; s.y = (s.y + s.vy + h) % h;
				const tw = (Math.sin(t * s.sp + s.tw) + 1) / 2, x = s.x - px * 30 * s.z, y = s.y - py * 30 * s.z;
				stamp(s.col === '255,110,120' ? 'red' : s.col === '140,205,255' ? 'blue' : 'gold', x, y, (5 + s.fl * 0.5) * (0.85 + tw * 0.3), s.tw + Math.sin(step * 0.6 + s.tw) * 0.16);
				if (Math.hypot(x - mouse.x, y - mouse.y) < 150) near.push([x, y]);
			}
			// dashed pencil lines to the stars near the pointer
			pen('rgba(43,58,120,.45)', 1, [5, 5]);
			ctx.beginPath(); for (const [x, y] of near) { ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(x, y); } ctx.stroke();
			// the visitor's own constellation
			pen('#2b3a78', 2);
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], k = reduce ? 1 : Math.min(1, (now - b.t0) / 600);
				ctx.globalAlpha = a.a;
				ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
			}
			mine.forEach(m => {
				const i = m.id;
				ctx.globalAlpha = m.a;
				const k = reduce ? 1 : Math.min(1, (now - m.t0) / 350);
				stamp('gold', m.x, m.y, 17 * k * (1.5 - 0.5 * k), i + (1 - k) * 3 + Math.sin(step * 0.7 + i) * 0.12);
			});
			// hearts: red pen, a paper star on every second point
			for (const hz of this.hearts) {
				ctx.globalAlpha = hz.a;
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 1400)) * n;
				pen('#c9303c', 2.4);
				ctx.beginPath();
				for (let i = 0; i <= upto; i++) { const [x, y] = hz.pts[i % n]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
				ctx.stroke();
				hz.pts.forEach(([x, y], i) => { if (i <= upto && i % 2 === 0) stamp('red', x, y, 9, i + Math.sin(step * 0.7 + i) * 0.15); });
			}
			// short pen strokes flying out where a star lands
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 600);
			for (const b of this.bursts) {
				const k = (now - b.t0) / 600;
				pen(`rgba(201,48,60,${1 - k})`, 2);
				ctx.beginPath();
				for (let i = 0; i < 9; i++) { const a = i * TAU / 9; ctx.moveTo(b.x + Math.cos(a) * (18 + k * 26), b.y + Math.sin(a) * (18 + k * 26)); ctx.lineTo(b.x + Math.cos(a) * (26 + k * 34), b.y + Math.sin(a) * (26 + k * 34)); }
				ctx.stroke();
			}
			// comets: a paper star pulling pen-drawn tails
			if (calm()) return;
			this.comingComets(t);
			for (const c of this.comets) {
				const k = (t - c.t0) / c.dur;
				if (k < 0) continue;
				const f = Math.min(1, k * 6, (1 - k) * 4), R = c.great ? 24 : 11;
				ctx.save();
				ctx.globalAlpha = f;
				ctx.translate(c.x + (c.tx - c.x) * k, c.y + (c.ty - c.y) * k);
				ctx.rotate(c.ang);
				for (let i = -2; i <= 2; i++) {
					const L = c.len * (1 - Math.abs(i) * 0.2), o = i * R * 0.42;
					pen(i % 2 ? '#c9303c' : '#2b3a78', c.great ? 2 : 1.4, i % 2 ? [9, 7] : []);
					ctx.beginPath(); ctx.moveTo(-R * 0.7, o);
					ctx.bezierCurveTo(-L * 0.35, o * 1.3 + Math.sin(step + i) * 3, -L * 0.7, o * 1.5 - Math.sin(step + i) * 3, -L, o * 1.9); ctx.stroke();
				}
				ctx.restore();
				ctx.globalAlpha = f;
				stamp(c.great ? 'gold' : c.col === '240,192,106' ? 'gold' : 'blue', c.x + (c.tx - c.x) * k, c.y + (c.ty - c.y) * k, R, step * 0.5);
				ctx.globalAlpha = 1;
			}
			ctx.setLineDash([]);
		}

		/* Flowers look: a swaying meadow, falling petals; clicks plant flowers, comets are dandelion seeds */
		drawFlowers(t) {
			const { ctx, w, h, mouse, mine } = this, now = performance.now();
			const stamp = (key, x, y, r, turn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(bloom(key), -r, -r, r * 2, r * 2); ctx.restore(); };
			const pen = (col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; };
			ctx.lineCap = ctx.lineJoin = 'round';
			// the meadow: tall at the sides, low in the middle where the text is
			if (!this.meadow || this.meadowW !== w) {
				this.meadowW = w;
				const n = Math.round(Math.min(110, w / 11) * this.density * (fx() === 'full' ? 1 : 0.65));
				this.meadow = Array.from({ length: n }, (_, i) => {
					const x = (i + Math.random()) / n * w, side = Math.min(1, Math.abs(x / w - 0.5) * 2);
					return { x, tall: (w < 700 ? 0.55 : 1) * (26 + side * side * 130) * rnd(0.55, 1.25), r: rnd(9, 19) * (w < 700 ? 0.75 : 1), key: i % 3 ? KINDS[Math.floor(Math.random() * 3)] : '', ph: Math.random() * 6.28, green: Math.random() < 0.5 ? '#3f8f55' : '#5fa862' };
				});
			}
			for (const f of this.meadow) {
				const push = Math.abs(mouse.x - f.x) < 90 && h - mouse.y < 260 ? (f.x - mouse.x) * 0.25 : 0;   // bends away from the pointer
				const x = f.x + Math.sin(t * 0.0011 + f.ph) * f.tall * 0.07 + push, y = h - f.tall;
				pen(f.green, f.key ? 2.2 : 3);
				ctx.beginPath(); ctx.moveTo(f.x, h + 4); ctx.quadraticCurveTo(f.x, h - f.tall * 0.6, x, y); ctx.stroke();
				if (f.key) stamp(f.key, x, y, f.r, Math.sin(t * 0.0011 + f.ph) * 0.2 + f.ph);
			}
			// petals on the wind
			this.stars.forEach((s, i) => {
				if (i % 5) return;
				const n = this.step || 1; s.y += (0.18 + s.z * 0.45) * n; s.x += (Math.sin(t * 0.0008 + s.tw) * 0.35 + this.warp * 9) * n;
				if (s.y > h + 20) { s.y = -20; s.x = Math.random() * w; }
				if (s.x > w + 20) s.x = -20;
				ctx.globalAlpha = 0.45 + s.z * 0.5;
				stamp(i % 3 ? 'pink' : 'red', s.x, s.y, 7 + s.z * 9, t * 0.0006 * (s.z + 0.3) + s.tw);
			});
			ctx.globalAlpha = 1;
			this.warp = this.warp > 0.01 ? this.warp * 0.965 : 0;
			// the visitor's own flowers, tied together by a green stem
			pen('#3f8f55', 2.4);
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], k = reduce ? 1 : Math.min(1, (now - b.t0) / 600);
				ctx.globalAlpha = a.a;
				const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.16, cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.16;
				ctx.beginPath(); ctx.moveTo(a.x, a.y);
				ctx.quadraticCurveTo(a.x + (cx - a.x) * k, a.y + (cy - a.y) * k, a.x * (1 - k) ** 2 + 2 * cx * k * (1 - k) + b.x * k * k, a.y * (1 - k) ** 2 + 2 * cy * k * (1 - k) + b.y * k * k); ctx.stroke();
			}
			mine.forEach(m => {
				const i = m.id;
				ctx.globalAlpha = m.a;
				const k = reduce ? 1 : Math.min(1, (now - m.t0) / 500);
				stamp(KINDS[i % 3], m.x, m.y, 24 * k * (1.6 - 0.6 * k), i - (1 - k) * 2 + Math.sin(t * 0.001 + i) * 0.1);
			});
			// hearts made of flowers
			for (const hz of this.hearts) {
				ctx.globalAlpha = hz.a;
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 1400)) * n;
				pen('#3f8f55', 2.4);
				ctx.beginPath();
				for (let i = 0; i <= upto; i++) { const [x, y] = hz.pts[i % n]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
				ctx.stroke();
				hz.pts.forEach(([x, y], i) => { if (i <= upto) stamp(i % 2 ? 'daisy' : 'poppy', x, y, 13, i + Math.sin(t * 0.001 + i) * 0.12); });
			}
			// a few petals fly off where a flower lands
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 900);
			for (const b of this.bursts) {
				const k = (now - b.t0) / 900;
				ctx.globalAlpha = 1 - k;
				for (let i = 0; i < 7; i++) { const a = i * 0.9; stamp('pink', b.x + Math.cos(a) * (20 + k * 50), b.y + Math.sin(a) * (20 + k * 50) + k * k * 30, 8, a + k * 3); }
			}
			ctx.globalAlpha = 1;
			// dandelion seeds in place of comets
			if (calm()) return;
			this.comingComets(t);
			for (const c of this.comets) {
				if (!c.slow) { c.slow = true; c.dur *= c.great ? 1.6 : 6; }   // seeds take their time
				const k = (t - c.t0) / c.dur;
				if (k < 0) continue;
				const R = c.great ? 20 : 11;
				ctx.save();
				ctx.globalAlpha = Math.min(1, k * 6, (1 - k) * 4);
				ctx.translate(c.x + (c.tx - c.x) * k, c.y + (c.ty - c.y) * k + Math.sin(t * 0.0016 + c.len) * 14);
				ctx.rotate(Math.sin(t * 0.0013 + c.len) * 0.35);
				pen('#4c6b5a', 1.1);
				ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, R * 1.5);
				for (let i = -4; i <= 4; i++) { ctx.moveTo(0, 0); ctx.lineTo(Math.sin(i * 0.32) * R, -Math.cos(i * 0.32) * R); }
				ctx.stroke();
				ctx.fillStyle = '#6b4a26'; ctx.beginPath(); ctx.ellipse(0, R * 1.7, 1.8, 4, 0, 0, Math.PI * 2); ctx.fill();
				ctx.restore();
			}
		}

		/* Woven look: rows of embroidery that take colour near the pointer; clicks sew stars, comets are needles */
		drawWoven(t) {
			const { ctx, w, h, mouse, mine } = this, now = performance.now(), red = THREADS[0];
			const pen = (col, wd, dash) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.setLineDash(dash || []); };
			ctx.lineCap = 'round';
			const gap = w < 700 ? 104 : 148, plain = sewnStar('#c3b9a6', '#cfc6b5');
			for (let j = 0, y = gap * 0.6; y < h; y += gap * 0.62, j++) for (let i = 0, x = (j % 2 ? 0 : gap / 2); x < w + 30; x += gap, i++) {
				const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 230);
				const turn = Math.max(0, Math.sin(t * 0.0006 + i * 2.4 + j * 5.1) - 0.86) * 5;   // one here and there by itself
				const dye = Math.min(1, near * 1.5 + (calm() ? 0 : turn));
				ctx.globalAlpha = 0.75; ctx.drawImage(plain, x - 17, y - 17, 34, 34);
				if (dye > 0.02) { ctx.globalAlpha = dye; const c = THREADS[(i + j) % 3]; ctx.drawImage(sewnStar(c[0], c[1]), x - 17, y - 17, 34, 34); }
			}
			ctx.globalAlpha = 1;
			this.warp = this.warp > 0.01 ? this.warp * 0.965 : 0;
			// the visitor's stars, joined by a running stitch
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], k = reduce ? 1 : Math.min(1, (now - b.t0) / 500);
				ctx.globalAlpha = a.a;
				pen(red[1], 2.6, [9, 7]);
				ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
			}
			const needle = (x, y, ang, L) => {
				ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.setLineDash([]);
				ctx.fillStyle = '#6d7480'; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, 2.4); ctx.lineTo(-L * 0.12, 0); ctx.lineTo(0, -2.4); ctx.fill();
				ctx.fillStyle = '#eef1f5'; ctx.fillRect(1, -0.8, L * 0.16, 1.6);
				ctx.restore();
			};
			const last = mine[mine.length - 1];
			ctx.globalAlpha = 1;
			if (last && mouse.x > -999 && !reduce) {   // the thread is still in the needle
				const dx = mouse.x - last.x, dy = mouse.y - last.y, sag = Math.max(0, 90 - Math.hypot(dx, dy) * 0.12);
				pen(red[1], 1.8);
				ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.quadraticCurveTo(last.x + dx / 2, last.y + dy / 2 + sag, mouse.x, mouse.y); ctx.stroke();
				needle(mouse.x, mouse.y, Math.atan2(dy - sag, dx), 34);
			}
			mine.forEach(m => {   // sewn row by row
				const i = m.id;
				ctx.globalAlpha = m.a;
				const c = THREADS[i % 3], k = reduce ? 1 : Math.min(1, Math.ceil((now - m.t0) / 600 * 11) / 11), R = 33;
				if (k > 0) ctx.drawImage(sewnStar(c[0], c[1]), 0, 0, 132, 132 * k, m.x - R, m.y - R, R * 2, R * 2 * k);
			});
			// hearts: filled with stitches from the top down. Every stitch is drawn once, on a canvas of its own
			for (const hz of this.hearts) {
				ctx.globalAlpha = hz.a;
				if (!hz.cloth) {
					const p = new Path2D('M' + hz.pts.map(q => q.join(' ')).join('L') + 'Z'), xs = hz.pts.map(q => q[0]), ys = hz.pts.map(q => q[1]);
					const x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys), u = Math.max(8, (x1 - x0) / 13);
					Object.assign(hz, { u, x0, y0, W: x1 - x0 + u * 2, H: y1 - y0 + u * 2, cells: [], sewn: 0, cloth: document.createElement('canvas') });
					hz.cloth.width = hz.W * 2; hz.cloth.height = hz.H * 2;
					hz.g = hz.cloth.getContext('2d');
					for (let y = y0; y <= y1; y += u) for (let x = x0; x <= x1; x += u) if (hz.g.isPointInPath(p, x, y)) hz.cells.push([x - x0 + u, y - y0 + u]);
					hz.g.scale(2, 2); hz.g.lineCap = 'round'; hz.g.lineWidth = u * 0.3;
				}
				const upto = Math.min(hz.cells.length, reduce ? 1e4 : Math.ceil((now - hz.t0) / 1400 * hz.cells.length)), a = hz.u * 0.33;
				if (upto > hz.sewn) {
					const some = hz.cells.slice(hz.sewn, upto);
					hz.sewn = upto;
					[-1, 1].forEach((s, i) => { hz.g.strokeStyle = red[i]; hz.g.beginPath(); for (const [x, y] of some) { hz.g.moveTo(x - a, y - a * s); hz.g.lineTo(x + a, y + a * s); } hz.g.stroke(); });
				}
				ctx.drawImage(hz.cloth, hz.x0 - hz.u, hz.y0 - hz.u, hz.W, hz.H);
			}
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 600);
			for (const b of this.bursts) {   // cut ends of thread
				const k = (now - b.t0) / 600;
				ctx.globalAlpha = 1 - k; pen(red[1], 2);
				ctx.beginPath();
				for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 40 + k * 22; ctx.moveTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); ctx.lineTo(b.x + Math.cos(a + 0.1) * (r + 10), b.y + Math.sin(a + 0.1) * (r + 10)); }
				ctx.stroke();
			}
			ctx.globalAlpha = 1;
			// needles sewing across the cloth in place of comets
			if (!calm()) {
				this.comingComets(t);
				for (const c of this.comets) {
					if (!c.slow) { c.slow = true; c.dur *= c.great ? 1 : 3; }
					const k = (t - c.t0) / c.dur;
					if (k < 0) continue;
					const go = Math.min(1, k * 1.3), x = c.x + (c.tx - c.x) * go, y = c.y + (c.ty - c.y) * go, c2 = THREADS[c.great ? 0 : 1];
					ctx.globalAlpha = Math.min(1, (1 - k) * 4) * 0.85;
					pen(c2[1], c.great ? 3 : 2, [10, 8]);
					ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(x, y); ctx.stroke();
					if (go < 1) needle(x, y, c.ang, c.great ? 46 : 30);
				}
				ctx.globalAlpha = 1;
			}
			ctx.setLineDash([]);
		}

		/* Minimal look: an empty page; clicks leave dots joined by a thin line */
		// Terminal, Matrix, Linux desktop, Classic Windows: what a click leaves, and the heart. Nothing else is on the canvas.
		drawComputer(look) {
			const { ctx, mine } = this, now = performance.now(), mono = '"JetBrains Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace';
			const text = look === 'terminal' || look === 'matrix', code = m => String.fromCharCode(0x30A2 + Math.floor(m.t0 * 7 + m.x) % 80);
			ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
			const sign = (x, y, s, size, color) => { ctx.font = `700 ${size}px ${mono}`; ctx.fillStyle = color; ctx.fillText(s, x, y); };
			const pane = (x, y, k) => {   // a small window
				const w = 46 * k, h = 34 * k, l = Math.round(x - w / 2), o = Math.round(y - h / 2);
				if (look === 'linux') {
					ctx.fillStyle = '#2e2b32'; ctx.beginPath(); ctx.roundRect(l, o, w, h, 6); ctx.fill();
					ctx.fillStyle = '#4a4551'; ctx.beginPath(); ctx.roundRect(l, o, w, 11 * k, [6, 6, 0, 0]); ctx.fill();
					ctx.fillStyle = '#ff7a45'; ctx.beginPath(); ctx.arc(l + w - 7 * k, o + 5.5 * k, 3 * k, 0, 7); ctx.fill();
				} else {
					ctx.fillStyle = '#0a0a0a'; ctx.fillRect(l, o, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(l, o, w - 1, h - 1);
					ctx.fillStyle = '#808080'; ctx.fillRect(l + 1, o + 1, w - 2, h - 2); ctx.fillStyle = '#c0c0c0'; ctx.fillRect(l + 1, o + 1, w - 3, h - 3);
					ctx.fillStyle = '#000080'; ctx.fillRect(l + 3, o + 3, w - 7, 8 * k); ctx.fillStyle = '#fff'; ctx.fillRect(l + 4, o + 5 + 8 * k, w - 9, h - 10 - 8 * k);
				}
				sign(x, y + 6 * k, '✦', 13 * k, look === 'linux' ? '#ffc06b' : '#c00000');
			};
			const line = look === 'terminal' ? '#ffb000' : look === 'matrix' ? '#3dff7c' : look === 'linux' ? '#ffc06b' : '#fff';
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], k = reduce ? 1 : Math.min(1, (now - b.t0) / 400), d = Math.hypot(b.x - a.x, b.y - a.y);
				ctx.globalAlpha = a.a;
				if (text) { const step = 15; for (let q = step * 1.3; q < d * k - step * 0.8; q += step) sign(a.x + (b.x - a.x) * q / d, a.y + (b.y - a.y) * q / d, look === 'matrix' ? String(Math.floor(a.t0 + q) % 2) : '.', 13, line); } else {
					ctx.strokeStyle = line; ctx.lineWidth = look === 'linux' ? 2 : 1; ctx.setLineDash(look === 'linux' ? [] : [3, 3]);
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke(); ctx.setLineDash([]);
				}
			}
			for (const m of mine) {
				const k = reduce ? 1 : Math.min(1, 0.6 + (now - m.t0) / 400);
				ctx.globalAlpha = m.a;
				if (look === 'terminal') sign(m.x, m.y + 4, '*', 34, '#ffcb6b'); else if (look === 'matrix') { ctx.shadowColor = '#3dff7c'; ctx.shadowBlur = 12; sign(m.x, m.y, code(m), 26, '#eafff1'); ctx.shadowBlur = 0; } else pane(m.x, m.y, k);
			}
			for (const hz of this.hearts) {
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 900)) * n;
				ctx.globalAlpha = hz.a;
				for (let i = 0; i < upto; i++) {
					const [x, y] = hz.pts[i];
					if (look === 'terminal') sign(x, y, '♥', 20, '#ffcb6b'); else if (look === 'matrix') sign(x, y, String.fromCharCode(0x30A2 + i * 5 % 80), 18, '#3dff7c'); else if (look === 'linux') { ctx.fillStyle = '#ff7a45'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); } else { ctx.fillStyle = '#ff2a2a'; ctx.fillRect(Math.round(x) - 7, Math.round(y) - 7, 14, 14); }
				}
			}
			ctx.globalAlpha = 1; this.bursts = []; this.warp = 0;
		}
		drawMinimal() {
			const { ctx, mine } = this, now = performance.now(), TAU = Math.PI * 2;
			ctx.lineWidth = 1; ctx.strokeStyle = ctx.fillStyle = '#111';
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], k = reduce ? 1 : Math.min(1, (now - b.t0) / 400);
				ctx.globalAlpha = a.a; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
			}
			for (const m of mine) { ctx.globalAlpha = m.a; ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, TAU); ctx.fill(); }
			ctx.strokeStyle = '#d3202f'; ctx.lineWidth = 1.5;
			for (const hz of this.hearts) {
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 900)) * n;
				ctx.globalAlpha = hz.a; ctx.beginPath();
				for (let i = 0; i <= upto; i++) ctx.lineTo(...hz.pts[i % n]);
				ctx.stroke();
			}
			ctx.globalAlpha = 1; this.bursts = []; this.warp = 0;
		}
		/* Frutiger Aero look, what stands still: bands of light, clouds, hills with grass, the lake. Painted once per size. */
		aeroLand(top, k) {
			const { w, h } = this, q = this.c.width / w, key = [w, h, top, q].join();
			if (this.land && this.land.key === key) return this.land.c;
			const c = document.createElement('canvas'), g = c.getContext('2d'), TAU = Math.PI * 2;
			c.width = this.c.width; c.height = this.c.height; g.scale(q, q);
			for (const [y0, y1, y2, wd, a] of [[0.62, 0.1, 0.5, 90, 0.2], [0.75, 0.3, 0.34, 46, 0.26], [0.5, 0.06, 0.62, 20, 0.34]]) {
				g.fillStyle = `rgba(255,255,255,${a})`;
				g.beginPath(); g.moveTo(-10, top * y0); g.bezierCurveTo(w * 0.3, top * y1, w * 0.6, top * (y2 + 0.35), w + 10, top * y2);
				g.lineTo(w + 10, top * y2 + wd * 0.3); g.bezierCurveTo(w * 0.6, top * (y2 + 0.35) + wd, w * 0.3, top * y1 + wd, -10, top * y0 + 4); g.fill();
			}
			// the sun's rays
			g.save(); g.translate(w * 0.84, h * 0.12);
			for (let i = 0; i < 16; i++) {
				const L = top * (0.9 + i * 7 % 5 * 0.16), f = g.createRadialGradient(0, 0, 20, 0, 0, L);
				f.addColorStop(0, 'rgba(255,255,255,.34)'); f.addColorStop(1, 'rgba(255,255,255,0)');
				g.rotate(TAU / 16 + (i % 3 - 1) * 0.05); g.fillStyle = f;
				g.beginPath(); g.moveTo(0, 0); g.lineTo(L, -L * (0.03 + i % 4 * 0.012)); g.lineTo(L, L * (0.03 + i % 3 * 0.014)); g.fill();
			}
			g.restore();
			const cloud = (x, y, s) => {
				for (const [dx, dy, r] of [[-62, 8, 26], [-30, -8, 36], [8, -20, 44], [46, -4, 34], [76, 10, 22], [10, 10, 40]]) {
					const f = g.createRadialGradient(x + dx * s, y + (dy - 10) * s, 0, x + dx * s, y + dy * s, r * s);
					f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(0.6, 'rgba(255,255,255,.6)'); f.addColorStop(1, 'rgba(255,255,255,0)');
					g.fillStyle = f; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill();
				}
			};
			// aurora: soft curtains of green and blue light, as on the desktops of 2007
			g.globalCompositeOperation = 'screen';
			for (const [x0, y0, x1, y1, wd, col] of [[-0.05, 0.75, 1.05, 0.08, 0.34, '120,255,190'], [-0.05, 0.42, 1.05, 0.5, 0.24, '150,240,255'], [-0.05, 0.12, 1.05, 0.75, 0.16, '205,255,130']]) {
				for (let j = 0; j < 7; j++) {   // thin sheets laid over each other
					const o = top * wd * (j / 7), f = g.createLinearGradient(0, 0, w, 0);
					f.addColorStop(0, `rgba(${col},0)`); f.addColorStop(0.45, `rgba(${col},.1)`); f.addColorStop(0.8, `rgba(${col},.05)`); f.addColorStop(1, `rgba(${col},0)`);
					g.fillStyle = f; g.beginPath(); g.moveTo(w * x0, top * y0 + o);
					g.bezierCurveTo(w * 0.35, top * (y0 - 0.55) + o, w * 0.6, top * (y1 + 0.6) + o * 0.6, w * x1, top * y1 + o);
					g.lineTo(w * x1, top * (y1 + wd) + o * 0.3); g.bezierCurveTo(w * 0.6, top * (y1 + 0.6 + wd) + o, w * 0.35, top * (y0 - 0.55 + wd) + o, w * x0, top * (y0 + wd) + o); g.fill();
				}
			}
			g.globalCompositeOperation = 'source-over';
			cloud(w * 0.05, top * 0.3, 1.1 * k); cloud(w * 0.55, top * 0.16, 0.8 * k); cloud(w * 0.95, top * 0.52, 1.25 * k); cloud(w * 0.3, top * 0.66, 0.7 * k);
			const lake = g.createLinearGradient(0, top + 40 * k, 0, h);
			lake.addColorStop(0, '#93dcf5'); lake.addColorStop(0.45, '#c3ecfa'); lake.addColorStop(1, 'rgba(210,240,251,0)');
			g.fillStyle = lake; g.fillRect(0, top + 40 * k, w, h);
			const hills = [
				[-78, 34, 0.0042, 0.4, '#a6e3c4', '#74cba0'], [-44, 30, 0.0057, 2.1, '#a9e65c', '#5fbf3a'], [4, 24, 0.0036, 4.4, '#d3f884', '#7fce2c']
			];
			const at = this.aeroHill = (i, x) => top + (hills[i][0] + Math.sin(x * hills[i][2] + hills[i][3]) * hills[i][1] + Math.sin(x * hills[i][2] * 2.3 + i) * 7) * k;
			// a clean glass city far away
			[[0.135, 84, 24], [0.153, 128, 20], [0.169, 70, 26], [0.482, 96, 24], [0.5, 150, 20], [0.516, 112, 28], [0.845, 70, 22], [0.861, 122, 20], [0.877, 92, 26]].forEach(([fx0, H, W], i) => {
				if (w < 700) { H *= 0.7; W *= 0.7; }
				const x = w * fx0, y = top - 60 * k, f = g.createLinearGradient(x, 0, x + W * k, 0);
				f.addColorStop(0, 'rgba(232,250,255,.95)'); f.addColorStop(0.45, 'rgba(126,200,236,.9)'); f.addColorStop(0.5, 'rgba(84,170,216,.9)'); f.addColorStop(1, 'rgba(176,228,248,.9)');
				g.fillStyle = f; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - H * k + (i % 3) * 7 * k); g.quadraticCurveTo(x + W * k * 0.5, y - H * k - 12 * k, x + W * k, y - H * k + (i % 2) * 12 * k); g.lineTo(x + W * k, y); g.fill();
				g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath();
				for (let yy = y - 12 * k; yy > y - H * k + 14 * k; yy -= 8 * k) { g.moveTo(x + 2, yy); g.lineTo(x + W * k - 2, yy); }
				g.stroke();
			});
			hills.forEach(([, , , , lite, deep], i) => {
				const f = g.createLinearGradient(0, top - 110 * k, 0, top + 80 * k);
				f.addColorStop(0, lite); f.addColorStop(1, deep);
				g.fillStyle = f; g.beginPath(); g.moveTo(0, at(i, 0));
				for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, at(i, x));
				for (let x = w + 12; x >= -12; x -= 12) g.lineTo(x, top + (62 + Math.sin(x * 0.006) * 9) * k);
				g.fill();
				g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath();
				for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, at(i, x) + 1);
				g.stroke();
			});
			g.lineCap = 'round';   // grass on the near hill
			for (let x = 0, i = 0; x < w; x += 5, i++) {
				const y = at(2, x) + 2, n = (5 + (i * 7 % 9)) * k, lean = (i * 5 % 7 - 3) * k;
				g.strokeStyle = i % 3 ? '#8ed53a' : '#5fae1c'; g.lineWidth = 1.8;
				g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - n * 0.6, x + lean, y - n); g.stroke();
			}
			for (let x = 41, i = 0; x < w; x += 74 + i * 37 % 91, i++) {   // daisies
				const y = at(2, x) + (6 + i * 23 % 38) * k, r = (4.5 + i % 3 * 1.5) * k;
				g.strokeStyle = '#4c9a14'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y + r * 2.4); g.stroke();
				g.fillStyle = '#fff';
				for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(x + Math.cos(j * TAU / 9) * r * 0.7, y + Math.sin(j * TAU / 9) * r * 0.5, r * 0.5, r * 0.24, j * TAU / 9, 0, TAU); g.fill(); }
				g.fillStyle = '#ffc21f'; g.beginPath(); g.ellipse(x, y, r * 0.34, r * 0.28, 0, 0, TAU); g.fill();
			}
			for (let x = 23, i = 0; x < w; x += 61 + i * 13 % 47, i++) {   // dew
				const y = at(2, x) + (12 + i * 17 % 34) * k, r = (3 + i % 3 * 1.6) * k, f = g.createRadialGradient(x, y + r * 0.5, 0, x, y, r);
				f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(0.7, 'rgba(190,255,170,.5)'); f.addColorStop(1, 'rgba(40,110,20,.55)');
				g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
				g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, TAU); g.fill();
			}
			g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath();   // the shore
			for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, top + (62 + Math.sin(x * 0.006) * 9) * k + 1);
			g.stroke();
			for (const [d, r, col] of [[0.2, 16, '190,255,120'], [0.36, 34, '255,255,255'], [0.5, 11, '120,220,255'], [0.62, 52, '200,245,255']]) {   // the sun in the lens
				g.fillStyle = `rgba(${col},.2)`; g.beginPath(); g.arc(w * (0.84 - d * 0.75), h * 0.12 + top * d * 0.9, r * k, 0, TAU); g.fill();
			}
			for (let i = 0; i < 22; i++) {   // soft discs of light, out of focus
				const x = (i * 0.618 % 1) * w, y = (i * 0.277 % 1) * top * 0.95, r = (10 + i * 29 % 46) * k;
				g.fillStyle = `rgba(${['255,255,255', '214,255,150', '160,236,255'][i % 3]},${0.1 + i % 4 * 0.035})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
				g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.stroke();
			}
			this.land = { key, c };
			return c;
		}
		/* Frutiger Aero look: hills, turbines and a lake under rising bubbles; clicks blow bubbles, comets are fish */
		drawAero(t) {
			const { ctx, w, h, mine } = this, now = performance.now(), TAU = Math.PI * 2;
			const small = h < 560, k = small ? 0.62 : 1, top = Math.round(small ? h * 0.72 : Math.min(h * 0.45, innerHeight * 0.58));
			if (this.hz !== top) { this.hz = top; this.c.parentElement.style.setProperty('--hz', top + 'px'); }
			const T = calm() ? 9000 : t, n = calm() ? 0 : this.step || 1;
			ctx.drawImage(this.aeroLand(top, k), 0, 0, w, h);
			ctx.lineJoin = ctx.lineCap = 'round';
			// wind turbines
			for (const [fx0, s, i] of [[0.035, 1, 0], [0.105, 0.72, 1], [0.905, 0.76, 1], [0.965, 1.05, 0]]) {
				if (small && fx0 < 0.5) continue;   // the title stands there
				const x = w * fx0, y = this.aeroHill(i, x) + 6, H = 150 * s * k;
				ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(9,82,130,.4)'; ctx.lineWidth = 1;
				ctx.beginPath(); ctx.moveTo(x - 3.6 * s, y); ctx.lineTo(x - 1.5 * s, y - H); ctx.lineTo(x + 1.5 * s, y - H); ctx.lineTo(x + 3.6 * s, y); ctx.fill(); ctx.stroke();
				ctx.save(); ctx.translate(x, y - H); ctx.rotate(T * 0.0007 / s + fx0 * 40);
				for (let b = 0; b < 3; b++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7 * s * k, -H * 0.16, 0.6, -H * 0.5); ctx.quadraticCurveTo(-2.4 * s * k, -H * 0.2, 0, 0); ctx.fill(); ctx.stroke(); }
				ctx.beginPath(); ctx.arc(0, 0, 4 * s * k, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
			}
			// a glossy balloon drifts over the hills
			{
				const s = 0.62 * k, x = ((T * 0.008 + w * 0.25) % (w + 200)) - 100, y = top * 0.3 + Math.sin(T * 0.0005) * 12;
				ctx.drawImage(balloon(), x - 50 * s, y - 62 * s, 100 * s, 150 * s);
			}
			// butterflies over the grass
			[[0.2, 0.7, '#ff8a1c', '#ffd34d'], [0.66, 0.62, '#1c8fe6', '#8fe2ff'], [0.9, 0.78, '#6cbf1a', '#dcff7a']].forEach(([fx, fy, a, b], i) => {
				if (small && i === 2) return;
				const q = T * 0.00022 + i * 2.1, x = w * fx + Math.sin(q) * 130 * k + Math.sin(q * 2.7) * 40 * k, y = top * fy + Math.cos(q * 1.6) * 52 * k + Math.sin(T * 0.004 + i) * 5;
				const flap = calm() ? 0.8 : 0.3 + Math.abs(Math.sin(T * 0.011 + i)) * 0.7, s = (1 + i * 0.1) * (small ? 0.8 : 1);
				ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(q) * 0.35); ctx.scale(s, s);
				for (const d of [-1, 1]) {
					ctx.save(); ctx.scale(d * flap, 1);
					ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(4, -18, 22, -22, 22, -9); ctx.bezierCurveTo(22, 0, 8, 3, 0, 1); ctx.bezierCurveTo(8, 2, 17, 6, 14, 13); ctx.bezierCurveTo(10, 19, 1, 10, 0, 3); ctx.fill();
					ctx.fillStyle = b; ctx.beginPath(); ctx.ellipse(13, -9, 6, 4.4, -0.5, 0, TAU); ctx.fill();
					ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(11, -13, 6, 1.8, -0.4, 0, TAU); ctx.fill();
					ctx.restore();
				}
				ctx.fillStyle = '#0a2c45'; ctx.beginPath(); ctx.ellipse(0, 1, 1.5, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
			});
			// light on the lake
			ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
			for (let i = 0; i < 26; i++) {
				const y = top + 84 * k + i * i * 0.55 * k, wd = 14 + i * 2.2;
				if (y > h) break;
				const x = (i * 0.381 % 1) * w + Math.sin(T * 0.0005 + i) * 16;
				ctx.globalAlpha = Math.max(0, 0.45 + Math.sin(T * 0.0016 + i * 2.1) * 0.45);
				ctx.beginPath(); ctx.moveTo(x - wd, y); ctx.quadraticCurveTo(x, y - 4, x + wd, y); ctx.stroke();
			}
			// bubbles on their way up
			const plain = bubble('plain');
			this.stars.forEach((s, i) => {
				if (i % 4) return;
				const R = i % 24 === 0 ? 20 + s.r * 9 : 4 + s.r * 6;
				s.y -= (0.16 + s.z * 0.4 + this.warp * 9) * n;
				if (s.y < -60) { s.y = h + 40; s.x = Math.random() * w; }
				ctx.globalAlpha = 0.5 + s.z * 0.45;
				ctx.drawImage(plain, s.x + Math.sin(T * 0.0007 + s.tw) * 14 - R, s.y - R, R * 2, R * 2);
			});
			ctx.globalAlpha = 1;
			this.warp = this.warp > 0.01 ? this.warp * 0.965 : 0;
			// the visitor's bubbles on a ribbon of light
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], u = reduce ? 1 : Math.min(1, (now - b.t0) / 600), bend = (b.id % 2 ? 1 : -1) * 0.16;
				const cx = (a.x + b.x) / 2 - (b.y - a.y) * bend, cy = (a.y + b.y) / 2 + (b.x - a.x) * bend;
				const mx = a.x + (cx - a.x) * u, my = a.y + (cy - a.y) * u, nx = cx + (b.x - cx) * u, ny = cy + (b.y - cy) * u;
				ctx.globalAlpha = a.a;
				for (const [col, wd] of [['rgba(255,255,255,.75)', 9], ['#33a9e8', 4], ['#d3ff7d', 1.6]]) {
					ctx.strokeStyle = col; ctx.lineWidth = wd;
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, mx + (nx - mx) * u, my + (ny - my) * u); ctx.stroke();
				}
			}
			mine.forEach(m => {
				const i = m.id, u = reduce ? 1 : Math.min(1, (now - m.t0) / 520), R = 33 * (1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
				const y = m.y + (calm() ? 0 : Math.sin(T * 0.0014 + i) * 3);
				ctx.globalAlpha = m.a;
				ctx.drawImage(bubble(INSIDE[i % 3]), m.x - R, y - R, R * 2, R * 2);
			});
			for (const hz of this.hearts) {   // one glossy heart
				const u = reduce ? 1 : Math.min(1, (now - hz.t0) / 700), s = Math.max(0, 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
				const xs = hz.pts.map(p => p[0]), ys = hz.pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
				ctx.save(); ctx.globalAlpha = hz.a;
				ctx.translate((x0 + x1) / 2, (y0 + y1) / 2); ctx.scale(s, s); ctx.translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
				ctx.beginPath(); hz.pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
				const f = ctx.createLinearGradient(0, y0, 0, y1);
				f.addColorStop(0, '#ff8fa6'); f.addColorStop(0.45, '#ee2f55'); f.addColorStop(0.7, '#c40f38'); f.addColorStop(1, '#ff6f8d');
				ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
				ctx.clip();
				const g = ctx.createLinearGradient(0, y0, 0, y0 + (y1 - y0) * 0.5);
				g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,.12)');
				ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y0 + (y1 - y0) * 0.16, (x1 - x0) * 0.44, (y1 - y0) * 0.3, 0, 0, TAU); ctx.fill();
				ctx.restore();
			}
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 900);
			for (const b of this.bursts) for (let i = 0; i < 7; i++) {   // small bubbles fly out
				const u = (now - b.t0) / 900, a = i * TAU / 7 + b.x, d = 30 + u * (34 + i % 3 * 16), R = (5 + i % 3 * 3) * (1 - u * 0.4);
				ctx.globalAlpha = 1 - u; ctx.drawImage(plain, b.x + Math.cos(a) * d - R, b.y + Math.sin(a) * d - u * 26 - R, R * 2, R * 2);
			}
			ctx.globalAlpha = 1;
			// fish in place of comets; the great one travels in a bubble
			if (calm()) return;
			this.comingComets(t);
			for (const c of this.comets) {
				if (!c.slow) { c.slow = true; c.dur *= c.great ? 1.5 : 8; c.y = rnd(0.12, 0.6) * top; c.ty = rnd(0.12, 0.6) * top; c.x = c.tx > c.x ? -70 : w + 70; c.tx = c.x < 0 ? w + 90 : -90; }
				const u = (t - c.t0) / c.dur;
				if (u < 0) continue;
				const R = c.great ? 44 : 10 + c.wd * 3;
				ctx.save(); ctx.translate(c.x + (c.tx - c.x) * u, c.y + (c.ty - c.y) * u + Math.sin(t * 0.0013 + c.len) * 14);
				if (c.tx < c.x) ctx.scale(-1, 1);
				ctx.rotate(Math.sin(t * 0.004 + c.len) * 0.07);
				if (c.great) ctx.drawImage(bubble('fish'), -R, -R, R * 2, R * 2);
				else fishAt(ctx, 0, 0, R, c.len % 2 < 1 ? '#ffb326' : '#37b1ee', c.len % 2 < 1 ? '#d4490a' : '#0a5fae');
				ctx.restore();
			}
		}
		/* Amber look: the sea at sunset with waves running up the sand; clicks drop amber, comets are gulls */
		drawAmber(t) {
			const { ctx, w, h, mine } = this, now = performance.now(), TAU = Math.PI * 2;
			const top = Math.round(Math.min(h * 0.5, innerHeight * 0.66)), sea = Math.min(150, h * 0.2);
			if (this.hz !== top) { this.hz = top; this.c.parentElement.style.setProperty('--hz', top + 'px'); }
			const T = calm() ? 9000 : t;   // a calm sea stands still
			const edge = (y0, amp, len, speed, ph) => x => y0 + Math.sin(x / len + T * speed + ph) * amp + Math.sin(x / (len * 0.43) - T * speed * 0.7 + ph * 2) * amp * 0.45;
			const line = f => { for (let x = 0; x <= w + 20; x += 20) ctx.lineTo(x, f(x)); };
			ctx.lineJoin = ctx.lineCap = 'round';
			// the wave that runs up the beach and slides back; now and then a big one
			const s = (Math.sin(T * 0.00055) + 1) / 2, big = Math.max(0, Math.sin(T * 0.00021)) ** 4;
			const reach = sea + 26 + s * 46 + big * s * Math.min(190, h * 0.16) + this.warp * 60;
			const wash = edge(top + reach, 9, 130, 0.0006, 1);
			ctx.fillStyle = 'rgba(150,104,48,.2)';   // wet sand
			ctx.beginPath(); ctx.moveTo(0, top + sea); line(x => Math.max(wash(x) + 8, top + sea + 60 + Math.sin(x / 170) * 10)); ctx.lineTo(w + 20, top + sea); ctx.fill();
			const back = ctx.createLinearGradient(0, top, 0, top + reach + 12);
			back.addColorStop(0, '#e9c583'); back.addColorStop(0.12, '#86c4b8'); back.addColorStop(0.55, '#8fd0c4'); back.addColorStop(1, 'rgba(206,238,226,.72)');
			ctx.fillStyle = back;
			ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(w + 20, top); ctx.lineTo(w + 20, wash(w + 20)); for (let x = Math.ceil(w / 20) * 20; x >= -20; x -= 20) ctx.lineTo(x, wash(x)); ctx.fill();
			ctx.strokeStyle = '#fffdf4'; ctx.lineWidth = 5; ctx.beginPath(); line(wash); ctx.stroke();
			ctx.strokeStyle = 'rgba(255,253,244,.6)'; ctx.lineWidth = 2; ctx.setLineDash([26, 14, 8, 18]); ctx.beginPath(); line(x => wash(x) - 13 + Math.sin(x / 40) * 3); ctx.stroke(); ctx.setLineDash([]);
			for (let i = 0; i < 4; i++) {   // rollers
				const y = top + sea * (0.16 + i * 0.24), f = edge(y, 2 + i * 2, 60 + i * 34, 0.0009 - i * 0.0001, i * 2);
				ctx.fillStyle = `rgba(34,122,122,${0.1 + i * 0.03})`;
				ctx.beginPath(); ctx.moveTo(0, y + 14 + i * 6); line(f); ctx.lineTo(w + 20, y + 14 + i * 6); ctx.fill();
				ctx.strokeStyle = `rgba(255,253,240,${0.35 + i * 0.12})`; ctx.lineWidth = 1 + i * 0.6; ctx.setLineDash([60 + i * 30, 50]); ctx.lineDashOffset = -T * 0.012 * (i + 1);
				ctx.beginPath(); line(f); ctx.stroke(); ctx.setLineDash([]);
			}
			// the sun's road on the water
			ctx.fillStyle = '#fff6c9';
			for (let i = 0; i < 30; i++) {
				const k = i / 30, y = top + 3 + k * sea * 0.95, wd = 10 + k * 34;
				ctx.globalAlpha = Math.max(0, 0.35 + Math.sin(T * 0.002 + i * 2.3) * 0.5) * (1 - k * 0.5);
				ctx.fillRect(w * (innerWidth > 900 ? 0.92 : 0.78) + Math.sin(i * 7.7) * (18 + k * 46) - wd / 2, y, wd, 2 + k * 1.5);
			}
			ctx.globalAlpha = 1;
			// a small boat on the horizon
			const bx = ((T * 0.006 + w * 0.2) % (w + 160)) - 80;
			ctx.save(); ctx.translate(bx, top + 5); ctx.rotate(Math.sin(T * 0.001) * 0.04);
			ctx.fillStyle = '#7a3a12'; ctx.beginPath(); ctx.moveTo(-17, -4); ctx.lineTo(19, -4); ctx.lineTo(12, 5); ctx.lineTo(-11, 5); ctx.fill();
			ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(1, -42); ctx.lineTo(1, -7); ctx.lineTo(20, -7); ctx.fill();
			ctx.fillStyle = '#9c1427'; ctx.beginPath(); ctx.moveTo(-2, -34); ctx.lineTo(-2, -7); ctx.lineTo(-15, -7); ctx.fill();
			ctx.restore();
			this.warp = this.warp > 0.01 ? this.warp * 0.965 : 0;
			// the visitor's amber on a string of beads
			const bead = (x, y, r) => ctx.drawImage(pebble(1), x - r, y - r, r * 2, r * 2);
			for (let i = 1; i < mine.length; i++) {
				const a = mine[i - 1], b = mine[i], d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(d / 17)), sag = Math.min(46, d * 0.14);
				const upto = reduce ? n : Math.min(n, (now - b.t0) / 600 * n);
				ctx.globalAlpha = a.a;
				for (let j = 1; j < upto; j++) { const k = j / n; bead(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + Math.sin(k * Math.PI) * sag, j % 3 ? 7 : 11); }
			}
			mine.forEach(m => {   // falls the last bit and lands
				const i = m.id;
				ctx.globalAlpha = m.a;
				const k = reduce ? 1 : Math.min(1, (now - m.t0) / 420), R = 34;
				ctx.save(); ctx.globalAlpha = Math.min(1, k * 3) * m.a; ctx.translate(m.x, m.y - (1 - k * k) * 46); ctx.rotate(i * 1.3 + (1 - k)); ctx.drawImage(pebble(i % 3), -R, -R, R * 2, R * 2); ctx.restore();
			});
			for (const hz of this.hearts) {   // a heart of beads
				ctx.globalAlpha = hz.a;
				const n = hz.pts.length * 2, upto = reduce ? n : Math.min(n, (now - hz.t0) / 1400 * n);
				for (let i = 0; i < upto; i++) { const a = hz.pts[(i >> 1) % hz.pts.length], b = hz.pts[((i >> 1) + 1) % hz.pts.length], k = i % 2 / 2; bead(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, i % 2 ? 11 : 16); }
			}
			ctx.globalAlpha = 1;
			this.bursts = this.bursts.filter(b => now - b.t0 < 1100);
			for (const b of this.bursts) for (let i = 0; i < 3; i++) {   // rings on water
				const k = (now - b.t0 - 300 - i * 130) / 700;
				if (k <= 0 || k >= 1) continue;
				ctx.strokeStyle = `rgba(255,253,244,${0.9 * (1 - k)})`; ctx.lineWidth = 2.5;
				ctx.beginPath(); ctx.ellipse(b.x, b.y + 16, 24 + k * 52, 8 + k * 18, 0, 0, TAU); ctx.stroke();
			}
			// gulls in place of comets
			if (calm()) return;
			this.comingComets(t);
			for (const c of this.comets) {
				if (!c.slow) { c.slow = true; c.dur *= c.great ? 1.5 : 7; c.y = rnd(0.05, 0.5) * top; c.ty = rnd(0.05, 0.6) * top; c.x = c.tx > c.x ? -40 : w + 40; c.tx = c.x < 0 ? w + 60 : -60; }
				const k = (t - c.t0) / c.dur;
				if (k < 0) continue;
				const R = c.great ? 26 : 9 + c.wd * 4, flap = Math.sin(t * (c.great ? 0.005 : 0.008) + c.len) * 0.5 + 0.35;
				ctx.save(); ctx.translate(c.x + (c.tx - c.x) * k, c.y + (c.ty - c.y) * k + Math.sin(t * 0.001 + c.len) * 12);
				ctx.strokeStyle = '#5b3a24'; ctx.lineWidth = c.great ? 3.2 : 2;
				ctx.beginPath(); ctx.moveTo(-R, -R * flap * 0.6); ctx.quadraticCurveTo(-R * 0.45, -R * flap, 0, 0); ctx.quadraticCurveTo(R * 0.45, -R * flap, R, -R * flap * 0.6); ctx.stroke();
				ctx.restore();
			}
		}

		/* Added stars: two-speed twinkle, random flashes, lens flares on the bright ones */
		drawExtra(t) {
			const { ctx, w, h, mouse } = this;
			const px = mouse.x > -999 ? (mouse.x / w - 0.5) : 0, py = mouse.y > -999 ? (mouse.y / h - 0.5) : 0;
			for (const s of this.extra) {
				s.x = (s.x + s.vx + w) % w; s.y = (s.y + s.vy + h) % h;
				const x = s.x - px * 30 * s.z, y = s.y - py * 30 * s.z;
				// two waves of different speed, so the twinkle never looks regular
				const w1 = (Math.sin(t * s.sp + s.tw) + 1) / 2, w2 = (Math.sin(t * s.sp * 2.7 + s.tw * 1.9) + 1) / 2;
				let flash = 0;
				if (!reduce) {
					if (t > s.s1) this.plan(s, t);
					else if (t > s.s0) flash = Math.sin((t - s.s0) / (s.s1 - s.s0) * Math.PI);
				}
				const a = Math.min(0.97, s.a + s.ta * w1 * (0.55 + w2 * 0.45) + flash * s.sa);
				if (s.bright) {
					const L = s.fl * (0.7 + w1 * 0.2 + flash * 0.8);
					ctx.globalAlpha = Math.min(1, 0.3 + w1 * 0.25 + flash * 0.6);
					ctx.drawImage(flare(s.col), x - L, y - L, L * 2, L * 2);
				}
				ctx.globalAlpha = a;
				ctx.fillStyle = `rgb(${s.bright ? '255,255,255' : s.col})`;
				ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
				ctx.globalAlpha = 1;
			}
		}

		/* Comets: quick shooting stars from any edge, now and then a slow great comet with a wide tail */
		addComet(t, great) {
			const { w, h } = this, side = Math.floor(Math.random() * (great ? 2 : 4)), k = Math.random();
			let x, y, tx, ty;
			if (great) {   // crosses the upper sky from one side to the other
				x = side ? w * 1.08 : -w * 0.08; y = h * rnd(0.04, 0.3);
				tx = side ? -w * 0.3 : w * 1.3; ty = y + h * rnd(0.12, 0.35);
			} else {
				[x, y] = [[w * k, -h * 0.08], [w * 1.08, h * k * 0.8], [w * k, h * 1.08], [-w * 0.08, h * k * 0.8]][side];
				const ang = Math.atan2(h * rnd(0.2, 0.7) - y, w * rnd(0.2, 0.8) - x), d = Math.max(w, h) * rnd(0.35, 0.65);
				tx = x + Math.cos(ang) * d; ty = y + Math.sin(ang) * d;
			}
			const small = w < 700 ? 0.65 : 1;
			this.comets.push({
				x, y, tx, ty, great, t0: t, ang: Math.atan2(ty - y, tx - x),
				dur: great ? rnd(6500, 9000) : rnd(1000, 2000),
				len: (great ? rnd(260, 380) : rnd(90, 230)) * small,
				wd: great ? rnd(2.4, 3.2) : rnd(1, 2.2),
				a: great ? 0.9 : rnd(0.5, 0.95),
				col: great ? '140,205,255' : ['196,224,255', '150,225,255', '240,192,106'][Math.floor(Math.random() * 3)],
				dust: great ? Array.from({ length: 26 }, () => [Math.random(), rnd(-1, 1), rnd(0.4, 1.3), Math.random() * 6.28]) : null
			});
		}
		comingComets(t) {
			const phone = this.w < 700;
			if (t > this.nextComet) {
				if (this.comets.length < (phone ? 2 : 3)) this.addComet(t, false);
				if (!phone && Math.random() < 0.2) this.addComet(t + rnd(80, 260), false);   // sometimes a pair
				this.nextComet = t + (phone ? rnd(2800, 6500) : rnd(1500, 4500));
			}
			if (t > this.nextGreat) { this.addComet(t, true); this.nextGreat = t + rnd(22000, 38000); }
			this.comets = this.comets.filter(c => t - c.t0 < c.dur);
		}
		drawComets(t) {
			const { ctx } = this;
			this.comingComets(t);
			for (const c of this.comets) {
				const k = (t - c.t0) / c.dur;
				if (k < 0) continue;
				const f = c.a * (c.great ? Math.min(1, k * 6, (1 - k) * 4) : Math.sin(k * Math.PI));
				ctx.save();
				ctx.translate(c.x + (c.tx - c.x) * k, c.y + (c.ty - c.y) * k);
				ctx.rotate(c.ang);   // the comet flies to the right, its tail lies along -x
				if (c.great) {
					// wide warm dust tail behind the narrow blue one
					const wide = ctx.createLinearGradient(0, 0, -c.len, 0);
					wide.addColorStop(0, `rgba(255,226,176,${f * 0.12})`); wide.addColorStop(0.4, `rgba(240,192,106,${f * 0.045})`); wide.addColorStop(0.9, 'rgba(240,192,106,0)');
					ctx.fillStyle = wide;
					for (const q of [1, 0.8, 0.6, 0.42, 0.26]) {   // stacked, so the edges fade out softly
						ctx.beginPath(); ctx.moveTo(3, 0);
						ctx.quadraticCurveTo(-c.len * 0.4, -6 * q, -c.len, -c.len * (0.04 + 0.08 * q));
						ctx.lineTo(-c.len, c.len * (0.08 * q - 0.04));
						ctx.quadraticCurveTo(-c.len * 0.4, 5 * q, 3, 0); ctx.fill();
					}
					for (const [d, o, r, ph] of c.dust) {   // glittering dust left behind
						const q = (d + k * 1.6) % 1;
						ctx.fillStyle = `rgba(255,236,200,${f * (1 - q) * (0.45 + 0.45 * Math.sin(t * 0.008 + ph))})`;
						ctx.beginPath(); ctx.arc(-q * c.len, o * (2 + q * c.len * 0.07) - q * c.len * 0.04, r, 0, Math.PI * 2); ctx.fill();
					}
				}
				const g = ctx.createLinearGradient(0, 0, -c.len, 0);
				g.addColorStop(0, `rgba(255,255,255,${f})`); g.addColorStop(0.3, `rgba(${c.col},${f * 0.65})`); g.addColorStop(1, `rgba(${c.col},0)`);
				ctx.fillStyle = g;
				ctx.beginPath(); ctx.arc(0, 0, c.wd / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(-c.len, 0); ctx.closePath(); ctx.fill();   // tapers to a point
				const R = c.great ? 30 : 8 + c.len * 0.07;
				ctx.globalAlpha = f;
				ctx.drawImage(flare(c.col), -R, -R, R * 2, R * 2);
				ctx.restore();
			}
		}
	}
	/* ---------- Stardust cursor trail ---------- */
	if (finePointer && !reduce) {
		const dust = document.createElement('canvas');
		dust.className = 'stardust'; dust.setAttribute('aria-hidden', 'true');
		document.body.appendChild(dust);
		const dc = dust.getContext('2d');
		let parts = [], active = false;
		const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5); dust.width = innerWidth * dpr; dust.height = innerHeight * dpr; dc.setTransform(dpr, 0, 0, dpr, 0, 0); };
		const cols = ['255,244,214', '240,192,106', '255,51,72', '108,200,255'];
		window.addEventListener('pointermove', e => {
			if (fx() !== 'full' || (doc.dataset.look || 'space') !== 'space') return;
			for (let i = 0; i < 2; i++) parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .2) * 1.2, life: 1, r: Math.random() * 1.8 + .6, c: cols[(Math.random() * cols.length) | 0] });
			if (parts.length > 160) parts = parts.slice(-160);
			if (!active) { active = true; fit(); dust.style.display = 'block'; requestAnimationFrame(tick); }   // a full-screen layer only while there is dust
		}, { passive: true });
		function tick() {
			dc.clearRect(0, 0, innerWidth, innerHeight);
			parts = parts.filter(p => (p.life -= 0.022) > 0);
			for (const p of parts) {
				p.x += p.vx; p.y += p.vy; p.vy += 0.02;
				dc.fillStyle = `rgba(${p.c},${p.life})`;
				dc.beginPath(); dc.arc(p.x, p.y, p.r * p.life + .2, 0, Math.PI * 2); dc.fill();
			}
			if (parts.length) requestAnimationFrame(tick); else { active = false; dust.style.display = ''; }
		}
	}

	/* ---------- Everything that belongs to the page itself: runs again for every page that is opened ---------- */
	const openPage = () => {
	skies.length = 0;
	$$('canvas[data-constellation]').forEach(c => new Sky(c));

	/* ---------- Warp speed jump (links with data-warp) ---------- */
	$$('[data-warp]').forEach(a => a.addEventListener('click', e => {
		const target = $(a.getAttribute('href'));
		if (!target || reduce) return;
		e.preventDefault();
		skies.forEach(s => { s.warp = 1; });
		document.body.classList.add('warping');
		setTimeout(() => {
			document.body.classList.remove('warping');
			target.scrollIntoView({ behavior: 'smooth' });
		}, 650);
	}));

	/* ---------- Scroll reveal ---------- */
	const revealIO = new IntersectionObserver(entries => {
		entries.forEach(en => {
			if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); countUp(en.target); }
		});
	}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
	$$('.reveal').forEach(el => revealIO.observe(el));

	/* ---------- Count up ---------- */
	function countUp(root) {
		$$('[data-count]', root).forEach(el => {
			const end = parseInt(el.dataset.count, 10) || 0;
			if (reduce) { el.textContent = end; return; }
			const t0 = performance.now(), dur = 1400;
			const step = t => {
				const k = Math.min(1, (t - t0) / dur);
				el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
				if (k < 1) requestAnimationFrame(step);
			};
			requestAnimationFrame(step);
		});
	}

	/* ---------- Tilt + spotlight cards ---------- */
	if (finePointer && !reduce) {
		$$('.tilt').forEach(card => {
			card.addEventListener('pointermove', e => {
				const r = card.getBoundingClientRect();
				const x = (e.clientX - r.left) / r.width;
				const y = (e.clientY - r.top) / r.height;
				card.style.setProperty('--mx', (x * 100) + '%');
				card.style.setProperty('--my', (y * 100) + '%');
				card.style.setProperty('--ry', ((x - 0.5) * 10) + 'deg');
				card.style.setProperty('--rx', ((0.5 - y) * 10) + 'deg');
			});
			card.addEventListener('pointerleave', () => {
				card.style.setProperty('--rx', '0deg');
				card.style.setProperty('--ry', '0deg');
			});
		});
	}

	/* ---------- Magnetic buttons ---------- */
	if (finePointer && !reduce) {
		$$('.magnetic, .btn').forEach(b => {
			b.addEventListener('pointermove', e => {
				const r = b.getBoundingClientRect();
				const x = e.clientX - r.left, y = e.clientY - r.top;
				b.style.setProperty('--bx', x + 'px');
				b.style.setProperty('--by', y + 'px');
				if (b.classList.contains('magnetic')) {
					b.style.transform = `translate(${(x - r.width / 2) * 0.25}px, ${(y - r.height / 2) * 0.35}px)`;
				}
			});
			b.addEventListener('pointerleave', () => { b.style.transform = ''; });
		});
	}

	/* ---------- Scramble: Life • Knowledge • Freedom ---------- */
	$$('[data-scramble]').forEach(el => {
		let words;
		try { words = JSON.parse(el.dataset.scramble); } catch (e) { return; }
		if (!words || words.length < 2 || reduce) return;
		const glyphs = 'ASTRVIĀĒĪŪŠŽ✦*+#/<>';
		let idx = 0;
		const scrambleTo = target => {
			const from = el.textContent;
			const len = Math.max(from.length, target.length);
			let frame = 0;
			const total = 26;
			const tick = () => {
				let out = '';
				for (let i = 0; i < len; i++) {
					const reveal = (frame / total) * len > i;
					out += reveal ? (target[i] || '') : glyphs[Math.floor(Math.random() * glyphs.length)];
				}
				el.textContent = out;
				if (frame++ < total) requestAnimationFrame(tick); else el.textContent = target;
			};
			tick();
		};
		const turn = setInterval(() => { idx = (idx + 1) % words.length; scrambleTo(words[idx]); }, 2600);
		life.signal.addEventListener('abort', () => clearInterval(turn));
	});

	/* ---------- Scrub text: lights up word by word while scrolling ---------- */
	const scrubs = $$('[data-scrub]').map(el => {
		const hl = (el.dataset.highlight || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
		const words = el.textContent.trim().split(/\s+/);
		el.setAttribute('aria-label', el.textContent.trim());
		el.innerHTML = words.map(w => {
			const clean = w.toLowerCase().replace(/[^\p{L}]/gu, '');
			const cls = hl.includes(clean) ? 'w hl' : 'w';
			return `<span class="${cls}" aria-hidden="true">${w.replace(/</g, '&lt;')}</span>`;
		}).join(' ');
		return { el, spans: $$('.w', el) };
	});
	function scrubText() {
		const vh = window.innerHeight;
		scrubs.forEach(({ el, spans }) => {
			const r = el.getBoundingClientRect();
			const k = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
			const n = Math.round(k * spans.length);
			spans.forEach((s, i) => s.classList.toggle('on', i < n));
		});
	}

	/* ---------- Steps line draws with scroll ---------- */
	const steps = $('[data-steps]');
	function stepsProgress() {
		if (!steps) return;
		const r = steps.getBoundingClientRect();
		const vh = window.innerHeight;
		const k = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height * 0.6 + vh * 0.3)));
		steps.style.setProperty('--sp', k.toFixed(3));
		const items = $$('.step', steps);
		items.forEach((s, i) => s.classList.toggle('lit', k >= (i / (items.length - 1)) * 0.98));
	}

	/* ---------- Lines between project stars ---------- */
	const cons = $('.constellation');
	function linkProjects() {
		if (!cons) return;
		const svg = $('svg.links', cons);
		const base = cons.getBoundingClientRect();
		const nodes = $$('.star-node', cons).map(n => {
			const r = n.getBoundingClientRect();
			return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2];
		});
		const pairs = [];
		for (let i = 0; i < nodes.length - 1; i++) pairs.push([i, i + 1]);
		if (nodes.length > 4) pairs.push([0, 4], [1, 5], [2, 3]);
		svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
		svg.innerHTML = pairs.filter(([a, b]) => nodes[a] && nodes[b])
			.map(([a, b]) => `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}"/>`).join('');
	}
	on(window, 'load', linkProjects);
	on(window, 'resize', linkProjects);
	if (cons && 'ResizeObserver' in window) new ResizeObserver(linkProjects).observe(cons);

	/* ---------- Footer word spotlight ---------- */
	const fw = $('.footer-word');
	if (fw && finePointer) {
		fw.parentElement.addEventListener('pointermove', e => {
			const r = fw.getBoundingClientRect();
			fw.style.setProperty('--fx', (e.clientX - r.left) + 'px');
		});
	}

	/* ---------- Back to top ---------- */
	$$('.to-top').forEach(b => b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));


	/* ---------- Digital rain with Latvian letters (hero sides) ---------- */
	$$('canvas[data-rain]').forEach(c => {
		if (reduce) return;
		const ctx = c.getContext('2d');
		const chars = 'ĀČĒĢĪĶĻŅŠŪŽ01◇✦↑ΛΥЖ'.split('');
		let cols = [], fs = 14, w = 0, h = 0, run = false, going = false, last = 0;
		const size = () => {
			const r = c.getBoundingClientRect(), dpr = 1;
			w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			fs = w < 700 ? 11 : 14;
			cols = Array.from({ length: Math.ceil(w / (fs * 1.6)) }, () => ({ y: Math.random() * -h, v: 0.6 + Math.random() * 1.4 }));
		};
		size(); on(window, 'resize', size);
		const frame = t => {
			if (!run || fx() !== 'full') { going = false; return; }
			requestAnimationFrame(frame);
			if (t - last < 50) return; last = t;
			// only the two side strips are drawn (the centre stays clean), faded toward the middle
			const side = w * 0.27;
			// fade old letters to transparent (not to a dark colour, which would tint the background)
			ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out';
			ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(0, 0, side, h); ctx.fillRect(w - side, 0, side, h);
			ctx.globalCompositeOperation = 'source-over';
			ctx.font = `${fs}px ui-monospace, monospace`;
			cols.forEach((col, i) => {
				const x = i * fs * 1.6;
				if (x > side && x < w - side) return;
				const edge = Math.min(x, w - x) / w;                 // 0 at the edge .. .27 at the strip end
				ctx.globalAlpha = edge < 0.13 ? 1 : Math.max(0, 1 - (edge - 0.13) / 0.14);
				ctx.fillStyle = Math.random() < 0.06 ? '#d9fff0' : 'rgba(65,217,154,.75)';
				ctx.fillText(chars[(Math.random() * chars.length) | 0], x, col.y);
				col.y += fs * col.v;
				if (col.y > h + 20) col.y = Math.random() * -200;
			});
		};
		new IntersectionObserver(([en]) => { run = en.isIntersecting; if (run && !going) { going = true; requestAnimationFrame(frame); } }).observe(c);
	});

	/* ---------- Hero: pause logo motion off screen ---------- */
	const heroL = $('.hero--logo');
	if (heroL) new IntersectionObserver(([en]) => heroL.classList.toggle('is-off', !en.isIntersecting)).observe(heroL);

	/* ---------- Everything else off screen stands still too ---------- */
	const awayIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-away', !e.isIntersecting)), { rootMargin: '80px' });
	$$('.marquee,.josta,main .section,.seasons,.cta,.site-footer').forEach(e => awayIO.observe(e));

	/* ---------- Main logo: a tap spins it fast for a moment ---------- */
	const bigLogo = $('.hero-logo');
	if (bigLogo && !reduce) {
		let boostT = 0;
		bigLogo.addEventListener('click', () => {
			if (finePointer) return;                 // mouse: hover does it
			bigLogo.classList.add('is-boost');
			clearTimeout(boostT);
			boostT = setTimeout(() => bigLogo.classList.remove('is-boost'), 2500);
		});
	}

	/* ---------- Hero depth: layers follow the mouse, or the phone's tilt ---------- */
	// Each layer moves by its own number of pixels. Written on the layers themselves: a CSS variable on the
	// hero would make the browser go through every part of the logo on every frame.
	if (heroL && !reduce) {
		const layers = [
			['.hero-space', -34, -22],
			['.hero--logo canvas.sky', -14, -9],
			['.hero-beam', -6, 0],
			['.hero-logo', 16, 10],
			['.lg-l--halo', -6, -4],
			['.lg-l--rays', -12, -8],
			['.lg-l--inf', 4, 3],
			['.lg-l--dippers', 16, 11],
			['.lg-l--star', 26, 18],
			['.lg-l--flare', 30, 20],
			['.hero--logo .hero-title,.hero--logo .hero-pro,.hero--logo .hero-kicker', 8, 5]
		].flatMap(([q, dx, dy]) => $$(q).map(el => [el, dx, dy]));
		const tilt = $('.hero-logo', heroL);
		let tx = 0, ty = 0, x = 0, y = 0, raf = 0, before = 0;
		const tick = now => {
			const k = 1 - Math.pow(0.93, Math.min(6, before ? (now - before) / 16.7 : 1));   // as quick on a slow device
			before = now;
			x += (tx - x) * k; y += (ty - y) * k;
			const end = Math.abs(tx - x) < 0.004 && Math.abs(ty - y) < 0.004;
			for (const [el, dx, dy] of layers) el.style.translate = `${(x * dx).toFixed(1)}px ${(y * dy).toFixed(1)}px`;
			if (tilt) tilt.style.transform = `perspective(900px) rotateX(${(y * -13).toFixed(2)}deg) rotateY(${(x * 17).toFixed(2)}deg)`;
			raf = end ? 0 : requestAnimationFrame(tick);
			if (end) before = 0;
		};
		const clamp = v => Math.max(-1, Math.min(1, v));
		const aim = (a, b) => {
			if (fx() === 'still' || Math.abs(clamp(a) - tx) + Math.abs(clamp(b) - ty) < 0.012) return;   // a phone in the hand always trembles a little
			tx = clamp(a); ty = clamp(b);
			if (!raf && !heroL.classList.contains('is-off')) raf = requestAnimationFrame(tick);
		};
		if (finePointer) {
			heroL.addEventListener('pointermove', e => aim(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
			heroL.addEventListener('pointerleave', () => aim(0, 0));
		} else if ('DeviceOrientationEvent' in window) {
			// phone: tilt from the angle it was held at; that rest angle slowly follows the hand
			let base = null;
			const onTilt = e => {
				if (e.beta == null || e.gamma == null) return;
				if (!base) base = [e.beta, e.gamma];
				const db = e.beta - base[0], dg = e.gamma - base[1];
				base[0] += db * 0.006; base[1] += dg * 0.006;
				const turn = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
				if (turn === 90) aim(db / 18, -dg / 18);
				else if (turn === -90 || turn === 270) aim(-db / 18, dg / 18);
				else aim(dg / 18, db / 18);
			};
			const start = () => on(window, 'deviceorientation', onTilt);
			if (typeof DeviceOrientationEvent.requestPermission === 'function') {
				// iPhone asks once, on the first tap in the hero
				heroL.addEventListener('click', () => {
					DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') start(); }).catch(() => {});
				}, { once: true });
			} else start();
		}
	}

	/* ---------- Seasons: the Great Dipper turns around the pole star ---------- */
	const seasons = $('[data-seasons]');
	function seasonsProgress() {
		if (!seasons) return;
		const r = seasons.getBoundingClientRect();
		const total = r.height - innerHeight;
		const k = reduce ? 0 : Math.min(1, Math.max(0, -r.top / total));
		const steps = $$('.season-step', seasons);
		const n = steps.length;
		// spring (top) -> summer (left) -> autumn (bottom) -> winter (right): counter-clockwise
		const angle = 90 - k * 90 * (n - 1);
		const dd = $('.dial-dipper', seasons);
		if (dd) dd.setAttribute('transform', `rotate(${angle.toFixed(2)})`);
		seasons.style.setProperty('--deg', (k * 90 * (n - 1) + 20) + 'deg');
		seasons.style.setProperty('--sp', k.toFixed(3));
		const idx = Math.min(n - 1, Math.round(k * (n - 1)));
		steps.forEach((s, i) => s.classList.toggle('on', i === idx));
		$$('.season-name', seasons).forEach((s, i) => s.classList.toggle('on', i === idx % 4));
	}

	/* ---------- Lielvarde belts: weave in, drift with scroll ---------- */
	const belts = $$('[data-josta]');
	const weaveIO = new IntersectionObserver(entries => entries.forEach(en => {
		if (en.isIntersecting) { en.target.classList.add('is-woven'); weaveIO.unobserve(en.target); }
	}), { threshold: 0.3 });
	belts.forEach(b => weaveIO.observe(b));
	const ctaBelt = $('.josta-v');
	function beltDrift() {
		if (reduce) return;
		const y = window.scrollY;
		belts.forEach((b, i) => b.style.setProperty('--jx', ((i % 2 ? -1 : 1) * y * 0.25).toFixed(1)));
		if (ctaBelt) ctaBelt.style.setProperty('--jy', (y * 0.2).toFixed(1));
	}

	scrolled = () => { scrubText(); stepsProgress(); seasonsProgress(); beltDrift(); };
	onScroll();
	};
	openPage();
	window.addEventListener('astravita:page', () => { life.abort(); life = new AbortController(); lastY = window.scrollY; openPage(); });
})();

/* Networks tell how tall their post is. Only the frame that sent the message changes. */
addEventListener('message', e => {
	const f = [...document.querySelectorAll('.av-embed:not([style*="--ratio"]) iframe')].find(x => x.contentWindow === e.source);
	if (!f || new URL(f.src).origin !== e.origin) return;
	let d = e.data;
	if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } }
	if (!d || typeof d !== 'object') return;
	const tw = d['twttr.embed'];
	const h = Number((tw && tw.params && tw.params[0] && tw.params[0].height) || (d.details && d.details.height) || d.height || (d.type === 'resize.embed' && d.data) || 0);
	if (h > 80) f.height = Math.min(Math.ceil(h), 1600);
});
