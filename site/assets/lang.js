// Language: a remembered choice wins, otherwise German when the browser's first
// language is German, otherwise English. Loaded synchronously in <head> (an external
// file, so a strict CSP without 'unsafe-inline' still allows it) to set <html lang>
// before the first paint; the CSS hides the other language by that attribute.
(function () {
	var KEY = 'lang';
	var root = document.documentElement;

	function stored() {
		try {
			var v = localStorage.getItem(KEY);
			return v === 'en' || v === 'de' ? v : null;
		} catch (e) {
			return null;
		}
	}

	function detected() {
		var first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
		return first.toLowerCase().indexOf('de') === 0 ? 'de' : 'en';
	}

	function apply(lang) {
		root.lang = lang;
		var title = root.getAttribute('data-title-' + lang);
		if (title) document.title = title;
		var buttons = document.querySelectorAll('[data-set-lang]');
		for (var i = 0; i < buttons.length; i++) {
			buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set-lang') === lang));
		}
	}

	root.classList.add('js');
	apply(stored() || detected());

	document.addEventListener('DOMContentLoaded', function () {
		apply(root.lang);
		document.addEventListener('click', function (event) {
			var button = event.target.closest('[data-set-lang]');
			if (!button) return;
			var lang = button.getAttribute('data-set-lang');
			try {
				localStorage.setItem(KEY, lang);
			} catch (e) {
				// private mode or blocked storage: switch for this page view only
			}
			apply(lang);
		});
	});
})();
