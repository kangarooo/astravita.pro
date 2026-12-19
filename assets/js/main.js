/* Astra Vita theme effects. No dependencies. */
(() => {
	'use strict';

	const doc = document.documentElement;
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	const $ = (s, c = document) => c.querySelector(s);
	const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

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
		if (glow && finePointer && !reduce) {
			glow.style.setProperty('--cx', e.clientX + 'px');
			glow.style.setProperty('--cy', e.clientY + 'px');
		}
	}, { passive: true });

	/* ---------- Constellation starfield ---------- */
	const skies = [];
	class Sky {
		constructor(canvas) {
			this.c = canvas;
			this.ctx = canvas.getContext('2d');
			this.density = parseFloat(canvas.dataset.density || '1');
			this.running = false;
			this.mouse = { x: -9999, y: -9999 };
			this.shooting = null;
			this.mine = [];      // stars the visitor places
			this.bursts = [];    // expanding rings
			this.hearts = [];    // heart constellations
			this.warp = 0;
			skies.push(this);
			this.resize();
			if (canvas.hasAttribute('data-interactive')) this.interactive();
			window.addEventListener('resize', () => this.resize());
			canvas.parentElement.addEventListener('pointermove', e => {
				const r = this.c.getBoundingClientRect();
				this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top;
			});
			canvas.parentElement.addEventListener('pointerleave', () => { this.mouse.x = this.mouse.y = -9999; });
			if (reduce) { this.draw(0); return; }
			new IntersectionObserver(([en]) => en.isIntersecting ? this.start() : this.stop()).observe(canvas);
			document.addEventListener('visibilitychange', () => document.hidden ? this.stop() : this.start());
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
					if (!this.running) this.draw(performance.now());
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
				const note = host.querySelector('.love-note');
				if (note) { note.classList.remove('show'); void note.offsetWidth; note.classList.add('show'); }
			};
		}
		resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			const r = this.c.getBoundingClientRect();
			this.w = r.width; this.h = r.height;
			this.c.width = r.width * dpr; this.c.height = r.height * dpr;
			this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const n = Math.round(Math.min(220, (this.w * this.h) / 6500) * this.density);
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
			if (reduce) this.draw(0);
		}
		start() { if (!this.running) { this.running = true; this.loop(performance.now()); } }
		stop() { this.running = false; }
		loop(t) {
			if (!this.running) return;
			this.draw(t);
			requestAnimationFrame(tt => this.loop(tt));
		}
		draw(t) {
			const { ctx, w, h, stars, mouse } = this;
			ctx.clearRect(0, 0, w, h);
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
			const lim = Math.min(60, pts.length);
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
			if (!reduce) {
				if (!this.shooting && Math.random() < 0.004) {
					this.shooting = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, l: 0, v: 9 + Math.random() * 6 };
				}
				const s = this.shooting;
				if (s) {
					s.l += 1; s.x += s.v; s.y += s.v * 0.45;
					const g = ctx.createLinearGradient(s.x, s.y, s.x - 110, s.y - 50);
					g.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - s.l / 60)})`);
					g.addColorStop(1, 'rgba(255,255,255,0)');
					ctx.strokeStyle = g; ctx.lineWidth = 1.6;
					ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - 110, s.y - 50); ctx.stroke();
					if (s.l > 60 || s.x > w) this.shooting = null;
				}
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
		const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 2); dust.width = innerWidth * dpr; dust.height = innerHeight * dpr; dc.setTransform(dpr, 0, 0, dpr, 0, 0); };
		fit(); window.addEventListener('resize', fit);
		const cols = ['255,244,214', '240,192,106', '255,51,72', '108,200,255'];
		window.addEventListener('pointermove', e => {
			for (let i = 0; i < 2; i++) parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .2) * 1.2, life: 1, r: Math.random() * 1.8 + .6, c: cols[(Math.random() * cols.length) | 0] });
			if (parts.length > 160) parts = parts.slice(-160);
			if (!active) { active = true; requestAnimationFrame(tick); }
		}, { passive: true });
		function tick() {
			dc.clearRect(0, 0, innerWidth, innerHeight);
			parts = parts.filter(p => (p.life -= 0.022) > 0);
			for (const p of parts) {
				p.x += p.vx; p.y += p.vy; p.vy += 0.02;
				dc.fillStyle = `rgba(${p.c},${p.life})`;
				dc.beginPath(); dc.arc(p.x, p.y, p.r * p.life + .2, 0, Math.PI * 2); dc.fill();
			}
			if (parts.length) requestAnimationFrame(tick); else active = false;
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
		let cols = [], fs = 14, w = 0, h = 0, run = false, last = 0;
		const size = () => {
			const r = c.getBoundingClientRect(), dpr = 1;
			w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			fs = w < 700 ? 11 : 14;
			cols = Array.from({ length: Math.ceil(w / (fs * 1.6)) }, () => ({ y: Math.random() * -h, v: 0.6 + Math.random() * 1.4 }));
		};
		size(); window.addEventListener('resize', size);
		const frame = t => {
			if (!run) return;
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
		new IntersectionObserver(([en]) => { run = en.isIntersecting; if (run) requestAnimationFrame(frame); }).observe(c);
	});

	/* ---------- Hero: pause logo motion off screen ---------- */
	const heroL = $('.hero--logo');
	if (heroL) new IntersectionObserver(([en]) => heroL.classList.toggle('is-off', !en.isIntersecting)).observe(heroL);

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
