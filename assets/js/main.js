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
	class Sky {
		constructor(canvas) {
			this.c = canvas;
			this.ctx = canvas.getContext('2d');
			this.density = parseFloat(canvas.dataset.density || '1');
			this.running = false;
			this.mouse = { x: -9999, y: -9999 };
			this.shooting = null;
			this.resize();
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
		resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
			const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
			w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			fs = w < 700 ? 11 : 14;
			cols = Array.from({ length: Math.ceil(w / (fs * 1.6)) }, () => ({ y: Math.random() * -h, v: 0.6 + Math.random() * 1.4 }));
		};
		size(); window.addEventListener('resize', size);
		const frame = t => {
			if (!run) return;
			requestAnimationFrame(frame);
			if (t - last < 50) return; last = t;
			ctx.fillStyle = 'rgba(6,9,21,.16)'; ctx.fillRect(0, 0, w, h);
			ctx.font = `${fs}px ui-monospace, monospace`;
			cols.forEach((col, i) => {
				const x = i * fs * 1.6;
				if (x > w * 0.27 && x < w * 0.73) return;           // keep the centre clean
				ctx.fillStyle = Math.random() < 0.06 ? '#d9fff0' : 'rgba(65,217,154,.75)';
				ctx.fillText(chars[(Math.random() * chars.length) | 0], x, col.y);
				col.y += fs * col.v;
				if (col.y > h + 20) col.y = Math.random() * -200;
			});
		};
		new IntersectionObserver(([en]) => { run = en.isIntersecting; if (run) requestAnimationFrame(frame); }).observe(c);
	});

	/* ---------- Logo parallax ---------- */
	const plx = $('[data-parallax]');
	if (plx && finePointer && !reduce) {
		plx.closest('section').addEventListener('pointermove', e => {
			const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
			plx.style.setProperty('--pry', (x * 14) + 'deg');
			plx.style.setProperty('--prx', (-y * 10) + 'deg');
		});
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

	onScroll();
})();
