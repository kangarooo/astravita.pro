/* Accessibility options (inc/access.php, assets/css/access.css). They work in every look.
   Sounds are made by the browser itself (no files), reading aloud uses the voice of the visitor's device. */
(() => {
	'use strict';
	const root = document.documentElement, KEY = 'astravita-access';
	const panel = document.getElementById('a-panel'), opener = document.querySelector('[data-a-open]');
	if (!panel || !opener) return;
	const logo = document.querySelector('[data-look-open]');
	const plain = () => root.dataset.look === 'access';
	const inputs = [...panel.querySelectorAll('[data-a]')];
	const get = k => root.getAttribute('data-a-' + k) || '';

	/* ---------- Choices ---------- */
	// the colours belong to the "Accessible" look: in the others they rest
	const now = k => k !== 'contrast' ? get(k) : plain() ? get(k) || 'light' : '';
	const show = () => inputs.forEach(i => { i.checked = i.type === 'radio' ? i.value === now(i.dataset.a) : get(i.dataset.a) === i.value; });
	const wear = look => { const b = document.querySelector('[data-look-to="' + look + '"]'); if (b) b.click(); };
	let before = '';
	function colours(value) {
		if (value && !plain()) { before = root.dataset.look; wear('access'); }
		if (!value && plain()) wear(before || 'space');
	}
	function calm(yes) {   // the stillest quality level (assets/css/fx.css)
		root.dataset.fx = yes ? 'still' : 'full';
		if (yes) root.dataset.fxLate = '1'; else delete root.dataset.fxLate;
		window.dispatchEvent(new Event('astravita:fx'));
	}
	function set(key, value) {
		if (value) root.setAttribute('data-a-' + key, value); else root.removeAttribute('data-a-' + key);
		const all = {};
		inputs.forEach(i => { if (get(i.dataset.a)) all[i.dataset.a] = get(i.dataset.a); });
		try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* private mode */ }
		if (key === 'contrast') colours(value);
		if (key === 'calm') calm(!!value);
		if (key === 'size') window.dispatchEvent(new Event('resize'));   // drawn things measure themselves again
	}
	inputs.forEach(i => i.addEventListener('change', () => set(i.dataset.a, i.type === 'radio' || i.checked ? i.value : '')));
	panel.querySelector('[data-a-reset]').addEventListener('click', () => { new Set(inputs.map(i => i.dataset.a)).forEach(k => { if (get(k)) set(k, ''); }); show(); });
	show();

	/* ---------- Panel ---------- */
	function open(yes) {
		panel.hidden = !yes;
		opener.setAttribute('aria-expanded', String(yes));
		(yes ? panel.querySelector('#a-title') : logo).focus({ preventScroll: true });
	}
	opener.addEventListener('click', () => open(true));   // the menu closes by itself: the focus has left it
	logo.addEventListener('click', () => { panel.hidden = true; opener.setAttribute('aria-expanded', 'false'); });
	panel.querySelector('[data-a-close]').addEventListener('click', () => open(false));
	panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); open(false); } });

	/* ---------- Reading line ---------- */
	const line = document.querySelector('.a-line');
	document.addEventListener('pointermove', e => { if (get('line')) line.style.transform = `translateY(${e.clientY}px)`; }, { passive: true });

	/* ---------- Sounds for clicks ---------- */
	let audio = null;
	// [pitch, start, length] of each note
	const NOTES = { link: [[520, 0, 0.07], [780, 0.07, 0.1]], button: [[440, 0, 0.09]], on: [[520, 0, 0.06], [880, 0.06, 0.11]], off: [[520, 0, 0.06], [330, 0.06, 0.11]], field: [[660, 0, 0.06]], page: [[190, 0, 0.045]] };
	function play(kind) {
		const loud = { quiet: 0.07, loud: 0.3 }[get('sound')];
		const Audio = window.AudioContext || window.webkitAudioContext;
		if (!loud || !Audio) return;
		audio = audio || new Audio();
		if (audio.state === 'suspended') audio.resume();
		for (const [pitch, at, len] of NOTES[kind]) {
			const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + 0.005 + at;
			o.type = 'triangle'; o.frequency.value = pitch;
			g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
			o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.02);
		}
		root.dispatchEvent(new CustomEvent('astravita:sound', { detail: kind }));
	}
	document.addEventListener('click', e => {
		if (!get('sound') || !e.isTrusted || !(e.target instanceof Element)) return;
		const t = e.target.closest('a[href],button,summary,select,textarea,input,label,[role=button],[role=tab]');
		if (!t) { play('page'); return; }
		if (t.matches('label')) { if (!t.control) play('page'); return; }   // its field gets a click of its own
		if (t.matches('[type=checkbox],[type=radio]')) play(t.checked ? 'on' : 'off');
		else if (t.matches('a')) play('link');
		else if (t.matches('select,textarea,input:not([type=submit],[type=button],[type=reset])')) play('field');
		else play('button');
	}, true);
	// the choice itself is heard at once
	inputs.filter(i => i.dataset.a === 'sound').forEach(i => i.addEventListener('change', () => play('on')));

	/* ---------- Reading aloud ---------- */
	const reader = panel.querySelector('[data-a-read]'), voice = window.speechSynthesis;
	const say = reader.textContent;
	let queue = null;
	function stop() {
		queue = null;
		if (voice) voice.cancel();
		document.querySelectorAll('.a-reading').forEach(x => x.classList.remove('a-reading'));
		reader.textContent = say;
	}
	const words = el => { const c = el.cloneNode(true); c.querySelectorAll('[aria-hidden=true],script,style,noscript').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
	// long texts in pieces: some browsers fall silent after about 15 seconds
	const pieces = text => (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).flatMap(s => s.length < 220 ? [s] : s.match(/.{1,200}(?:\s|$)/g) || [s]);
	function next() {
		if (!queue) return;
		const item = queue.shift();
		if (!item) { stop(); return; }
		const [el, text] = item, mine = queue;
		document.querySelectorAll('.a-reading').forEach(x => x !== el && x.classList.remove('a-reading'));
		if (el && !el.classList.contains('a-reading')) { el.classList.add('a-reading'); el.scrollIntoView({ block: 'center' }); }
		const u = new SpeechSynthesisUtterance(text);
		u.lang = root.lang || 'en'; u.rate = 0.95;
		u.onend = () => { if (queue === mine) next(); };
		u.onerror = () => { if (queue === mine) stop(); };
		voice.speak(u);
	}
	if (voice) {
		reader.hidden = false;
		let picked = '';
		// pressing the button clears the selection in some browsers: remember it
		reader.addEventListener('pointerdown', () => { picked = String(getSelection()).trim(); });
		reader.addEventListener('click', () => {
			if (queue) { stop(); return; }
			const blocks = 'h1,h2,h3,h4,h5,p,li,dt,dd,td,th,blockquote,label,figcaption,.stat';
			queue = picked ? pieces(picked).map(t => [null, t]) : [...document.querySelectorAll('#main :is(' + blocks + ')')]
				.filter(el => !el.closest('[aria-hidden=true]') && !el.parentElement.closest('p,li,.stat,label') && el.offsetHeight && getComputedStyle(el).visibility !== 'hidden')
				.flatMap(el => { const t = words(el); return t ? pieces(t).map(x => [el, x]) : []; });
			picked = '';
			reader.textContent = reader.dataset.stop;
			next();
		});
		window.addEventListener('pagehide', stop);
		window.addEventListener('astravita:page', stop);
	}
	new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['data-look'] });
})();
