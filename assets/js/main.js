/* Astra Vita theme effects. No dependencies. */
(() => {
	'use strict';

	const doc = document.documentElement;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const $ = (s, c = document) => c.querySelector(s);
	const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

	/* ---------- Quality: full, light or still (assets/css/fx.css) ---------- */
	// The head script sets the first level. Here the real frame rate is watched, and when this device
	// cannot show everything smoothly the site steps down one level and remembers it.
	const LEVELS = ['full', 'light', 'still'];
	const fx = () => doc.dataset.fx || 'full';
	const calm = () => reduce || fx() === 'still';   // nothing moves by itself
	const keepFx = l => { try { localStorage.setItem('astravita-fx', JSON.stringify({ l, t: Date.now() })); } catch (e) { /* private mode */ } };
	const setFx = l => {
		doc.dataset.fx = l;
		keepFx(l);
		window.dispatchEvent(new Event('astravita:fx'));
	};
	if (!reduce && !doc.dataset.fxFixed) {
		const down = () => setFx(LEVELS[LEVELS.indexOf(fx()) + 1]);
		let from = 0, frames = 0, slow = 0, until = performance.now() + 15000, before = 0, on = false;
		const watch = t => {
			if (document.hidden || fx() === 'still') { on = false; return; }
			if (t - before > 2500) { from = t; frames = 0; slow = 0; }   // the tab was away
			before = t;
			frames++;
			if (t - from >= 1000) {
				const fps = (frames - 1) * 1000 / (t - from), light = fx() === 'light';
				from = t; frames = 1;
				slow = fps < (light ? 24 : 42) ? slow + (fps < (light ? 12 : 20) ? 2 : 1) : 0;   // two slow seconds in a row, or one very slow
				if (slow > 1) { down(); slow = 0; until = t + 8000; }
			}
			if (t > until) { on = false; return; }
			requestAnimationFrame(watch);
		};
		const look = ms => { until = performance.now() + ms; if (!on) { on = true; before = -1e4; requestAnimationFrame(watch); } };
		look(15000);
		setInterval(() => { if (!document.hidden && fx() !== 'still') look(3200); }, 20000);   // now and then, later too
		// No graphics card in use: the processor would draw everything, so start lighter at once
		let known = null;
		try { known = localStorage.getItem('astravita-fx'); } catch (e) { /* private mode */ }
		if (!known && fx() === 'full') {
			const gl = strict => document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: strict });
			const test = () => {
				let good = gl(true), poor = good ? null : gl(false);
				if (poor && fx() === 'full') down(); else if (good) keepFx(fx());
				const ext = (good || poor) && (good || poor).getExtension('WEBGL_lose_context');
				if (ext) ext.loseContext();
			};
			window.requestIdleCallback ? requestIdleCallback(test, { timeout: 1500 }) : setTimeout(test, 600);
		}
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
		scrubText();
		stepsProgress();
		seasonsProgress();
		beltDrift();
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

	class Sky {
		constructor(canvas) {
			this.c = canvas;
			this.ctx = canvas.getContext('2d');
			this.density = parseFloat(canvas.dataset.density || '1');
			this.running = false;
			this.mouse = { x: -9999, y: -9999 };
			this.shooting = null;
			this.extra = [];     // added layer: fine star dust and bright flare stars
			this.comets = [];
			this.nextComet = performance.now() + rnd(1500, 3500);
			this.nextGreat = performance.now() + rnd(9000, 16000);
			this.mine = [];      // stars the visitor places
			this.bursts = [];    // expanding rings
			this.hearts = [];    // heart constellations
			this.warp = 0;
			skies.push(this);
			this.resize();
			if (canvas.hasAttribute('data-interactive')) this.interactive();
			window.addEventListener('resize', () => this.resize());
			window.addEventListener('astravita:fx', () => { this.meadow = null; this.resize(); if (this.running) { this.stop(); this.start(); } });
			canvas.parentElement.addEventListener('pointermove', e => {
				const r = this.c.getBoundingClientRect();
				this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
			});
			canvas.parentElement.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = -9999; });
			if (reduce) { this.draw(0); return; }
			new IntersectionObserver(([en]) => { this.seen = en.isIntersecting; this.seen ? this.start() : this.stop(); }).observe(canvas);
			document.addEventListener('visibilitychange', () => document.hidden || !this.seen ? this.stop() : this.start());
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
					this.mine.push({ x, y, t0: performance.now() });
					if (this.mine.length > 24) this.mine.shift();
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
				this.hearts.push({ pts, t0: performance.now() });
				if (this.hearts.length > 3) this.hearts.shift();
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
			const ow = this.w, oh = this.h;
			this.w = r.width; this.h = r.height;
			this.c.width = r.width * dpr; this.c.height = r.height * dpr;
			this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const n = Math.round(Math.min(220, (this.w * this.h) / 6500) * this.density * some);
			const colors = ['255,255,255', '255,255,255', '255,255,255', '240,192,106', '92,200,255', '255,51,72'];
			this.stars = Array.from({ length: n }, () => ({
				x: Math.random() * this.w,
				y: Math.random() * this.h,
				z: Math.random() * 0.9 + 0.1,          // depth for parallax
				r: Math.random() * 1.4 + 0.3,
				tw: Math.random() * Math.PI * 2,       // twinkle phase
				vx: (Math.random() - 0.5) * 0.06,
				vy: (Math.random() - 0.5) * 0.06,
				col: colors[Math.floor(Math.random() * colors.length)]
			}));
			// added layer: keep its stars on resize, only spread them over the new size
			const m = Math.round(Math.min(260, (this.w * this.h) / 4600) * this.density * some);
			if (ow && oh) for (const e of this.extra) { e.x *= this.w / ow; e.y *= this.h / oh; }
			while (this.extra.length < m) this.extra.push(this.star(this.extra.length % 13 === 12));
			this.extra.length = m;
			if (reduce) this.draw(0); else if (calm() && this.seen) this.wake();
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
		draw(t) {
			const { ctx, w, h, stars, mouse } = this;
			ctx.clearRect(0, 0, w, h);
			if (document.documentElement.dataset.look === 'paper') { this.drawPaper(t); return; }
			if (document.documentElement.dataset.look === 'flowers') { this.drawFlowers(t); return; }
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
					const k = Math.min(1, (now - b.t0) / 600);
					const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
					g.addColorStop(0, 'rgba(240,192,106,.75)'); g.addColorStop(1, 'rgba(255,51,72,.75)');
					ctx.strokeStyle = g;
					ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
				}
				for (const m of mine) {
					const p = 0.6 + 0.4 * Math.sin((now - m.t0) * 0.004);
					const rg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 16);
					rg.addColorStop(0, `rgba(255,244,214,${p})`); rg.addColorStop(1, 'rgba(255,180,80,0)');
					ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(m.x, m.y, 16, 0, Math.PI * 2); ctx.fill();
					ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(m.x, m.y, 2.2, 0, Math.PI * 2); ctx.fill();
				}
			}
			// heart constellations (double click)
			for (const hz of this.hearts) {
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
				ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); ctx.stroke();
			}
			mine.forEach((m, i) => {
				const k = reduce ? 1 : Math.min(1, (now - m.t0) / 350);
				stamp('gold', m.x, m.y, 17 * k * (1.5 - 0.5 * k), i + (1 - k) * 3 + Math.sin(step * 0.7 + i) * 0.12);
			});
			// hearts: red pen, a paper star on every second point
			for (const hz of this.hearts) {
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 1400)) * n;
				pen('#c9303c', 2.4);
				ctx.beginPath();
				for (let i = 0; i <= upto; i++) { const [x, y] = hz.pts[i % n]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
				ctx.stroke();
				hz.pts.forEach(([x, y], i) => { if (i <= upto && i % 2 === 0) stamp('red', x, y, 9, i + Math.sin(step * 0.7 + i) * 0.15); });
			}
			// short pen strokes flying out where a star lands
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
				const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.16, cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.16;
				ctx.beginPath(); ctx.moveTo(a.x, a.y);
				ctx.quadraticCurveTo(a.x + (cx - a.x) * k, a.y + (cy - a.y) * k, a.x * (1 - k) ** 2 + 2 * cx * k * (1 - k) + b.x * k * k, a.y * (1 - k) ** 2 + 2 * cy * k * (1 - k) + b.y * k * k); ctx.stroke();
			}
			mine.forEach((m, i) => {
				const k = reduce ? 1 : Math.min(1, (now - m.t0) / 500);
				stamp(KINDS[i % 3], m.x, m.y, 24 * k * (1.6 - 0.6 * k), i - (1 - k) * 2 + Math.sin(t * 0.001 + i) * 0.1);
			});
			// hearts made of flowers
			for (const hz of this.hearts) {
				const n = hz.pts.length, upto = (reduce ? 1 : Math.min(1, (now - hz.t0) / 1400)) * n;
				pen('#3f8f55', 2.4);
				ctx.beginPath();
				for (let i = 0; i <= upto; i++) { const [x, y] = hz.pts[i % n]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
				ctx.stroke();
				hz.pts.forEach(([x, y], i) => { if (i <= upto) stamp(i % 2 ? 'daisy' : 'poppy', x, y, 13, i + Math.sin(t * 0.001 + i) * 0.12); });
			}
			// a few petals fly off where a flower lands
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
		setInterval(() => { idx = (idx + 1) % words.length; scrambleTo(words[idx]); }, 2600);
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
	window.addEventListener('load', linkProjects);
	window.addEventListener('resize', linkProjects);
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
		size(); window.addEventListener('resize', size);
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
	// Sets --mx / --my (-1..1) on the hero; CSS moves each layer by a different amount.
	if (heroL && !reduce) {
		let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
		const tick = () => {
			x += (tx - x) * 0.07; y += (ty - y) * 0.07;
			heroL.style.setProperty('--mx', x.toFixed(4));
			heroL.style.setProperty('--my', y.toFixed(4));
			raf = Math.abs(tx - x) > 0.0005 || Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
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
			const start = () => window.addEventListener('deviceorientation', onTilt);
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

	onScroll();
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
