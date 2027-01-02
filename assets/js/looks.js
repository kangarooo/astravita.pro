/* Look switch, the first-visit demo of all looks, the drawn boxes of the paper look
   the poppy of the flowers look, the cross-stitch of the woven look, the piece of amber and the glass orb. No dependencies. */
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

	/* ---------- Woven look: the logo and the dial in cross-stitch ---------- */
	const THREAD = { red: ['#7c0e1d', '#b01a30'], blue: ['#223766', '#3c5a9c'], ochre: ['#8a4c0a', '#c67a1c'], white: ['#c9bfae', '#fffdf6'] };
	// Turns a shape into stitches on a grid: its line, or (fill) everything inside it
	function sewn(shape, step, colour, fill, hole) {
		const cells = new Map(), put = (x, y) => { const i = Math.round(x / step), j = Math.round(y / step); cells.set(i + ',' + j, [i * step, j * step]); };
		if (fill) {
			const b = shape.getBBox(), pt = shape.ownerSVGElement.createSVGPoint();
			// counted from the middle, so both halves are the same
			const nx = Math.floor(b.width / step / 2), ny = Math.floor(b.height / step / 2), mx = b.x + b.width / 2, my = b.y + b.height / 2;
			for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
				pt.x = mx + i * step; pt.y = my + j * step;
				if (shape.isPointInFill(pt) && !(hole && hole.isPointInFill(pt))) cells.set(i + ',' + j, [pt.x, pt.y]);
			}
		} else {
			const len = shape.getTotalLength();
			for (let l = 0; l <= len; l += step / 2) { const p = shape.getPointAtLength(l); put(p.x, p.y); }
		}
		const g = stitches([...cells.values()], step, colour);
		if (fill) {   // closely sewn: nothing shows between the stitches
			const under = document.createElementNS(NS, 'path');
			under.setAttribute('d', shape.getAttribute('d'));
			under.setAttribute('style', `fill:${THREAD[colour][0]}`);
			under.setAttribute('class', 'under');
			g.prepend(under);
		}
		return g;
	}
	function stitches(cells, step, colour) {
		const g = document.createElementNS(NS, 'g'), a = step * 0.36, parts = Math.min(40, Math.ceil(cells.length / 5));
		g.setAttribute('class', 'xst');
		let out = '';
		for (let n = 0; n < parts; n++) {   // sewn a few stitches at a time
			const some = cells.slice(Math.floor(n * cells.length / parts), Math.floor((n + 1) * cells.length / parts));
			const leg = (s, col) => `<path stroke="${col}" stroke-width="${(step * 0.3).toFixed(1)}" d="${some.map(([x, y]) => `M${(x - a).toFixed(1)} ${(y - a * s).toFixed(1)}L${(x + a).toFixed(1)} ${(y + a * s).toFixed(1)}`).join('')}"/>`;
			out += `<g style="--n:${n}">${leg(-1, THREAD[colour][0])}${leg(1, THREAD[colour][1])}</g>`;
		}
		g.innerHTML = out;
		return g;
	}
	const KNOT = s => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].map(([x, y]) => [x * s, y * s]);
	function woven(on) {
		document.querySelectorAll('.xst').forEach(x => x.remove());
		if (!on) return;
		document.querySelectorAll('.hero-logo').forEach(l => {
			const inf = l.querySelector('.inf-a'), sf = l.querySelector('.sf'), sc = l.querySelector('.sc');
			if (inf) inf.parentNode.append(sewn(inf, 17, 'blue'));
			l.querySelectorAll('.dipper').forEach(d => d.insertBefore(sewn(d.querySelector('path'), 17, 'ochre'), d.querySelector('.dstars')));
			l.querySelectorAll('.ds').forEach(d => d.append(stitches(KNOT(15), 15, 'red')));
			if (sf) sf.parentNode.append(sewn(sf, 16.4, 'red', true, sc), sewn(sc, 16.4, 'white', true));
		});
		document.querySelectorAll('.dial').forEach(l => {
			const dip = l.querySelector('.dial-dipper'), sf = l.querySelector('.sf'), sc = l.querySelector('.sc');
			dip.append(sewn(dip.querySelector('path'), 12, 'ochre'));
			dip.querySelectorAll('circle').forEach(c => {
				const k = stitches(KNOT(10), 10, 'red');
				k.setAttribute('transform', `translate(${c.getAttribute('cx')} ${c.getAttribute('cy')})`);
				dip.append(k);
			});
			sf.parentNode.append(sewn(sf, 10.6, 'red', true, sc), sewn(sc, 10.6, 'white', true));
		});
	}

	/* ---------- Amber look: the logo inside a piece of amber ---------- */
	const PEBBLE = 'M-640 -30C-668 -262 -470 -452 -214 -498C40 -546 334 -512 508 -366C672 -230 700 6 612 214C520 430 268 520 10 516C-250 520 -474 474 -572 296C-620 210 -630 90 -640 -30Z';
	function amberPiece(id) {
		const t = document.createElement('template');
		t.innerHTML = `<svg class="amber-piece" viewBox="-640 -520 1280 1040" aria-hidden="true"><defs><radialGradient id="${id}" cx=".44" cy=".4" r=".68"><stop offset="0" stop-color="#f8b43a"/><stop offset=".42" stop-color="#dd8110"/><stop offset=".78" stop-color="#a94e05"/><stop offset=".94" stop-color="#c9690b"/><stop offset="1" stop-color="#ffc557"/></radialGradient></defs>`
			+ `<ellipse cx="10" cy="520" rx="470" ry="34" fill="#7a3a08" opacity=".22"/><path d="${PEBBLE}" fill="url(#${id})" stroke="#8c4004" stroke-width="5"/>`
			+ `<path d="M-560 -120C-540 -300 -380 -424 -150 -452C-300 -380 -440 -290 -560 -120Z" fill="#fff3c4" opacity=".75"/><path d="M560 200C480 380 300 452 90 462C290 416 440 330 560 200Z" fill="#ffd983" opacity=".6"/>`
			+ `<g fill="none" stroke="#ffe7a6" stroke-width="4" opacity=".55">${[[-420, 250, 15], [-385, 288, 8], [-455, 205, 6], [360, -330, 13], [398, -300, 7], [130, 420, 9], [-60, -430, 8], [505, 60, 8]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}<path d="M-300 392C-230 372 -190 400 -120 380M430 -190C470 -160 480 -120 520 -100"/></g></svg>`;
		return t.content.firstChild;
	}
	function amber(on) {
		document.querySelectorAll('.amber-piece').forEach(x => x.remove());
		if (!on) return;
		document.querySelectorAll('.hero-logo').forEach((h, i) => h.prepend(amberPiece('avAmber' + i)));
		document.querySelectorAll('.dial').forEach((h, i) => h.prepend(amberPiece('avAmberD' + i)));
	}

	/* ---------- Frutiger Aero look: the logo inside a glass orb ---------- */
	// Two layers: the coloured glass behind the logo and the shine in front of it
	function orb(id, front) {
		const t = document.createElement('template');
		t.innerHTML = `<svg class="aero-orb${front ? ' aero-shine' : ''}" viewBox="-640 -520 1280 1040" aria-hidden="true"><defs>` + (front
			? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".88"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient></defs>`
				+ `<path d="M-520 -170C-470 -390 -250 -492 0 -492C250 -492 470 -390 520 -170C330 -262 170 -236 0 -206C-170 -176 -340 -110 -520 -170Z" fill="url(#${id})" opacity=".62"/>`
				+ `<path d="M-330 402C-120 486 120 486 330 402C190 512 -190 512 -330 402Z" fill="#f4ffd0" opacity=".7"/></svg>`
			: `<radialGradient id="${id}" cx=".5" cy=".98" r="1"><stop offset="0" stop-color="#c9ff6b"/><stop offset=".2" stop-color="#4fd3a0"/><stop offset=".45" stop-color="#1c9ede"/><stop offset=".8" stop-color="#0b5fae"/><stop offset="1" stop-color="#083f80"/></radialGradient></defs>`
				+ `<ellipse cy="526" rx="450" ry="30" fill="#063c64" opacity=".28"/><ellipse rx="630" ry="508" fill="url(#${id})" stroke="#e9fbff" stroke-width="9"/><ellipse rx="617" ry="495" fill="none" stroke="#06407a" stroke-opacity=".5" stroke-width="5"/></svg>`);
		return t.content.firstChild;
	}
	/* light in the glass under the mouse, as on the Windows 7 taskbar; only the panel under it is painted again */
	const PANE = '.card,.stat,.hero-signup,.cta,.frame-box,.bp-list>li,.feed-login,.season-step,.btn,.elementor-button,.look-wheel button';
	let pane = null;
	function light(e) {
		const p = e.target.closest ? e.target.closest(PANE) : null;
		if (pane && pane !== p) { pane.style.removeProperty('--lx'); pane.style.removeProperty('--ly'); }
		pane = p;
		if (!p) return;
		const r = p.getBoundingClientRect();
		p.style.setProperty('--lx', e.clientX - r.left + 'px'); p.style.setProperty('--ly', e.clientY - r.top + 'px');
	}
	function aero(on) {
		document.querySelectorAll('.aero-orb,.aero-air').forEach(x => x.remove());
		removeEventListener('pointermove', light);
		if (!on) return;
		const air = document.createElement('div');   // bubbles that rise behind the page
		air.className = 'aero-air'; air.setAttribute('aria-hidden', 'true');
		air.innerHTML = '<i></i>'.repeat(8);
		document.body.append(air);
		if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', light, { passive: true });
		document.querySelectorAll('.hero-logo,.dial').forEach((h, i) => {
			const parts = [orb('avOrb' + i), orb('avShine' + i, true)];
			if (h.matches('.dial')) parts.forEach(p => p.setAttribute('preserveAspectRatio', 'none'));   // round there
			h.prepend(parts[0]); h.append(parts[1]);
		});
	}

	/* ---------- Matrix look: code falls behind the page. One sign for each column at a time, so it costs very little ---------- */
	let rain = null;
	function matrix(on) {
		if (!on) { if (rain) { rain.end(); rain = null; } return; }
		if (rain) return;
		const c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false }), S = 18;
		const sign = () => { const r = Math.random(); return r < .16 ? String(Math.floor(Math.random() * 10)) : r < .2 ? '✦' : String.fromCharCode(0x30A2 + Math.floor(Math.random() * 82)); };
		let drops = [], raf = 0, last = 0;
		const fall = () => {
			x.fillStyle = 'rgba(0,6,3,.1)'; x.fillRect(0, 0, c.width, c.height);
			drops.forEach((d, i) => {
				const px = i * S, py = Math.floor(d.y) * S;
				if (d.s) { x.fillStyle = '#1fbf5a'; x.fillText(d.s, px, d.at); }   // the sign before it is not white any more
				d.s = sign(); d.at = py;
				x.fillStyle = '#d9ffe5'; x.fillText(d.s, px, py);
				d.y += 1;
				if (py > c.height && Math.random() > .96) { d.y = -Math.random() * 12; d.s = ''; }
			});
		};
		const size = () => {
			if (c.width === innerWidth && Math.abs(c.height - innerHeight) < 120) return;   // the address bar of a phone comes and goes
			c.width = innerWidth; c.height = innerHeight;
			x.font = `${S - 2}px "Noto Sans Mono CJK JP","MS Gothic","Hiragino Kaku Gothic ProN",monospace`; x.textBaseline = 'top';
			x.fillStyle = '#000603'; x.fillRect(0, 0, c.width, c.height);
			drops = Array.from({ length: Math.ceil(c.width / S) }, () => ({ y: -Math.random() * c.height / S, s: '', at: 0 }));
			for (let i = 0; i < 90; i++) fall();   // it has been raining already
		};
		const resting = () => still || root.dataset.fx === 'still' || root.hasAttribute('data-a-still') || root.hasAttribute('data-a-calm');
		const loop = t => {
			raf = requestAnimationFrame(loop);
			if (t - last < (root.dataset.fx === 'full' ? 62 : 120) || resting()) return;
			last = t; fall();
		};
		c.className = 'matrix-rain'; c.setAttribute('aria-hidden', 'true');
		document.body.append(c);
		size(); addEventListener('resize', size);
		if (!still) raf = requestAnimationFrame(loop);
		rain = { end() { cancelAnimationFrame(raf); removeEventListener('resize', size); c.remove(); } };
	}

	/* ---------- Plain looks: every star of the dippers is a dot ---------- */
	function dots(on) {
		document.querySelectorAll('.hero-logo .star-dot').forEach(x => x.remove());
		if (!on) return;
		document.querySelectorAll('.hero-logo .ds').forEach(d => {
			const c = document.createElementNS(NS, 'circle');
			c.setAttribute('r', '13'); c.setAttribute('class', 'star-dot');
			d.appendChild(c);
		});
	}

	/* ---------- Changing the look ---------- */
	const BAR = { space: '#060915', paper: '#fbfaf3', flowers: '#e4f2f8', woven: '#f5f2ea', amber: '#fff8e8', aero: '#f7fdff', terminal: '#15110a', matrix: '#010d07', linux: '#1d1a20', windows: '#c0c0c0', minimal: '#ffffff', access: '#ffffff' };   // browser bar on phones
	const box = document.querySelector('[data-look-switch]');
	const picks = box ? [...box.querySelectorAll('[data-look-to]')] : [];
	const opener = box && box.querySelector('[data-look-open]');
	const nameOf = box && box.querySelector('[data-look-name]');
	const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function dress() {   // what the current look adds to the page
		const look = root.dataset.look;
		if (marked.size || look === 'paper') paper(look === 'paper');
		flowers(look === 'flowers');
		woven(look === 'woven');
		amber(look === 'amber');
		aero(look === 'aero');
		matrix(look === 'matrix');
		dots(/^(minimal|access|terminal|matrix)$/.test(look));
		const tc = document.querySelector('meta[name=theme-color]');
		if (tc) tc.content = BAR[look] || BAR.space;
		picks.forEach(b => {
			const on = b.dataset.lookTo === look;
			b.setAttribute('aria-pressed', String(on));
			if (on && nameOf) nameOf.textContent = b.title;
		});
		turnWheel(look);
	}
	// every name is on the wheel: the chosen one in the middle of the card, the others bend away above and below it (looks.css)
	function turnWheel(look) {
		const n = picks.length, at = picks.findIndex(b => b.dataset.lookTo === look);
		picks.forEach((b, i) => {
			let k = (i - at + n) % n;
			if (k > n / 2) k -= n;
			const jump = Math.abs(k - (+b.style.getPropertyValue('--k') || 0)) > n / 2;   // goes round behind the wheel, from one end to the other
			if (jump) b.style.transition = 'none';
			b.style.setProperty('--k', k);
			b.dataset.far = Math.abs(k);
			if (jump) {
				b.style.opacity = 0;
				b.getBoundingClientRect();
				b.style.transition = b.style.opacity = '';
			}
		});
	}
	/* ---------- Which looks people try, and which one they stay with. Only numbers, nothing about the person. ---------- */
	const tried = new Set();
	let stay = 0;
	function liked(look) {
		tried.add(look);
		clearTimeout(stay);
		stay = setTimeout(count, 20000, look);   // 20 seconds without another change: this is the one
	}
	function count(look) {
		if (!tried.size || !box || !box.dataset.count) return;
		const body = JSON.stringify({ tried: [...tried], kept: look });
		tried.clear();
		fetch(box.dataset.count, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body }).catch(() => {});
	}
	addEventListener('pagehide', () => { clearTimeout(stay); count(root.dataset.look); });

	function wear(look, keep, quick) {
		if (keep) {
			try { localStorage.setItem('astravita-look', look); if (window.astravitaLookKeep) window.astravitaLookKeep(look); } catch (e) { /* private mode */ }
			liked(look);
		}
		if (look === root.dataset.look) return;
		const change = () => {
			root.dataset.look = look;
			delete root.dataset.fxLate;
			dress();
			window.dispatchEvent(new Event('resize'));   // the star canvases measure themselves again
		};
		if (quick || still || (root.dataset.fx || 'full') !== 'full' || !document.startViewTransition || document.hidden) { change(); return; }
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
		let endDeep = null;   // deep thinking, shown last
		const watch = e => {
			if (endDeep && e.type === 'scroll') return;   // it goes through the page itself
			if (e.type === 'keydown' ? e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') : e.type === 'focusin' ? e.target.matches('input,textarea,select') : window.scrollY > innerHeight * 0.6) endDemo();
		};
		const events = ['keydown', 'focusin', 'scroll'];
		endDemo = keep => {
			endDemo = null;
			clearTimeout(timer);
			if (endDeep) { const stop = endDeep; endDeep = null; stop(); }
			events.forEach(n => document.removeEventListener(n, watch, true));
			card.remove();
			box.classList.remove('is-demo');
			if (!keep) wear(home);
			done();
		};
		events.forEach(n => document.addEventListener(n, watch, true));
		skip.addEventListener('click', e => { e.stopPropagation(); if (endDemo) endDemo(); });
		opener.addEventListener('click', () => { if (endDemo) endDemo(); }, { once: true });
		const next = i => {
			if (!endDemo) return;
			if (document.hidden) { timer = setTimeout(next, 500, i); return; }
			if (i < turnOf.length && !still) {   // with reduced motion the page does not change by itself
				wear(turnOf[i]);
				text.textContent = picks.find(b => b.dataset.lookTo === turnOf[i]).title;
				timer = setTimeout(next, 1200, i + 1);
			} else {
				wear(home);
				const last = () => {
					endDeep = null;
					if (!endDemo) return;
					title.textContent = box.dataset.title;
					text.textContent = box.dataset.end;
					timer = setTimeout(() => { if (endDemo) endDemo(); }, still ? 6000 : 2400);
				};
				const deep = window.AstraVitaDeep;   // from the menu plugin
				if (still || !deep || !deep.demo) { last(); return; }
				title.textContent = box.dataset.deep;
				text.textContent = box.dataset.deepText;
				timer = setTimeout(() => { if (endDemo) endDeep = deep.demo(last); }, 900);
			}
		};
		timer = setTimeout(next, still ? 0 : 1700, 0);
	}

	/* Designs as commands of the search menu: type "matrix" or "design" and press Enter */
	if (box && picks.length) (window.AstraVitaCommands = window.AstraVitaCommands || []).push(() => {
		const svg = opener ? (opener.querySelector('svg') || {}).outerHTML || '' : '';
		return [{ title: 'Change the design', about: 'Full screen and accessibility are there too', icon: svg, keywords: 'design, theme, look, colours, accessibility, dizains, izskats, krāsas', command: true, run: () => setTimeout(() => { fold(true); opener.focus(); }, 30) }]
			.concat(picks.map(b => ({ title: b.title, about: b.dataset.lookTo === root.dataset.look ? 'The design you have now' : 'Change to this design', icon: svg, keywords: 'design, theme, look, dizains, izskats, ' + b.dataset.lookTo, command: true, typed: true, run: () => wear(b.dataset.lookTo, true, true) })));
	});

	picks.forEach(b => b.addEventListener('click', () => {
		if (endDemo) endDemo(true);
		fold(true);
		wear(b.dataset.lookTo, true, true);   // the menu stays open for trying the next one; a click elsewhere or Esc closes it
	}));
	// one look back or on: these buttons keep their place, so the mouse can stay where it is
	const step = by => {
		if (!picks.length) return;
		if (endDemo) { endDemo(true); fold(true); }
		const i = picks.findIndex(b => b.dataset.lookTo === root.dataset.look);
		wear(picks[(i + by + picks.length) % picks.length].dataset.lookTo, true, true);   // at once, for quick stepping
	};
	if (box) {
		box.querySelectorAll('[data-look-step]').forEach(b => b.addEventListener('click', () => step(+b.dataset.lookStep)));
		const wheel = box.querySelector('.look-wheel');
		if (wheel) {
			let last = 0;
			wheel.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaY) > 3 && e.timeStamp - last > 160) { last = e.timeStamp; step(e.deltaY > 0 ? 1 : -1); } }, { passive: false });
		}
		document.addEventListener('keydown', e => {   // the arrow keys change the look while the menu is open
			if (box.classList.contains('is-open') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.target.closest('input,textarea,select,[contenteditable]') && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); step(/Left|Up/.test(e.key) ? -1 : 1); }
		}, true);
	}
	// one small button until it is asked for
	function fold(open, focus) {
		if (!opener) return;
		box.classList.toggle('is-open', open);
		opener.setAttribute('aria-expanded', String(open));
		if (open) say('');
		if (focus) (open ? picks.find(b => b.getAttribute('aria-pressed') === 'true') || tool : opener).focus({ preventScroll: true });
	}

	/* ---------- Full screen: every menu goes away, only the logo stays ---------- */
	const tool = box && box.querySelector('[data-look-full]'), note = box && box.querySelector('.look-note');
	let saying = 0;
	function say(text) {
		clearTimeout(saying);
		note.textContent = text;
		if (text) saying = setTimeout(say, 5000, '');
	}
	const screenOf = () => document.fullscreenElement || document.webkitFullscreenElement;
	function full(yes) {
		const was = root.classList.contains('is-full');
		root.classList.toggle('is-full', yes);
		// the menu plugin has hidden its menus as well: its own key brings them back
		if (!yes && root.hasAttribute('data-avtp-focus')) document.dispatchEvent(new KeyboardEvent('keydown', { altKey: true, code: 'KeyM', key: 'm', bubbles: true, cancelable: true }));
		if (yes === was) return;
		// where the browser cannot fill the screen (iPhone) the menus go away all the same
		const ask = yes ? root.requestFullscreen || root.webkitRequestFullscreen : screenOf() && (document.exitFullscreen || document.webkitExitFullscreen);
		if (ask) Promise.resolve(ask.call(yes ? root : document)).catch(() => {});
		window.dispatchEvent(new Event('resize'));
		say(yes ? note.dataset.text : '');
	}
	const hidden = () => root.classList.contains('is-full') || root.hasAttribute('data-avtp-focus');
	if (tool) {
		const word = tool.querySelector('span'), names = [word.textContent, word.dataset.off];
		const label = () => { tool.setAttribute('aria-pressed', String(hidden())); word.textContent = names[+hidden()]; };
		new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['class', 'data-avtp-focus'] });
		label();
		tool.addEventListener('click', () => {
			if (endDemo) endDemo();
			fold(false, true);
			full(!hidden());
		});
		['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { if (!screenOf()) full(false); }));
		document.addEventListener('keydown', e => {
			if (!root.classList.contains('is-full')) return;
			const search = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';   // the search lives in the menu
			const alt = e.altKey && e.code === 'KeyM';   // the key of the menu plugin for the same thing
			if (alt) { e.preventDefault(); e.stopImmediatePropagation(); }
			if (search || alt || (e.key === 'Escape' && !box.classList.contains('is-open') && !document.querySelector('.a-panel:not([hidden])'))) full(false);
		}, true);
	}
	if (opener) {
		opener.addEventListener('click', () => { const open = !box.classList.contains('is-open'); fold(open, open); });
		document.addEventListener('click', e => {
			if (box.contains(e.target)) return;
			if (e.target === root && e.detail) {   // while a look opens like a circle the browser hides what was clicked
				const hit = [...box.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
				if (hit) { hit.click(); return; }
			}
			fold(false);
		});
		document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('is-open')) { e.stopPropagation(); fold(false, true); } }, true);
		box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) fold(false); });
	}
	dress();
	// another page without a reload (pages.js): its parts get what this look adds
	window.addEventListener('astravita:page', () => {
		marked.forEach(el => { if (!el.isConnected) { marked.delete(el); if (sizes) sizes.unobserve(el); } });
		dress();
	});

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
