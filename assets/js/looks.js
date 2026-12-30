/* Look switch, and the hand-drawn boxes of the paper look. No dependencies. */
(() => {
	'use strict';
	const root = document.documentElement;
	const rnd = (a, b) => a + Math.random() * (b - a);
	const isPaper = () => root.dataset.look === 'paper';

	/* ---------- Paper look: a drawn, skewed box around every element ---------- */
	const AREAS = ['main', '.site-main', '.site-header', '.site-footer'];
	// boxes with paper inside / boxes around plain text
	const FILLED = '.btn,.card,.sky-hint,.stat,.cta,.newsletter,.season-step,.principle,.badge,.hero-signup,.bp-panel,.bp-shortcut,.bp-list>li,.activity-update-form,#item-header,.bp-feedback,.page-numbers,.comment-body,.avid-btn,.elementor-button,.button,button,textarea,select,input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file])';
	const TEXT = 'h1,h2,h3,h4,h5,p,blockquote,figure,table,.kicker,.brand,.main-nav a,.hero-logo,.footer-grid>div,.elementor-widget-image,.bp-navs a';
	// a box that already holds these: text inside gets no second box
	const HOLDERS = '.card,.stat,.cta,.newsletter,.season-step,.principle,.hero-signup,.bp-panel,.bp-shortcut,.bp-list>li,.activity-update-form,#item-header,.bp-feedback,.comment-body,.footer-grid>div,blockquote,figure,table';
	const SKIP = '.screen-reader-text,.screen-reader-text *,.love-note,.wp-hide-pw,.look-switch,[aria-hidden=true] p';
	const HOT = '.btn:not(.btn--ghost),.elementor-button,.avid-primary,[type=submit],.button-primary';

	const marked = new Set();
	const sizes = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => draw(e.target))) : null;

	function mark(el) {
		if (marked.has(el) || el.matches(SKIP)) return;
		if (el.tagName === 'P' && el.querySelector('input,button,select,textarea,.btn,.button,.avid-btn')) return;   // the field has its own box
		if (!el.matches(FILLED) && el.parentElement.closest(HOLDERS)) return;
		const cs = getComputedStyle(el);
		if (cs.display === 'inline') return;                                             // cannot be skewed
		if (/absolute|fixed/.test(cs.position) && cs.transform !== 'none') return;       // centred by its own transform
		el.dataset.sk = el.matches(FILLED) ? 'box' : 'text';
		marked.add(el);
		el._sk = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)];   // new on every page load
		if (sizes) sizes.observe(el); else draw(el);
	}

	// One wobbly pen line that overshoots its corners a little
	function line(x1, y1, x2, y2) {
		const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
		const o = Math.min(3, len * 0.05), b = Math.min(2.2, len * 0.012);
		const p = (k, off) => `${(x1 + (x2 - x1) * k - uy * off).toFixed(1)} ${(y1 + (y2 - y1) * k + ux * off).toFixed(1)}`;
		return `M${(x1 - ux * rnd(0, o)).toFixed(1)} ${(y1 - uy * rnd(0, o)).toFixed(1)}C${p(0.3, rnd(-b, b))} ${p(0.7, rnd(-b, b))} ${(x2 + ux * rnd(0, o)).toFixed(1)} ${(y2 + uy * rnd(0, o)).toFixed(1)}`;
	}

	function draw(el) {
		const w = el.offsetWidth, h = el.offsetHeight;
		if (!w || !h || !el._sk) return;
		// small boxes lean a lot, big ones a little, so neighbours never collide
		const lim = (size, px) => Math.min(6, Math.atan(2 * px / size) * 57.3);
		const [a, b, c] = el._sk, nested = el.parentElement.closest('[data-sk]') ? 0.6 : 1;
		const kx = a * lim(h, 9) * nested, ky = b * lim(w, 7) * nested, r = c * lim(w, 5) * nested;
		el.style.setProperty('--sk-t', `rotate(${r.toFixed(2)}deg) skew(${kx.toFixed(2)}deg,${ky.toFixed(2)}deg)`);

		const m = Math.min(5, h * 0.1), j = () => rnd(2.5, 2.5 + m);
		const q = [[j(), j()], [w - j(), j()], [w - j(), h - j()], [j(), h - j()]];
		const hot = el.matches(HOT), pen = hot ? '#c9303c' : '#2b3a78';
		const fill = el.dataset.sk === 'box' ? (hot ? '#fff1a8' : '#fffef9') : 'none';
		let d = '';
		for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 4; i++) {
			const e = pass ? 1.3 : 0, [x1, y1] = q[i], [x2, y2] = q[(i + 1) % 4];
			d += line(x1 + rnd(-e, e), y1 + rnd(-e, e), x2 + rnd(-e, e), y2 + rnd(-e, e));
		}
		const svg = (fill, pen, thick) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="M${q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}"/><path d="${d}" fill="none" stroke="${pen}" stroke-width="${thick}" stroke-linecap="round" opacity=".85"/></svg>`)}")`;
		el.style.setProperty('--sk-bg', svg(fill, pen, 1.3));
		// the season you are in: highlighter and a thick red pen
		if (el.matches('.season-step')) el.style.setProperty('--sk-on', svg('#ffe978', '#c9303c', 2.6));
	}

	/* ---------- Folded paper stars on the dippers ---------- */
	const NS = 'http://www.w3.org/2000/svg';
	function paperStar(host, x, y, r) {
		const g = document.createElementNS(NS, 'g'), turn = rnd(0, 72);
		const pt = i => { const a = (turn + i * 36) * Math.PI / 180, q = i % 2 ? r * 0.47 : r; return `${(x + Math.sin(a) * q).toFixed(1)} ${(y - Math.cos(a) * q).toFixed(1)}`; };
		g.setAttribute('class', 'paper-star');
		for (let i = 0; i < 10; i++) {   // ten folds, light and shade by turns
			const f = document.createElementNS(NS, 'path');
			f.setAttribute('d', `M${x} ${y}L${pt(i)}L${pt(i + 1)}Z`);
			f.setAttribute('class', i % 2 ? 'fold-b' : 'fold-a');
			g.appendChild(f);
		}
		host.appendChild(g);
	}
	function stars(on) {
		if (!on) { document.querySelectorAll('.paper-star').forEach(s => s.remove()); return; }
		document.querySelectorAll('.dial-dipper circle').forEach(c => paperStar(c.parentNode, +c.getAttribute('cx'), +c.getAttribute('cy'), 12 + c.getAttribute('r') * 1.7));
		document.querySelectorAll('.hero-logo .ds').forEach(d => paperStar(d, 0, 0, 40));
	}

	const scan = () => AREAS.forEach(a => document.querySelectorAll(a).forEach(area =>
		area.querySelectorAll(`${FILLED},${TEXT}`).forEach(mark)));

	// boxes for content that arrives later (BuddyPress feeds, load more)
	let later = 0;
	const news = new MutationObserver(list => {
		if (later || !list.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) return;
		later = setTimeout(() => { later = 0; if (isPaper()) scan(); }, 120);
	});

	function paper(on) {
		stars(on);
		if (on) {
			scan();
			news.observe(document.body, { childList: true, subtree: true });
		} else {
			news.disconnect();
			clearTimeout(later); later = 0;
			marked.forEach(el => {
				if (sizes) sizes.unobserve(el);
				delete el.dataset.sk; delete el._sk;
				el.style.removeProperty('--sk-t'); el.style.removeProperty('--sk-bg');
			});
			marked.clear();
		}
		const tc = document.querySelector('meta[name=theme-color]');
		if (tc) tc.content = on ? '#fbfaf3' : '#060915';
	}

	document.querySelectorAll('[data-look-switch]').forEach(b => b.addEventListener('click', () => {
		root.dataset.look = isPaper() ? 'space' : 'paper';
		try { localStorage.setItem('astravita-look', root.dataset.look); } catch (e) { /* private mode */ }
		paper(isPaper());
		window.dispatchEvent(new Event('resize'));   // the star canvases measure themselves again
	}));

	if (isPaper()) paper(true);
})();
