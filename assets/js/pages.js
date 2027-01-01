/**
 * Pages open without a reload, and a new version of the theme arrives quietly.
 *
 * A link is fetched in the background (already when the mouse rests on it) and only the content changes: the menu,
 * the palette, full screen and the chosen look stay as they are. Theme scripts listen to "astravita:page" on window.
 *
 * Plugins do not expect this. Scripts in ONCE listen to the whole document or belong to the menu, and go on. Every other script
 * is ended with its page and started again for the next one (assets/js/keep.js remembers what it has attached).
 * When a script cannot be started a second time, its pages are loaded in the usual way from then on.
 */
(() => {
	'use strict';
	const cfg = window.astravitaPages;
	if (!cfg || !window.DOMParser || !window.AbortController || window.self !== window.top) return;
	const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ---------- Scripts ---------- */
	const path = u => new URL(u, location.href).pathname;
	const ONCE = [
		/^\/wp-includes\/js\//, /\/vendor\//,
		/\/plugins\/woocommerce\/assets\/js\/(jquery-blockui|js-cookie|sourcebuster|frontend\/(add-to-cart|woocommerce|order-attribution)(\.min)?\.js)/,
		/\/plugins\/cloudprinter\/assets\/js\//,
		/\/plugins\/astravita-pro-(ads|funding|kids-space|life-curriculum|organisations|share|tickets)\/assets\/js\//,
		/\/plugins\/(astravita-meta-menu|astravitapro-spread|astravitapro-promo|bp-activity-social-share|hostinger-reach)\//,
		/\/plugins\/astravitapro-referral\/assets\/share\.js/,
		/\/plugins\/astravitapro-search\/assets\/(engine|keywords)\.js/,
		/\/plugins\/buddypress\/bp-core\/js\/jquery-query/,
		/\/plugins\/buddypress\/bp-templates\/bp-nouveau\/js\/buddypress-(nouveau|activity)(\.min)?\.js/,
		/\/plugins\/elementor\/assets\/js\/(webpack\.runtime|frontend-modules|frontend)(\.min)?\.js/,
		/\/themes\/[^/]+\/assets\/js\/(main|looks|access|wall|pages)\.js/,
	];
	const MENU = /\/astravita-meta-menu\/assets\/(bar|deep|news|search)\.js/;
	const keep = window.astravitaKeep;
	if (!keep) return;
	const ends = by => by === '#main' || !is(ONCE, by);   // belongs to one page
	const local = s => s.src && new URL(s.src, location.href).origin === location.origin;
	const ran = new Map([...document.scripts].filter(local).map(s => [path(s.src), s.src]));
	const is = (list, p) => list.some(r => r.test(p));
	const OWN = 'astravita-own-load';
	let alone = [];   // scripts that could not be started a second time
	try { alone = JSON.parse(sessionStorage.getItem(OWN)) || []; } catch (e) { /* no storage */ }

	/* ---------- Which links ---------- */
	const NEVER = /^\/(wp-admin|wp-json|wp-content|wp-includes|cdn-cgi)(\/|$)|\.[a-z0-9]{2,5}$|\/(feed|checkout|activate|logout|customer-logout|add-payment-method|payment-methods|go)(\/|$)/i;
	const FORMS = /\/wp-(login|signup)\.php$/;   // logging in and joining
	const LIVE = /\/(cart|my-account)(-\d+)?(\/|$)/;   // never from the small memory: a cart changes with every click
	const ASKS = /[?&](_wpnonce|nonce|action|add-to-cart|look|look-demo|fx|preview|elementor-preview|customize_changeset_uuid|download|key|remove_item|undo_item|apply_coupon|order_again|interim-login|reauth|loggedout)(=|&|$)/i;
	const SEEN = /\/(messages|notifications)(\/|$)/;   // opening these marks things as read: never in advance
	const hereIsHome = () => document.body.classList.contains('av-home');
	function wanted(a) {
		if (!a || !a.href || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.closest('[data-no-ajax],#wpadminbar')) return null;
		return fits(a.href);
	}
	function fits(href) {
		let u;
		try { u = new URL(href, location.href); } catch (e) { return null; }
		if (u.origin !== location.origin) return null;
		if (FORMS.test(u.pathname)) { if (ASKS.test(u.search.replace(/([?&])action=(login|lostpassword|register)(?=&|$)/, '$1'))) return null; } else if (NEVER.test(u.pathname) || ASKS.test(u.search)) return null;
		if (u.hash && u.pathname === location.pathname && u.search === location.search) return null;   // a place on this page
		return u;
	}

	/* ---------- Fetching, with a small memory ---------- */
	const kept = new Map(), KEEP = 30000;
	const key = u => u.pathname + u.search;
	function get(u, fresh) {
		const k = key(u), old = kept.get(k);
		if (old && !fresh && !LIVE.test(u.pathname) && Date.now() - old.at < KEEP) return old.page;
		const page = fetch(u.pathname + u.search, { credentials: 'same-origin', headers: { Accept: 'text/html' } }).then(async r => {
			if (!r.ok || !/text\/html/.test(r.headers.get('content-type') || '') || new URL(r.url).origin !== location.origin) throw new Error('not a page');
			return { url: new URL(r.url), html: await r.text() };
		});
		page.catch(() => kept.delete(k));
		kept.set(k, { at: Date.now(), page });
		if (kept.size > 12) kept.delete(kept.keys().next().value);
		return page;
	}
	// A page that has to load in the usual way: the browser may prepare it completely (Chrome, Edge)
	const prepared = new Set();
	function prepare(u) {
		if (prepared.size > 3 || prepared.has(u.href) || !(HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) return;
		prepared.add(u.href);
		const s = document.createElement('script');
		s.type = 'speculationrules';
		s.textContent = JSON.stringify({ prerender: [{ urls: [u.href], eagerness: 'immediate' }] });
		document.head.append(s);
	}
	const thrifty = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
	function ahead(a) {
		const u = wanted(a);
		if (!u || thrifty || SEEN.test(u.pathname) || LIVE.test(u.pathname) || key(u) === location.pathname + location.search) return;
		get(u).then(p => { if (!judge(read(p))) prepare(u); }).catch(() => {});
	}
	let resting = 0;
	document.addEventListener('pointerover', e => {
		clearTimeout(resting);
		const a = e.target.closest && e.target.closest('a[href]');
		if (a && e.pointerType === 'mouse') resting = setTimeout(ahead, 70, a);
	}, { passive: true });
	['touchstart', 'focusin'].forEach(n => document.addEventListener(n, e => { const a = e.target.closest && e.target.closest('a[href]'); if (a) ahead(a); }, { passive: true }));

	/* ---------- Can this page be opened without a reload? ---------- */
	const themeOf = d => { const l = d.getElementById('astravita-css'); return l ? new URL(l.getAttribute('href'), location.href).searchParams.get('ver') : ''; };
	const mine = themeOf(document);
	const read = p => p.doc || (p.doc = new DOMParser().parseFromString(p.html, 'text/html'));
	const contentOf = d => d.querySelector('body > main');
	const api = d => { const l = d.querySelector('link[rel="https://api.w.org/"]'); return l ? l.getAttribute('href') : ''; };
	function judge(d) {
		const has = (x, c) => x.body.classList.contains(c);
		const now = contentOf(document), next = contentOf(d);
		if (!now || !next || themeOf(d) !== mine || (api(d) && api(document) && api(d) !== api(document))) return false;   // another site, or a new version of the theme
		if (has(d, 'logged-in') !== has(document, 'logged-in')) return false;
		if (!!d.getElementById('avtp-bar') !== !!document.getElementById('avtp-bar')) return false;
		if (next.querySelector('.wp-editor-area,[data-turnstile],.cf-turnstile')) return false;   // the big editor and the check for robots
		const there = new Set([...document.scripts].filter(s => s.src).map(s => s.src.split('?')[0]));
		for (const s of d.querySelectorAll('script[src]')) {
			const src = new URL(s.getAttribute('src'), location.href).href, p = path(src);
			if (new URL(src).origin !== location.origin) { if (next.contains(s) || !there.has(src.split('?')[0])) return false; continue; }
			if (alone.includes(src)) return false;
			const old = ran.get(p);
			if (old && old !== src) return false;   // a plugin has been updated
		}
		return true;
	}

	/* ---------- Styles and scripts of the next page ---------- */
	const SHEETS = 'link[rel=stylesheet],style';
	const nameOf = s => s.tagName === 'LINK' ? new URL(s.getAttribute('href'), location.href).href : (s.id || '') + '|' + s.textContent;
	async function styles(d) {
		const have = new Map([...document.querySelectorAll('link[rel=stylesheet],style')].map(s => [nameOf(s), s])), waits = [], open = [];
		const next = [...d.querySelectorAll(SHEETS)].filter(s => !s.closest('main'));
		let after = null;
		for (const s of next) {
			const old = have.get(nameOf(s));
			if (old) { if (document.head.contains(old)) after = old; continue; }
			const el = document.importNode(s, true), media = el.media;
			el.media = 'not all';   // comes in without touching the page that is still shown
			if (el.tagName === 'LINK') waits.push(new Promise(done => { el.onload = el.onerror = done; setTimeout(done, 5000); }));
			if (after) after.after(el); else document.head.append(el);
			after = el;
			open.push(() => { el.media = media || 'all'; });
		}
		await Promise.all(waits);
		const names = new Set(next.map(nameOf));
		return () => {
			open.forEach(f => f());
			// only what WordPress printed for the old page; what scripts have added stays
			document.head.querySelectorAll('link[rel=stylesheet][id$="-css"],style[id$="-css"]').forEach(s => { if (!names.has(nameOf(s))) s.remove(); });
		};
	}
	const exec = old => new Promise(done => {
		const s = document.createElement('script');
		for (const a of old.attributes) if (a.name !== 'defer' && a.name !== 'async') s.setAttribute(a.name, a.value);
		s.async = false;
		if (old.src || old.getAttribute('src')) { s.onload = s.onerror = done; document.body.append(s); } else { s.textContent = old.textContent; document.body.append(s); done(); }
	});
	const isCode = s => !s.type || /javascript|^module$/.test(s.type);
	async function scripts(d) {
		const main = contentOf(d);
		const before = n => [...ran.keys()].some(p => p.includes(n)), bp = before('buddypress-nouveau') && window.bp && window.bp.Nouveau, feed = before('buddypress-activity');
		let broken = null, now = '';
		const fault = e => { if (now && e.filename && path(e.filename) === path(now)) broken = now; };
		window.addEventListener('error', fault);
		keep.late = true;
		// building blocks that scripts fill in, such as those of the post field
		for (const s of d.querySelectorAll('script[id][type^="text/"]')) if (!main.contains(s) && !isCode(s)) { const old = document.getElementById(s.id), n = document.importNode(s, true); if (old) old.replaceWith(n); else document.body.append(n); }
		for (const s of d.querySelectorAll('script')) {
			if (main.contains(s) || !isCode(s)) continue;
			if (s.getAttribute('src')) {
				const p = path(s.getAttribute('src'));
				if (new URL(s.getAttribute('src'), location.href).origin !== location.origin || (ran.has(p) && is(ONCE, p))) continue;
				const again = ran.has(p);
				ran.set(p, new URL(s.getAttribute('src'), location.href).href);
				now = again ? ran.get(p) : '';
				await exec(s);
				now = '';
			} else if (/-js-(extra|before|after|translations)$/.test(s.id)) {
				const handle = s.id.replace(/-js-(extra|before|after|translations)$/, '');
				const file = d.getElementById(handle + '-js');
				const first = file && file.getAttribute('src') && !(ran.has(path(file.getAttribute('src'))) && is(ONCE, path(file.getAttribute('src'))));
				// settings of a script that runs now, or of BuddyPress and Elementor, which start again below
				if (first || /^(bp-nouveau|elementor-frontend)$/.test(handle)) await exec(s);
			}
		}
		keep.late = false;
		window.removeEventListener('error', fault);
		if (broken) {
			alone.push(broken);
			try { sessionStorage.setItem(OWN, JSON.stringify(alone)); usual('', true); } catch (e) { /* no storage: stays as it is */ }
			return;
		}
		keep.jq();
		const $ = window.jQuery;
		if (!$) return;
		if (bp && d.getElementById('buddypress')) {
			const N = window.bp.Nouveau;
			$(document).off('heartbeat-send.buddypress heartbeat-tick.buddypress');
			if (N.Activity && N.Activity.commentFormAction) $(document).off('keydown', N.Activity.commentFormAction);
			N.start();
			if (feed && N.Activity && d.querySelector('script[src*="buddypress-activity"]')) N.Activity.start();
		}
	}
	const hadElementor = () => !!(window.elementorFrontend && window.elementorFrontend.elementsHandler);
	function elementor(main, before) {
		main.querySelectorAll('.e-con.e-parent').forEach(e => e.classList.add('e-lazyloaded'));   // background pictures
		if (!before || !hadElementor()) return;
		main.querySelectorAll('.elementor-element').forEach(e => { try { window.elementorFrontend.elementsHandler.runReadyTrigger(window.jQuery(e)); } catch (x) { /* this part stays as it was printed */ } });
		setTimeout(() => main.querySelectorAll('.elementor-invisible').forEach(e => e.classList.remove('elementor-invisible')), 1200);
	}

	/* ---------- What stays is told where we are ---------- */
	// The menu of the main page for visitors has no sides: then the whole menu is changed, and its scripts start again
	const sides = d => { const b = d.getElementById('avtp-bar'); return b ? [!!b.querySelector('.avtp-rail--left'), !!b.querySelector('.avtp-rail--right')].join() : ''; };
	function otherMenu(d) {
		if (sides(d) === sides(document)) return false;
		keep.drop(by => MENU.test(by));
		document.querySelectorAll('#avs,#avs-tip').forEach(e => e.remove());
		document.getElementById('avtp-bar').replaceWith(document.importNode(d.getElementById('avtp-bar'), true));
		[...root.attributes].forEach(a => { if (/^data-avtp-/.test(a.name) && !/-(focus|deep)$/.test(a.name)) root.removeAttribute(a.name); });
		[...d.documentElement.attributes].forEach(a => { if (/^data-avtp-/.test(a.name)) root.setAttribute(a.name, a.value); });
		d.head.querySelectorAll('script:not([src])').forEach(s => { if (/avtpSides/.test(s.textContent)) { const n = document.createElement('script'); n.textContent = s.textContent; document.head.append(n); n.remove(); } });
		[...ran.keys()].forEach(p => { if (MENU.test(p)) ran.delete(p); });
		return true;
	}
	function menus(d) {
		const bar = document.getElementById('avtp-bar'), next = d.getElementById('avtp-bar');
		if (bar && next && !otherMenu(d)) {
			bar.querySelectorAll('a[aria-current]').forEach(a => { a.removeAttribute('aria-current'); a.classList.remove('is-active'); });
			next.querySelectorAll('a[aria-current]').forEach(a => {
				const kind = a.classList[0] && a.classList[0] !== 'is-active' ? '.' + CSS.escape(a.classList[0]) : ':not([class]),a[class=""]';
				bar.querySelectorAll('a' + kind).forEach(x => {
					if (x.href !== a.href) return;
					x.setAttribute('aria-current', a.getAttribute('aria-current'));
					if (a.classList.contains('is-active')) x.classList.add('is-active');
				});
			});
			const now = bar.querySelectorAll('[data-avsp]'), then = next.querySelectorAll('[data-avsp]');
			now.forEach((e, i) => { if (then[i]) e.dataset.avsp = then[i].dataset.avsp; });
			bar.querySelectorAll('details[open]').forEach(e => { e.open = false; });
			bar.querySelectorAll('dialog[open]').forEach(e => e.close());
		}
		if (window.AstraVitaSearch && window.AstraVitaSearch.close) window.AstraVitaSearch.close();
		// the black bar of WordPress: "Edit page" and the like belong to this page
		const list = document.getElementById('wp-admin-bar-root-default'), fresh = d.getElementById('wp-admin-bar-root-default');
		if (list && fresh) {
			const ids = new Set([...fresh.children].map(li => li.id));
			[...list.children].forEach(li => { if (!ids.has(li.id)) li.remove(); });
			[...fresh.children].forEach(li => { if (!document.getElementById(li.id)) list.append(document.importNode(li, true)); });
			list.querySelectorAll('li[id] > a.ab-item').forEach(a => { const n = d.querySelector('#' + CSS.escape(a.parentNode.id) + ' > a.ab-item'); if (n) a.setAttribute('href', n.getAttribute('href')); });
		}
	}
	function head(d) {
		document.title = d.title;
		['meta[name=description]', 'link[rel=canonical]', 'meta[name=robots]', 'link[rel=shortlink]'].forEach(q => {
			const a = document.head.querySelector(q), b = d.head.querySelector(q);
			if (a && b) a.replaceWith(document.importNode(b, true)); else if (a) a.remove(); else if (b) document.head.append(document.importNode(b, true));
		});
	}
	function body(d) {
		const stay = [...document.body.classList].filter(c => /^(e--|woocommerce-js|js$)/.test(c));
		document.body.className = d.body.className.replace(/\bwoocommerce-no-js\b/, '').replace(/(^|\s)no-js(?=\s|$)/, '$1js');
		document.body.classList.add(...stay);
		const old = contentOf(document), next = document.importNode(contentOf(d), true);
		document.querySelectorAll('body > .josta,body > .site-footer').forEach(e => e.remove());
		old.replaceWith(next);
		let after = next;
		d.querySelectorAll('body > .josta,body > .site-footer').forEach(e => { const n = document.importNode(e, true); after.after(n); after = n; });
		return next;
	}

	/* ---------- Opening ---------- */
	const voice = document.createElement('div');   // says the name of the new page to a screen reader
	voice.className = 'screen-reader-text';
	voice.setAttribute('role', 'status');
	document.body.append(voice);
	let turn = 0, leaving = false, shown = location.pathname + location.search;
	const wait = { el: null, timer: 0 };
	function busy(yes) {
		clearTimeout(wait.timer);
		if (wait.el) { wait.el.remove(); wait.el = null; }
		if (yes) wait.timer = setTimeout(() => { wait.el = document.createElement('div'); wait.el.className = 'page-wait'; document.body.append(wait.el); }, 250);
	}
	const usual = (href, replace) => { leaving = true; busy(false); if (replace) location.reload(); else location.href = href; };

	/** sent: the answer to a form, which cannot be asked for again. Says whether the page is open now. */
	async function go(u, back, sent) {
		const me = ++turn, href = u.href;
		busy(true);
		let d, page, apply;
		try {
			page = sent || await get(u);
			if (me !== turn) return;
			d = read(page);
			if (!judge(d)) { if (sent) { busy(false); return false; } usual(href, back); return; }
			apply = await styles(d);
		} catch (e) { if (me === turn) usual(href, back); return; }
		if (me !== turn) return;
		if (!keep.leave(ends)) { usual(href, back); return; }   // something is not saved: the browser asks

		const where = new URL(page.url);
		where.hash = u.hash;
		if (!back) {
			history.replaceState({ ...history.state, avY: scrollY }, '');
			history[sent && where.pathname === location.pathname ? 'replaceState' : 'pushState']({ avY: 0 }, '', where);
		}
		history.scrollRestoration = 'manual';
		shown = where.pathname + where.search;
		const wasElementor = hadElementor();
		keep.drop(ends);
		apply();
		head(d);
		const main = body(d);
		page.doc = null;   // its parts are on the page now; the next time it is read anew
		menus(d);
		busy(false);
		const place = where.hash && document.getElementById(decodeURIComponent(where.hash.slice(1)));
		if (place && !back) place.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: back || 0, behavior: 'instant' });
		if (!still && root.dataset.fx !== 'still' && !/^(minimal|access)$/.test(root.dataset.look || '')) main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
		main.tabIndex = -1;
		main.focus({ preventScroll: true });
		voice.textContent = d.title;
		// the scripts inside the content, then those of the page
		for (const s of [...main.querySelectorAll('script')]) if (isCode(s)) { const n = document.createElement('script'); [...s.attributes].forEach(a => n.setAttribute(a.name, a.value)); n.textContent = s.textContent; s.replaceWith(n); }
		window.dispatchEvent(new Event('astravita:page'));
		try { await scripts(d); } catch (e) { console.error(e); }
		if (me !== turn) return;
		elementor(main, wasElementor);
		if (back) scrollTo({ top: back, behavior: 'instant' });   // what the scripts have added may have moved it
		count(where);
		return true;
	}
	// The visit is counted as with a reload
	function count(where) {
		const s = [...document.scripts].find(x => !x.src && /gtag\(\s*['"]config['"]/.test(x.textContent));
		const id = s && (/gtag\(\s*['"]config['"]\s*,\s*['"]([\w-]+)/.exec(s.textContent) || [])[1];
		if (!id || typeof window.gtag !== 'function') return;
		window.gtag('event', 'page_view', { send_to: id, page_title: document.title, page_location: where.origin + where.pathname + where.search });
	}

	addEventListener('click', e => {   // on window: after every plugin that handles its own links
		if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
		const a = e.target.closest && e.target.closest('a[href]'), u = wanted(a);
		if (!u) return;
		if (update.ready) return;   // a new version waits: this page change brings it
		e.preventDefault();
		if (key(u) === shown && !u.hash) { get(u, true); }   // the same page again: fresh
		go(u);
	});
	// Search fields and filters
	addEventListener('submit', e => {
		const f = e.target, by = e.submitter;
		if (e.defaultPrevented || update.ready || (f.getAttribute('method') || 'get').toLowerCase() !== 'get' || (by && (by.formMethod === 'post' || by.formTarget)) || (f.target && f.target !== '_self') || f.closest('[data-no-ajax],#wpadminbar')) return;
		const to = new URL((by && by.hasAttribute('formaction') && by.formAction) || f.getAttribute('action') || location.href, location.href);
		to.search = new URLSearchParams([...new FormData(f, by)].filter(([, v]) => typeof v === 'string')).toString();
		const u = fits(to.href);
		if (!u) return;
		e.preventDefault();
		go(u);
	});
	// Logging in: a wrong password is told without a reload. Who is logged in gets one real load, because the menu and every plugin change then.
	const LOGIN = '#loginform,#lostpasswordform,form.woocommerce-form-login';
	async function send(f, by) {
		const again = () => { leaving = true; HTMLFormElement.prototype.submit.call(f); };   // in the usual way
		const data = new URLSearchParams([...new FormData(f, by)].filter(([, v]) => typeof v === 'string'));
		const to = new URL(f.getAttribute('action') || location.href, location.href);
		busy(true);
		if (by) by.disabled = true;
		try {
			const r = await fetch(to, { method: 'POST', body: data, credentials: 'same-origin', headers: { Accept: 'text/html' } });
			const page = { url: new URL(r.url), html: await r.text() }, d = read(page);
			kept.clear();
			const form = d.querySelector(LOGIN) || (FORMS.test(page.url.pathname) && contentOf(d));
			if (r.ok && (d.body.classList.contains('logged-in') || !form)) { usual(r.url); return; }
			if (!r.ok || !await go(page.url, 0, page)) again();
			else { const say = document.querySelector('#login_error,.woocommerce-error'); if (say) { say.setAttribute('role', 'alert'); const first = document.querySelector('#user_pass,#password,#user_login'); if (first) first.focus({ preventScroll: true }); } }
		} catch (e) { again(); } finally { if (by) by.disabled = false; }
	}
	addEventListener('submit', e => {
		const f = e.target;
		if (e.defaultPrevented || update.ready || leaving || !f.matches(LOGIN) || (f.target && f.target !== '_self') || f.closest('[data-no-ajax]')) return;
		const to = new URL(f.getAttribute('action') || location.href, location.href);
		if (to.origin !== location.origin) return;
		e.preventDefault();
		send(f, e.submitter);
	});
	// Scripts that go to another page themselves, such as the search menu
	if (window.navigation && window.navigation.addEventListener) window.navigation.addEventListener('navigate', e => {
		if (leaving || e.navigationType !== 'push' || !e.cancelable || e.hashChange || e.formData || e.downloadRequest !== null || update.ready || e.userInitiated) return;
		const u = fits(e.destination.url);
		if (!u || e.destination.sameDocument) return;
		e.preventDefault();
		go(u);
	});
	addEventListener('popstate', () => {
		const now = location.pathname + location.search;
		if (now === shown) return;   // a card that was closed, or a place on this page
		if (location.pathname === shown.split('?')[0] && keep.has('popstate', ends)) { shown = now; return; }   // the page moves by itself, such as the scenes of a story
		go(new URL(location.href), (history.state && history.state.avY) || 0.01);
	});
	let noted = 0;
	addEventListener('scroll', () => {   // for the back button
		clearTimeout(noted);
		noted = setTimeout(() => { if (history.scrollRestoration === 'manual' && location.pathname + location.search === shown) history.replaceState({ ...history.state, avY: scrollY }, ''); }, 200);
	}, { passive: true });
	addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
	addEventListener('pageshow', e => { if (e.persisted) { leaving = false; busy(false); } });

	/* ---------- A new version of the theme ---------- */
	// Asked when somebody comes back to the tab, and now and then. It is taken in when nobody is busy here:
	// with the next page, while the tab is hidden, or after a quiet moment. The place on the page is kept.
	const update = { ready: false, at: Date.now(), moved: Date.now() };
	['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(n => addEventListener(n, () => { update.moved = Date.now(); }, { passive: true, capture: true }));
	function free() {
		const at = document.activeElement;
		if (at && at.matches('input,textarea,select,[contenteditable=true],iframe')) return false;
		if (document.querySelector('dialog[open],.is-open[data-look-switch],.a-panel:not([hidden]),.is-demo') || root.classList.contains('is-full') || root.hasAttribute('data-avtp-focus') || document.fullscreenElement) return false;
		if (window.speechSynthesis && window.speechSynthesis.speaking) return false;
		if ([...document.querySelectorAll('video,audio')].some(v => !v.paused)) return false;
		return ![...document.querySelectorAll('textarea,input:not([type=hidden])')].some(i => i.type === 'checkbox' || i.type === 'radio' ? i.checked !== i.defaultChecked : i.value !== i.defaultValue);
	}
	async function ask() {
		if (update.ready || Date.now() - update.at < 60000 || !navigator.onLine) return;
		update.at = Date.now();
		try {
			const v = (await (await fetch(cfg.version, { credentials: 'omit', cache: 'no-store' })).json()).version;
			if (!v || v === mine) return;
			// a stored copy of this page may still be the old one: then a reload would bring nothing
			const d = read(await get(new URL(location.href), true));
			if (themeOf(d) !== v) return;
			if (sessionStorage.getItem('astravita-updated') === v) return;
			update.ready = v;
			kept.clear();
		} catch (e) { /* asked again later */ }
	}
	function take() {
		if (!update.ready || leaving || !free()) return;
		if (!document.hidden && (hereIsHome() || Date.now() - update.moved < 20000)) return;
		try { sessionStorage.setItem('astravita-updated', update.ready); } catch (e) { return; }
		leaving = true;
		history.scrollRestoration = 'auto';
		location.reload();
	}
	document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(take, 1500); else ask(); });
	setInterval(() => { if (!document.hidden && Date.now() - update.at > 300000) ask(); take(); }, 10000);
	window.astravitaPages.check = () => { update.at = 0; return ask().then(() => update.ready); };
	window.astravitaPages.take = take;
})();
