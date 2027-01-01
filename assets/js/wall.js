/**
 * The front page wall (inc/wall.php), and the same bubbles on other pages when nobody has moved for a while.
 *
 * Starts when the opening of the page, the presentation of the looks (looks.js) and the menu's own
 * introduction (AstraVita bar) have all ended. A card stays while the mouse or the keyboard is on it.
 * A press zooms it in; a press beside it, Esc or the phone's back button puts it back among the others.
 */
(() => {
	'use strict';
	let here = new AbortController();
	const start = left => {   // left: says when this page is left
	const W = window.astravitaWall, hero = document.querySelector('.hero');
	const addEventListener = (n, f, o) => window.addEventListener(n, f, { ...o, signal: left });
	const setInterval = (f, ms) => { const i = window.setInterval(f, ms); left.addEventListener('abort', () => clearInterval(i)); return i; };
	if (!W || (!hero && !W.idle)) return;   // Without the hero this is another page: bubbles come when nothing moves for a while.
	const t = W.t, root = document.documentElement, DRAFT = 'avpr_draft', OFF = 'astravita-wall-off';
	const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const STAY = 8000, STEP = 1700;

	const el = (tag, props = {}, ...kids) => {
		const e = document.createElement(tag);
		for (const [k, v] of Object.entries(props)) {
			if (v === undefined || v === null || v === false) continue;
			if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
			else if (k in e) e[k] = v;
			else e.setAttribute(k, v);
		}
		e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false && x !== ''));
		return e;
	};
	const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private window */ } return null; };

	/* ---------- When to start ---------- */
	const until = (test, event) => new Promise(done => {
		const look = () => { if (!test()) return false; clearInterval(timer); if (event) document.removeEventListener(event, look); done(); return true; };
		const timer = setInterval(look, 400);
		if (event) document.addEventListener(event, look);
		look();
	});
	const loaded = () => document.readyState === 'complete' ? Promise.resolve() : new Promise(d => addEventListener('load', d, { once: true }));
	const opening = () => {   // the logo draws itself and the title rises; endless motion does not count
		const all = hero.getAnimations ? hero.getAnimations({ subtree: true }).filter(a => a.effect && a.effect.getComputedTiming().endTime < 12000) : [];
		return Promise.race([Promise.allSettled(all.map(a => a.finished)), new Promise(d => setTimeout(d, 12000))]);
	};
	const looks = () => {   // the presentation of the looks: from its mark on the page until its card is gone
		if (!root.dataset.lookDemo || !window.astravitaLooksDone) return Promise.resolve();
		const was = window.astravitaLooksDone;
		return Promise.race([new Promise(d => { window.astravitaLooksDone = () => { was(); d(); }; }), new Promise(d => setTimeout(d, 61000))]);
	};
	const menu = () => Promise.race([until(() => root.dataset.menuIntro !== 'wait', 'astravita:menu-intro'), new Promise(d => setTimeout(d, 15000))]);

	/* ---------- One item ---------- */
	const words = i => el('p', { className: 'wall-kind' }, i.example && el('i', {}, t.example), i.kind === 'resolution' ? (i.by ? t.has.replace('%1$s', () => i.by) : t.some) : i.label);
	/** What it is, as a small picture, and what you can do with it: so that a bubble looks like something to press. */
	const ICONS = {
		resolution: '<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.8 2.8 5.400-5.500"/>',
		vote: '<path d="M4 11h16v9H4z"/><path d="M8 11l3-7 5 2-2 5"/>',
		event: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
		need: '<path d="M12 20s-8-4.900-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.100 12 20 12 20z"/>',
		project: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
		job: '<path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/>',
		post: '<path d="M4 5h16v11H9l-5 4z"/>',
	};
	const icon = i => { const s = el('span', { className: 'wall-icon', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[i.kind] || ICONS.post}</svg>`; return s; };
	const todo = i => el('span', { className: 'wall-go', 'aria-hidden': 'true' }, i.do && i.do.type === 'resolution' ? t.metoo : i.do && i.do.type === 'poll' ? t.vote : t.open);
	const by = i => { const s = [i.text, i.kind !== 'resolution' && i.by].filter(Boolean).join(' · '); return s && el('p', { className: 'wall-by' }, s); };

	/** Who does it: small pictures, or first letters, and how many. */
	const crowd = i => i.kind === 'resolution' && i.count > 0 && el('p', { className: 'wall-crowd' },
		(i.faces || []).map(f => f.img ? el('img', { src: f.img, alt: f.name, title: f.name, width: 28, height: 28 }) : el('b', { title: f.name, 'aria-label': f.name, role: 'img' }, f.name.slice(0, 1).toUpperCase())),
		el('span', {}, (i.count === 1 ? t.person : t.people).replace('%s', i.count)));

	const keep = d => { let a = []; try { a = JSON.parse(store(DRAFT)) || []; } catch (e) { /* broken: begin again */ } store(DRAFT, JSON.stringify(a.concat(d).slice(-10))); };
	const post = async (url, body) => {
		const r = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': W.nonce }, body: JSON.stringify(body || {}) });
		const d = await r.json();
		if (!r.ok) throw new Error(d.code === 'avpr' ? d.message : t.error);
		return d;
	};

	/** Me too, or an own one written under it. Visitors: the text waits in their browser until they have joined. */
	const resolution = i => {
		const say = el('p', { className: 'wall-say', role: 'status' }), more = el('div', { className: 'wall-row' });
		const tell = (text, link) => { say.textContent = text; more.replaceChildren(el('a', { className: 'wall-btn' + (W.nonce ? '' : ' wall-btn--main'), href: i.do.page }, link)); };
		const input = el('input', { maxLength: 120, placeholder: t.own, 'aria-label': t.own, autocomplete: 'off' });
		const id = i.do.id, send = async (d, work) => {
			if (!W.nonce) { keep(d); tell(t.guest, t.login); return true; }
			try { await work(); return true; } catch (e) { say.textContent = e.message || t.error; return false; }
		};
		const me = el('button', { type: 'button', className: 'wall-btn wall-btn--main', onclick: async () => {
			me.disabled = true;
			const ok = await send(id ? { text: i.title, join: id } : { text: i.title }, async () => { await (id ? post(i.do.api + '/' + id + '/me-too') : post(i.do.api, { lines: [i.title] })); tell(t.joined, t.list); });
			me.disabled = ok;
		} }, t.metoo + (i.count > 1 ? ' · ' + i.count : ''));
		const form = el('form', { onsubmit: async e => {
			e.preventDefault();
			const text = input.value.trim();
			if (!text) return;
			if (await send({ text, from: id || undefined }, async () => { await post(i.do.api, { lines: [text], from: id || undefined }); tell(t.next, t.list); })) input.value = '';
			input.focus();
		} }, input, el('button', { type: 'submit', className: 'wall-btn' }, t.add));
		/** Ask a friend, write down what they say, show them the code: it waits for them, and you become friends. */
		const friend = el('button', { type: 'button', className: 'wall-btn', onclick: async () => {
			const text = input.value.trim();
			if (!text) { input.placeholder = t.ask; input.setAttribute('aria-label', t.ask); say.textContent = t.askhelp; input.focus(); return; }
			if (!W.nonce) { keep({ text, friend: true }); tell(t.guest, t.login); return; }
			friend.disabled = true;
			try { const got = await post(i.do.api + '/for-friend', { title: text }); input.value = ''; if (window.avspOpen) { close(); window.avspOpen({ title: got.title || text, link: got.link, page: got.page, mode: 'invite' }); } else tell(got.link, t.list); } catch (e) { say.textContent = e.message || t.error; }
			friend.disabled = false;
		} }, t.friend);
		form.append(friend);
		return [el('div', { className: 'wall-row' }, me, !i.example && share(i)), form, say, more];
	};
	const poll = i => el('button', { type: 'button', className: 'wall-btn wall-btn--main', onclick: async () => {
		if (!window.AstraVitaPoll) {
			await new Promise(done => { const s = el('script', { src: i.do.script, onload: done, onerror: done }); document.head.append(s); });
			for (let n = 0; n < 20 && !window.AstraVitaPoll; n++) await new Promise(d => setTimeout(d, 100));
		}
		if (!window.AstraVitaPoll) { location.assign(i.url); return; }
		close();
		window.AstraVitaPoll.open(i.do.url, { show: 'middle' });
	} }, t.vote);
	const share = i => window.avspOpen && el('button', { type: 'button', className: 'wall-btn', onclick: () => { const p = { url: i.url, invite: i.url, title: i.title, mode: 'share' }; close(); window.avspOpen(p); } }, t.share);
	const actions = i => i.do && i.do.type === 'resolution' ? resolution(i) : [el('div', { className: 'wall-row' }, i.do && i.do.type === 'poll' && poll(i), el('a', { className: 'wall-btn' + (i.do ? '' : ' wall-btn--main'), href: i.url }, t.open), share(i))];

	/* ---------- Zoomed in ---------- */
	let opened = null, pushed = false;
	const kept = new Map();   // a card that was open keeps its text field
	const close = () => { if (opened) opened.close(); };
	const zoom = (i, card) => {
		if (opened) return;
		let inside = kept.get(i.id);
		if (!inside) { inside = el('div', { className: 'wall-in' }, words(i), el('p', { className: 'wall-words', id: 'wall-title' }, i.title), by(i), crowd(i), el('div', { className: 'wall-do' }, actions(i))); kept.set(i.id, inside); }
		opened = el('dialog', { className: 'wall-open own-look', 'aria-labelledby': 'wall-title', onclick: e => { if (e.target === opened) close(); }, onclose: () => {
			opened.remove(); opened = null;
			if (pushed) { pushed = false; history.back(); }
			if (card.isConnected) card.querySelector('button').focus({ preventScroll: true });
		} }, inside, el('button', { type: 'button', className: 'wall-x', 'aria-label': t.close, onclick: close }, '×'));
		document.body.append(opened);
		opened.showModal();
		if (!calm && opened.animate) {   // grows out of the card
			const a = card.getBoundingClientRect(), b = opened.getBoundingClientRect();
			opened.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${Math.min(1, a.width / b.width)})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
		}
		history.pushState({ wall: 1 }, '');   // the phone's back button closes the card, not the page
		pushed = true;
	};
	addEventListener('popstate', () => { if (opened) { pushed = false; close(); } });

	/* ---------- Floating ---------- */
	const wall = el('section', { className: 'wall own-look', 'aria-label': t.wall });
	const SPOTS = !hero ? [['right', 62], ['right', 28]] : [['left', 7], ['right', 9], ['left', 40], ['right', 44], ['right', 74]];   // side, percent from the top; the button of the looks has the corner at the left
	let items = [], at = 0, shown = 0, off = !!store(OFF), seen = true;
	const live = new Map();   // spot -> { card, until, item }

	/** Free width beside the logo and the login card. Too little: one card at the bottom, as on a phone. */
	let room = 0;
	const measure = () => {
		if (!hero) { const was = room; room = innerWidth > 900 ? 230 : 0; wall.classList.toggle('is-wide', !!room); if (!!was !== !!room) clear(); return; }
		const h = hero.getBoundingClientRect(), all = [...hero.querySelectorAll('.hero-logo,.hero-signup')].map(e => e.getBoundingClientRect()).filter(r => r.width);
		const free = all.length ? Math.min(...all.map(r => r.left - h.left), ...all.map(r => h.right - r.right)) : 0, was = room;
		room = innerWidth > 900 && free >= 186 ? Math.min(236, free - 34) : 0;
		wall.classList.toggle('is-wide', !!room);
		if (!!was !== !!room) clear(); else if (room) live.forEach(s => s.card.style.setProperty('--w', room + 'px'));
	};
	const typing = () => { const a = document.activeElement; return !!a && a.matches('input,textarea,select') && !wall.contains(a); };
	/** Something fixed already lies at the bottom, such as a poll or a cookie notice: then the one card waits. */
	const low = () => { const f = document.querySelector('.avtp-foot'); return f ? f.offsetHeight : 0; };   // the menu at the bottom of a phone
	const covered = () => {
		for (let e = document.elementFromPoint(innerWidth / 2, innerHeight - 40 - low()); e && e !== document.body; e = e.parentElement) {
			if (wall.contains(e)) return false;
			if (getComputedStyle(e).position === 'fixed') return true;
		}
		return false;
	};
	/** On a phone the bubble stands at the bottom, but never on the form where people log in: then it goes up, under the menu. */
	const place = () => {
		if (room || !hero) return;
		const form = hero.querySelector('.hero-signup'), r = form && form.getBoundingClientRect(), low1 = innerHeight - low() - 120;
		wall.classList.toggle('is-up', !!r && r.width > 0 && r.top < innerHeight - low() && r.bottom > low1);
	};
	const held = c => c.matches(':hover') || c.contains(document.activeElement);
	const leave = (spot, now) => { const s = live.get(spot); if (!s) return; live.delete(spot); s.card.classList.replace('is-in', 'is-out'); setTimeout(() => s.card.remove(), now || calm ? 0 : 1500); };
	const enter = spot => {
		const busy = new Set([...live.values()].map(s => s.item.title));
		let item = null;
		for (let n = 0; n < items.length && !item; n++) { const i = items[at++ % items.length]; if (!busy.has(i.title)) item = i; }
		if (!item) return;
		place();
		const card = el('article', { className: 'wall-card wall-float', onclick: () => zoom(item, card) },
			el('div', { className: 'wall-body' }, icon(item), words(item), el('button', { type: 'button', className: 'wall-words', 'aria-haspopup': 'dialog' }, item.title), by(item), crowd(item), todo(item)));
		if (!shown++) card.classList.add('is-first');   // one wave on the very first button
		if (room) {
			const [side, top] = SPOTS[spot];
			card.style.cssText = `--w:${room}px;--lag:${-spot * 1.3}s;--life:${STAY + spot * 500 + STEP}ms;${side}:${14 + (spot % 3) * 4}px;top:${top}%`;
			card.classList.add('is-' + side);
		}
		wall.append(card);
		live.set(spot, { card, item, until: Date.now() + STAY + spot * 500 });
		card.offsetWidth;   // the start of the movement is painted first
		card.classList.add('is-in');
	};
	const spots = () => !hero && room ? Math.min(SPOTS.length, items.length) : room ? Math.min(SPOTS.length, Math.max(1, Math.ceil(items.length * .7))) : 1;   // some always wait, so that the cards change
	const tick = () => {
		wall.classList.toggle('is-quiet', !room && (typing() || covered()));   // on a phone the keyboard needs the place
		if (wall.classList.contains('is-quiet')) { live.forEach(s => { s.until += STEP; }); return; }
		if (off || !seen || opened || document.hidden || document.querySelector('dialog[open]')) { live.forEach(s => { s.until += STEP; }); return; }
		const old = [...live].filter(([, s]) => Date.now() > s.until && !held(s.card)).sort((a, b) => a[1].until - b[1].until)[0];
		if (old && items.length > live.size) { leave(old[0]); setTimeout(() => { if (!live.has(old[0]) && old[0] < spots() && !off) enter(old[0]); }, calm ? 0 : 700); return; }
		for (let n = 0; n < spots(); n++) if (!live.has(n)) { enter(n); return; }
	};
	const clear = () => [...live.keys()].forEach(n => leave(n, true));

	const hide = el('button', { type: 'button', className: 'wall-hide', onclick: () => { off = !off; store(OFF, off ? '1' : null); mark(); off ? clear() : tick(); } });
	const mark = () => { hide.textContent = off ? t.show : t.hide; hide.setAttribute('aria-label', hide.textContent); wall.classList.toggle('is-off', off); };

	/** Other pages: they come after W.idle quiet seconds, and as soon as somebody does something no new ones follow. Those on the screen can still be pressed. */
	const quiet = () => {
		let last = Date.now(), on = false, x = 0, y = 0;
		const busy = e => { if (e.type === 'pointermove') { if (Math.hypot(e.clientX - x, e.clientY - y) < 6) return; x = e.clientX; y = e.clientY; } last = Date.now(); if (on && !wall.contains(e.target)) on = false; };
		['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach(n => addEventListener(n, busy, { passive: true, capture: true }));
		mark(); wall.append(hide); wall.classList.add('is-idle', 'is-away'); document.body.append(wall); measure(); addEventListener('resize', measure);
		const plays = () => [...document.querySelectorAll('video,audio')].some(v => !v.paused);
		setInterval(() => {
			if (!on && Date.now() - last > W.idle * 1000 && !typing() && !plays() && !document.hidden && !root.hasAttribute('data-avtp-deep')) on = true;
			wall.classList.toggle('is-away', !live.size && !on);
			if (on) tick(); else live.forEach((s, n) => { if (Date.now() > s.until && !held(s.card) && !opened) leave(n); });
		}, STEP);
	};
	const begin = () => {
		if (left.aborted) return;
		if (!hero) { quiet(); return; }
		mark();
		wall.append(hide);
		hero.append(wall);
		new IntersectionObserver(([e]) => { seen = e.isIntersecting; wall.classList.toggle('is-away', !seen); }, { threshold: .12 }).observe(hero);
		measure();
		addEventListener('resize', measure);
		addEventListener('scroll', place, { passive: true });
		tick();
		setInterval(tick, STEP);
	};
	const list = fetch(W.feed, { credentials: 'omit' }).then(r => r.ok ? r.json() : { items: [] }).catch(() => ({ items: [] }));
	const demo = looks();
	if (!hero) loaded().then(() => list).then(d => {
		const here = location.pathname, words = new Set();
		items = d.items.filter(i => { try { const ok = i && i.title && new URL(i.url).pathname !== here && !words.has(i.title); if (ok) words.add(i.title); return ok; } catch { return false; } });
		for (let n = items.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [items[n], items[m]] = [items[m], items[n]]; }
		items.sort((a, b) => !!a.example - !!b.example);
		if (items.length) begin();
	}); else loaded().then(opening).then(() => demo).then(menu).then(() => list).then(d => {
		items = d.items.filter(i => i && i.title && i.url);
		for (let n = items.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [items[n], items[m]] = [items[m], items[n]]; }
		items.sort((a, b) => !!a.example - !!b.example);   // real ones first
		if (items.length) begin();
	});
	left.addEventListener('abort', () => { if (opened) { pushed = false; opened.remove(); } wall.remove(); });
	};
	let had = !!document.querySelector('.hero');
	start(here.signal);
	// Another page without a reload (pages.js). Between pages without the hero the bubbles just go on.
	window.addEventListener('astravita:page', () => {
		const has = !!document.querySelector('.hero');
		if (!has && !had) return;
		had = has;
		here.abort();
		here = new AbortController();
		start(here.signal);
	});
})();
