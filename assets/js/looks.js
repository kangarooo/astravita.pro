/* Look switch, the first-visit demo of all looks, the drawn boxes of the paper look
   and the poppy of the flowers look. No dependencies. */
(() => {
	'use strict';
	const root = document.documentElement;
	const rnd = (a, b) => a + Math.random() * (b - a);
	const isPaper = () => root.dataset.look === 'paper';

	/* ---------- Paper look: a drawn, skewed box around every element ---------- */
	const AREAS = ['main', '.site-main', '.site-header', '.site-footer'];
	// boxes with paper inside / boxes around plain text
	const FILLED = '.sketch,.btn,.card,.sky-hint,.stat,.cta,.newsletter,.season-step,.principle,.badge,.hero-signup,.bp-panel,.bp-shortcut,.bp-list>li,.activity-update-form,#item-header,.bp-feedback,.page-numbers,.comment-body,.avid-btn,.elementor-button,.button,button,textarea,select,input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file])';
	const TEXT = 'h1,h2,h3,h4,h5,p,blockquote,figure,table,.kicker,.brand,.main-nav a,.hero-logo,.footer-grid>div,.elementor-widget-image,.bp-navs a';
	// a box that already holds these: text inside gets no second box
	const HOLDERS = '.card,.stat,.cta,.newsletter,.season-step,.principle,.hero-signup,.bp-panel,.bp-shortcut,.bp-list>li,.activity-update-form,#item-header,.bp-feedback,.comment-body,.footer-grid>div,blockquote,figure,table';
	const SKIP = '.page-hero .meta,.screen-reader-text,.screen-reader-text *,.love-note,.wp-hide-pw,.look-switch,[aria-hidden=true] p';
	const HOT = '.btn:not(.btn--ghost),.elementor-button,.avid-primary,[type=submit],.button-primary';

	const marked = new Set();
	const sizes = 'ResizeObserver' in window ? new ResizeObserver(es => drawAll(es.map(e => e.target))) : null;

	// measuring and writing by turns would make the browser lay out the page again for every box
	function drawAll(els) { els.map(el => [el, el.offsetWidth, el.offsetHeight]).forEach(a => draw(...a)); }

	function wants(el) {
		if (marked.has(el) || el.matches(SKIP)) return;
		if (el.closest('.own-look') && !el.matches('.sketch')) return;   // a plugin with its own surfaces
		if (el.tagName === 'P' && el.querySelector('input,button,select,textarea,.btn,.button,.avid-btn')) return;   // the field has its own box
		if (!el.matches(FILLED) && el.parentElement.closest(HOLDERS)) return;
		const cs = getComputedStyle(el);
		if (cs.display === 'inline') return;                                             // cannot be skewed
		if (/absolute|fixed/.test(cs.position) && cs.transform !== 'none') return;       // centred by its own transform
		marked.add(el);
		return true;
	}
	function mark(el) {
		el.dataset.sk = el.matches(FILLED) ? 'box' : 'text';
		el._sk = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)];   // new on every page load
	}

	// One wobbly pen line that overshoots its corners a little
	function line(x1, y1, x2, y2) {
		const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
		const o = Math.min(3, len * 0.05), b = Math.min(2.2, len * 0.012);
		const p = (k, off) => `${(x1 + (x2 - x1) * k - uy * off).toFixed(1)} ${(y1 + (y2 - y1) * k + ux * off).toFixed(1)}`;
		return `M${(x1 - ux * rnd(0, o)).toFixed(1)} ${(y1 - uy * rnd(0, o)).toFixed(1)}C${p(0.3, rnd(-b, b))} ${p(0.7, rnd(-b, b))} ${(x2 + ux * rnd(0, o)).toFixed(1)} ${(y2 + uy * rnd(0, o)).toFixed(1)}`;
	}

	function draw(el, w, h) {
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

	function scan() {
		const list = AREAS.map(a => a.split(',').map(s => `${s} :is(${FILLED},${TEXT})`)).join(',');
		const fresh = [...document.querySelectorAll(list)].filter(wants);
		fresh.forEach(mark);
		if (sizes) fresh.forEach(el => sizes.observe(el)); else drawAll(fresh);
	}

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
	}

	/* ---------- Flowers look: a poppy with four big petals behind the logo and the dial ---------- */
	const PETAL = 'M0 0C-70 -110 -340 -170 -340 -345C-340 -440 -262 -500 -186 -484C-146 -530 -58 -532 -14 -500C34 -534 112 -526 150 -486C240 -502 340 -440 340 -345C340 -170 70 -110 0 0Z';
	const VEINS = 'M-22 -90C-70 -190 -190 -260 -230 -380M-12 -100C-40 -230 -100 -330 -112 -440M0 -100V-450M12 -100C40 -230 104 -330 118 -436M22 -90C70 -190 190 -260 232 -376';
	function poppy(kind) {
		const tips = Array.from({ length: 44 }, (_, i) => {
			const a = i * Math.PI / 22, r = 196 + (i * 37 % 46), x = Math.sin(a) * r, y = -Math.cos(a) * r;
			return `<path d="M0 0L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/>`;
		}).join('');
		const t = document.createElement('template');
		// two petals lie under the other two, as on a real poppy
		t.innerHTML = `<svg class="poppy poppy--${kind}" viewBox="-640 -520 1280 1040" aria-hidden="true">${[[0, 0], [2, 180], [1, 270], [3, 90]].map(([n, deg]) =>
			`<g transform="rotate(${deg})"><g class="petal petal-${n}"><path class="p-shade" d="${PETAL}"/><path class="p-body" d="${PETAL}"/><path class="p-veins" d="${VEINS}"/><path class="p-spot" d="M0 0C-40 -60 -150 -110 -130 -210C-80 -270 -40 -210 0 -262C40 -210 80 -270 130 -210C150 -110 40 -60 0 0Z"/></g></g>`).join('')}<g class="stamens">${tips}</g></svg>`;
		return t.content.firstChild;
	}
	function daisy(host, x, y, r) {   // a star of the dipper, as a small daisy
		const g = document.createElementNS(NS, 'g');
		g.setAttribute('class', 'daisy');
		g.setAttribute('transform', `translate(${x} ${y}) scale(${r / 34})`);
		g.innerHTML = Array.from({ length: 9 }, (_, i) => `<path transform="rotate(${i * 40})" d="M0 0C-9 -12 -8 -34 0 -34C8 -34 9 -12 0 0Z"/>`).join('') + '<circle r="10"/>';
		host.appendChild(g);
	}
	function flowers(on) {
		document.querySelectorAll('.poppy,.daisy').forEach(p => p.remove());
		if (!on) return;
		document.querySelectorAll('.hero-logo .lg-boost').forEach(h => h.prepend(poppy('logo')));
		document.querySelectorAll('.dial').forEach(h => h.prepend(poppy('dial')));
		document.querySelectorAll('.hero-logo .ds').forEach(d => daisy(d, 0, 0, 34));
		document.querySelectorAll('.dial-dipper circle').forEach(c => daisy(c.parentNode, +c.getAttribute('cx'), +c.getAttribute('cy'), 24));
	}

	/* ---------- Changing the look ---------- */
	const BAR = { space: '#060915', paper: '#fbfaf3', flowers: '#e4f2f8' };   // browser bar on phones
	const box = document.querySelector('[data-look-switch]');
	const picks = box ? [...box.querySelectorAll('[data-look-to]')] : [];
	const opener = box && box.querySelector('[data-look-open]');
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function dress() {   // what the current look adds to the page
		const look = root.dataset.look;
		if (marked.size || look === 'paper') paper(look === 'paper');
		flowers(look === 'flowers');
		const tc = document.querySelector('meta[name=theme-color]');
		if (tc) tc.content = BAR[look] || BAR.space;
		picks.forEach(b => {
			const on = b.dataset.lookTo === look;
			b.setAttribute('aria-pressed', String(on));
			if (on && opener) opener.firstElementChild.textContent = b.querySelector('i').textContent;
		});
	}
	function wear(look, keep) {
		if (keep) try { localStorage.setItem('astravita-look', look); } catch (e) { /* private mode */ }
		if (look === root.dataset.look) return;
		const change = () => {
			root.dataset.look = look;
			dress();
			window.dispatchEvent(new Event('resize'));   // the star canvases measure themselves again
		};
		if (still || (root.dataset.fx || 'full') !== 'full' || !document.startViewTransition || document.hidden) { change(); return; }
		// the new look opens like a circle from its button
		const from = picks.find(b => b.dataset.lookTo === look).getBoundingClientRect();
		root.style.setProperty('--look-x', from.left + from.width / 2 + 'px');
		root.style.setProperty('--look-y', from.top + from.height / 2 + 'px');
		root.classList.add('look-turn');
		const turn = document.startViewTransition(change);
		turn.ready.catch(() => {});   // skipped by a quicker one: the look has changed all the same
		turn.finished.finally(() => { if (turning === turn) root.classList.remove('look-turn'); });
		turning = turn;
	}
	let turning = null;

	/* ---------- First visit: show where the look is changed, and every look ---------- */
	let endDemo = null;
	const done = () => { if (window.astravitaLooksDone) window.astravitaLooksDone(); };   // now the menu may present itself
	function demo() {
		try { localStorage.setItem('astravita-look-demo', '1'); } catch (e) { /* private mode */ }
		const home = root.dataset.look, all = picks.map(b => b.dataset.lookTo);
		const turnOf = all.slice(all.indexOf(home) + 1).concat(all.slice(0, all.indexOf(home)));
		const card = document.createElement('div'), title = document.createElement('b'), text = document.createElement('span'), skip = document.createElement('button');
		card.className = 'look-demo';
		title.textContent = box.dataset.title;
		skip.type = 'button'; skip.textContent = box.dataset.skip;
		text.textContent = picks.map(b => b.title).join(', ');
		card.append(title, text, skip);
		box.append(card);
		box.classList.add('is-demo');
		let timer = 0;
		const watch = e => {
			if (e.type === 'keydown' ? e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') : e.type === 'focusin' ? e.target.matches('input,textarea,select') : window.scrollY > innerHeight * 0.6) endDemo();
		};
		const events = ['keydown', 'focusin', 'scroll'];
		endDemo = keep => {
			endDemo = null;
			clearTimeout(timer);
			events.forEach(n => document.removeEventListener(n, watch, true));
			card.remove();
			box.classList.remove('is-demo');
			if (!keep) wear(home);
			done();
		};
		events.forEach(n => document.addEventListener(n, watch, true));
		skip.addEventListener('click', e => { e.stopPropagation(); if (endDemo) endDemo(); });
		const next = i => {
			if (!endDemo) return;
			if (document.hidden) { timer = setTimeout(next, 500, i); return; }
			if (i < turnOf.length && !still) {   // with reduced motion the page does not change by itself
				wear(turnOf[i]);
				text.textContent = picks.find(b => b.dataset.lookTo === turnOf[i]).title;
				timer = setTimeout(next, 3400, i + 1);
			} else {
				wear(home);
				text.textContent = box.dataset.end;
				timer = setTimeout(() => { if (endDemo) endDemo(); }, still ? 6000 : 2800);
			}
		};
		timer = setTimeout(next, still ? 0 : 1700, 0);
	}

	picks.forEach(b => b.addEventListener('click', () => {
		if (endDemo) endDemo(true);
		wear(b.dataset.lookTo, true);
		fold(false, true);
	}));
	// one small button until it is asked for
	function fold(open, focus) {
		if (!opener) return;
		box.classList.toggle('is-open', open);
		opener.setAttribute('aria-expanded', String(open));
		if (focus) (open ? picks.find(b => b.getAttribute('aria-pressed') === 'true') || picks[0] : opener).focus({ preventScroll: true });
	}
	if (opener) {
		opener.addEventListener('click', () => fold(true, true));
		document.addEventListener('click', e => { if (!box.contains(e.target)) fold(false); });
		box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('is-open')) { e.stopPropagation(); fold(false, true); } });
		box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) fold(false); });
	}
	dress();

	if (root.dataset.lookDemo) {
		if (!picks.length) done();
		else {
			// everything is loaded, and on the main page the logo has finished drawing itself
			const go = () => {
				const wait = document.querySelector('.hero-logo') && !still ? Math.max(900, ({ light: 2600, still: 900 }[root.dataset.fx] || 5400) - performance.now()) : 900;
				setTimeout(function start() {
					if (document.hidden) { document.addEventListener('visibilitychange', start, { once: true }); return; }
					if (document.activeElement && document.activeElement.matches('input,textarea,select')) { done(); return; }   // busy with a form: next visit
					demo();
				}, wait);
			};
			if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
		}
	}
})();
