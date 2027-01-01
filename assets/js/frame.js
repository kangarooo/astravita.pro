/* "Happening now": up to four real things from the front page wall's list, none from the section you are in. */
(function () {
	'use strict';
	var box = document.querySelector('[data-frame-now]');
	if (!box) { return; }
	var tabs = box.classList.contains('feed-now') && document.querySelector('.activity-type-navs');
	if (tabs && document.querySelector('#bp-nouveau-activity-form')) { tabs.before(box); } // Members write first.
	var KEY = 'astravitaNow', WAIT = 120000;
	function section(url) { try { return new URL(url, location.href).pathname.split('/')[1] || ''; } catch (e) { return ''; } }
	function show(items) {
		var here = section(location.href), kinds = {}, words = {}, list = box.querySelector('ul');
		items.filter(function (i) {
			if (i.example || i.kind === 'job' || !/^https?:/.test(i.url) || section(i.url) === here || (kinds[i.kind] || 0) > 1 || words[i.title]) { return false; }
			words[i.title] = true;
			kinds[i.kind] = (kinds[i.kind] || 0) + 1;
			return true;
		}).slice(0, +box.dataset.max || 4).forEach(function (i) {
			var li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small');
			a.href = i.url;
			a.dataset.kind = i.kind;
			b.textContent = i.title;
			s.textContent = i.by ? box.dataset.by.replace('%1$s', i.label).replace('%2$s', i.by) : i.label;
			a.append(b, s); li.append(a); list.append(li);
		});
		box.hidden = !list.children.length;
	}
	try {
		var kept = JSON.parse(sessionStorage.getItem(KEY) || 'null');
		if (kept && Date.now() - kept.at < WAIT) { show(kept.items); return; }
	} catch (e) { /* no storage: ask again */ }
	(window.requestIdleCallback || function (f) { setTimeout(f, 800); })(function () {
		fetch(box.dataset.frameNow, { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : { items: [] }; }).then(function (d) {
			var items = (d.items || []).map(function (i) { return { kind: i.kind, label: i.label, title: i.title, by: i.by, url: i.url, example: i.example }; });
			try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), items: items })); } catch (e) { /* fine */ }
			show(items);
		}).catch(function () { /* the column works without it */ });
	});
})();
