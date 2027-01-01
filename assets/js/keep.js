/* Printed first in <head> (inc/ajax.php). Remembers what every script file attaches to the parts that stay when a page is
 * opened without a reload (window, document, the menu), so that pages.js can undo it and start the script again. */
(function (w, d) {
	'use strict';
	if (w.astravitaKeep || !w.EventTarget) { return; }
	var E = EventTarget.prototype, add = E.addEventListener, rem = E.removeEventListener, every = w.setInterval, list = [], wraps = new WeakMap(), quiet = false;
	var K = w.astravitaKeep = { by: '', late: false };
	function owner() {
		if (K.by) { return K.by; }
		var s = d.currentScript;
		return !s ? '' : s.src ? new URL(s.src).pathname : s.closest && s.closest('main') ? '#main' : '';
	}
	function as(by, f) { return function () { var was = K.by; K.by = by; try { return f.apply(this, arguments); } finally { K.by = was; } }; }
	function stays(x) { return x === w || x === d || (x.nodeType === 1 && x.isConnected && !x.closest('main')); }
	E.addEventListener = function (type, f, o) {
		var x = this || w, by = f && !quiet ? owner() : '', g = f;
		if (!by || !stays(x)) { return add.call(x, type, f, o); }
		if ((x === w || x === d) && (type === 'DOMContentLoaded' || type === 'load')) {
			g = as(by, typeof f === 'function' ? f : function (e) { f.handleEvent(e); });
			if (K.late) { setTimeout(function () { g.call(x, new Event(type)); }); return; } // the page is there already
			wraps.set(f, g);
		}
		add.call(x, type, g, o);
		list.push({ by: by, x: x, type: type, f: g, o: o });
	};
	E.removeEventListener = function (type, f, o) {
		var x = this || w;
		rem.call(x, type, f, o);
		if (f && wraps.has(f)) { rem.call(x, type, wraps.get(f), o); }
	};
	w.setInterval = function () {
		var id = every.apply(w, arguments), by = owner();
		if (by) { list.push({ by: by, id: id }); }
		return id;
	};
	/* jQuery has one listener of its own for everybody, so its handlers are remembered by themselves. */
	K.jq = function () {
		var $ = w.jQuery;
		if (!$ || !$.event || $.event.kept) { return; }
		var on = $.event.add, ready = $.fn.ready;
		$.event.kept = true;
		$.event.add = function (x, types, f, data, sel) {
			var by = owner();
			quiet = true;
			try { on.apply(this, arguments); } finally { quiet = false; }
			if (by && f && stays(x)) { list.push({ by: by, x: x, jq: types, f: f.handler || f, sel: f.selector || sel }); }
		};
		$.fn.ready = function (f) { var by = owner(); return ready.call(this, by && typeof f === 'function' ? as(by, f) : f); };
	};
	K.has = function (type, test) { return list.some(function (i) { return i.type === type && test(i.by); }); };
	/* Scripts that say something when somebody leaves. False: they want to ask first. */
	K.leave = function (test) {
		var e = d.createEvent('BeforeUnloadEvent');
		e.initEvent('beforeunload', false, true);
		list.filter(function (i) { return i.type === 'beforeunload' && test(i.by); }).forEach(function (i) { try { (i.f.handleEvent || i.f).call(w, e); } catch (x) { /* goes on */ } });
		return !e.defaultPrevented && !e.returnValue;
	};
	K.drop = function (test) {
		list = list.filter(function (i) {
			if (!test(i.by)) { return !i.x || i.x === w || i.x === d || i.x.isConnected; }
			if (i.id) { clearInterval(i.id); } else if (i.jq) { w.jQuery.event.remove(i.x, i.jq, i.f, i.sel); } else { rem.call(i.x, i.type, i.f, i.o); }
			return false;
		});
	};
})(window, document);
